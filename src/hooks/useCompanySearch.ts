import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CompanySearchEngine } from '@/lib/searchEngine';
import { loadCompanyDataset } from '@/services/companyDataService';
import type {
  CompanyDataset,
  CompanyRecord,
  SearchFiltersState,
  SearchResultItem,
  SearchSuggestion,
} from '@/types/company';

interface UseCompanySearchOptions {
  csvUrl?: string;
  debounceMs?: number;
  syncUrl?: boolean;
}

function readUrlState(): {
  query: string;
  filters: SearchFiltersState;
  browse: boolean;
} {
  if (typeof window === 'undefined') {
    return { query: '', filters: { state: '', status: '' }, browse: false };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    query: params.get('q') ?? '',
    filters: {
      state: params.get('state') ?? '',
      status: params.get('status') ?? '',
    },
    browse: params.get('browse') === 'all',
  };
}

function syncUrlState(
  query: string,
  filters: SearchFiltersState,
  browseAll: boolean,
  mode: 'push' | 'replace'
): void {
  if (typeof window === 'undefined') return;
  const currentParams = new URLSearchParams(window.location.search);
  const trimmed = query.trim();
  const nextBrowse =
    browseAll && !trimmed && !filters.state && !filters.status ? 'all' : '';

  if (
    (currentParams.get('q') ?? '') === trimmed &&
    (currentParams.get('state') ?? '') === filters.state &&
    (currentParams.get('status') ?? '') === filters.status &&
    (currentParams.get('browse') ?? '') === nextBrowse
  ) {
    return;
  }

  const params = new URLSearchParams();
  if (trimmed) params.set('q', trimmed);
  if (filters.state) params.set('state', filters.state);
  if (filters.status) params.set('status', filters.status);
  if (nextBrowse) params.set('browse', nextBrowse);

  const search = params.toString();
  const nextUrl = `${window.location.pathname}${search ? `?${search}` : ''}${window.location.hash}`;

  if (mode === 'push') {
    window.history.pushState(null, '', nextUrl);
  } else {
    window.history.replaceState(null, '', nextUrl);
  }
}

