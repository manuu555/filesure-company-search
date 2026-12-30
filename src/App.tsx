import { useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'framer-motion';
import {
  ArrowUpDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Search,
  Table2,
} from 'lucide-react';
import { CompanyCard } from '@/components/companies/CompanyCard';
import { CompanyDetailsDrawer } from '@/components/companies/CompanyDetailsDrawer';
import { CompanyTable } from '@/components/companies/CompanyTable';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { ActiveFilters } from '@/components/search/ActiveFilters';
import { SearchBar } from '@/components/search/SearchBar';
import { SearchFilters } from '@/components/search/SearchFilters';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { NoResults } from '@/components/states/NoResults';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useCompanySearch } from '@/hooks/useCompanySearch';
import { useTheme } from '@/hooks/useTheme';
import { formatCount } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { SearchSuggestion } from '@/types/company';

type SortOption =
  | 'relevance'
  | 'name-asc'
  | 'capital-desc'
  | 'incorporated-desc';

const PAGE_SIZE = 24;
const DIRECT_SHOW_LIMIT = 100;

export function App() {
  const { theme, toggleTheme } = useTheme();

  const {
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
  } = useCompanySearch();

  const searchInputRef = useRef<HTMLInputElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showAllResults, setShowAllResults] = useState(false);
  const [desktopView, setDesktopView] = useState<'table' | 'cards'>('table');
  const [sortBy, setSortBy] = useState<SortOption>('relevance');
  const [manualOverview, setManualOverview] = useState(false);

  const { statusCounts, oldNameCount } = useMemo(() => {
    const counts: Record<string, number> = {};
    let oldCount = 0;
    if (dataset) {
      for (const r of dataset.records) {
        counts[r.status] = (counts[r.status] ?? 0) + 1;
        if (r.oldName) oldCount += 1;
      }
    }
    return { statusCounts: counts, oldNameCount: oldCount };
  }, [dataset]);

  useEffect(() => {
    setShowAllResults(false);
    setCurrentPage(1);
    setManualOverview(false);
  }, [committedQuery, filters, browseAll, sortBy]);

  useEffect(() => {
    if (committedQuery.trim()) {
      setSortBy('relevance');
    }
  }, [committedQuery]);

  const showOverview = !hasSearchOrFilters || manualOverview;
  const activeNavSection = showOverview ? 'overview' : 'search';

  useEffect(() => {
    const handleGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      if (
        event.key === '/' &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        const target = event.target as HTMLElement | null;
        const tag = target?.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target?.isContentEditable
        ) {
          return;
        }
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  const focusSearchBar = () => {
    setManualOverview(false);
    const searchSection = document.getElementById('registry-console');
    searchSection?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
  };

  const navigateToOverview = () => {
    setManualOverview(true);
    window.setTimeout(() => {
      document
        .getElementById('registry-overview')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSelectSuggestion = (suggestion: SearchSuggestion) => {
    setManualOverview(false);
    submitQueryNow(suggestion.queryText);
  };

  const sortedResults = useMemo(() => {
    if (sortBy === 'relevance') return results;
    const copy = [...results];
    if (sortBy === 'name-asc') {
      copy.sort((a, b) => a.company.name.localeCompare(b.company.name));
    } else if (sortBy === 'capital-desc') {
      copy.sort(
        (a, b) =>
          (b.company.paidUpCapitalInr ?? -1) - (a.company.paidUpCapitalInr ?? -1)
      );
    } else if (sortBy === 'incorporated-desc') {
      copy.sort((a, b) =>
        (b.company.incorporated || '').localeCompare(
          a.company.incorporated || ''
        )
      );
    }
    return copy;
  }, [results, sortBy]);

  const needsPagination =
    sortedResults.length > DIRECT_SHOW_LIMIT && !showAllResults;
  const totalPages = Math.max(1, Math.ceil(sortedResults.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const visibleResults = needsPagination
    ? sortedResults.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)
    : sortedResults;

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="top"
        className="app-morphic-canvas flex min-h-dvh flex-col"
      >
        <Header
          theme={theme}
          activeSection={activeNavSection}
          onToggleTheme={toggleTheme}
          onNavigateSearch={focusSearchBar}
          onNavigateOverview={navigateToOverview}
        />

        {/* Radiant Azure Sky Frame with pure liquid morphic light waves */}
        <div className="mx-auto w-full max-w-6xl px-3 pt-3 sm:px-6 sm:pt-4 lg:px-8">
          <section
            id="company-search"
            aria-labelledby="hero-heading"
            className="hero-command-surface relative overflow-hidden rounded-[24px] px-4 pb-24 pt-7 shadow-[var(--shadow-md)] sm:rounded-[30px] sm:px-8 sm:pb-28 sm:pt-10"
          >
            <div
              className="hero-silk-wave pointer-events-none absolute inset-0"
              aria-hidden="true"
            />

            <motion.div
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 mx-auto max-w-2xl text-center"
            >
              <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-hero-border)] bg-[var(--color-hero-surface)] p-1 pr-3 text-xs font-medium text-[var(--color-hero-text)] backdrop-blur-xs">
                <span className="rounded-full bg-[var(--color-surface)] px-2.5 py-0.5 font-semibold text-[var(--color-primary)]">
                  Corporate Registry
                </span>
                <span>
                  {dataset
                    ? `${formatCount(dataset.records.length)} verified companies`
                    : 'Live company intelligence'}
                </span>
              </div>

              <h1
                id="hero-heading"
                className="mt-4 text-3xl font-bold tracking-[-0.03em] text-[var(--color-hero-text)] sm:text-5xl sm:leading-[1.08]"
              >
                Find any Indian company.
              </h1>

              <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-[var(--color-hero-muted)] sm:text-lg">
                Search registered companies, previous names and company identification numbers in one place.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setManualOverview(false);
                    startBrowseAll();
                  }}
                  className="inline-flex h-11 cursor-pointer items-center gap-2.5 whitespace-nowrap rounded-full bg-[var(--color-surface)] pl-5 pr-1.5 text-sm font-semibold text-[var(--color-text)] shadow-[var(--shadow-sm)] transition-[transform,box-shadow] duration-[120ms] hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]"
                >
                  <span>Browse all records</span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary)] text-[var(--color-on-primary)]">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={focusSearchBar}
                  className="inline-flex h-11 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-[var(--color-hero-border)] bg-[var(--color-hero-surface)] px-5 text-sm font-medium text-[var(--color-hero-text)] backdrop-blur-xs transition-[background-color] duration-[120ms] hover:bg-[var(--color-surface)]/25"
                >
                  <Search className="h-4 w-4" aria-hidden="true" />
                  <span>Jump to search</span>
                </button>
              </div>
            </motion.div>
          </section>
        </div>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6 lg:px-8">
          {/* Elevated Frosted Glass Command Window rising out of Hero */}
          <div
            id="registry-console"
            className="relative z-20 -mt-16 space-y-3 sm:-mt-20"
          >
            <div className="glass-panel rounded-[24px] p-3.5 sm:p-5">
              {/* Top Console Bar matching Finseer's inner dashboard header */}
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)]/75 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-[var(--font-display)] text-sm font-bold tracking-tight text-[var(--color-navy)]">
                    Registry Search Console
                  </span>
                  <span className="glass-inset hidden rounded-full px-2.5 py-0.5 text-xs font-medium text-[var(--color-text-secondary)] sm:inline-flex">
                    CIN &amp; Name Index
                  </span>
                </div>

                {dataset && (
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    <span className="glass-inset tabular-nums rounded-full px-2.5 py-0.5 font-medium text-[var(--color-accent-text)]">
                      {formatCount(dataset.records.length)} companies
                    </span>
                    <span className="glass-inset tabular-nums rounded-full px-2.5 py-0.5 font-medium text-[var(--color-text-secondary)]">
                      {formatCount(dataset.states.length)} states
                    </span>
                    <span className="tabular-nums rounded-full border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] px-2.5 py-0.5 font-medium text-[var(--color-warning-text)]">
                      {formatCount(oldNameCount)} previous names
                    </span>
                  </div>
                )}
              </div>

              <SearchBar
                inputRef={searchInputRef}
                value={inputValue}
                suggestions={suggestions}
                hasActiveFilters={activeFilterCount > 0}
                disabled={isLoading || Boolean(loadError)}
                onChange={(nextVal) => {
                  setManualOverview(false);
                  setInputValue(nextVal);
                }}
                onSubmit={(val) => {
                  setManualOverview(false);
                  submitQueryNow(val);
                }}
                onClear={() => {
                  setManualOverview(false);
                  clearQuery();
                }}
                onSelectSuggestion={handleSelectSuggestion}
              />
            </div>

            {dataset && (
              <SearchFilters
                states={dataset.states}
                statuses={dataset.statuses}
                statusCounts={statusCounts}
                totalRecords={dataset.records.length}
                filters={filters}
                browseAll={browseAll}
                activeFilterCount={activeFilterCount}
                disabled={isLoading}
                onStateChange={(state) => {
                  setManualOverview(false);
                  setStateFilter(state);
                }}
                onStatusChange={(status, opts) => {
                  setManualOverview(false);
                  setStatusFilter(status, opts);
                }}
                onClearFilters={() => {
                  setManualOverview(false);
                  clearAllFilters();
                }}
              />
            )}
          </div>

          {/* Main Results & Interactive Registry States */}
          <section
            aria-label="Search results"
            className="mt-6 space-y-4 sm:mt-7"
          >
            {isLoading && <LoadingState />}

            {!isLoading && loadError && (
              <ErrorState
                title="Unable to load company registry"
                message={loadError}
                onRetry={retryLoad}
              />
            )}

            {!isLoading && !loadError && searchError && (
              <ErrorState
                title="Search execution failed"
                message={searchError}
                onRetry={clearSearchAndFilters}
              />
            )}

            {!isLoading && !loadError && !searchError && dataset && (
              <motion.div
                key={showOverview ? 'overview' : 'results'}
                initial={{ opacity: 0.9, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              >
                {showOverview ? (
                  <EmptyState
                    dataset={dataset}
                    activeResultCount={
                      hasSearchOrFilters ? sortedResults.length : undefined
                    }
                    onResumeResults={
                      hasSearchOrFilters
                        ? () => setManualOverview(false)
                        : undefined
                    }
                    onSelectStatus={(status) => {
                      setManualOverview(false);
                      setStatusFilter(status);
                    }}
                    onSelectState={(state) => {
                      setManualOverview(false);
                      setStateFilter(state);
                    }}
                    onBrowseAll={() => {
                      setManualOverview(false);
                      startBrowseAll();
                    }}
                    onTrySample={(sampleQuery) => {
                      setManualOverview(false);
                      submitQueryNow(sampleQuery);
                    }}
                  />
                ) : (
                  <>
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                      <div className="min-w-0 flex-1">
                        {browseAll &&
                        !committedQuery.trim() &&
                        activeFilterCount === 0 ? (
                          <div className="flex flex-wrap items-center gap-2 text-sm">
                            <span
                              role="status"
                              aria-live="polite"
                              className="tabular-nums font-semibold text-[var(--color-text)]"
                            >
                              Showing all {formatCount(sortedResults.length)} companies
                            </span>
                            <span className="text-xs text-[var(--color-text-secondary)]">
                              across {formatCount(dataset.states.length)} Indian states
                            </span>
                            <button
                              type="button"
                              onClick={clearAllFilters}
                              className="inline-flex h-7 cursor-pointer items-center whitespace-nowrap rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 text-xs font-medium text-[var(--color-text-secondary)] transition-[background-color,color] duration-[120ms] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
                            >
                              Back to overview
                            </button>
                          </div>
                        ) : (
                          <ActiveFilters
                            query={committedQuery}
                            filters={filters}
                            resultCount={sortedResults.length}
                            totalDatasetCount={dataset.records.length}
                            onClearQuery={clearQuery}
                            onClearState={() => setStateFilter('all')}
                            onClearStatus={() => setStatusFilter('all')}
                            onClearAll={clearSearchAndFilters}
                          />
                        )}
                      </div>

                      {sortedResults.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                          {sortedResults.length > 1 && (
                            <div className="w-44 sm:w-48">
                              <Select
                                value={sortBy}
                                onValueChange={(v) => setSortBy(v as SortOption)}
                              >
                                <SelectTrigger
                                  aria-label="Sort results"
                                  className="h-10 rounded-full text-xs font-medium"
                                >
                                  <span className="flex items-center gap-1.5 truncate">
                                    <ArrowUpDown
                                      className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]"
                                      aria-hidden="true"
                                    />
                                    <SelectValue placeholder="Sort results" />
                                  </span>
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="relevance">
                                    Sort: Relevance
                                  </SelectItem>
                                  <SelectItem value="name-asc">
                                    Name: A to Z
                                  </SelectItem>
                                  <SelectItem value="capital-desc">
                                    Capital: High to Low
                                  </SelectItem>
                                  <SelectItem value="incorporated-desc">
                                    Incorporated: Newest
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          )}

                          <div
                            role="group"
                            aria-label="Results layout toggle"
                            className="glass-inset hidden shrink-0 items-center gap-1 rounded-full p-1 shadow-[var(--shadow-xs)] md:inline-flex"
                          >
                            <button
                              type="button"
                              aria-pressed={desktopView === 'table'}
                              onClick={() => setDesktopView('table')}
                              className={cn(
                                'relative inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-[color] duration-[120ms]',
                                desktopView === 'table'
                                  ? 'text-[var(--color-accent-text)]'
                                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
                              )}
                            >
                              {desktopView === 'table' && (
                                <motion.span
                                  layoutId="results-view-pill"
                                  transition={{
                                    duration: 0.16,
                                    ease: [0.22, 1, 0.36, 1],
                                  }}
                                  className="absolute inset-0 rounded-full bg-[var(--color-accent-bg)]"
                                />
                              )}
                              <Table2
                                className="relative z-10 h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span className="relative z-10">Table</span>
                            </button>

                            <button
                              type="button"
                              aria-pressed={desktopView === 'cards'}
                              onClick={() => setDesktopView('cards')}
                              className={cn(
                                'relative inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium transition-[color] duration-[120ms]',
                                desktopView === 'cards'
                                  ? 'text-[var(--color-accent-text)]'
                                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
                              )}
                            >
                              {desktopView === 'cards' && (
                                <motion.span
                                  layoutId="results-view-pill"
                                  transition={{
                                    duration: 0.16,
                                    ease: [0.22, 1, 0.36, 1],
                                  }}
                                  className="absolute inset-0 rounded-full bg-[var(--color-accent-bg)]"
                                />
                              )}
                              <LayoutGrid
                                className="relative z-10 h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span className="relative z-10">Cards</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>

                    {sortedResults.length === 0 ? (
                      <NoResults
                        query={committedQuery}
                        filters={filters}
                        onClearAll={clearSearchAndFilters}
                      />
                    ) : (
                      <div className="space-y-4">
                        {desktopView === 'table' ? (
                          <>
                            <CompanyTable
                              results={visibleResults}
                              availableColumns={dataset.availableColumns}
                              query={committedQuery}
                              onSelectCompany={setSelectedCompany}
                            />

                            <div className="grid grid-cols-1 gap-3 md:hidden">
                              {visibleResults.map((item) => (
                                <CompanyCard
                                  key={item.company.id}
                                  item={item}
                                  query={committedQuery}
                                  onSelect={setSelectedCompany}
                                />
                              ))}
                            </div>
                          </>
                        ) : (
                          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                            {visibleResults.map((item) => (
                              <CompanyCard
                                key={item.company.id}
                                item={item}
                                query={committedQuery}
                                onSelect={setSelectedCompany}
                              />
                            ))}
                          </div>
                        )}

                        {sortedResults.length > DIRECT_SHOW_LIMIT && (
                          <div className="glass-panel flex flex-col items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm sm:flex-row">
                            <span className="tabular-nums text-[var(--color-text-secondary)]">
                              {showAllResults
                                ? `Showing all ${formatCount(sortedResults.length)} matching companies`
                                : `Page ${safePage} of ${totalPages} (${formatCount(visibleResults.length)} shown of ${formatCount(sortedResults.length)})`}
                            </span>

                            <div className="flex flex-wrap items-center gap-2">
                              {!showAllResults && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={safePage <= 1}
                                    onClick={() =>
                                      setCurrentPage((p) => Math.max(1, p - 1))
                                    }
                                    className="rounded-full"
                                  >
                                    <ChevronLeft
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                    <span>Previous</span>
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={safePage >= totalPages}
                                    onClick={() =>
                                      setCurrentPage((p) =>
                                        Math.min(totalPages, p + 1)
                                      )
                                    }
                                    className="rounded-full"
                                  >
                                    <span>Next</span>
                                    <ChevronRight
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                  </Button>
                                </>
                              )}

                              <Button
                                variant="subtle"
                                size="sm"
                                onClick={() =>
                                  setShowAllResults((prev) => !prev)
                                }
                                className="rounded-full"
                              >
                                {showAllResults
                                  ? `Paginate (${PAGE_SIZE} per page)`
                                  : `Show all ${formatCount(sortedResults.length)}`}
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </>
                )}
              </motion.div>
            )}
          </section>
        </main>

        <Footer
          dataset={dataset}
          oldNameCount={oldNameCount}
          statusCounts={statusCounts}
          onNavigateSearch={focusSearchBar}
          onNavigateOverview={navigateToOverview}
          onBrowseAll={() => {
            setManualOverview(false);
            startBrowseAll();
            document
              .getElementById('registry-console')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          onSelectStatus={(status) => {
            setManualOverview(false);
            setStatusFilter(status);
            document
              .getElementById('registry-console')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
          onTrySample={(sampleQuery) => {
            setManualOverview(false);
            submitQueryNow(sampleQuery);
            document
              .getElementById('registry-console')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }}
        />

        <CompanyDetailsDrawer
          company={selectedCompany}
          availableColumns={dataset?.availableColumns ?? []}
          onClose={() => setSelectedCompany(null)}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
