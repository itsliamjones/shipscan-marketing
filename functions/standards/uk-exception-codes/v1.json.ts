/*
 * GET /standards/uk-exception-codes/v1.json
 *
 * Public JSON schema endpoint for the UK exception code spec. Programmatic
 * consumers (WMS / carrier integrations) read from here. Static-feeling URL,
 * backed by:
 *
 *   1. SPEC_KV.get('latest')  — latest published spec, written by the HMAC
 *      receiver at /api/internal/publish-spec on every admin publish.
 *   2. Seed fallback           — the v1.0.0 baseline from
 *      src/data/exception-codes.ts (mirror of the monorepo's
 *      packages/shared/src/constants/exception-codes.ts).
 *
 * The endpoint is cache-friendly: an ETag built from the spec_version +
 * content_hash lets clients revalidate cheaply, and Cloudflare's CDN handles
 * abuse rate-limiting naturally. The receiver writes ETag metadata to KV; if
 * the metadata isn't present (legacy publish or seed fallback), we compute
 * the hash on the fly.
 *
 * Story 2a.19. Pairs with /api/internal/publish-spec (story 2a.15 receiver).
 */

import {
  EXCEPTION_CODES_V1,
  SPEC_VERSION,
  SPEC_LICENCE,
  SPEC_LAST_UPDATED,
} from '../../../src/data/exception-codes';

export interface Env {
  SPEC_KV?: KVNamespace;
}

type SpecCode = {
  code: string;
  name: string;
  category: string;
  severity: string;
  description: string | null;
  display_order: number;
};

type SpecPayload = {
  spec_version: string;
  licence: string;
  generated_at: string;
  total_codes: number;
  codes: SpecCode[];
};

async function sha256Hex(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function seedPayload(): SpecPayload {
  const codes: SpecCode[] = EXCEPTION_CODES_V1.map((c) => ({
    code: c.code,
    name: c.name,
    category: c.category,
    severity: c.severity,
    description: c.description,
    display_order: c.display_order,
  }));
  return {
    spec_version: SPEC_VERSION,
    licence: SPEC_LICENCE,
    generated_at: `${SPEC_LAST_UPDATED}T00:00:00.000Z`,
    total_codes: codes.length,
    codes,
  };
}

function isPublishedShape(value: unknown): value is {
  spec_version: string;
  generated_at: string;
  total_codes: number;
  codes: SpecCode[];
} {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.spec_version === 'string' &&
    typeof v.generated_at === 'string' &&
    typeof v.total_codes === 'number' &&
    Array.isArray(v.codes)
  );
}

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  let source: 'kv' | 'seed' = 'seed';
  let payload: SpecPayload = seedPayload();
  let storedHash: string | null = null;

  if (env.SPEC_KV) {
    const kvResult = await env.SPEC_KV.getWithMetadata<{
      spec_version?: string;
      content_hash?: string;
      received_at?: string;
    }>('latest');

    if (kvResult.value) {
      try {
        const parsed = JSON.parse(kvResult.value);
        if (isPublishedShape(parsed)) {
          // Promote published payload, layering the (constant) licence on top
          // since the publisher doesn't include it explicitly.
          payload = {
            spec_version: parsed.spec_version,
            licence: SPEC_LICENCE,
            generated_at: parsed.generated_at,
            total_codes: parsed.total_codes,
            codes: parsed.codes,
          };
          storedHash = kvResult.metadata?.content_hash ?? null;
          source = 'kv';
        }
      } catch {
        // Fall through to seed payload.
      }
    }
  }

  const body = JSON.stringify(payload);
  const contentHash = storedHash ?? (await sha256Hex(body));
  const etag = `W/"${payload.spec_version}-${contentHash.slice(0, 16)}"`;

  // Conditional GET — revalidation via If-None-Match.
  const inm = request.headers.get('if-none-match');
  if (inm && inm === etag) {
    return new Response(null, {
      status: 304,
      headers: {
        etag,
        'cache-control': 'public, max-age=300, s-maxage=300, must-revalidate',
        'x-spec-source': source,
      },
    });
  }

  return new Response(body, {
    status: 200,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=300, s-maxage=300, must-revalidate',
      etag,
      'x-spec-version': payload.spec_version,
      'x-spec-source': source,
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, HEAD, OPTIONS',
    },
  });
};

export const onRequestHead: PagesFunction<Env> = async (ctx) => {
  const response = await onRequestGet(ctx);
  return new Response(null, {
    status: response.status,
    headers: response.headers,
  });
};

export const onRequestOptions: PagesFunction<Env> = async () =>
  new Response(null, {
    status: 204,
    headers: {
      allow: 'GET, HEAD, OPTIONS',
      'access-control-allow-origin': '*',
      'access-control-allow-methods': 'GET, HEAD, OPTIONS',
      'access-control-max-age': '86400',
    },
  });

export const onRequest: PagesFunction<Env> = async (ctx) => {
  const method = ctx.request.method.toUpperCase();
  if (method === 'GET') return onRequestGet(ctx);
  if (method === 'HEAD') return onRequestHead(ctx);
  if (method === 'OPTIONS') return onRequestOptions(ctx);
  return new Response('method not allowed', {
    status: 405,
    headers: { allow: 'GET, HEAD, OPTIONS' },
  });
};
