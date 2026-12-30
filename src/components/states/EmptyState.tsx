import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowRightLeft,
  ArrowUpRight,
  BarChart3,
  Building2,
  CheckCircle2,
  Hash,
  History,
  Layers,
  MapPin,
  Search,
  XCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatCount } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CompanyDataset } from '@/types/company';

interface EmptyStateProps {
  dataset: CompanyDataset;
  activeResultCount?: number;
  onResumeResults?: () => void;
  onSelectStatus: (status: string) => void;
  onSelectState: (state: string) => void;
  onBrowseAll: () => void;
  onTrySample: (query: string) => void;
}

const METER_SEGMENTS = 16;

function statusTone(status: string): {
  bar: string;
  pill: string;
  icon: typeof CheckCircle2;
  iconColor: string;
} {
  const norm = status.toLowerCase();
  if (norm === 'active') {
    return {
      bar: 'bg-[var(--color-success)]',
      pill: 'border border-[var(--color-success-border)] bg-[var(--color-success-bg)] text-[var(--color-success)]',
      icon: CheckCircle2,
      iconColor: 'text-[var(--color-success)]',
    };
  }
  if (norm === 'strike off' || norm === 'struck off') {
    return {
      bar: 'bg-[var(--color-error)]',
      pill: 'border border-[var(--color-error-border)] bg-[var(--color-error-bg)] text-[var(--color-error)]',
      icon: XCircle,
      iconColor: 'text-[var(--color-error)]',
    };
  }
  if (norm === 'under liquidation') {
    return {
      bar: 'bg-[var(--color-warning-text)]',
      pill: 'border border-[var(--color-warning-border)] bg-[var(--color-warning-bg)] text-[var(--color-warning-text)]',
      icon: AlertTriangle,
      iconColor: 'text-[var(--color-warning-text)]',
    };
  }
  if (norm === 'amalgamated') {
    return {
      bar: 'bg-[var(--color-indigo)]',
      pill: 'border border-[var(--color-indigo-border)] bg-[var(--color-indigo-bg)] text-[var(--color-indigo)]',
      icon: ArrowRightLeft,
      iconColor: 'text-[var(--color-indigo)]',
    };
  }
  return {
    bar: 'bg-[var(--color-text-secondary)]',
    pill: 'border border-[var(--color-neutral-border)] bg-[var(--color-neutral-bg)] text-[var(--color-neutral-text)]',
    icon: ArrowRightLeft,
    iconColor: 'text-[var(--color-text-secondary)]',
  };
}

