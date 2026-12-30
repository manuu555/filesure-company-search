import Fuse from 'fuse.js';
import {
  canonicalizeCompanyName,
  clampQueryInput,
  extractDistinctiveTokens,
  looksLikeCinFragment,
  normalizeCin,
  normalizeText,
} from '@/lib/normalize';
import type {
  CompanyRecord,
  MatchPriority,
  MatchType,
  SearchFiltersState,
  SearchOptions,
  SearchResultItem,
  SearchSuggestion,
} from '@/types/company';

interface IndexedCompany {
  record: CompanyRecord;
  distinctiveName: string;
  distinctiveOldName: string;
}

const DEFAULT_FUZZY_THRESHOLD = 0.38;

const STATUS_SORT_ORDER: Record<string, number> = {
  Active: 0,
  Amalgamated: 1,
  'Under Liquidation': 2,
  'Strike Off': 3,
};

function statusWeight(status: string): number {
  return STATUS_SORT_ORDER[status] ?? 4;
}

function compareMatches(a: SearchResultItem, b: SearchResultItem): number {
  if (a.priority !== b.priority) {
    return a.priority - b.priority;
  }
  if (Math.abs(b.score - a.score) > 0.001) {
    return b.score - a.score;
  }
  const statusDiff =
    statusWeight(a.company.status) - statusWeight(b.company.status);
  if (statusDiff !== 0) {
    return statusDiff;
  }
  const nameDiff = a.company.name.localeCompare(b.company.name);
  if (nameDiff !== 0) {
    return nameDiff;
  }
  return a.company.companyNumber.localeCompare(b.company.companyNumber);
}

function hasWordPrefix(text: string, token: string): boolean {
  if (!text || !token) return false;
  const words = text.split(' ');
  return words.some((word) => word.startsWith(token));
}

function matchesAllTokens(text: string, tokens: string[]): boolean {
  if (!text || tokens.length === 0) return false;
  return tokens.every((token) => text.includes(token));
}

function matchesAllWordPrefixes(text: string, tokens: string[]): boolean {
  if (!text || tokens.length === 0) return false;
  const words = text.split(' ');
  return tokens.every((token) => words.some((word) => word.startsWith(token)));
}

function applyFilters(
  records: CompanyRecord[],
  filters: SearchFiltersState
): CompanyRecord[] {
  const hasState = filters.state !== '' && filters.state !== 'all';
  const hasStatus = filters.status !== '' && filters.status !== 'all';
  if (!hasState && !hasStatus) {
    return records;
  }
  return records.filter((record) => {
    if (hasState && record.state !== filters.state) return false;
    if (hasStatus && record.status !== filters.status) return false;
    return true;
  });
}

export class CompanySearchEngine {
  private readonly records: CompanyRecord[];
  private readonly nameFuse: Fuse<IndexedCompany>;
  private readonly distinctiveNameFuse: Fuse<IndexedCompany>;
  private readonly oldNameFuse: Fuse<IndexedCompany>;
  private readonly distinctiveOldNameFuse: Fuse<IndexedCompany>;

  constructor(records: CompanyRecord[], options: SearchOptions = {}) {
    this.records = records;
    const threshold = options.fuzzyThreshold ?? DEFAULT_FUZZY_THRESHOLD;

    const indexed: IndexedCompany[] = records.map((record) => ({
      record,
      distinctiveName: extractDistinctiveTokens(record.name).join(' '),
      distinctiveOldName: record.oldName
        ? extractDistinctiveTokens(record.oldName).join(' ')
        : '',
    }));

    const baseFuseOptions = {
      includeScore: true,
      threshold,
      ignoreLocation: true,
      minMatchCharLength: 2,
      shouldSort: true,
    };

    this.nameFuse = new Fuse(indexed, {
      ...baseFuseOptions,
      keys: [
        { name: 'record.canonicalName', weight: 0.65 },
        { name: 'record.normalizedName', weight: 0.35 },
      ],
    });

    this.distinctiveNameFuse = new Fuse(indexed, {
      ...baseFuseOptions,
      keys: [{ name: 'distinctiveName', weight: 1 }],
    });

    const oldNameEntries = indexed.filter((item) => item.record.oldName !== null);

    this.oldNameFuse = new Fuse(oldNameEntries, {
      ...baseFuseOptions,
      keys: [
        { name: 'record.canonicalOldName', weight: 0.65 },
        { name: 'record.normalizedOldName', weight: 0.35 },
      ],
    });

    this.distinctiveOldNameFuse = new Fuse(oldNameEntries, {
      ...baseFuseOptions,
      keys: [{ name: 'distinctiveOldName', weight: 1 }],
    });
  }

