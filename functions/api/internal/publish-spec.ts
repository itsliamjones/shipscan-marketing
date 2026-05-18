/*
 * /api/internal/publish-spec — receives HMAC-signed publishes from the admin
 * app's taxonomy `publishActiveSpec` flow (story 2a.15). Validates the HMAC
 * signature with a timing-safe compare, validates the content hash matches
 * the body, persists the latest spec to KV, and optionally pings a
 * Cloudflare Pages deploy hook to trigger a rebuild.
 *
 * Story 2a.19 wires the receiving end of this pipeline into the
 * /standards/uk-exception-codes page + the /standards/uk-exception-codes/v1.json
 * static schema endpoint. For now the spec just lands in KV with the latest
 * publish receipt; the page still renders the seed taxonomy until the KV
 * binding is wired.
 *
 * Cloudflare Pages Functions runtime — file-based routing means this file is
 * served at `/api/internal/publish-spec`.
 */

export interface Env {
  /** HMAC-SHA256 shared secret (32 bytes hex). Set in CF Pages env vars. */
  SHIPSCAN_MARKETING_PUBLISH_SECRET?: string;
  /** Optional CF Pages deploy hook URL. POST with no body triggers a rebuild. */
  SHIPSCAN_MARKETING_DEPLOY_HOOK_URL?: string;
  /** KV namespace holding the latest published spec. Binding name: `SPEC_KV`. */
  SPEC_KV?: KVNamespace;
}

type PublishCode = {
  code: string;
  name: string;
  category: 'damage' | 'missing' | 'misdelivery' | 'delay' | 'return' | 'carrier';
  severity: 'critical' | 'high' | 'med' | 'low';
  description: string | null;
  display_order: number;
};

type PublishSpec = {
  spec_version: string;
  generated_at: string;
  total_codes: number;
  codes: PublishCode[];
};

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

/** Canonical content (matches admin publish-spec.ts:canonicalContent). */
function canonicalContent(spec: PublishSpec): string {
  return JSON.stringify({
    spec_version: spec.spec_version,
    total_codes: spec.total_codes,
    codes: spec.codes,
  });
}

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function hmacSha256Hex(secret: string, body: string): Promise<string> {
  const keyData = new TextEncoder().encode(secret);
  const key = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(body));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/** Constant-time hex string compare. */
function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function isPublishSpec(value: unknown): value is PublishSpec {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.spec_version === 'string' &&
    typeof v.generated_at === 'string' &&
    typeof v.total_codes === 'number' &&
    Array.isArray(v.codes)
  );
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const secret = env.SHIPSCAN_MARKETING_PUBLISH_SECRET;
  if (!secret) {
    return json(503, { ok: false, error: 'publish receiver not configured' });
  }

  const sigHeader = request.headers.get('x-shipscan-signature');
  const hashHeader = request.headers.get('x-shipscan-content-hash');
  const versionHeader = request.headers.get('x-shipscan-spec-version');
  if (!sigHeader || !hashHeader || !versionHeader) {
    return json(400, { ok: false, error: 'missing publish headers' });
  }

  const body = await request.text();

  const expectedSig = await hmacSha256Hex(secret, body);
  if (!timingSafeEqualHex(expectedSig, sigHeader)) {
    return json(401, { ok: false, error: 'signature mismatch' });
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return json(400, { ok: false, error: 'body is not valid JSON' });
  }
  if (!isPublishSpec(parsed)) {
    return json(400, { ok: false, error: 'body does not match PublishSpec shape' });
  }
  const spec = parsed;

  if (spec.spec_version !== versionHeader) {
    return json(400, { ok: false, error: 'version header mismatch' });
  }
  if (spec.total_codes !== spec.codes.length) {
    return json(400, { ok: false, error: 'total_codes mismatch' });
  }

  const expectedHash = await sha256Hex(canonicalContent(spec));
  if (expectedHash !== hashHeader) {
    return json(400, { ok: false, error: 'content hash mismatch' });
  }

  // Persist. The KV binding is the source of truth the JSON endpoint
  // (and, once 2a.19 lands, the standards page) reads from.
  let stored: 'kv' | 'skipped-no-binding' = 'skipped-no-binding';
  if (env.SPEC_KV) {
    await env.SPEC_KV.put('latest', body, {
      metadata: {
        spec_version: spec.spec_version,
        content_hash: expectedHash,
        received_at: new Date().toISOString(),
      },
    });
    await env.SPEC_KV.put(`v${spec.spec_version}`, body);
    stored = 'kv';
  }

  // Best-effort rebuild trigger; failures are non-fatal — the spec has
  // already landed in KV so the JSON endpoint serves the new data.
  let rebuild: 'triggered' | 'skipped-no-hook' | 'failed' = 'skipped-no-hook';
  if (env.SHIPSCAN_MARKETING_DEPLOY_HOOK_URL) {
    try {
      const res = await fetch(env.SHIPSCAN_MARKETING_DEPLOY_HOOK_URL, { method: 'POST' });
      rebuild = res.ok ? 'triggered' : 'failed';
    } catch {
      rebuild = 'failed';
    }
  }

  return json(200, {
    ok: true,
    spec_version: spec.spec_version,
    content_hash: expectedHash,
    total_codes: spec.total_codes,
    stored,
    rebuild,
  });
};

/** Reject non-POST methods with 405. */
export const onRequest: PagesFunction<Env> = async ({ request }) => {
  if (request.method === 'POST') {
    // The framework routes onRequestPost first when present, but be defensive.
    return new Response('use onRequestPost', { status: 500 });
  }
  return new Response('method not allowed', {
    status: 405,
    headers: { allow: 'POST' },
  });
};
