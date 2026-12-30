import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRightLeft,
  ArrowUp,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ExternalLink,
  Hash,
  History,
  Layers,
  Search,
  XCircle,
} from 'lucide-react';
import { formatCount } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { CompanyDataset } from '@/types/company';

interface FooterProps {
  dataset: CompanyDataset | null;
  oldNameCount: number;
  statusCounts: Record<string, number>;
  onNavigateSearch: () => void;
  onNavigateOverview: () => void;
  onBrowseAll: () => void;
  onSelectStatus: (status: string) => void;
  onTrySample: (query: string) => void;
}

function footerStatusMeta(status: string) {
  const norm = status.toLowerCase();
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

export function Footer({
  dataset,
  oldNameCount,
  statusCounts,
  onNavigateSearch,
  onNavigateOverview,
  onBrowseAll,
  onSelectStatus,
  onTrySample,
}: FooterProps) {
  const { cinSample, oldNameSample, twinSample } = useMemo(() => {
    if (!dataset) {
      return { cinSample: '', oldNameSample: '', twinSample: '' };
    }
    const names = new Map<string, number>();
    let firstCin = '';
    let firstOld = '';

    for (const r of dataset.records) {
      names.set(r.name, (names.get(r.name) ?? 0) + 1);
      if (!firstCin && r.status === 'Active' && r.companyNumber) {
        firstCin = r.companyNumber;
      }
      if (!firstOld && r.oldName) {
        firstOld = r.oldName;
      }
    }

    const firstTwin = Array.from(names.entries()).find(
      ([, count]) => count > 1
    );

    return {
      cinSample: firstCin,
      oldNameSample: firstOld,
      twinSample: firstTwin?.[0] ?? '',
    };
  }, [dataset]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer
      id="about-filesure"
      className="footer-morphic-surface mt-20 w-full"
    >
      {/* Top luminous azure accent rule */}
      <div className="hero-command-surface h-1 w-full" aria-hidden="true" />

      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-12">
          {/* Column 1: Brand Identity + Live Stats + Official Link */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-2.5">
              <span className="font-[var(--font-display)] text-2xl font-bold tracking-[-0.03em] text-[var(--color-primary)]">
                FileSure
              </span>
              <span className="glass-pill rounded-full px-3 py-0.5 text-xs font-medium text-[var(--color-accent-text)]">
                Company Registry
              </span>
            </div>

            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[var(--color-footer-muted)]">
              Indian corporate registry search platform built on verified CSV records with exact CIN priority, previous entity name resolution, and typo tolerance.
            </p>

            {dataset && (
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="glass-pill tabular-nums rounded-full px-3 py-1 font-semibold text-[var(--color-navy)]">
                  {formatCount(dataset.records.length)} companies
                </span>
                <span className="glass-pill tabular-nums rounded-full px-3 py-1 font-medium text-[var(--color-text-secondary)]">
                  {formatCount(dataset.states.length)} states
                </span>
                <span className="glass-pill tabular-nums rounded-full px-3 py-1 font-semibold text-[var(--color-accent-text)]">
                  {formatCount(oldNameCount)} renamed
                </span>
              </div>
            )}

            <div className="mt-5">
              <a
                href="https://www.filesure.in"
                target="_blank"
                rel="noopener noreferrer"
                className="glass-pill inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full px-4 text-xs font-semibold text-[var(--color-footer-text)] transition-[background-color,transform,border-color] duration-[120ms] hover:-translate-y-px hover:border-[var(--color-primary)]/45 hover:bg-[var(--color-footer-surface-hover)]"
              >
                <span>Official website</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Column 2: Search Capabilities */}
          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-[var(--color-footer-text)]">
              Search capabilities
            </h2>
            <ul className="mt-3.5 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() =>
                    cinSample ? onTrySample(cinSample) : onNavigateSearch()
                  }
                  className="glass-pill flex h-9 w-full cursor-pointer items-center justify-between gap-2 whitespace-nowrap rounded-xl px-3 text-left text-xs font-medium text-[var(--color-footer-text)] transition-[background-color,border-color] duration-[120ms] hover:border-[var(--color-primary)]/45 hover:bg-[var(--color-footer-surface-hover)]"
                >
                  <span className="flex items-center gap-2">
                    <Hash
                      className="h-3.5 w-3.5 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    <span>21-digit CIN match</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    oldNameSample
                      ? onTrySample(oldNameSample)
                      : onNavigateSearch()
                  }
                  className="glass-pill flex h-9 w-full cursor-pointer items-center justify-between gap-2 whitespace-nowrap rounded-xl px-3 text-left text-xs font-medium text-[var(--color-footer-text)] transition-[background-color,border-color] duration-[120ms] hover:border-[var(--color-primary)]/45 hover:bg-[var(--color-footer-surface-hover)]"
                >
                  <span className="flex items-center gap-2">
                    <History
                      className="h-3.5 w-3.5 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    <span>Previous entity name</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() =>
                    twinSample ? onTrySample(twinSample) : onNavigateSearch()
                  }
                  className="glass-pill flex h-9 w-full cursor-pointer items-center justify-between gap-2 whitespace-nowrap rounded-xl px-3 text-left text-xs font-medium text-[var(--color-footer-text)] transition-[background-color,border-color] duration-[120ms] hover:border-[var(--color-primary)]/45 hover:bg-[var(--color-footer-surface-hover)]"
                >
                  <span className="flex items-center gap-2">
                    <Building2
                      className="h-3.5 w-3.5 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    <span>Near-twin lookup</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onBrowseAll}
                  className="glass-pill flex h-9 w-full cursor-pointer items-center justify-between gap-2 whitespace-nowrap rounded-xl px-3 text-left text-xs font-medium text-[var(--color-footer-text)] transition-[background-color,border-color] duration-[120ms] hover:border-[var(--color-primary)]/45 hover:bg-[var(--color-footer-surface-hover)]"
                >
                  <span className="flex items-center gap-2">
                    <Layers
                      className="h-3.5 w-3.5 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    <span>Full directory browse</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Registry Statuses */}
          <div className="lg:col-span-3">
            <h2 className="text-sm font-semibold text-[var(--color-footer-text)]">
              Registry statuses
            </h2>
            <ul className="mt-3.5 space-y-2 text-sm">
              {(dataset?.statuses ?? []).map((statusName) => {
                const count = statusCounts[statusName] ?? 0;
                const meta = footerStatusMeta(statusName);
                const StatusIcon = meta.icon;
                return (
                  <li key={statusName}>
                    <button
                      type="button"
                      aria-label={`Filter directory by ${statusName} status`}
                      onClick={() => onSelectStatus(statusName)}
                      className="glass-pill flex h-9 w-full cursor-pointer items-center justify-between gap-2 whitespace-nowrap rounded-xl px-3 text-left text-xs font-medium text-[var(--color-footer-text)] transition-[background-color,border-color] duration-[120ms] hover:border-[var(--color-primary)]/45 hover:bg-[var(--color-footer-surface-hover)]"
                    >
                      <span className="flex items-center gap-2">
                        <StatusIcon
                          className={cn('h-3.5 w-3.5 shrink-0', meta.iconColor)}
                          aria-hidden="true"
                        />
                        <span>{statusName}</span>
                      </span>
                      <span className="tabular-nums rounded-full bg-[var(--color-accent-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--color-accent-text)]">
                        {formatCount(count)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 4: Quick Navigation */}
          <div className="lg:col-span-2">
            <h2 className="text-sm font-semibold text-[var(--color-footer-text)]">
              Navigation
            </h2>
            <nav
              aria-label="Footer navigation"
              className="mt-3.5 flex flex-col gap-2"
            >
              <button
                type="button"
                onClick={onNavigateSearch}
                className="featured-azure-card inline-flex h-9 w-full cursor-pointer items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-[transform,opacity] duration-[120ms] hover:-translate-y-px hover:opacity-95"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Company search</span>
              </button>

              <button
                type="button"
                onClick={onNavigateOverview}
                className="glass-pill inline-flex h-9 w-full cursor-pointer items-center whitespace-nowrap rounded-full px-3.5 text-xs font-medium text-[var(--color-footer-text)] transition-[background-color,border-color] duration-[120ms] hover:border-[var(--color-primary)]/45 hover:bg-[var(--color-footer-surface-hover)]"
              >
                Registry overview
              </button>

              <button
                type="button"
                onClick={scrollToTop}
                className="inline-flex h-9 w-full cursor-pointer items-center justify-between whitespace-nowrap rounded-full bg-[var(--color-ink-cta)] px-3.5 text-xs font-semibold text-[var(--color-surface)] shadow-[var(--shadow-xs)] transition-[transform] duration-[120ms] hover:-translate-y-px"
              >
                <span>Back to top</span>
                <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </nav>
          </div>
        </div>
      </div>

      {/* Grounded Edge-to-Edge End-of-Page Dock Bar */}
      <div className="border-t border-[var(--color-footer-border)] bg-[var(--color-footer-surface)]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-2 px-4 py-4 text-xs text-[var(--color-footer-muted)] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <span>
            FileSure Company Intelligence Search. Powered directly by the supplied Indian corporate registry CSV.
          </span>
          <a
            href="https://www.filesure.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary)] transition-[color] duration-[120ms] hover:text-[var(--color-primary-deep)]"
          >
            <span>filesure.in</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
