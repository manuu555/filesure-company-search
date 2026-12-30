import fs from 'node:fs';
import path from 'node:path';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '@/App';
import { clearCompanyDatasetCache } from '@/services/companyDataService';

const REAL_CSV_PATH = path.resolve(
  process.cwd(),
  'public/data/companies.csv'
);
const REAL_CSV_TEXT = fs.readFileSync(REAL_CSV_PATH, 'utf8');

function mockFetchSuccess(csvText = REAL_CSV_TEXT) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      statusText: 'OK',
      text: async () => csvText,
    })
  );
}

describe('FileSure App integration tests', () => {
  beforeEach(() => {
    clearCompanyDatasetCache();
    window.history.replaceState(null, '', '/');
    mockFetchSuccess();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('shows skeleton loading state then empty state once CSV loads', async () => {
    render(<App />);
    expect(
      screen.getByLabelText('Loading company registry')
    ).toBeInTheDocument();

    expect(
      await screen.findByRole('heading', {
        name: 'Start with a company name or CIN.',
      })
    ).toBeInTheDocument();
    expect(screen.getByText(/600 verified records/i)).toBeInTheDocument();
  });

  it('renders error state and allows retry when CSV fails to load', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Server Error',
        text: async () => '',
      }).mockResolvedValueOnce({
        ok: true,
        status: 200,
        statusText: 'OK',
        text: async () => REAL_CSV_TEXT,
      })
    );

    const user = userEvent.setup();
    render(<App />);

    expect(
      await screen.findByText('Unable to load company registry')
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /retry loading registry/i })
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Start with a company name or CIN.',
      })
    ).toBeInTheDocument();
  });

  it('searches by exact CIN, opens details drawer, and copies CIN', async () => {
    const user = userEvent.setup();
    const writeTextMock = vi
      .spyOn(navigator.clipboard, 'writeText')
      .mockResolvedValue(undefined);

    render(<App />);

    const input = await screen.findByPlaceholderText(
      'Enter company name, previous name or CIN...'
    );
    await user.type(input, 'U91543WB1991PTC100411{Enter}');

    const table = await screen.findByRole('table');
    expect(
      within(table).getByText('Quillon Agro India Private Limited')
    ).toBeInTheDocument();
    expect(within(table).getByText('Everline Foods Pvt Ltd')).toBeInTheDocument();

    await user.click(
      within(table).getByRole('button', {
        name: /view details for quillon agro india private limited/i,
      })
    );

    const dialog = await screen.findByRole('dialog');
    expect(
      within(dialog).getByRole('heading', {
        name: 'Quillon Agro India Private Limited',
      })
    ).toBeInTheDocument();
    expect(within(dialog).getByText('₹4,74,00,000')).toBeInTheDocument();

    await user.click(within(dialog).getByRole('button', { name: /copy cin/i }));
    expect(writeTextMock).toHaveBeenCalledWith('U91543WB1991PTC100411');
    expect(await within(dialog).findByText('Copied')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
  });

  it('supports live suggestions, keyboard navigation, and no-results recovery', async () => {
    const user = userEvent.setup();
    render(<App />);

    const input = await screen.findByPlaceholderText(
      'Enter company name, previous name or CIN...'
    );

    // Ctrl+K focuses search input
    input.blur();
    await user.keyboard('{Control>}k{/Control}');
    expect(input).toHaveFocus();

    // Suggestions from real CSV
    await user.type(input, 'Everline Foods');
    const listbox = await screen.findByRole('listbox');
    expect(
      within(listbox).getByText(/Quillon Agro India Private Limited/i)
    ).toBeInTheDocument();

    await user.keyboard('{ArrowDown}{Enter}');
    expect(
      await screen.findByText(/matching compan/i)
    ).toBeInTheDocument();

    // No-results state
    await user.clear(input);
    await user.type(input, 'NonExistentQuantumCorp{Enter}');

    expect(
      await screen.findByRole('heading', { name: 'No companies found.' })
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /clear search and filters/i })
    );
    expect(
      await screen.findByRole('heading', {
        name: 'Start with a company name or CIN.',
      })
    ).toBeInTheDocument();
  });

  it('filters by State and Company Status and clears filters', async () => {
    const user = userEvent.setup();
    render(<App />);

    await screen.findByRole('heading', {
      name: 'Start with a company name or CIN.',
    });

    await user.click(screen.getByRole('combobox', { name: 'Filter by state' }));
    await user.click(await screen.findByRole('option', { name: 'Delhi' }));

    expect(await screen.findByText('70 matching companies')).toBeInTheDocument();

    await user.click(
      screen.getByRole('combobox', { name: 'Filter by company status' })
    );
    await user.click(await screen.findByRole('option', { name: 'Strike Off' }));

    expect(screen.getByText('2 active filters')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /clear all filters/i })
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Start with a company name or CIN.',
      })
    ).toBeInTheDocument();
  });
});