export function useCompanySearch(options: UseCompanySearchOptions = {}) {
  const { csvUrl, debounceMs = 60, syncUrl = true } = options;

  const initial = useMemo(
    () =>
      syncUrl
        ? readUrlState()
        : { query: '', filters: { state: '', status: '' }, browse: false },
    [syncUrl]
  );

  const [dataset, setDataset] = useState<CompanyDataset | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [inputValue, setInputValue] = useState<string>(initial.query);
  const [committedQuery, setCommittedQuery] = useState<string>(initial.query);
  const [filters, setFilters] = useState<SearchFiltersState>(initial.filters);
  const [browseAll, setBrowseAll] = useState<boolean>(initial.browse);
  const [selectedCompany, setSelectedCompany] = useState<CompanyRecord | null>(
    null
  );

  const debounceRef = useRef<number | null>(null);
  const historyModeRef = useRef<'push' | 'replace'>('replace');

  const fetchDataset = useCallback(
    async (forceRefresh = false) => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const loaded = await loadCompanyDataset(csvUrl, { forceRefresh });
        setDataset(loaded);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : 'Unable to load the company registry dataset.';
        setLoadError(message);
        setDataset(null);
      } finally {
        setIsLoading(false);
      }
    },
    [csvUrl]
  );

  useEffect(() => {
    void fetchDataset(false);
  }, [fetchDataset]);

  useEffect(() => {
    if (!syncUrl) return;
    const handlePopState = () => {
      const next = readUrlState();
      setInputValue(next.query);
      setCommittedQuery(next.query);
      setFilters(next.filters);
      setBrowseAll(next.browse);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [syncUrl]);

  useEffect(() => {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
    }

    if (debounceMs <= 0) {
      historyModeRef.current = 'replace';
      setCommittedQuery(inputValue);
      return;
    }

    debounceRef.current = window.setTimeout(() => {
      historyModeRef.current = 'replace';
      setCommittedQuery(inputValue);
      debounceRef.current = null;
    }, debounceMs);

    return () => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, [inputValue, debounceMs]);

  useEffect(() => {
    if (!syncUrl) return;
    syncUrlState(committedQuery, filters, browseAll, historyModeRef.current);
    historyModeRef.current = 'replace';
  }, [committedQuery, filters, browseAll, syncUrl]);

  const searchEngine = useMemo(() => {
    if (!dataset) return null;
    return new CompanySearchEngine(dataset.records);
  }, [dataset]);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.state) count += 1;
    if (filters.status) count += 1;
    return count;
  }, [filters]);

  const hasSearchOrFilters = useMemo(() => {
    return (
      committedQuery.trim().length > 0 || activeFilterCount > 0 || browseAll
    );
  }, [committedQuery, activeFilterCount, browseAll]);

  const { results, suggestions, searchError } = useMemo<{
    results: SearchResultItem[];
    suggestions: SearchSuggestion[];
    searchError: string | null;
  }>(() => {
    if (!searchEngine || !dataset) {
      return { results: [], suggestions: [], searchError: null };
    }
    try {
      let nextResults: SearchResultItem[] = [];
      if (committedQuery.trim().length > 0 || activeFilterCount > 0) {
        nextResults = searchEngine.search(committedQuery, filters);
      } else if (browseAll) {
        nextResults = dataset.records.map((company) => ({
          company,
          priority: 2,
          matchType: 'exact-name',
          matchedField: 'name',
          score: 900,
          matchLabel: 'Registry directory',
        }));
      }

      const nextSuggestions =
        inputValue.trim().length >= 2
          ? searchEngine.getSuggestions(inputValue, filters, 6)
          : [];

      return {
        results: nextResults,
        suggestions: nextSuggestions,
        searchError: null,
      };
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'An unexpected search error occurred.';
      return { results: [], suggestions: [], searchError: msg };
    }
  }, [
    searchEngine,
    dataset,
    committedQuery,
    activeFilterCount,
    browseAll,
    filters,
    inputValue,
  ]);

  const submitQueryNow = useCallback(
    (value?: string) => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
        debounceRef.current = null;
      }
      const target = value !== undefined ? value : inputValue;
      historyModeRef.current = 'push';
      if (value !== undefined) {
        setInputValue(value);
      }
      setCommittedQuery(target);
    },
    [inputValue]
  );

  const clearQuery = useCallback(() => {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    historyModeRef.current = 'push';
    setInputValue('');
    setCommittedQuery('');
  }, []);

  const setStateFilter = useCallback((nextState: string) => {
    historyModeRef.current = 'push';
    setFilters((prev) => ({
      ...prev,
      state: nextState === 'all' ? '' : nextState,
    }));
  }, []);

  const setStatusFilter = useCallback(
    (nextStatus: string, options?: { browseOnAll?: boolean }) => {
      historyModeRef.current = 'push';
      const resolved = nextStatus === 'all' ? '' : nextStatus;
      setFilters((prev) => ({
        ...prev,
        status: resolved,
      }));
      if (nextStatus === 'all' && options?.browseOnAll) {
        setBrowseAll(true);
      }
    },
    []
  );

  const startBrowseAll = useCallback(() => {
    historyModeRef.current = 'push';
    setBrowseAll(true);
  }, []);

  const clearAllFilters = useCallback(() => {
    historyModeRef.current = 'push';
    setFilters({ state: '', status: '' });
    setBrowseAll(false);
  }, []);

  const clearSearchAndFilters = useCallback(() => {
    if (debounceRef.current !== null) {
      window.clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    historyModeRef.current = 'push';
    setInputValue('');
    setCommittedQuery('');
    setFilters({ state: '', status: '' });
    setBrowseAll(false);
  }, []);

  const retryLoad = useCallback(() => {
    void fetchDataset(true);
  }, [fetchDataset]);

  return {
    dataset,
    isLoading,
    loadError,
    searchError,
    inputValue,
    setInputValue,
    committedQuery,
    filters,
    browseAll,
    activeFilterCount,
    hasSearchOrFilters,
    results,
    suggestions,
    selectedCompany,
    setSelectedCompany,
    submitQueryNow,
    clearQuery,
    setStateFilter,
    setStatusFilter,
    startBrowseAll,
    clearAllFilters,
    clearSearchAndFilters,
    retryLoad,
  };
}
