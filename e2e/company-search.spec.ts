import { expect, test } from '@playwright/test';

test.describe('FileSure Company Search E2E', () => {
  test('loads real CSV, searches by CIN, previous name, and typo, copies CIN, and filters with zero console errors', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    const csvResponse = await page.request.get('/data/companies.csv');
    expect(csvResponse.ok()).toBe(true);
    const csvBody = await csvResponse.text();
    expect(csvBody.trim().split(/\r?\n/)).toHaveLength(601);

    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: 'Find any Indian company.' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Start with a company name or CIN.' })
    ).toBeVisible();
    await expect(page.getByText('600 verified records')).toBeVisible();

    const searchInput = page.getByPlaceholder(
      'Enter company name, previous name or CIN...'
    );

    // 1. Exact CIN lookup
    await searchInput.fill('U91543WB1991PTC100411');
    await searchInput.press('Enter');
    await expect(
      page.getByRole('table').getByText('Quillon Agro India Private Limited')
    ).toBeVisible();

    // Open drawer, check fields, and Copy CIN
    await page
      .getByRole('button', {
        name: /view details for quillon agro india private limited/i,
      })
      .click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.getByText('Everline Foods Pvt Ltd')).toBeVisible();
    await expect(dialog.getByText('₹4,74,00,000')).toBeVisible();

    await dialog.getByRole('button', { name: /copy cin/i }).click();
    await expect(dialog.getByText('Copied', { exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();

    // 2. Fuzzy typo search
    await searchInput.fill('Chandka Textles');
    await searchInput.press('Enter');
    await expect(
      page
        .getByRole('table')
        .getByText('Chandika Textiles Private Limited')
        .first()
    ).toBeVisible();

    // 3. State + Status filtering & repeated switches + View toggle
    await page.getByRole('button', { name: 'Clear search' }).click();
    await page.getByRole('combobox', { name: 'Filter by state' }).click();
    await page.getByRole('option', { name: 'Delhi' }).click();
    await expect(page.getByText('70 matching companies')).toBeVisible();

    await page.getByRole('combobox', { name: 'Filter by state' }).click();
    await page.getByRole('option', { name: 'Karnataka' }).click();
    await expect(page.getByText('62 matching companies')).toBeVisible();

    // Status quick-toggle pills
    await page
      .getByRole('group', { name: 'Quick status toggles' })
      .getByRole('button', { name: 'Active' })
      .click();

    await expect(page).toHaveURL(/state=Karnataka/);
    await expect(page).toHaveURL(/status=Active/);
    await expect(page.getByText('35 matching companies')).toBeVisible();

    // Desktop Table / Cards toggle
    await page.getByRole('button', { name: 'Cards' }).click();
    await expect(page.locator('article').first()).toBeVisible();
    await page.getByRole('button', { name: 'Table' }).click();
    await expect(page.getByRole('table')).toBeVisible();

    // Verify browser Back restores previous state filter URL and Reload preserves filters
    await page.reload();
    await expect(page).toHaveURL(/state=Karnataka/);
    await expect(page).toHaveURL(/status=Active/);
    await expect(page.getByText('2 active filters')).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/state=Karnataka/);
    await expect(page).not.toHaveURL(/status=Active/);

    // 3b. Clear filters, browse all 600 companies via "All statuses", paginate, and toggle Dark/Light theme
    await page.getByRole('button', { name: 'Clear all filters' }).click();
    await expect(
      page.getByRole('heading', { name: 'Start with a company name or CIN.' })
    ).toBeVisible();

    await page
      .getByRole('group', { name: 'Quick status toggles' })
      .getByRole('button', { name: /All statuses/i })
      .click();
    await expect(page.getByText('Showing all 600 companies')).toBeVisible();
    await page.getByRole('button', { name: /^Next$/i }).click();
    await expect(page.getByText(/^Page 2 of /i)).toBeVisible();
    await page.getByRole('button', { name: 'Back to overview' }).click();
    await expect(
      page.getByRole('heading', { name: 'Start with a company name or CIN.' })
    ).toBeVisible();

    // Verify 1-click dataset lookup sample & Sort control
    await page.getByRole('button', { name: /CIN lookup:/i }).click();
    await expect(page.getByText('1 matching company')).toBeVisible();
    await page.getByRole('button', { name: 'Clear search' }).click();

    await page
      .getByRole('group', { name: 'Quick status toggles' })
      .getByRole('button', { name: 'Active' })
      .click();
    await page.getByRole('combobox', { name: 'Sort results' }).click();
    await page.getByRole('option', { name: 'Capital: High to Low' }).click();

    // Verify same-page Overview switcher preserves active search/filter results
    await page
      .getByRole('navigation', { name: 'Primary navigation' })
      .getByRole('link', { name: 'Overview' })
      .click();
    await expect(
      page.getByRole('heading', { name: 'Registered companies by state' })
    ).toBeVisible();
    await page.getByRole('button', { name: /Return to 339 results/i }).click();
    await expect(page.getByText('339 matching companies')).toBeVisible();

    await page.getByRole('button', { name: 'Clear all filters' }).click();
    await expect(
      page.getByRole('heading', { name: 'Start with a company name or CIN.' })
    ).toBeVisible();

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.mode ?? '')
      )
      .toBe('dark');
    await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.mode ?? '')
      )
      .toBe('light');

    // 4. Verify no horizontal overflow on desktop
    const hasDesktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasDesktopOverflow).toBe(false);

    // 5. Verify tablet viewport (768x1024) has zero horizontal overflow
    await page.setViewportSize({ width: 768, height: 1024 });
    const hasTabletOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasTabletOverflow).toBe(false);

    expect(consoleErrors).toEqual([]);
  });

  test('renders mobile cards and mobile drawer cleanly without horizontal overflow', async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    const searchInput = page.getByPlaceholder(
      'Enter company name, previous name or CIN...'
    );
    await expect(searchInput).toBeVisible();

    await searchInput.fill('Everline Foods Pvt Ltd');
    await searchInput.press('Enter');

    await expect(
      page.getByRole('heading', { name: 'Quillon Agro India Private Limited' })
    ).toBeVisible();

    await page
      .getByRole('button', { name: /view company details/i })
      .first()
      .click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toBeHidden();

    // Very long unbroken string must render NoResults cleanly on mobile with zero horizontal overflow
    const longInput = 'A'.repeat(400);
    await searchInput.fill(longInput);
    await searchInput.press('Enter');
    await expect(
      page.getByRole('heading', { name: 'No companies found.' })
    ).toBeVisible();

    const hasMobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasMobileOverflow).toBe(false);
    expect(consoleErrors).toEqual([]);
  });
});
