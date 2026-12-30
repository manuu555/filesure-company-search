import { clampQueryInput, normalizeText } from '@/lib/normalize';

export interface TextSegment {
  text: string;
  highlighted: boolean;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Splits display text into highlighted and non-highlighted segments for
 * case-insensitive token and phrase matches without mutating original casing.
 */
export function getHighlightSegments(
  text: string,
  rawQuery: string
): TextSegment[] {
  if (!text) return [];
  const trimmed = clampQueryInput(rawQuery);
  const normalizedQuery = normalizeText(trimmed);
  if (!normalizedQuery) {
    return [{ text, highlighted: false }];
  }

  const tokens = Array.from(
    new Set(
      normalizedQuery
        .split(' ')
        .map((token) => token.trim())
        .filter((token) => token.length >= 2)
    )
  ).sort((a, b) => b.length - a.length);

  if (tokens.length === 0) {
    if (normalizedQuery.length === 1) {
      const escapedSingle = escapeRegExp(normalizedQuery);
      const singleRegex = new RegExp(`(^${escapedSingle})`, 'i');
      const match = singleRegex.exec(text);
      if (match && match[0]) {
        return [
          { text: match[0], highlighted: true },
          ...(text.length > match[0].length
            ? [{ text: text.slice(match[0].length), highlighted: false }]
            : []),
        ];
      }
    }
    return [{ text, highlighted: false }];
  }

  const pattern = new RegExp(
    `(${tokens.map((token) => escapeRegExp(token)).join('|')})`,
    'gi'
  );

  const rawParts = text.split(pattern);
  const tokenSet = new Set(tokens.map((t) => t.toLowerCase()));
  const segments: TextSegment[] = [];

  for (const part of rawParts) {
    if (!part) continue;
    const isMatch = tokenSet.has(part.toLowerCase());
    const last = segments[segments.length - 1];
    if (last && last.highlighted === isMatch) {
      last.text += part;
    } else {
      segments.push({ text: part, highlighted: isMatch });
    }
  }

  return segments.length > 0 ? segments : [{ text, highlighted: false }];
}
