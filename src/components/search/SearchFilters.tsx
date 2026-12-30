import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRightLeft,
  CheckCircle2,
  Filter,
  Layers,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { SearchFiltersState } from '@/types/company';

interface SearchFiltersProps {
  states: string[];
  statuses: string[];
  statusCounts: Record<string, number>;
  totalRecords: number;
  filters: SearchFiltersState;
  browseAll: boolean;
  activeFilterCount: number;
  disabled?: boolean;
  onStateChange: (state: string) => void;
  onStatusChange: (
    status: string,
    options?: { browseOnAll?: boolean }
  ) => void;
  onClearFilters: () => void;
}

function resolveStatusMeta(status: string) {
  const norm = status.trim().toLowerCase();
  if (norm === 'active') {
    return {
      icon: CheckCircle2,
      iconColor: 'text-[var(--color-success)]',
    };
  }
  if (norm === 'strike off' || norm === 'struck off') {
    return {
      icon: XCircle,
      iconColor: 'text-[var(--color-error)]',
    };
  }
  if (norm === 'under liquidation') {
    return {
      icon: AlertTriangle,
      iconColor: 'text-[var(--color-warning-text)]',
    };
  }
  return {
    icon: ArrowRightLeft,
    iconColor: 'text-[var(--color-indigo)]',
  };
}

