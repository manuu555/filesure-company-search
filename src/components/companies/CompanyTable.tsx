import { useState } from 'react';
import { Check, ChevronRight, Copy } from 'lucide-react';
import { CompanyStatusBadge } from '@/components/companies/CompanyStatusBadge';
import { HighlightedText } from '@/components/companies/HighlightedText';
import { Button } from '@/components/ui/button';
import { copyTextToClipboard } from '@/lib/clipboard';
import type { CompanyRecord, SearchResultItem } from '@/types/company';

interface CompanyTableProps {
  results: SearchResultItem[];
  availableColumns: string[];
  query: string;
  onSelectCompany: (company: CompanyRecord) => void;
}

export function CompanyTable({
  results,
  availableColumns,
  query,
  onSelectCompany,
}: CompanyTableProps) {
  const [copiedCinId, setCopiedCinId] = useState<string | null>(null);

  const hasName = availableColumns.includes('name');
  const hasCin = availableColumns.includes('company_number');
  const hasOldName = availableColumns.includes('old_name');
  const hasState = availableColumns.includes('state');
  const hasStatus = availableColumns.includes('status');

  const handleCopyCin = async (
    e: React.MouseEvent,
    company: CompanyRecord
  ) => {
    e.stopPropagation();
    const ok = await copyTextToClipboard(company.companyNumber);
    if (ok) {
      setCopiedCinId(company.id);
      window.setTimeout(() => {
        setCopiedCinId((curr) => (curr === company.id ? null : curr));
      }, 1800);
    }
  };

  return (
    <div className="glass-panel hidden overflow-hidden rounded-[22px] md:block">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-[var(--color-border)] bg-[var(--color-glass-subtle)]">
              {hasName && (
                <th
                  scope="col"
                  className="w-[27%] px-5 py-3.5 text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Company name
                </th>
              )}
              {hasCin && (
                <th
                  scope="col"
                  className="w-[22%] px-4 py-3.5 text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Company number (CIN)
                </th>
              )}
              {hasOldName && (
                <th
                  scope="col"
                  className="w-[22%] px-4 py-3.5 text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Previous name
                </th>
              )}
              {hasState && (
                <th
                  scope="col"
                  className="w-[11%] px-4 py-3.5 text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  State
                </th>
              )}
              {hasStatus && (
                <th
                  scope="col"
                  className="w-[10%] px-4 py-3.5 text-xs font-semibold text-[var(--color-text-secondary)]"
                >
                  Company status
                </th>
              )}
              <th
                scope="col"
                className="w-[8%] px-5 py-3.5 text-right text-xs font-semibold text-[var(--color-text-secondary)]"
              >
                Action
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--color-border)]">
            {results.map((item) => {
              const { company, matchLabel, matchedField, matchType } = item;
              const isCopied = copiedCinId === company.id;
              const showMatchContext =
                query.trim().length > 0 &&
                matchType !== 'exact-name' &&
                matchType !== 'partial-name';

              return (
                <tr
                  key={company.id}
                  onClick={() => onSelectCompany(company)}
                  className="group cursor-pointer transition-[background-color] duration-[120ms] hover:bg-[var(--color-glass-subtle)]"
                >
                  {hasName && (
                    <td className="px-5 py-4 align-top">
                      <div className="font-[var(--font-sans)] text-[14.5px] font-medium leading-snug tracking-[-0.01em] text-[var(--color-text)] group-hover:text-[var(--color-primary-deep)]">
                        <HighlightedText text={company.name} query={query} />
                      </div>
                      {showMatchContext && (
                        <div className="mt-0.5 text-xs text-[var(--color-primary)]">
                          {matchLabel}
                        </div>
                      )}
                    </td>
                  )}

                  {hasCin && (
                    <td className="px-4 py-4 align-top">
                      <div className="inline-flex items-center gap-1.5">
                        <span className="font-mono-code text-xs font-medium text-[var(--color-text)]">
                          {matchedField === 'companyNumber' ? (
                            <HighlightedText
                              text={company.companyNumber}
                              query={query}
                            />
                          ) : (
                            company.companyNumber
                          )}
                        </span>
                        <button
                          type="button"
                          aria-label={`Copy CIN ${company.companyNumber}`}
                          onClick={(e) => void handleCopyCin(e, company)}
                          className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md text-[var(--color-text-secondary)] transition-[background-color,color] duration-[120ms] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-primary-deep)]"
                        >
                          {isCopied ? (
                            <Check
                              className="h-3.5 w-3.5 text-[var(--color-success)]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </td>
                  )}

                  {hasOldName && (
                    <td className="px-4 py-4 align-top text-sm text-[var(--color-text-secondary)]">
                      {company.oldName ? (
                        <HighlightedText text={company.oldName} query={query} />
                      ) : (
                        <span
                          aria-label="No previous name recorded"
                          className="text-[var(--color-text-muted)]"
                        >
                          —
                        </span>
                      )}
                    </td>
                  )}

                  {hasState && (
                    <td className="px-4 py-4 align-top text-sm whitespace-nowrap text-[var(--color-text)]">
                      {company.state}
                    </td>
                  )}

                  {hasStatus && (
                    <td className="px-4 py-4 align-top">
                      <CompanyStatusBadge status={company.status} />
                    </td>
                  )}

                  <td className="px-5 py-4 text-right align-top">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectCompany(company);
                      }}
                      aria-label={`View details for ${company.name}`}
                      className="text-[var(--color-primary)] hover:bg-[var(--color-accent-bg)] hover:text-[var(--color-accent-text)]"
                    >
                      <span>View details</span>
                      <ChevronRight
                        className="h-4 w-4 transition-transform duration-[120ms] group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
