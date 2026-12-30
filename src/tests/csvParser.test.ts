import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseCompaniesCsv } from '@/lib/csvParser';

const REAL_CSV_PATH = path.resolve(
  process.cwd(),
  'public/data/companies.csv'
);

describe('parseCompaniesCsv', () => {
  it('parses the full supplied 600-company dataset accurately', () => {
    const csvText = fs.readFileSync(REAL_CSV_PATH, 'utf8');
    const dataset = parseCompaniesCsv(csvText);

    expect(dataset.records).toHaveLength(600);
    expect(dataset.availableColumns).toEqual([
      'company_number',
      'name',
      'old_name',
      'state',
      'incorporated',
      'status',
      'paid_up_capital_inr',
    ]);
    expect(dataset.states).toEqual([
      'Delhi',
      'Gujarat',
      'Karnataka',
      'Kerala',
      'Maharashtra',
      'Rajasthan',
      'Tamil Nadu',
      'Telangana',
      'Uttar Pradesh',
      'West Bengal',
    ]);
    expect(dataset.statuses).toEqual([
      'Active',
      'Amalgamated',
      'Strike Off',
      'Under Liquidation',
    ]);
    expect(dataset.stats.duplicateCinRows).toBe(0);
    expect(dataset.stats.missingFieldCounts.old_name).toBe(510);
  });

  it('handles missing optional fields gracefully without crashing', () => {
    const csvWithMissingFields = [
      'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr',
      'U11111MH2020PTC000001,Alpha Ventures Private Limited,,Maharashtra,,,',
      'U22222DL2019PLC000002,Beta Holdings Limited,,Delhi,2019-06-15,Active,invalid',
    ].join('\n');

    const dataset = parseCompaniesCsv(csvWithMissingFields);
    expect(dataset.records).toHaveLength(2);
    expect(dataset.records[0]?.oldName).toBeNull();
    expect(dataset.records[0]?.incorporated).toBeNull();
    expect(dataset.records[0]?.paidUpCapitalInr).toBeNull();
    expect(dataset.records[0]?.status).toBe('Unknown');
    expect(dataset.records[1]?.paidUpCapitalInr).toBeNull();
  });

  it('deduplicates duplicate CIN rows during ingestion', () => {
    const csvWithDuplicates = [
      'company_number,name,old_name,state,incorporated,status,paid_up_capital_inr',
      'U63241UP2023PTC100000,Chandika Textiles Private Limited,,Uttar Pradesh,2023-07-22,Strike Off,14200000',
      'u63241-up-2023-ptc-100000,Chandika Textiles Private Limited,,Uttar Pradesh,2023-07-22,Strike Off,14200000',
      'U26441RJ1988PLC100137,Bluepeak Infra India Limited,,Rajasthan,1988-03-18,Active,1500000',
    ].join('\n');

    const dataset = parseCompaniesCsv(csvWithDuplicates);
    expect(dataset.records).toHaveLength(2);
    expect(dataset.stats.duplicateCinRows).toBe(1);
  });

  it('throws a clear error for an empty CSV or header-only CSV', () => {
    expect(() => parseCompaniesCsv('')).toThrow(/empty/i);
    expect(() =>
      parseCompaniesCsv('company_number,name,old_name,state,incorporated,status,paid_up_capital_inr\n')
    ).toThrow(/zero company records/i);
  });
});
