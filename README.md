# FileSure – Company Intelligence Search

A modern Indian corporate registry search application built for the FileSure AI Builder take-home assessment. Designed with an institutional Radiant Azure glassmorphic light/dark aesthetic and frosted layered surfaces, it delivers fast, deterministic-first search across the supplied 600-company dataset (`public/data/companies.csv`) with exact CIN resolution, previous-name matching, normalization, typo-tolerant fuzzy search, state/status filtering, sorting, and an accessible company details drawer.

---

## Project Overview

Chartered accountants, legal professionals, and business owners frequently search Indian corporate records using partial names, outdated legal names, punctuation variants (such as `Pvt Ltd` vs `Private Limited` or `(India)`), typos, or 21-character Corporate Identification Numbers (CINs).

FileSure Company Intelligence Search solves this with a dedicated 6-tier search engine layered over PapaParse CSV ingestion and Fuse.js approximate matching, backed by strict TypeScript models, responsive desktop/mobile views, and end-to-end verification.

---

## Technology Stack

- **Frontend:** React 19, TypeScript (strict mode), Vite 6
- **Styling & UI Primitives:** Tailwind CSS v4, Radix UI (`@radix-ui/react-dialog`, `@radix-ui/react-select`, `@radix-ui/react-slot`), `class-variance-authority`, `clsx`, `tailwind-merge`
- **Motion:** Framer Motion (`framer-motion`) with `<MotionConfig reducedMotion="user">`
- **Search & Data:** PapaParse (`papaparse`), Fuse.js (`fuse.js`), custom deterministic normalization and priority ranking
- **Icons:** Lucide React (`lucide-react`)
- **Testing:** Vitest, React Testing Library, jsdom, Playwright
- **Deployment:** GitHub & Vercel (`vercel.json` included)

---

## Features

- **Multi-Priority Search Engine:** Prioritizes exact CIN matches first, followed by exact registered names, exact previous names, partial name/CIN matches, fuzzy name matches, and fuzzy previous-name matches.
- **Data & Query Normalization:** Case-insensitive matching, whitespace collapsing, punctuation stripping (e.g., matching `Girnar Infra India Limited` to `Girnar Infra (India) Limited`), and corporate legal suffix canonicalization (`Pvt Ltd` ↔ `Private Limited`, `Ltd` ↔ `Limited`).
- **False-Positive Guard:** Separates distinctive brand tokens from generic corporate words (`Private`, `Limited`, `India`) so queries for non-existent companies do not match unrelated entities simply because they end in `Private Limited`.
- **Live Autocomplete Suggestions:** Real-time suggestions built from verified CSV records with match-reason indicators (`Exact CIN match`, `Previous name match`, `Fuzzy spelling match`, etc.) and full keyboard navigation (`ArrowDown`, `ArrowUp`, `Enter`, `Escape`).
- **Dynamic Facet Filters & Sorting:** State and Company Status dropdowns, quick status toggles, and `All statuses` directory browsing populated exclusively from the actual CSV values (`10` states, `4` statuses), paired with client-side sorting (Relevance, Name A–Z, Paid-up Capital, and Incorporation Date).
- **Responsive Desktop Table & Mobile Cards:** Clean horizontal table on desktop with highlighted match segments and inline CIN copy, toggleable to a frosted desktop cards grid, and automatic responsive cards on mobile with zero horizontal overflow.
- **Accessible Glassmorphic Profile Modal:** Opens centered on desktop and mobile when selecting any result to show all verified CSV fields (registered name, CIN with copy button, previous name, state, status, incorporation date, and paid-up capital in INR) with explicit `Not recorded` indicators for missing values.
- **Complete State & Navigation Coverage:** Light/Dark theme persistence, skeleton loading state, interactive CSV overview (`All statuses` directory browser + 10-state chart + 16-segment status meters), non-destructive same-page Overview/Search switcher, helpful no-results recovery, CSV error retry, and URL query parameter sync (`?q=...&state=...&status=...&browse=all`).

---

## Search Algorithm Explanation

Every query runs through a 6-priority ranking pipeline inside `src/lib/searchEngine.ts`:

1. **Priority 1 — Exact CIN (`exact-cin`):** Compares alphanumeric-normalized uppercase CINs (`normalizeCin`). Handles spaces, dashes, and lowercase input (`u26441-rj-1988-plc-100137`) directly without relying on Fuse.js.
2. **Priority 2 — Exact Registered Name (`exact-name`):** Matches exact normalized names (`normalizeText`) and corporate-suffix-canonicalized names (`canonicalizeCompanyName`).
3. **Priority 3 — Exact Previous Name (`exact-old-name`):** Matches `old_name` after normalization and suffix canonicalization (`Everline Foods Pvt Ltd` ↔ `Everline Foods Private Limited`).
4. **Priority 4 — Partial Matching (`partial-name`, `partial-cin`, `partial-old-name`):** Ranks starts-with prefixes ahead of word-boundary token prefixes, substring matches, partial CIN fragments, and partial previous-name matches.
5. **Priority 5 — Fuzzy Registered Name (`fuzzy-name`):** Runs Fuse.js (`threshold: 0.38`, `ignoreLocation: true`) over distinctive tokens and full canonical names to catch spelling mistakes such as `"Chandka Textles"` or `"Blupeek Infro"`.
6. **Priority 6 — Fuzzy Previous Name (`fuzzy-old-name`):** Runs Fuse.js on previous company names for typo tolerance on historical names.

