import { motion } from 'framer-motion';
import { Building2, History, Hash } from 'lucide-react';
import { HighlightedText } from '@/components/companies/HighlightedText';
import { cn } from '@/lib/utils';
import type { SearchSuggestion } from '@/types/company';

interface SearchSuggestionsProps {
  suggestions: SearchSuggestion[];
  query: string;
  activeIndex: number;
  listboxId: string;
  onSelect: (suggestion: SearchSuggestion) => void;
  onHoverIndex: (index: number) => void;
}

export function SearchSuggestions({
  suggestions,
  query,
  activeIndex,
  listboxId,
  onSelect,
  onHoverIndex,
}: SearchSuggestionsProps) {
  if (suggestions.length === 0) {
    return null;
  }

  return (
    <motion.ul
      initial={{ opacity: 0.85, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
      id={listboxId}
      role="listbox"
      aria-label="Company search suggestions"
      className="glass-dropdown absolute left-0 right-0 top-full z-40 mt-2.5 max-h-[28rem] overflow-y-auto rounded-2xl p-1.5"
    >
      {suggestions.map((suggestion, index) => {
        const isActive = index === activeIndex;
        const { company, matchedField, matchLabel } = suggestion;
        const isOldNameMatch = matchedField === 'oldName' && company.oldName;
        const isCinMatch = matchedField === 'companyNumber';

        return (
          <li
            key={suggestion.id}
            id={`${listboxId}-option-${index}`}
            role="option"
            aria-selected={isActive}
            onMouseEnter={() => onHoverIndex(index)}
            onMouseDown={(e) => {
              e.preventDefault();
              onSelect(suggestion);
            }}
            className={cn(
              'flex cursor-pointer items-start justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-[background-color,color] duration-[120ms]',
              isActive
                ? 'bg-[var(--color-accent-bg)] text-[var(--color-accent-text)]'
                : 'text-[var(--color-text)] hover:bg-[var(--color-glass-subtle)]'
            )}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                {isCinMatch ? (
                  <Hash
                    className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                ) : isOldNameMatch ? (
                  <History
                    className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]"
                    aria-hidden="true"
                  />
                ) : (
                  <Building2
                    className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-secondary)]"
                    aria-hidden="true"
                  />
                )}
                <span className="truncate text-sm font-medium">
                  <HighlightedText text={company.name} query={query} />
                </span>
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 pl-5.5 text-xs text-[var(--color-text-secondary)]">
                <span className="font-mono-code">
                  {isCinMatch ? (
                    <HighlightedText text={company.companyNumber} query={query} />
                  ) : (
                    company.companyNumber
                  )}
                </span>
                <span>{company.state}</span>
                {isOldNameMatch && company.oldName && (
                  <span className="truncate">
                    Prev: <HighlightedText text={company.oldName} query={query} />
                  </span>
                )}
              </div>
            </div>

            <span className="glass-inset shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium text-[var(--color-text-secondary)]">
              {matchLabel}
            </span>
          </li>
        );
      })}
    </motion.ul>
  );
}