export function SearchFilters({
  states,
  statuses,
  statusCounts,
  totalRecords,
  filters,
  browseAll,
  activeFilterCount,
  disabled = false,
  onStateChange,
  onStatusChange,
  onClearFilters,
}: SearchFiltersProps) {
  const activeStatus = filters.status || 'all';
  const isAllSelected =
    activeStatus === 'all' && (browseAll || Boolean(filters.state));

  return (
    <section
      aria-label="Filter companies"
      className="glass-panel rounded-[22px] p-3.5 sm:px-5 sm:py-4"
    >
      <div className="flex flex-col gap-3.5">
        {/* Top row: State & Status glass dropdowns + reset control */}
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="grid flex-1 grid-cols-2 gap-2.5 sm:gap-3 md:max-w-xl">
            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor="state-filter-trigger"
                className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]"
              >
                <Filter
                  className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>State</span>
              </label>
              <Select
                value={filters.state || 'all'}
                onValueChange={onStateChange}
                disabled={disabled}
              >
                <SelectTrigger
                  id="state-filter-trigger"
                  aria-label="Filter by state"
                >
                  <SelectValue placeholder="All states" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All states</SelectItem>
                  {states.map((stateName) => (
                    <SelectItem key={stateName} value={stateName}>
                      {stateName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="min-w-0 space-y-1.5">
              <label
                htmlFor="status-filter-trigger"
                className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]"
              >
                <span>Company status</span>
              </label>
              <Select
                value={activeStatus}
                onValueChange={(val) =>
                  onStatusChange(val, { browseOnAll: true })
                }
                disabled={disabled}
              >
                <SelectTrigger
                  id="status-filter-trigger"
                  aria-label="Filter by company status"
                >
                  <SelectValue placeholder="All statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All statuses</SelectItem>
                  {statuses.map((statusName) => (
                    <SelectItem key={statusName} value={statusName}>
                      {statusName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 md:justify-end">
            <span
              className={cn(
                'tabular-nums rounded-full px-3 py-1 text-xs font-medium',
                activeFilterCount > 0
                  ? 'border border-[var(--color-accent-border)] bg-[var(--color-accent-bg)] text-[var(--color-accent-text)]'
                  : 'glass-inset text-[var(--color-text-secondary)]'
              )}
            >
              {activeFilterCount === 0
                ? 'No active filters'
                : `${activeFilterCount} active ${activeFilterCount === 1 ? 'filter' : 'filters'}`}
            </span>

            <Button
              variant={
                activeFilterCount > 0 || browseAll ? 'subtle' : 'outline'
              }
              size="sm"
              disabled={disabled || (activeFilterCount === 0 && !browseAll)}
              onClick={onClearFilters}
              className="h-10 rounded-full"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear all filters</span>
            </Button>
          </div>
        </div>

        {/* High-Visibility Glassmorphic Quick Status Toggles */}
        <div
          role="group"
          aria-label="Quick status toggles"
          className="glass-inset flex flex-nowrap items-center gap-2 overflow-x-auto rounded-2xl px-3 py-2 sm:flex-wrap sm:overflow-visible"
        >
          <span className="mr-0.5 shrink-0 text-xs font-semibold text-[var(--color-text-secondary)]">
            Status:
          </span>

          <button
            type="button"
            disabled={disabled}
            aria-pressed={isAllSelected}
            onClick={() => onStatusChange('all', { browseOnAll: true })}
            className={cn(
              'relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-[transform,color,border-color,background-color,box-shadow] duration-[120ms] hover:-translate-y-px disabled:pointer-events-none disabled:opacity-55',
              isAllSelected
                ? 'text-[var(--color-surface)] shadow-[var(--shadow-sm)]'
                : 'glass-pill text-[var(--color-navy)] hover:border-[var(--color-primary)]/45 hover:bg-[var(--color-surface)]'
            )}
          >
            {isAllSelected && (
              <motion.span
                layoutId="active-status-pill"
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 rounded-full bg-[var(--color-ink-cta)] shadow-[var(--shadow-xs)]"
              />
            )}
            <Layers
              className={cn(
                'relative z-10 h-3.5 w-3.5',
                isAllSelected
                  ? 'text-[var(--color-surface)]'
                  : 'text-[var(--color-primary)]'
              )}
              aria-hidden="true"
            />
            <span className="relative z-10">All statuses</span>
            <span
              className={cn(
                'relative z-10 tabular-nums rounded-full px-2 py-0.5 text-[11px] font-semibold',
                isAllSelected
                  ? 'bg-[var(--color-surface)]/20 text-[var(--color-surface)]'
                  : 'bg-[var(--color-accent-bg)] text-[var(--color-accent-text)]'
              )}
            >
              {totalRecords}
            </span>
          </button>

          {statuses.map((statusName) => {
            const isSelected = activeStatus === statusName;
            const count = statusCounts[statusName] ?? 0;
            const { icon: StatusIcon, iconColor } = resolveStatusMeta(
              statusName
            );

            return (
              <button
                key={statusName}
                type="button"
                disabled={disabled}
                aria-pressed={isSelected}
                onClick={() =>
                  onStatusChange(isSelected ? 'all' : statusName, {
                    browseOnAll: isSelected,
                  })
                }
                className={cn(
                  'relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-[transform,color,border-color,background-color,box-shadow] duration-[120ms] hover:-translate-y-px disabled:pointer-events-none disabled:opacity-55',
                  isSelected
                    ? 'text-[var(--color-on-primary)] shadow-[var(--shadow-sm)]'
                    : 'glass-pill text-[var(--color-navy)] hover:border-[var(--color-primary)]/45 hover:bg-[var(--color-surface)]'
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId="active-status-pill"
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="featured-azure-card absolute inset-0 rounded-full"
                  />
                )}
                <StatusIcon
                  className={cn(
                    'relative z-10 h-3.5 w-3.5 shrink-0',
                    isSelected ? 'text-[var(--color-on-primary)]' : iconColor
                  )}
                  aria-hidden="true"
                />
                <span className="relative z-10">{statusName}</span>
                <span
                  className={cn(
                    'relative z-10 tabular-nums rounded-full px-2 py-0.5 text-[11px] font-semibold',
                    isSelected
                      ? 'bg-[var(--color-surface)]/25 text-[var(--color-on-primary)]'
                      : 'bg-[var(--color-accent-bg)] text-[var(--color-accent-text)]'
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
