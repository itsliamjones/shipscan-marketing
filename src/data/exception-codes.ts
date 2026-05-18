/*
 * UK exception code taxonomy — v1.0.0 seed.
 *
 * Mirrors the monorepo's source-of-truth at
 *   ~/lab/ventures/shipscan/src/packages/shared/src/constants/exception-codes.ts
 *
 * Used by:
 *   - src/pages/standards/uk-exception-codes.astro (build-time render)
 *   - functions/standards/uk-exception-codes/v1.json.ts (seed fallback when
 *     KV has no published spec yet)
 *
 * The live taxonomy is published from /admin/taxonomy via HMAC POST to
 * /api/internal/publish-spec, which writes the spec to KV. Once a publish
 * has happened, the JSON function serves the published spec instead of this
 * seed. This file is the immutable v1.0.0 baseline.
 */

export type ExceptionCodeCategory =
  | 'damage'
  | 'missing'
  | 'misdelivery'
  | 'delay'
  | 'return'
  | 'carrier';

export type ExceptionCodeSeverity = 'critical' | 'high' | 'med' | 'low';

export interface ExceptionCode {
  code: string;
  name: string;
  category: ExceptionCodeCategory;
  severity: ExceptionCodeSeverity;
  display_order: number;
  description: string;
}

export const SPEC_VERSION = '1.0.0';
export const SPEC_LICENCE = 'CC-BY-4.0';
export const SPEC_LAST_UPDATED = '2026-05-18';

export const EXCEPTION_CODES_V1: readonly ExceptionCode[] = [
  {
    code: 'DAM-CRSH',
    name: 'Damage · Crushed',
    category: 'damage',
    severity: 'high',
    display_order: 1,
    description: 'Outer packaging crushed; contents may or may not be intact.',
  },
  {
    code: 'DAM-WET',
    name: 'Damage · Water/weather',
    category: 'damage',
    severity: 'high',
    display_order: 2,
    description: 'Water ingress visible on outer packaging or contents.',
  },
  {
    code: 'DAM-TORN',
    name: 'Damage · Packaging torn',
    category: 'damage',
    severity: 'med',
    display_order: 3,
    description: 'Outer packaging compromised; tape, label or seal damaged.',
  },
  {
    code: 'DAM-CONT',
    name: 'Damage · Contents damaged',
    category: 'damage',
    severity: 'critical',
    display_order: 4,
    description: 'Goods inside damaged regardless of outer packaging state.',
  },
  {
    code: 'MISS-FULL',
    name: 'Missing · Whole consignment',
    category: 'missing',
    severity: 'critical',
    display_order: 5,
    description: 'Entire consignment never arrived at destination.',
  },
  {
    code: 'MISS-PARTIAL',
    name: 'Missing · Partial consignment',
    category: 'missing',
    severity: 'critical',
    display_order: 6,
    description: 'Some parcels in a multi-piece consignment did not arrive.',
  },
  {
    code: 'MIS-ADDR',
    name: 'Misdelivery · Wrong address',
    category: 'misdelivery',
    severity: 'high',
    display_order: 7,
    description: 'Carrier delivered to an address other than the consignment destination.',
  },
  {
    code: 'MIS-NEIGHBOUR',
    name: 'Misdelivery · Left with neighbour',
    category: 'misdelivery',
    severity: 'med',
    display_order: 8,
    description: 'Left with a neighbour without customer consent.',
  },
  {
    code: 'MIS-SAFE',
    name: 'Misdelivery · Unsafe location',
    category: 'misdelivery',
    severity: 'med',
    display_order: 9,
    description: 'Left in a location not agreed (porch, bin, behind shed).',
  },
  {
    code: 'DEL-LATE',
    name: 'Delay · Beyond SLA',
    category: 'delay',
    severity: 'med',
    display_order: 10,
    description: 'Delivered after the contracted service-level window.',
  },
  {
    code: 'DEL-FAIL',
    name: 'Delivery attempt · Failed',
    category: 'delay',
    severity: 'low',
    display_order: 11,
    description: 'Failed attempt with no card, no customer contact.',
  },
  {
    code: 'RET-DAM',
    name: 'Returned damaged',
    category: 'return',
    severity: 'high',
    display_order: 12,
    description: 'Parcel returned to sender in damaged condition.',
  },
  {
    code: 'RET-REFUSED',
    name: 'Refused by customer',
    category: 'return',
    severity: 'low',
    display_order: 13,
    description: 'Customer refused delivery; reason captured separately.',
  },
  {
    code: 'CAR-LOST',
    name: 'Carrier reported lost',
    category: 'carrier',
    severity: 'critical',
    display_order: 14,
    description: 'Carrier system declared the parcel lost in network.',
  },
  {
    code: 'CAR-LABEL',
    name: 'Carrier label error',
    category: 'carrier',
    severity: 'low',
    display_order: 15,
    description: 'Misprinted, missing or unreadable carrier label.',
  },
];

export const CATEGORIES: readonly {
  id: ExceptionCodeCategory;
  label: string;
  hint: string;
}[] = [
  { id: 'damage', label: 'Damage', hint: 'Physical damage to parcel or contents' },
  { id: 'missing', label: 'Missing', hint: 'Parcel or consignment did not arrive' },
  { id: 'misdelivery', label: 'Misdelivery', hint: 'Delivered to wrong address or location' },
  { id: 'delay', label: 'Delay', hint: 'Beyond carrier SLA' },
  { id: 'return', label: 'Return', hint: 'Returned to warehouse' },
  { id: 'carrier', label: 'Carrier error', hint: 'Carrier system or label error' },
];

export const SEVERITIES: readonly ExceptionCodeSeverity[] = [
  'critical',
  'high',
  'med',
  'low',
];

export interface ChangelogEntry {
  version: string;
  date: string;
  summary: string;
  changes: readonly string[];
}

/**
 * Versioned spec changelog. Append-only — new entries go to the TOP.
 * Automated publishes append a `vX.Y.Z` entry referencing the content hash
 * (story 2a.15). Today only v1.0.0 is published.
 */
export const CHANGELOG: readonly ChangelogEntry[] = [
  {
    version: '1.0.0',
    date: '2026-05-18',
    summary: 'Initial publication. 15 codes across 6 categories.',
    changes: [
      'Damage: 4 codes (DAM-CRSH, DAM-WET, DAM-TORN, DAM-CONT).',
      'Missing: 2 codes (MISS-FULL, MISS-PARTIAL).',
      'Misdelivery: 3 codes (MIS-ADDR, MIS-NEIGHBOUR, MIS-SAFE).',
      'Delay: 2 codes (DEL-LATE, DEL-FAIL).',
      'Return: 2 codes (RET-DAM, RET-REFUSED).',
      'Carrier: 2 codes (CAR-LOST, CAR-LABEL).',
    ],
  },
];

/**
 * Build the public JSON schema payload from the seed taxonomy. Matches the
 * shape persisted to KV by /api/internal/publish-spec (story 2a.15).
 */
export function buildSeedSpec(): {
  spec_version: string;
  licence: string;
  generated_at: string;
  total_codes: number;
  codes: readonly ExceptionCode[];
} {
  return {
    spec_version: SPEC_VERSION,
    licence: SPEC_LICENCE,
    generated_at: `${SPEC_LAST_UPDATED}T00:00:00.000Z`,
    total_codes: EXCEPTION_CODES_V1.length,
    codes: EXCEPTION_CODES_V1,
  };
}
