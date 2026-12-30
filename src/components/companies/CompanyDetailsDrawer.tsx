import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Building2,
  Calendar,
  Check,
  Copy,
  Hash,
  History,
  IndianRupee,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import { CompanyStatusBadge } from '@/components/companies/CompanyStatusBadge';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { copyTextToClipboard } from '@/lib/clipboard';
import {
  formatIncorporationDate,
  formatPaidUpCapital,
} from '@/lib/format';
import type { CompanyRecord } from '@/types/company';

interface CompanyDetailsDrawerProps {
  company: CompanyRecord | null;
  availableColumns: string[];
  onClose: () => void;
}

export function CompanyDetailsDrawer({
  company,
  availableColumns,
  onClose,
}: CompanyDetailsDrawerProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCopied(false);
  }, [company?.id]);

  const hasCinColumn = availableColumns.includes('company_number');

  const handleCopyCin = async () => {
    if (
      !company ||
      !company.companyNumber ||
      company.companyNumber === 'Not recorded'
    ) {
      return;
    }
    const ok = await copyTextToClipboard(company.companyNumber);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <Sheet open={company !== null} onOpenChange={(open) => !open && onClose()}>
      <SheetContent>
        {company && (
          <motion.div
            initial={{ opacity: 0.92, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="flex max-h-[88dvh] flex-col overflow-hidden"
          >
            {/* Radiant Azure Morphic Modal Header */}
            <SheetHeader className="hero-command-surface relative shrink-0 overflow-hidden border-b border-[var(--color-hero-border)]">
              <div
                className="hero-silk-wave pointer-events-none absolute inset-0"
                aria-hidden="true"
              />
              <div className="relative z-10 mb-1.5 flex items-center gap-2">
                <CompanyStatusBadge status={company.status} />
                {company.state && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-hero-border)] bg-[var(--color-hero-surface)] px-2.5 py-0.5 text-xs font-medium text-[var(--color-hero-text)] backdrop-blur-xs">
                    <MapPin className="h-3 w-3" aria-hidden="true" />
                    <span>{company.state}</span>
                  </span>
                )}
              </div>
              <SheetTitle className="relative z-10 font-[var(--font-sans)] text-lg font-semibold leading-snug tracking-[-0.015em] text-[var(--color-hero-text)] sm:text-xl">
                {company.name}
              </SheetTitle>
              <SheetDescription className="relative z-10 text-sm text-[var(--color-hero-muted)]">
                Indian corporate registry profile
              </SheetDescription>
            </SheetHeader>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4 sm:px-7 sm:py-6">
              {/* Primary CIN Identification Frosted Well */}
              {hasCinColumn && (
                <div className="glass-inset rounded-2xl border-[var(--color-accent-border)] bg-[var(--color-accent-bg)] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-accent-text)]">
                        <Hash className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Corporate Identification Number (CIN)</span>
                      </p>
                      <p className="font-mono-code mt-1.5 break-all text-base font-semibold tracking-tight text-[var(--color-navy)]">
                        {company.companyNumber}
                      </p>
                    </div>

                    <Button
                      variant={copied ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => void handleCopyCin()}
                      aria-label="Copy CIN"
                      className="glass-pill h-9 shrink-0 rounded-full px-4 font-semibold"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy CIN</span>
                        </>
                      )}
                    </Button>
                  </div>
                  <span className="sr-only" aria-live="polite">
                    {copied ? 'CIN copied to clipboard' : ''}
                  </span>
                </div>
              )}

              {/* Frosted Executive Financial & Incorporation Metric Cards */}
              {(availableColumns.includes('paid_up_capital_inr') ||
                availableColumns.includes('incorporated')) && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {availableColumns.includes('paid_up_capital_inr') && (
                    <div className="glass-pill rounded-2xl px-4 py-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                        <IndianRupee
                          className="h-3.5 w-3.5 text-[var(--color-primary)]"
                          aria-hidden="true"
                        />
                        <span>Paid-up capital (INR)</span>
                      </div>
                      <p className="tabular-nums mt-1.5 text-lg font-semibold text-[var(--color-navy)]">
                        {company.paidUpCapitalInr !== null ? (
                          formatPaidUpCapital(company.paidUpCapitalInr)
                        ) : (
                          <span className="text-sm font-normal text-[var(--color-text-muted)]">
                            Not recorded
                          </span>
                        )}
                      </p>
                    </div>
                  )}

                  {availableColumns.includes('incorporated') && (
                    <div className="glass-pill rounded-2xl px-4 py-3.5">
                      <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-secondary)]">
                        <Calendar
                          className="h-3.5 w-3.5 text-[var(--color-primary)]"
                          aria-hidden="true"
                        />
                        <span>Date of incorporation</span>
                      </div>
                      <p className="tabular-nums mt-1.5 text-lg font-semibold text-[var(--color-navy)]">
                        {company.incorporated ? (
                          formatIncorporationDate(company.incorporated)
                        ) : (
                          <span className="text-sm font-normal text-[var(--color-text-muted)]">
                            Not recorded
                          </span>
                        )}
                      </p>
                      {company.incorporated && (
                        <p className="font-mono-code mt-0.5 text-xs text-[var(--color-text-secondary)]">
                          {company.incorporated}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Verified Corporate Record Details */}
              <div className="glass-inset rounded-2xl px-4 py-1">
                <dl className="divide-y divide-[var(--color-border)]/75">
                  <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-12 sm:items-center sm:gap-4">
                    <dt className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] sm:col-span-5">
                      <Building2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Registered name</span>
                    </dt>
                    <dd className="text-sm font-medium text-[var(--color-text)] sm:col-span-7">
                      {company.name}
                    </dd>
                  </div>

                  {availableColumns.includes('old_name') && (
                    <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-12 sm:items-center sm:gap-4">
                      <dt className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] sm:col-span-5">
                        <History
                          className={
                            company.oldName
                              ? 'h-4 w-4 shrink-0 text-[var(--color-primary)]'
                              : 'h-4 w-4 shrink-0'
                          }
                          aria-hidden="true"
                        />
                        <span>Previous name</span>
                      </dt>
                      <dd className="text-sm text-[var(--color-text)] sm:col-span-7">
                        {company.oldName ? (
                          <span className="font-semibold text-[var(--color-accent-text)]">
                            {company.oldName}
                          </span>
                        ) : (
                          <span className="text-[var(--color-text-muted)]">
                            Not recorded
                          </span>
                        )}
                      </dd>
                    </div>
                  )}

                  {availableColumns.includes('state') && (
                    <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-12 sm:items-center sm:gap-4">
                      <dt className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] sm:col-span-5">
                        <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>State</span>
                      </dt>
                      <dd className="text-sm font-medium text-[var(--color-text)] sm:col-span-7">
                        {company.state || (
                          <span className="text-[var(--color-text-muted)]">
                            Not recorded
                          </span>
                        )}
                      </dd>
                    </div>
                  )}

                  {availableColumns.includes('status') && (
                    <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-12 sm:items-center sm:gap-4">
                      <dt className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] sm:col-span-5">
                        <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Company status</span>
                      </dt>
                      <dd className="sm:col-span-7">
                        <CompanyStatusBadge status={company.status} />
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>

            <div className="shrink-0 border-t border-[var(--color-border)] bg-[var(--color-glass-subtle)] px-5 py-3 sm:px-7 sm:py-3.5">
              <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                Displayed fields come directly from the supplied FileSure registry CSV. Unpopulated fields indicate values not present in the dataset.
              </p>
            </div>
          </motion.div>
        )}
      </SheetContent>
    </Sheet>
  );
}
