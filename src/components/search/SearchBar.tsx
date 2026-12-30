import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SearchSuggestions } from '@/components/search/SearchSuggestions';
import { clampQueryInput, normalizeCin, normalizeText } from '@/lib/normalize';
import { cn } from '@/lib/utils';
import type { SearchSuggestion } from '@/types/company';

interface SearchBarProps {
  inputRef: React.RefObject<HTMLInputElement | null>;
  value: string;
  suggestions: SearchSuggestion[];
  hasActiveFilters: boolean;
  disabled?: boolean;
  onChange: (value: string) => void;
  onSubmit: (value?: string) => void;
  onClear: () => void;
  onSelectSuggestion: (suggestion: SearchSuggestion) => void;
}

export function SearchBar({
  inputRef,
  value,
  suggestions,
  hasActiveFilters,
  disabled = false,
  onChange,
  onSubmit,
  onClear,
  onSelectSuggestion,
}: SearchBarProps) {
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [emptySubmitAttempted, setEmptySubmitAttempted] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const validationId = useId();

  const isMac = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    return /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent);
  }, []);

  const showSuggestions =
    focused && !dismissed && value.trim().length >= 2 && suggestions.length > 0;

  useEffect(() => {
    setActiveIndex(-1);
  }, [suggestions]);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setFocused(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const validationMessage = useMemo(() => {
    const trimmed = value.trim();
    if (emptySubmitAttempted && !trimmed && !hasActiveFilters) {
      return 'Enter a company name, previous name, or CIN to search.';
    }
    if (trimmed.length > 0) {
      const clamped = clampQueryInput(trimmed);
      const norm = normalizeText(clamped);
      const cin = normalizeCin(clamped);
      if (!norm && !cin) {
        return 'Enter letters or digits from a company name or CIN.';
      }
      if (trimmed.length > 140) {
        return 'Query length exceeds 140 characters; matching uses the first 140 characters.';
      }
    }
    return null;
  }, [value, emptySubmitAttempted, hasActiveFilters]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showSuggestions && activeIndex >= 0 && suggestions[activeIndex]) {
      const selected = suggestions[activeIndex];
      setDismissed(true);
      setEmptySubmitAttempted(false);
      onSelectSuggestion(selected);
      return;
    }

    if (!value.trim() && !hasActiveFilters) {
      setEmptySubmitAttempted(true);
      inputRef.current?.focus();
      return;
    }

    setEmptySubmitAttempted(false);
    setDismissed(true);
    onSubmit(value);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && showSuggestions) {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
      return;
    }

    if (e.key === 'ArrowUp' && showSuggestions) {
      e.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? suggestions.length - 1 : prev - 1
      );
      return;
    }

    if (e.key === 'Escape') {
      if (showSuggestions) {
        e.preventDefault();
        setDismissed(true);
        setActiveIndex(-1);
        return;
      }
      if (value) {
        e.preventDefault();
        setEmptySubmitAttempted(false);
        onClear();
      }
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        onSubmit={handleFormSubmit}
        role="search"
        aria-label="Search Indian companies"
        className="relative flex flex-col gap-2.5 sm:flex-row sm:items-center"
      >
        <div className="relative flex flex-1 items-center">
          <Search
            className="pointer-events-none absolute left-4 h-5 w-5 text-[var(--color-text-secondary)]"
            aria-hidden="true"
          />

          <input
            ref={inputRef}
            id="company-search-input"
            type="search"
            name="q"
            role="combobox"
            aria-label="Search registered companies, previous names, or CIN"
            aria-autocomplete="list"
            aria-expanded={showSuggestions}
            aria-controls={showSuggestions ? listboxId : undefined}
            aria-activedescendant={
              showSuggestions && activeIndex >= 0
                ? `${listboxId}-option-${activeIndex}`
                : undefined
            }
            aria-describedby={validationMessage ? validationId : undefined}
            autoComplete="off"
            spellCheck={false}
            disabled={disabled}
            value={value}
            placeholder="Enter company name, previous name or CIN..."
            onFocus={() => {
              setFocused(true);
              setDismissed(false);
            }}
            onChange={(e) => {
              setEmptySubmitAttempted(false);
              setDismissed(false);
              onChange(e.target.value);
            }}
            onKeyDown={handleKeyDown}
            className={cn(
              'glass-inset h-11 sm:h-12 w-full rounded-xl pl-11 text-base text-[var(--color-text)] shadow-[var(--shadow-xs)] placeholder:text-[var(--color-text-muted)] transition-[border-color,background-color,box-shadow] duration-[120ms] hover:border-[var(--color-primary)]/40 hover:bg-[var(--color-surface)] focus:bg-[var(--color-surface)] disabled:cursor-not-allowed disabled:opacity-55 [&::-webkit-search-cancel-button]:hidden',
              value.length > 0 ? 'pr-12 sm:pr-28' : 'pr-4 sm:pr-20'
            )}
          />

          <div className="absolute right-3 flex items-center gap-2">
            {value.length > 0 && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setEmptySubmitAttempted(false);
                  onClear();
                  inputRef.current?.focus();
                }}
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[var(--color-text-secondary)] transition-[background-color,color] duration-[120ms] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}

            <kbd
              aria-hidden="true"
              className="hidden select-none items-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-subtle)] px-2 py-0.5 text-xs font-medium text-[var(--color-text-secondary)] sm:inline-flex"
            >
              {isMac ? '⌘K' : 'Ctrl K'}
            </kbd>
          </div>
        </div>

        <Button
          type="submit"
          disabled={disabled}
          className="h-11 sm:h-12 rounded-full px-7 text-sm font-semibold sm:shrink-0"
        >
          Search
        </Button>
      </form>

      {showSuggestions && (
        <SearchSuggestions
          suggestions={suggestions}
          query={value}
          activeIndex={activeIndex}
          listboxId={listboxId}
          onSelect={(suggestion) => {
            setDismissed(true);
            setEmptySubmitAttempted(false);
            onSelectSuggestion(suggestion);
          }}
          onHoverIndex={setActiveIndex}
        />
      )}

      <div className="mt-2 min-h-[1.25rem]">
        {validationMessage && (
          <p
            id={validationId}
            role="status"
            aria-live="polite"
            className="text-xs font-medium text-[var(--color-error)]"
          >
            {validationMessage}
          </p>
        )}
      </div>
    </div>
  );
}