Results are deduplicated by unique company ID (`normalizedCin`) and sorted deterministically by priority, match score, status (`Active` first), company name, and CIN so companies sharing the same registered name across different states remain clearly distinguishable.

---

## Architecture

```text
public/
  data/
    companies.csv                 # Supplied 600-company registry dataset
src/
  components/
    companies/
      CompanyCard.tsx             # Frosted company result card
      CompanyDetailsDrawer.tsx    # Centered glassmorphic company profile modal
      CompanyStatusBadge.tsx      # Semantic status pill
      CompanyTable.tsx            # Desktop results table with match highlights
      HighlightedText.tsx         # Safe token/phrase match highlighter
    layout/
      Footer.tsx                  # Grounded morphic footer with live CSV links
      Header.tsx                  # Sticky frosted capsule navbar & theme switch
    search/
      ActiveFilters.tsx           # Active query & facet chips + count
      SearchBar.tsx               # Combobox input, Ctrl/Cmd+K & /, validation
      SearchFilters.tsx           # Glass State/Status selects & quick toggles
      SearchSuggestions.tsx       # Keyboard-navigable CSV suggestions
    states/
      EmptyState.tsx              # Same-page overview, 3 cards, state/status charts
      ErrorState.tsx              # CSV/search error recovery state
      LoadingState.tsx            # Skeleton loader
      NoResults.tsx               # Helpful zero-match state
    ui/                           # Reusable Tailwind + Radix UI primitives
  hooks/
    useCompanySearch.ts           # Debounced search, URL sync & history state
  lib/
    clipboard.ts                  # Clipboard API + fallback helper
    csvParser.ts                  # PapaParse CSV ingestion & deduplication
    format.ts                     # INR currency, date, and count formatters
    highlight.ts                  # Query segment splitter
    normalize.ts                  # Text, CIN, and suffix normalization
    searchEngine.ts               # 6-priority hybrid exact + Fuse.js engine
    utils.ts                      # Tailwind class merge helper
  services/
    companyDataService.ts         # Single-load CSV cache & error handling
  tests/
    setup.ts                      # Vitest DOM setup
    csvParser.test.ts             # CSV schema, missing values, dedupe tests
    searchEngine.test.ts          # 14 search engine & dataset tests
    App.test.tsx                  # UI, drawer, keyboard & filter tests
  types/
    company.ts                    # Strict TypeScript domain interfaces
  App.tsx
  index.css                       # Radiant Azure glassmorphic tokens & base styles
  main.tsx
e2e/
  company-search.spec.ts          # Playwright desktop & mobile E2E tests
ai-chats/                         # Genuine, unedited AI session transcripts
```

---

## Installation & Local Development

### Prerequisites

- Node.js `18+` (tested on Node `24.15.0`)
- npm `10+`

### Setup

```bash
npm install
```

### Development Commands

```bash
# Start local Vite development server
npm run dev

# Type-check TypeScript strictly
npm run typecheck

# Build production bundle into dist/
npm run build

# Preview production build locally
npm run preview
```

---

## Testing Instructions

### Unit & Integration Tests (Vitest + React Testing Library)

```bash
npm test
```

Covers CSV parsing of all 600 records, missing fields, duplicate CIN deduplication, all 6 search ranking tiers, typo tolerance, previous names, exact CIN normalization, combined state/status filters, special characters, long inputs, drawer interactions, CIN copy, and keyboard shortcuts (`Ctrl/Cmd + K`, `ArrowDown`, `Enter`, `Escape`).

### End-to-End Tests (Playwright)

```bash
npm run build
npm run test:e2e
```

Runs Playwright tests against the built preview server across desktop (`1280x800`) and mobile (`375x812`) viewports, verifying real CSV loading, CIN lookup, fuzzy search, filter URL persistence, drawer open/close, and zero horizontal overflow.

*(If Google Chrome is not installed on your system, run `npx playwright install chromium` and adjust `playwright.config.ts` if needed.)*

---

## Deployment Instructions (GitHub + Vercel)

1. Push this repository to a public GitHub repository (`public/data/companies.csv` and `vercel.json` are included).
2. Import the repository in [Vercel](https://vercel.com/new):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Deploy — `vercel.json` configures SPA routing rewrites while serving `/data/companies.csv` cleanly with cache headers.
