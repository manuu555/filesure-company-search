import fs from 'node:fs';
import path from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseCompaniesCsv } from '@/lib/csvParser';
import { CompanySearchEngine } from '@/lib/searchEngine';
import type { CompanyDataset } from '@/types/company';

const REAL_CSV_PATH = path.resolve(
  process.cwd(),
  'public/data/companies.csv'
);

let dataset: CompanyDataset;
let engine: CompanySearchEngine;

beforeAll(() => {
  const csvText = fs.readFileSync(REAL_CSV_PATH, 'utf8');
  dataset = parseCompaniesCsv(csvText);
  engine = new CompanySearchEngine(dataset.records);
});

describe('CompanySearchEngine against real 600-company dataset', () => {
  it('1. matches exact registered company name and ranks it ahead of partial matches', () => {
    const results = engine.search('Chandika Textiles Private Limited');
    expect(results.length).toBeGreaterThanOrEqual(3);
    expect(results[0]?.priority).toBe(2);
    expect(results[0]?.matchType).toBe('exact-name');
    expect(results[0]?.company.name).toBe('Chandika Textiles Private Limited');

    // Canonical suffix variation ("Pvt Ltd" -> "Private Limited")
    const pvtResults = engine.search('chandika textiles pvt ltd');
    expect(pvtResults[0]?.priority).toBe(2);
    expect(pvtResults[0]?.company.name).toBe('Chandika Textiles Private Limited');
  });

  it('2. matches incorrectly spelled company names using fuzzy matching', () => {
    const results = engine.search('Chandka Textles');
    expect(results.length).toBeGreaterThan(0);
    expect(
      results.some((r) => r.company.name.includes('Chandika Textiles'))
    ).toBe(true);

    const typo2 = engine.search('Blupeek Infro');
    expect(
      typo2.some((r) => r.company.name.includes('Bluepeak Infra'))
    ).toBe(true);

    const transposed = engine.search('Bulepeak');
    expect(
      transposed.some((r) => r.company.name.includes('Bluepeak'))
    ).toBe(true);
  });

  it('3. matches previous company names (exact and canonicalized) at Priority 3', () => {
    const results = engine.search('Everline Foods Pvt Ltd');
    expect(results.length).toBeGreaterThan(0);
    expect(results[0]?.priority).toBe(3);
    expect(results[0]?.matchType).toBe('exact-old-name');
    expect(results[0]?.company.companyNumber).toBe('U91543WB1991PTC100411');
    expect(results[0]?.company.name).toBe('Quillon Agro India Private Limited');

    // Suffix-normalized variant should also match Priority 3
    const normalizedVariant = engine.search('Everline Foods Private Limited');
    expect(normalizedVariant[0]?.priority).toBe(3);
    expect(normalizedVariant[0]?.company.companyNumber).toBe(
      'U91543WB1991PTC100411'
    );

    // Misspelled previous name should match via Priority 6 fuzzy-old-name
    const fuzzyOld = engine.search('Everlne Foods');
    expect(fuzzyOld[0]?.priority).toBe(6);
    expect(fuzzyOld[0]?.matchType).toBe('fuzzy-old-name');
    expect(fuzzyOld[0]?.company.companyNumber).toBe('U91543WB1991PTC100411');
  });

  it('4. matches exact CIN at Priority 1 regardless of casing or dashes', () => {
    const exact = engine.search('U63241UP2023PTC100000');
    expect(exact).toHaveLength(1);
    expect(exact[0]?.priority).toBe(1);
    expect(exact[0]?.matchType).toBe('exact-cin');
    expect(exact[0]?.company.name).toBe('Chandika Textiles Private Limited');

    const normalizedCin = engine.search(' u26441-rj-1988-plc-100137 ');
    expect(normalizedCin).toHaveLength(1);
    expect(normalizedCin[0]?.priority).toBe(1);
    expect(normalizedCin[0]?.company.companyNumber).toBe('U26441RJ1988PLC100137');

    // Partial CIN fragment matching
    const partialCin = engine.search('100137');
    expect(partialCin[0]?.matchType).toBe('partial-cin');
    expect(partialCin[0]?.company.companyNumber).toBe('U26441RJ1988PLC100137');
  });

  it('5. matches partial company names cleanly', () => {
    const results = engine.search('Bluepeak Soft');
    expect(results.length).toBeGreaterThan(0);
    expect(
      results.every(
        (r) =>
          r.company.name.toLowerCase().includes('bluepeak') ||
          (r.company.oldName ?? '').toLowerCase().includes('bluepeak')
      )
    ).toBe(true);
  });

  it('6. filters by State accurately using real CSV counts', () => {
    const delhiCompanies = engine.search('', { state: 'Delhi', status: '' });
    expect(delhiCompanies).toHaveLength(70);
    expect(delhiCompanies.every((r) => r.company.state === 'Delhi')).toBe(true);
  });

  it('7. filters by Company Status accurately using real CSV counts', () => {
    const active = engine.search('', { state: '', status: 'Active' });
    expect(active).toHaveLength(339);
    expect(active.every((r) => r.company.status === 'Active')).toBe(true);

    const strikeOff = engine.search('', { state: '', status: 'Strike Off' });
    expect(strikeOff).toHaveLength(85);
  });

  it('8. combines search query with state and status filters', () => {
    const combined = engine.search('Chandika Textiles Private Limited', {
      state: 'Karnataka',
      status: 'Active',
    });
    expect(combined).toHaveLength(1);
    expect(combined[0]?.company.companyNumber).toBe('U48131KA2018PTC181652');
    expect(combined[0]?.company.state).toBe('Karnataka');
    expect(combined[0]?.company.status).toBe('Active');
  });

  it('9. returns empty array for empty search without active filters', () => {
    expect(engine.search('')).toEqual([]);
    expect(engine.search('   ')).toEqual([]);
  });

  it('10. returns zero results for unrelated or non-existent companies instead of padding noise', () => {
    expect(engine.search('NonExistentQuantumCorp')).toEqual([]);
    expect(engine.search('Reliance Private Limited')).toEqual([]);
    expect(engine.search('Microsoft India Private Limited')).toEqual([]);
  });

  it('11. handles special characters and parentheses normalization', () => {
    expect(engine.search('@@@###$$$%%%')).toEqual([]);
    expect(engine.search('---()---')).toEqual([]);

    const parenMatch = engine.search('Girnar Infra India Limited');
    expect(parenMatch[0]?.priority).toBe(2);
    expect(parenMatch[0]?.company.name).toBe('Girnar Infra (India) Limited');

    const wrappedSpecial = engine.search('!@#Chandika!@#Textiles!@#');
    expect(
      wrappedSpecial.some((r) =>
        r.company.name.includes('Chandika Textiles')
      )
    ).toBe(true);
  });

  it('12. handles very long search input safely and quickly', () => {
    const longInput = 'A'.repeat(1500);
    const start = performance.now();
    const res = engine.search(longInput);
    const elapsed = performance.now() - start;

    expect(Array.isArray(res)).toBe(true);
    expect(res).toHaveLength(0);
    expect(elapsed).toBeLessThan(250);
  });

  it('13. handles records with missing fields during search', () => {
    const minimalEngine = new CompanySearchEngine([
      {
        id: 'U00000MH2020PTC000001',
        companyNumber: 'U00000MH2020PTC000001',
        normalizedCin: 'U00000MH2020PTC000001',
        name: 'Standalone Entity Private Limited',
        normalizedName: 'standalone entity private limited',
        canonicalName: 'standalone entity private limited',
        oldName: null,
        normalizedOldName: '',
        canonicalOldName: '',
        state: 'Maharashtra',
        incorporated: null,
        status: 'Active',
        paidUpCapitalInr: null,
      },
    ]);

    const res = minimalEngine.search('Standalone Entity');
    expect(res).toHaveLength(1);
    expect(res[0]?.company.oldName).toBeNull();
  });

  it('14. prevents duplicate results per company while keeping distinct CINs with identical names', () => {
    // Same registered name across multiple states/CINs must remain distinguishable
    const sameNameMatches = engine.search('Kaveriya Trading Private Limited');
    const exactSameName = sameNameMatches.filter(
      (r) => r.company.name === 'Kaveriya Trading Private Limited'
    );
    expect(exactSameName).toHaveLength(5);

    const uniqueIds = new Set(sameNameMatches.map((r) => r.company.id));
    expect(uniqueIds.size).toBe(sameNameMatches.length);
  });
});
