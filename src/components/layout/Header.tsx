import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ExternalLink,
  LayoutGrid,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import type { ThemeMode } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

interface HeaderProps {
  theme: ThemeMode;
  activeSection: 'search' | 'overview';
  onToggleTheme: () => void;
  onNavigateSearch: () => void;
  onNavigateOverview: () => void;
}

export function Header({
  theme,
  activeSection,
  onToggleTheme,
  onNavigateSearch,
  onNavigateOverview,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearchClick = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigateSearch();
  };

  const handleOverviewClick = (e: React.MouseEvent<HTMLElement>) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    onNavigateOverview();
  };

  return (
    <header className="glass-dropdown sticky top-0 z-30 border-x-0 border-t-0">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Left: Clean typographic FileSure wordmark capsule */}
        <div className="flex min-w-0 items-center">
          <a
            href="#top"
            className="glass-inset inline-flex h-10 items-center gap-2.5 whitespace-nowrap rounded-full px-3.5 shadow-[var(--shadow-xs)] no-underline transition-[border-color,box-shadow,background-color] duration-[120ms] hover:bg-[var(--color-surface)] hover:shadow-[var(--shadow-sm)]"
            aria-label="FileSure"
          >
            <span className="whitespace-nowrap font-[var(--font-display)] text-base font-bold tracking-[-0.03em] text-[var(--color-primary)] sm:text-lg">
              FileSure
            </span>
            <span className="hidden whitespace-nowrap rounded-full border border-[var(--color-accent-border)] bg-[var(--color-accent-bg)] px-2 py-0.5 text-xs font-medium text-[var(--color-accent-text)] sm:inline-flex">
              Company Registry
            </span>
          </a>
        </div>

        {/* Center: Frosted glass floating capsule navigation with animated active pill */}
        <nav
          aria-label="Primary navigation"
          className="glass-inset hidden items-center gap-1 rounded-full p-1 shadow-[var(--shadow-xs)] md:flex"
        >
          <a
            href="#company-search"
            onClick={handleSearchClick}
            aria-current={activeSection === 'search' ? 'page' : undefined}
            className={cn(
              'relative inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-[color] duration-[120ms]',
              activeSection === 'search'
                ? 'text-[var(--color-on-primary)]'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
            )}
          >
            {activeSection === 'search' && (
              <motion.span
                layoutId="header-nav-pill"
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 rounded-full bg-[var(--color-primary)] shadow-[var(--shadow-xs)]"
              />
            )}
            <Search className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
            <span className="relative z-10">Company Search</span>
          </a>

          <a
            href="#registry-overview"
            onClick={handleOverviewClick}
            aria-current={activeSection === 'overview' ? 'page' : undefined}
            className={cn(
              'relative inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-medium transition-[color] duration-[120ms]',
              activeSection === 'overview'
                ? 'text-[var(--color-on-primary)]'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)]'
            )}
          >
            {activeSection === 'overview' && (
              <motion.span
                layoutId="header-nav-pill"
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 rounded-full bg-[var(--color-primary)] shadow-[var(--shadow-xs)]"
              />
            )}
            <LayoutGrid className="relative z-10 h-3.5 w-3.5" aria-hidden="true" />
            <span className="relative z-10">Overview</span>
          </a>

          <a
            href="#about-filesure"
            className="inline-flex h-8 items-center whitespace-nowrap rounded-full px-4 text-sm font-medium text-[var(--color-text-secondary)] transition-[background-color,color] duration-[120ms] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]"
          >
            About FileSure
          </a>
        </nav>

        {/* Right: Theme switch, white pill website link, and obsidian dark CTA pill */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
            }
            aria-pressed={theme === 'dark'}
            className={cn(
              'glass-inset inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-xs font-medium text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)] transition-[background-color,border-color,color] duration-[120ms] hover:bg-[var(--color-surface)] hover:text-[var(--color-text)]'
            )}
          >
            {theme === 'dark' ? (
              <>
                <Sun
                  className="h-3.5 w-3.5 text-[var(--color-hero-gold)]"
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon
                  className="h-3.5 w-3.5 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>

          <a
            href="https://www.filesure.in"
            target="_blank"
            rel="noopener noreferrer"
            className="glass-inset hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-sm font-medium text-[var(--color-text)] shadow-[var(--shadow-xs)] transition-[background-color,border-color] duration-[120ms] hover:bg-[var(--color-surface)] md:inline-flex"
          >
            <span>Official website</span>
            <ExternalLink
              className="h-3.5 w-3.5 text-[var(--color-text-secondary)]"
              aria-hidden="true"
            />
          </a>

          <button
            type="button"
            onClick={handleSearchClick}
            className="hidden h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--color-ink-cta)] px-4 text-sm font-semibold text-[var(--color-surface)] shadow-[var(--shadow-xs)] transition-[opacity,transform] duration-[120ms] hover:opacity-92 active:translate-y-px md:inline-flex"
          >
            <span>Search registry</span>
          </button>

          {/* Mobile menu toggle */}
          <button
            type="button"
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] shadow-[var(--shadow-xs)] transition-[background-color,border-color] duration-[120ms] hover:bg-[var(--color-surface-subtle)] md:hidden"
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile collapsible navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="glass-dropdown border-x-0 border-b-0 px-4 py-3 md:hidden"
          >
            <div className="flex flex-col gap-1.5">
              <a
                href="#company-search"
                onClick={handleSearchClick}
                className={cn(
                  'flex min-h-11 items-center gap-2.5 rounded-full px-4 py-2 text-sm font-medium',
                  activeSection === 'search'
                    ? 'bg-[var(--color-accent-bg)] text-[var(--color-accent-text)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]'
                )}
              >
                <Search
                  className="h-4 w-4 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>Company Search</span>
              </a>
              <a
                href="#registry-overview"
                onClick={handleOverviewClick}
                className={cn(
                  'flex min-h-11 items-center gap-2.5 rounded-full px-4 py-2 text-sm font-medium',
                  activeSection === 'overview'
                    ? 'bg-[var(--color-accent-bg)] text-[var(--color-accent-text)]'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]'
                )}
              >
                <LayoutGrid
                  className="h-4 w-4 text-[var(--color-primary)]"
                  aria-hidden="true"
                />
                <span>Overview</span>
              </a>
              <a
                href="#about-filesure"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center rounded-full px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
              >
                About FileSure
              </a>
              <a
                href="https://www.filesure.in"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center justify-between rounded-full px-4 py-2 text-sm font-medium text-[var(--color-text-secondary)] hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-text)]"
              >
                <span>Official website</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleSearchClick}
                  className="flex h-11 w-full cursor-pointer items-center justify-center rounded-full bg-[var(--color-ink-cta)] text-sm font-semibold text-[var(--color-surface)]"
                >
                  Search registry
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