export function EmptyState({
  dataset,
  activeResultCount,
  onResumeResults,
  onSelectStatus,
  onSelectState,
  onBrowseAll,
  onTrySample,
}: EmptyStateProps) {
  const {
    statusBreakdown,
    stateBreakdown,
    maxStateCount,
    oldNameCount,
    cinSample,
    oldNameSample,
    twinSample,
  } = useMemo(() => {
    const statusMap = new Map<string, number>();
    const stateMap = new Map<string, number>();
    const nameCountMap = new Map<string, number>();
    let withOldName = 0;

    for (const record of dataset.records) {
      statusMap.set(record.status, (statusMap.get(record.status) ?? 0) + 1);
      stateMap.set(record.state, (stateMap.get(record.state) ?? 0) + 1);
      nameCountMap.set(record.name, (nameCountMap.get(record.name) ?? 0) + 1);
      if (record.oldName) withOldName += 1;
    }

    const total = dataset.records.length || 1;
    const statuses = dataset.statuses.map((status) => {
      const count = statusMap.get(status) ?? 0;
      const pct = Number(((count * 100) / total).toFixed(1));
      const litSegments = Math.max(
        1,
        Math.round((count / total) * METER_SEGMENTS)
      );
      return {
        status,
        count,
        pct,
        litSegments,
      };
    });

    const states = Array.from(stateMap.entries())
      .map(([state, count]) => ({ state, count }))
      .sort((a, b) => b.count - a.count || a.state.localeCompare(b.state));

    const maxState = states[0]?.count ?? 1;

    const firstCinRecord = dataset.records.find(
      (r) => r.status === 'Active' && r.companyNumber
    );
    const firstOldNameRecord = dataset.records.find((r) => Boolean(r.oldName));
    const firstTwin = Array.from(nameCountMap.entries()).find(
      ([, count]) => count > 1
    );

    return {
      statusBreakdown: statuses,
      stateBreakdown: states,
      maxStateCount: maxState,
      oldNameCount: withOldName,
      cinSample: firstCinRecord?.companyNumber ?? '',
      oldNameSample: firstOldNameRecord?.oldName ?? '',
      twinSample: firstTwin?.[0] ?? '',
    };
  }, [dataset]);

  return (
    <div id="registry-overview" className="scroll-mt-24 space-y-6">
      {/* Primary Empty State Prompt Banner */}
      <section
        aria-label="Search guide"
        className="glass-panel rounded-[22px] p-5 sm:p-7"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="glass-inset flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-[var(--color-primary)]">
              <Search className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-[var(--color-navy)] sm:text-2xl">
                Start with a company name or CIN.
              </h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                Search our company records to find the right registered business.
              </p>
              <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-[var(--color-text-secondary)]">
                <span className="tabular-nums">
                  {formatCount(dataset.records.length)} verified records
                </span>
                <span
                  className="h-3.5 w-px bg-[var(--color-border-strong)]"
                  aria-hidden="true"
                />
                <span className="tabular-nums">
                  {formatCount(dataset.states.length)} Indian states
                </span>
                <span
                  className="h-3.5 w-px bg-[var(--color-border-strong)]"
                  aria-hidden="true"
                />
                <span className="tabular-nums">
                  {formatCount(oldNameCount)} historical previous names
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            {onResumeResults && activeResultCount !== undefined && (
              <Button
                variant="default"
                onClick={onResumeResults}
                className="h-11 w-full rounded-full px-5 font-semibold sm:w-auto"
              >
                <Search className="h-4 w-4" aria-hidden="true" />
                <span>
                  Return to {formatCount(activeResultCount)}{' '}
                  {activeResultCount === 1 ? 'result' : 'results'}
                </span>
              </Button>
            )}
            <Button
              variant="subtle"
              onClick={onBrowseAll}
              className="h-11 w-full rounded-full px-5 font-semibold sm:w-auto"
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              <span>Browse all {formatCount(dataset.records.length)} records</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>

      {/* Finseer-inspired 3-Card Intelligence Trio (2 frosted glass cards + 1 radiant azure card) */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Card 1: CIN Resolution */}
        <div className="glass-panel flex h-full flex-col justify-between rounded-[22px] p-6 transition-[transform,box-shadow,border-color] duration-[150ms] hover:-translate-y-0.5 hover:border-[var(--color-accent-border)] hover:shadow-[var(--shadow-md)]">
          <div>
            <div className="glass-inset flex h-11 w-11 items-center justify-center rounded-full text-[var(--color-primary)]">
              <Hash className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[var(--color-navy)]">
              21-digit CIN resolution
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              Matches full or partial corporate numbers automatically ignoring hyphens, spaces, and case.
            </p>
          </div>

          {cinSample && (
            <div className="mt-5 pt-2">
              <button
                type="button"
                onClick={() => onTrySample(cinSample)}
                className="glass-inset inline-flex h-9 max-w-full cursor-pointer items-center gap-2 rounded-full px-3.5 text-xs font-medium text-[var(--color-text)] transition-[border-color,background-color] duration-[120ms] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface)]"
              >
                <span className="shrink-0 font-semibold text-[var(--color-primary)]">
                  CIN lookup:
                </span>
                <span className="font-mono-code truncate">{cinSample}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Card 2 (Center Featured Azure Card): Previous Entity Names */}
        <div className="featured-azure-card flex h-full flex-col justify-between rounded-[22px] p-6 transition-[transform,box-shadow] duration-[150ms] hover:-translate-y-0.5">
          <div>
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--color-surface)] text-[var(--color-primary)] shadow-[var(--shadow-xs)]">
              <History className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[var(--color-featured-text)]">
              Previous entity names
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-featured-muted)]">
              Surfaces {formatCount(oldNameCount)} renamed companies even when searched by former Pvt Ltd or Private Limited titles.
            </p>
          </div>

          {oldNameSample && (
            <div className="mt-5 pt-2">
              <button
                type="button"
                onClick={() => onTrySample(oldNameSample)}
                className="inline-flex h-9 max-w-full cursor-pointer items-center gap-2 rounded-full bg-[var(--color-surface)] px-3.5 text-xs font-semibold text-[var(--color-text)] shadow-[var(--shadow-xs)] transition-[transform] duration-[120ms] hover:-translate-y-0.5"
              >
                <span className="shrink-0 text-[var(--color-primary)]">
                  Previous name:
                </span>
                <span className="truncate">{oldNameSample}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Card 3: Near-Twin Disambiguation */}
        <div className="glass-panel flex h-full flex-col justify-between rounded-[22px] p-6 transition-[transform,box-shadow,border-color] duration-[150ms] hover:-translate-y-0.5 hover:border-[var(--color-accent-border)] hover:shadow-[var(--shadow-md)]">
          <div>
            <div className="glass-inset flex h-11 w-11 items-center justify-center rounded-full text-[var(--color-primary)]">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[var(--color-navy)]">
              Near-twin disambiguation
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              Distinguishes similarly named companies across states by CIN, incorporation date, capital, and status.
            </p>
          </div>

          {twinSample && (
            <div className="mt-5 pt-2">
              <button
                type="button"
                onClick={() => onTrySample(twinSample)}
                className="glass-inset inline-flex h-9 max-w-full cursor-pointer items-center gap-2 rounded-full px-3.5 text-xs font-medium text-[var(--color-text)] transition-[border-color,background-color] duration-[120ms] hover:border-[var(--color-primary)] hover:bg-[var(--color-surface)]"
              >
                <span className="shrink-0 font-semibold text-[var(--color-primary)]">
                  Twin check:
                </span>
                <span className="truncate">{twinSample}</span>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Finseer-inspired Analytics Section: Vertical State Bar Chart + Segmented Status Meters */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Vertical Rounded State Bar Chart */}
        <section
          aria-label="Registry breakdown by state"
          className="glass-panel rounded-[22px] p-5 sm:p-6 lg:col-span-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--color-navy)]">
                <BarChart3
                  className="h-4 w-4 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>Registered companies by state</span>
              </h3>
              <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                Click any state bar to filter the directory
              </p>
            </div>
            <div className="text-right">
              <span className="tabular-nums text-xl font-bold text-[var(--color-navy)]">
                {formatCount(dataset.records.length)}
              </span>
              <span className="ml-1.5 text-xs text-[var(--color-text-secondary)]">
                across {formatCount(stateBreakdown.length)} states
              </span>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-5 gap-2.5 sm:grid-cols-10 sm:gap-2">
            {stateBreakdown.map((item, idx) => {
              const barPct = Math.max(
                24,
                Math.round((item.count / maxStateCount) * 100)
              );
              const isPeak = idx < 2;

              return (
                <button
                  key={item.state}
                  type="button"
                  onClick={() => onSelectState(item.state)}
                  aria-label={`Filter by ${item.state} (${item.count} companies)`}
                  className="group flex min-w-0 cursor-pointer flex-col items-center rounded-xl p-1.5 transition-[background-color] duration-[120ms] hover:bg-[var(--color-surface-subtle)]"
                >
                  <span className="tabular-nums mb-1.5 text-[11px] font-semibold text-[var(--color-text-secondary)] group-hover:text-[var(--color-primary)]">
                    {formatCount(item.count)}
                  </span>
                  <div className="glass-inset flex h-28 w-full items-end justify-center rounded-xl px-1.5 pt-2">
                    <div
                      className={cn(
                        'w-full max-w-[24px] rounded-t-md transition-[background-color] duration-[150ms]',
                        isPeak
                          ? 'featured-azure-card'
                          : 'bg-[var(--color-accent-border)] group-hover:bg-[var(--color-primary)]'
                      )}
                      style={{ height: `${barPct}%` }}
                    />
                  </div>
                  <span className="mt-2 flex items-center gap-0.5 text-center text-[11px] font-medium leading-tight text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
                    <span className="line-clamp-2">{item.state}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Frosted Status Breakdown with 16-Segment Meters */}
        <section
          aria-label="Registry breakdown by status"
          className="glass-panel flex flex-col justify-between rounded-[22px] p-5 sm:p-6 lg:col-span-5"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <h3 className="flex items-center gap-2 text-sm font-semibold text-[var(--color-navy)]">
                <MapPin
                  className="h-4 w-4 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>Explore by company status</span>
              </h3>
              <span className="glass-inset rounded-full px-2.5 py-0.5 text-xs font-medium text-[var(--color-accent-text)]">
                Click to filter
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {statusBreakdown.map((item) => {
                const tone = statusTone(item.status);
                const Icon = tone.icon;
                return (
                  <button
                    key={item.status}
                    type="button"
                    onClick={() => onSelectStatus(item.status)}
                    className="glass-pill group w-full cursor-pointer rounded-2xl px-3.5 py-3 text-left transition-[transform,border-color,background-color,box-shadow] duration-[130ms] hover:-translate-y-0.5 hover:border-[var(--color-primary)]/45 hover:bg-[var(--color-surface)] hover:shadow-[var(--shadow-sm)]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <Icon
                          className={cn('h-4 w-4 shrink-0', tone.iconColor)}
                          aria-hidden="true"
                        />
                        <span className="truncate text-sm font-semibold text-[var(--color-navy)] group-hover:text-[var(--color-primary)]">
                          {item.status}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <span className="tabular-nums text-sm font-bold text-[var(--color-text)]">
                          {formatCount(item.count)}
                        </span>
                        <span
                          className={cn(
                            'tabular-nums rounded-full px-2 py-0.5 text-[11px] font-semibold',
                            tone.pill
                          )}
                        >
                          {item.pct}%
                        </span>
                      </div>
                    </div>

                    {/* 16-segment digital meter bars */}
                    <div
                      className="mt-2.5 grid grid-cols-16 gap-1"
                      aria-hidden="true"
                    >
                      {Array.from({ length: METER_SEGMENTS }).map((_, idx) => (
                        <span
                          key={idx}
                          className={cn(
                            'h-2 rounded-xs',
                            idx < item.litSegments
                              ? tone.bar
                              : 'bg-[var(--color-border)]'
                          )}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