  /**
   * Executes ranked, multi-priority search combined with optional state/status filters.
   * Priorities strictly follow:
   * 1) Exact CIN -> 2) Exact Name -> 3) Exact Old Name -> 4) Partial Name/CIN ->
   * 5) Fuzzy Name -> 6) Fuzzy Old Name.
   */
  search(
    rawQuery: string,
    filters: SearchFiltersState = { state: '', status: '' },
    options: SearchOptions = {}
  ): SearchResultItem[] {
    const trimmedRaw = rawQuery.trim();
    const hasActiveFilters =
      (filters.state !== '' && filters.state !== 'all') ||
      (filters.status !== '' && filters.status !== 'all');

    // Empty query with active filters returns all filtered companies sorted cleanly.
    if (!trimmedRaw) {
      if (!hasActiveFilters) {
        return [];
      }
      const filtered = applyFilters(this.records, filters);
      const items: SearchResultItem[] = filtered.map((company) => ({
        company,
        priority: 2,
        matchType: 'exact-name',
        matchedField: 'name',
        score: 900,
        matchLabel: 'Filtered record',
      }));
      items.sort((a, b) => compareMatches(a, b));
      return options.maxResults ? items.slice(0, options.maxResults) : items;
    }

    const clamped = clampQueryInput(trimmedRaw);
    const normQuery = normalizeText(clamped);
    const canonQuery = canonicalizeCompanyName(clamped);
    const normCinQuery = normalizeCin(clamped);

    // If user typed only punctuation/special characters with nothing searchable left,
    // do not return random records.
    if (!normQuery && !normCinQuery) {
      return [];
    }

    const allowedIds = hasActiveFilters
      ? new Set(applyFilters(this.records, filters).map((r) => r.id))
      : null;

    const resultsById = new Map<string, SearchResultItem>();

    const recordCandidate = (item: SearchResultItem) => {
      if (allowedIds && !allowedIds.has(item.company.id)) {
        return;
      }
      const existing = resultsById.get(item.company.id);
      if (!existing) {
        resultsById.set(item.company.id, item);
        return;
      }
      if (compareMatches(item, existing) < 0) {
        resultsById.set(item.company.id, item);
      }
    };

    const queryTokens = normQuery ? normQuery.split(' ').filter(Boolean) : [];
    const distinctiveTokens = extractDistinctiveTokens(clamped);
    const distinctiveQuery = distinctiveTokens.join(' ');
    const isSingleCharQuery = normQuery.length === 1 && normCinQuery.length === 1;
    const isCinLike = looksLikeCinFragment(normCinQuery);

    // Priorities 1 to 4: Deterministic exact and partial matching
    for (const company of this.records) {
      // Priority 1: Exact CIN match
      if (normCinQuery && company.normalizedCin === normCinQuery) {
        recordCandidate({
          company,
          priority: 1,
          matchType: 'exact-cin',
          matchedField: 'companyNumber',
          score: 1000,
          matchLabel: 'Exact CIN match',
        });
        continue;
      }

      // Priority 2: Exact Registered Company Name match
      if (normQuery && company.normalizedName === normQuery) {
        recordCandidate({
          company,
          priority: 2,
          matchType: 'exact-name',
          matchedField: 'name',
          score: 960,
          matchLabel: 'Exact company name',
        });
        continue;
      }

      if (canonQuery && company.canonicalName === canonQuery) {
        recordCandidate({
          company,
          priority: 2,
          matchType: 'exact-name',
          matchedField: 'name',
          score: 940,
          matchLabel: 'Exact company name',
        });
        continue;
      }

      // Priority 3: Exact Previous Company Name match
      if (company.oldName) {
        if (normQuery && company.normalizedOldName === normQuery) {
          recordCandidate({
            company,
            priority: 3,
            matchType: 'exact-old-name',
            matchedField: 'oldName',
            score: 880,
            matchLabel: 'Exact previous name',
          });
          continue;
        }
        if (canonQuery && company.canonicalOldName === canonQuery) {
          recordCandidate({
            company,
            priority: 3,
            matchType: 'exact-old-name',
            matchedField: 'oldName',
            score: 860,
            matchLabel: 'Exact previous name',
          });
          continue;
        }
      }

      // Priority 4: Partial matching (registered name, CIN fragments, partial previous name)
      if (isSingleCharQuery) {
        if (company.normalizedName.startsWith(normQuery)) {
          recordCandidate({
            company,
            priority: 4,
            matchType: 'partial-name',
            matchedField: 'name',
            score: 760,
            matchLabel: 'Starts with query',
          });
        }
        continue;
      }

      const nameStart =
        (normQuery.length >= 2 && company.normalizedName.startsWith(normQuery)) ||
        (canonQuery.length >= 2 && company.canonicalName.startsWith(canonQuery));

      if (nameStart) {
        recordCandidate({
          company,
          priority: 4,
          matchType: 'partial-name',
          matchedField: 'name',
          score: 810 - Math.min(25, company.normalizedName.length * 0.2),
          matchLabel: 'Partial name match',
        });
        continue;
      }

      const activeTokens =
        distinctiveTokens.length > 0 ? distinctiveTokens : queryTokens;

      const wordPrefixHit =
        activeTokens.length > 0 &&
        (matchesAllWordPrefixes(company.canonicalName, activeTokens) ||
          matchesAllWordPrefixes(company.normalizedName, activeTokens));

      if (wordPrefixHit) {
        // When the query also contains generic suffixes (e.g. "Private Limited"),
        // verify full canonical tokens if the query has >= 2 words and is not purely generic.
        const fullCheck =
          distinctiveTokens.length > 0
            ? matchesAllWordPrefixes(company.canonicalName, distinctiveTokens)
            : true;
        if (fullCheck) {
          recordCandidate({
            company,
            priority: 4,
            matchType: 'partial-name',
            matchedField: 'name',
            score: 770 - Math.min(25, company.canonicalName.length * 0.2),
            matchLabel: 'Partial name match',
          });
          continue;
        }
      }

      const substringHit =
        (normQuery.length >= 2 && company.normalizedName.includes(normQuery)) ||
        (canonQuery.length >= 2 && company.canonicalName.includes(canonQuery)) ||
        (distinctiveTokens.length > 0 &&
          distinctiveTokens.every((t) => t.length >= 3) &&
          matchesAllTokens(company.canonicalName, distinctiveTokens));

      if (substringHit) {
        recordCandidate({
          company,
          priority: 4,
          matchType: 'partial-name',
          matchedField: 'name',
          score: 730 - Math.min(25, company.canonicalName.length * 0.2),
          matchLabel: 'Partial name match',
        });
        continue;
      }

      // Partial CIN match (handles partial CIN strings or 6-digit registration suffix)
      if (isCinLike && company.normalizedCin.includes(normCinQuery)) {
        const startsWithCin = company.normalizedCin.startsWith(normCinQuery);
        recordCandidate({
          company,
          priority: 4,
          matchType: 'partial-cin',
          matchedField: 'companyNumber',
          score: startsWithCin ? 795 : 715,
          matchLabel: 'Partial CIN match',
        });
        continue;
      }

      // Partial Previous Name match
      if (company.oldName && normQuery.length >= 2) {
        const oldNameStart =
          company.normalizedOldName.startsWith(normQuery) ||
          company.canonicalOldName.startsWith(canonQuery);
        const oldWordPrefix =
          activeTokens.length > 0 &&
          matchesAllWordPrefixes(company.canonicalOldName, activeTokens);
        const oldSubstring =
          company.normalizedOldName.includes(normQuery) ||
          company.canonicalOldName.includes(canonQuery) ||
          (distinctiveTokens.length > 0 &&
            distinctiveTokens.every((t) => t.length >= 3) &&
            matchesAllTokens(company.canonicalOldName, distinctiveTokens));

        if (oldNameStart || oldWordPrefix || oldSubstring) {
          recordCandidate({
            company,
            priority: 4,
            matchType: 'partial-old-name',
            matchedField: 'oldName',
            score: oldNameStart ? 690 : oldWordPrefix ? 670 : 650,
            matchLabel: 'Previous name match',
          });
        }
      }
    }

    // Priority 5 & 6: Fuzzy matching via Fuse.js for spelling mistakes
    if (!isSingleCharQuery && normQuery.length >= 3 && !isCinLike) {
      const fuzzyThreshold = options.fuzzyThreshold ?? DEFAULT_FUZZY_THRESHOLD;
      const fuseSearchTerm = distinctiveQuery.length >= 3 ? distinctiveQuery : canonQuery;
      const useDistinctiveFuse = distinctiveQuery.length >= 3;

      const nameFuseResults = useDistinctiveFuse
        ? this.distinctiveNameFuse.search(fuseSearchTerm)
        : this.nameFuse.search(fuseSearchTerm);

      for (const hit of nameFuseResults) {
        const fuseScore = hit.score ?? 1;
        if (fuseScore > fuzzyThreshold) continue;

        const company = hit.item.record;
        if (resultsById.has(company.id)) continue;

        // Guard against matching on a tiny fragment inside an unrelated multi-word query
        if (
          distinctiveTokens.length >= 2 &&
          fuseScore > 0.32 &&
          !distinctiveTokens.some((tok) =>
            hasWordPrefix(hit.item.distinctiveName, tok.slice(0, 1))
          )
        ) {
          continue;
        }

        const normalizedScore = 580 + (1 - fuseScore) * 100;
        const matchPriority: MatchPriority = 5;
        recordCandidate({
          company,
          priority: matchPriority,
          matchType: 'fuzzy-name',
          matchedField: 'name',
          score: normalizedScore,
          matchLabel: 'Fuzzy spelling match',
        });
      }

      const oldFuseResults = useDistinctiveFuse
        ? this.distinctiveOldNameFuse.search(fuseSearchTerm)
        : this.oldNameFuse.search(fuseSearchTerm);

      for (const hit of oldFuseResults) {
        const fuseScore = hit.score ?? 1;
        if (fuseScore > fuzzyThreshold) continue;

        const company = hit.item.record;
        if (resultsById.has(company.id)) continue;

        if (
          distinctiveTokens.length >= 2 &&
          fuseScore > 0.32 &&
          !distinctiveTokens.some((tok) =>
            hasWordPrefix(hit.item.distinctiveOldName, tok.slice(0, 1))
          )
        ) {
          continue;
        }

        const normalizedScore = 480 + (1 - fuseScore) * 100;
        const matchPriority: MatchPriority = 6;
        const matchType: MatchType = 'fuzzy-old-name';
        recordCandidate({
          company,
          priority: matchPriority,
          matchType,
          matchedField: 'oldName',
          score: normalizedScore,
          matchLabel: 'Previous name fuzzy match',
        });
      }
    }

    const sorted = Array.from(resultsById.values()).sort(compareMatches);
    return options.maxResults ? sorted.slice(0, options.maxResults) : sorted;
  }

  /**
   * Generates up to `limit` real-CSV search suggestions for autocomplete.
   */
  getSuggestions(
    rawQuery: string,
    filters: SearchFiltersState = { state: '', status: '' },
    limit = 6
  ): SearchSuggestion[] {
    const trimmed = rawQuery.trim();
    if (trimmed.length < 2) {
      return [];
    }

    const matches = this.search(trimmed, filters, { maxResults: limit });
    return matches.map((match) => ({
      id: match.company.id,
      company: match.company,
      queryText:
        match.matchedField === 'companyNumber'
          ? match.company.companyNumber
          : match.company.name,
      matchType: match.matchType,
      matchedField: match.matchedField,
      matchLabel: match.matchLabel,
    }));
  }
}
