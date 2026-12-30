import { useState } from 'react';
import { Check, ChevronRight, Copy, History } from 'lucide-react';
import { CompanyStatusBadge } from '@/components/companies/CompanyStatusBadge';
import { HighlightedText } from '@/components/companies/HighlightedText';
import { copyTextToClipboard } from '@/lib/clipboard';
import {
  formatIncorporationDate,
  formatPaidUpCapital,
} from '@/lib/format';
import type { CompanyRecord, SearchResultItem } from '@/types/company';

interface CompanyCardProps {
  item: SearchResultItem;
  query: string;
  onSelect: (company: CompanyRecord) => void;
}

export function CompanyCard({ item, query, onSelect }: CompanyCardProps) {
  const [copied, setCopied] = useState(false);
  const { company, matchLabel, matchedField, matchType } = item;

  const showMatchContext =
    query.trim().length > 0 &&
    matchType !== 'exact-name' &&
    matchType !== 'partial-name';

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const ok = await copyTextToClipboard(company.companyNumber);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <article
      onClick={() => onSelect(company)}
      className="glass-panel group flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-[22px] p-5 transition-[transform,box-shadow,border-color] duration-[150ms] hover:-translate-y-0.5 hover:border-[var(--color-primary)]/45 hover:shadow-[var(--shadow-md)]"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <h3 className="font-[var(--font-sans)] text-[15px] font-medium leading-snug tracking-[-0.01em] text-[var(--color-navy)] transition-[color] duration-[120ms] group-hover:text-[var(--color-primary)]">
              <HighlightedText text={company.name} query={query} />
            </h3>
            {showMatchContext && (
              <p className="mt-1 text-xs font-medium text-[var(--color-primary)]">
                {matchLabel}
              </p>
            )}
          </div>
          <CompanyStatusBadge status={company.status} />
        </div>

        {/* Frosted Glass CIN Quick-Copy Well */}
        <div className="glass-inset mt-3.5 flex items-center justify-between gap-2 rounded-xl px-3.5 py-2.5">
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-[var(--color-text-secondary)]">
              Company number (CIN)
            </span>
            <span className="font-mono-code block truncate text-xs font-semibold text-[var(--color-text)]">
              {matchedField === 'companyNumber' ? (
                <HighlightedText text={company.companyNumber} query={query} />
              ) : (
                company.companyNumber
              )}
            </span>
          </div>

          <button
            type="button"
            aria-label={`Copy CIN ${company.companyNumber}`}
            onClick={(e) => void handleCopy(e)}
            className="glass-inset inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-3 text-xs font-medium text-[var(--color-text-secondary)] transition-[background-color,color,border-color] duration-[120ms] hover:border-[var(--color-primary)]/45 hover:bg-[var(--color-surface)] hover:text-[var(--color-primary)]"
          >
            {copied ? (
              <>
                <Check
                  className="h-3.5 w-3.5 text-[var(--color-success)]"
                  aria-hidden="true"
                />
                <span className="text-[var(--color-success)]">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {/* Frosted Previous Name Lineage Pill */}
        {company.oldName && (
          <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-[var(--color-accent-border)] bg-[var(--color-accent-bg)] px-3.5 py-2 text-xs backdrop-blur-xs">
            <History
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <span className="text-[var(--color-text-secondary)]">
                Previously:{' '}
              </span>
              <span className="font-medium text-[var(--color-text)]">
                <HighlightedText text={company.oldName} query={query} />
              </span>
            </div>
          </div>
        )}

        {/* Frosted Metadata Glass Tray */}
        <dl className="glass-inset mt-3 grid grid-cols-3 gap-2 rounded-xl px-3.5 py-2.5 text-xs">
          <div className="min-w-0">
            <dt className="text-[var(--color-text-secondary)]">State</dt>
            <dd className="mt-0.5 truncate font-semibold text-[var(--color-text)]">
              {company.state}
            </dd>
          </div>
          <div className="min-w-0">
            <dt className="text-[var(--color-text-secondary)]">Incorporated</dt>
            <dd className="tabular-nums mt-0.5 truncate font-semibold text-[var(--color-text)]">
              {formatIncorporationDate(company.incorporated)}
            </dd>
          </div>
          <div className="min-w-0 text-right">
            <dt className="text-[var(--color-text-secondary)]">Capital</dt>
            <dd className="tabular-nums mt-0.5 truncate font-semibold text-[var(--color-text)]">
              {formatPaidUpCapital(company.paidUpCapitalInr)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-3.5 pt-1">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(company);
          }}
          className="inline-flex h-9 w-full cursor-pointer items-center justify-between rounded-full px-3 text-sm font-medium text-[var(--color-primary)] transition-[background-color,color] duration-[120ms] group-hover:bg-[var(--color-accent-bg)] group-hover:text-[var(--color-primary-deep)]"
        >
          <span>View company details</span>
          <ChevronRight
            className="h-4 w-4 transition-transform duration-[150ms] group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </button>
      </div>
    </article>
  );
}
