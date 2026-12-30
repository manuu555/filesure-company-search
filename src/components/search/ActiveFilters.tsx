import { X } from 'lucide-react';
import { formatCount } from '@/lib/format';
import type { SearchFiltersState } from '@/types/company';

interface ActiveFiltersProps {
  query: string;
  filters: SearchFiltersState;
  resultCount: number;
  totalDatasetCount: number;
  onClearQuery: () => void;
  onClearState: () => void;
  onClearStatus: () => void;
  onClearAll: () => void;
}

export function ActiveFilters({
  query,
  filters,
  resultCount,
  totalDatasetCount,
  onClearQuery,
  onClearState,
  onClearStatus,
  onClearAll,
}: ActiveFiltersProps) {
  const trimmedQuery = query.trim();
  const hasState = Boolean(filters.state);
  const hasStatus = Boolean(filters.status);
  const hasAnything = Boolean(trimmedQuery || hasState || hasStatus);

  if (!hasAnything) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span
          role="status"
          aria-live="polite"
          className="tabular-nums font-semibold text-[var(--color-text)]"
        >
          {formatCount(resultCount)}{' '}
          {resultCount === 1 ? 'matching company' : 'matching companies'}
        </span>
        <span className="text-xs text-[var(--color-text-secondary)] tabular-nums">
          out of {formatCount(totalDatasetCount)} records
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {trimmedQuery && (
          <button
            type="button"
            onClick={onClearQuery}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-2.5 text-xs font-medium text-[var(--color-text)] transition-[background-color] duration-[120ms] hover:bg-[var(--color-surface-subtle)]"
          >
            <span className="max-w-[14rem] truncate">
              Query: &ldquo;{trimmedQuery}&rdquo;
            </span>
            <X className="h-3.5 w-3.5 text-[var(--color-text-secondary)]" aria-hidden="true" />
          </button>
        )}

        {hasState && (
          <button
            type="button"
            onClick={onClearState}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-accent-border)] bg-[var(--color-accent-bg)] px-2.5 text-xs font-medium text-[var(--color-accent-text)] transition-[background-color] duration-[120ms] hover:bg-[var(--color-highlight-bg)]"
          >
            <span>State: {filters.state}</span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}

        {hasStatus && (
          <button
            type="button"
            onClick={onClearStatus}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--color-accent-border)] bg-[var(--color-accent-bg)] px-2.5 text-xs font-medium text-[var(--color-accent-text)] transition-[background-color] duration-[120ms] hover:bg-[var(--color-highlight-bg)]"
          >
            <span>Status: {filters.status}</span>
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}

        {trimmedQuery && (hasState || hasStatus) && (
          <button
            type="button"
            onClick={onClearAll}
            className="inline-flex h-8 cursor-pointer items-center whitespace-nowrap rounded-lg px-2 text-xs font-medium text-[var(--color-primary)] transition-[color] duration-[120ms] hover:text-[var(--color-primary-deep)]"
          >
            Clear search &amp; filters
          </button>
        )}
      </div>
    </div>
  );
}
