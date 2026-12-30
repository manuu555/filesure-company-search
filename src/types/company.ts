export interface RawCompanyCsvRow {
  company_number?: string;
  name?: string;
  old_name?: string;
  state?: string;
  incorporated?: string;
  status?: string;
  paid_up_capital_inr?: string;
}

export interface CompanyRecord {
  id: string;
  companyNumber: string;
  normalizedCin: string;
  name: string;
  normalizedName: string;
  canonicalName: string;
  oldName: string | null;
  normalizedOldName: string;
  canonicalOldName: string;
  state: string;
  incorporated: string | null;
  status: string;
  paidUpCapitalInr: number | null;
}

export type MatchPriority = 1 | 2 | 3 | 4 | 5 | 6;

export type MatchType =
  | 'exact-cin'
  | 'exact-name'
  | 'exact-old-name'
  | 'partial-name'
  | 'partial-cin'
  | 'partial-old-name'
  | 'fuzzy-name'
  | 'fuzzy-old-name';

export type MatchedField = 'companyNumber' | 'name' | 'oldName';

export interface SearchResultItem {
  company: CompanyRecord;
  priority: MatchPriority;
  matchType: MatchType;
  matchedField: MatchedField;
  score: number;
  matchLabel: string;
}

export interface SearchSuggestion {
  id: string;
  company: CompanyRecord;
  queryText: string;
  matchType: MatchType;
  matchedField: MatchedField;
  matchLabel: string;
}

export interface SearchFiltersState {
  state: string;
  status: string;
}

export interface CsvParseStats {
  totalRowsRead: number;
  validRecords: number;
  skippedRows: number;
  duplicateCinRows: number;
  missingFieldCounts: Record<string, number>;
}

export interface CompanyDataset {
  records: CompanyRecord[];
  states: string[];
  statuses: string[];
  availableColumns: string[];
  stats: CsvParseStats;
}

export interface SearchOptions {
  fuzzyThreshold?: number;
  maxResults?: number;
}
