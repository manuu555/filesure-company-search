const CORPORATE_SUFFIX_TOKENS = new Set([
  'private',
  'limited',
  'pvt',
  'ltd',
  'llp',
  'india',
  'co',
  'company',
  'and',
  'of',
  'the',
]);

const MAX_NORMALIZED_QUERY_LENGTH = 140;

/**
 * Strips punctuation, collapses repeated whitespace, and lowercases text
 * while keeping alphanumeric characters intact for deterministic matching.
 */
export function normalizeText(value: string): string {
  if (!value) return '';
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalizes a Corporate Identification Number (CIN) by stripping non-alphanumeric
 * characters and uppercasing so spaces, dashes, or lowercase input still match.
 */
export function normalizeCin(value: string): string {
  if (!value) return '';
  return value
    .normalize('NFKC')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .trim();
}

/**
 * Canonicalizes common Indian corporate suffix abbreviations so queries like
 * "Pvt Ltd" match "Private Limited" and vice versa.
 */
export function canonicalizeCompanyName(value: string): string {
  const normalized = normalizeText(value);
  if (!normalized) return '';

  return normalized
    .replace(/\bpvt\s+ltd\b/g, 'private limited')
    .replace(/\bpvt\b/g, 'private')
    .replace(/\bltd\b/g, 'limited')
    .replace(/\bco\b/g, 'company')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Tokenizes normalized text into space-separated words.
 */
export function tokenize(value: string): string[] {
  const clean = normalizeText(value);
  return clean ? clean.split(' ') : [];
}

/**
 * Extracts non-generic name tokens (excluding legal suffixes like "private", "limited", "india")
 * so multi-word queries like "Tata Private Limited" do not falsely match unrelated companies.
 */
export function extractDistinctiveTokens(value: string): string[] {
  const canonical = canonicalizeCompanyName(value);
  if (!canonical) return [];
  return canonical
    .split(' ')
    .filter((token) => token.length > 0 && !CORPORATE_SUFFIX_TOKENS.has(token));
}

/**
 * Safely caps excessively long search inputs to keep fuzzy matching responsive.
 */
export function clampQueryInput(rawQuery: string): string {
  const collapsed = rawQuery.replace(/\s+/g, ' ').trim();
  if (collapsed.length <= MAX_NORMALIZED_QUERY_LENGTH) {
    return collapsed;
  }
  return collapsed.slice(0, MAX_NORMALIZED_QUERY_LENGTH).trim();
}

/**
 * Heuristic check for whether a normalized query resembles a CIN or CIN fragment.
 */
export function looksLikeCinFragment(normalizedCinQuery: string): boolean {
  if (normalizedCinQuery.length < 3 || normalizedCinQuery.length > 21) {
    return false;
  }
  const hasDigit = /\d/.test(normalizedCinQuery);
  const hasLetter = /[A-Z]/.test(normalizedCinQuery);
  return (hasDigit && hasLetter) || /^\d{5,6}$/.test(normalizedCinQuery);
}
