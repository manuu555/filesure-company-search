import { SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { SearchFiltersState } from '@/types/company';

interface NoResultsProps {
  query: string;
  filters: SearchFiltersState;
  onClearAll: () => void;
}

export function NoResults({ query, filters, onClearAll }: NoResultsProps) {
  const hasFilters = Boolean(filters.state || filters.status);
  const trimmed = query.trim();
  const displayQuery =
    trimmed.length > 64 ? `${trimmed.slice(0, 64)}…` : trimmed;

  return (
    <section
      aria-live="polite"
      className="glass-panel rounded-[22px] px-6 py-12 text-center sm:px-10"
    >
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-subtle)] text-[var(--color-text-secondary)]">
        <SearchX className="h-5 w-5" aria-hidden="true" />
      </div>

      <h2 className="mt-4 text-xl font-semibold tracking-tight text-[var(--color-text)]">
        No companies found.
      </h2>

      <p className="mx-auto mt-2 max-w-md break-words text-sm text-[var(--color-text-secondary)]">
        {trimmed ? (
          <>
            No matching companies for{' '}
            <span className="break-all font-medium text-[var(--color-text)]">
              &ldquo;{displayQuery}&rdquo;
            </span>
            {hasFilters ? ' with the selected filters.' : '.'}
          </>
        ) : (
          'No companies match the active filter combination.'
        )}
      </p>

      <ul className="mx-auto mt-5 max-w-sm space-y-1.5 text-left text-sm text-[var(--color-text-secondary)]">
        <li className="flex items-start gap-2">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]" aria-hidden="true" />
          <span>Check spelling in the company or previous name</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]" aria-hidden="true" />
          <span>Try a shorter company name</span>
        </li>
        <li className="flex items-start gap-2">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]" aria-hidden="true" />
          <span>Search using the 21-character CIN</span>
        </li>
        {hasFilters && (
          <li className="flex items-start gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]" aria-hidden="true" />
            <span>Remove one or more filters</span>
          </li>
        )}
      </ul>

      <div className="mt-6">
        <Button variant="outline" onClick={onClearAll}>
          Clear search and filters
        </Button>
      </div>
    </section>
  );
}
