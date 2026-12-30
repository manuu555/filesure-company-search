import Papa from 'papaparse';
import {
  canonicalizeCompanyName,
  normalizeCin,
  normalizeText,
} from '@/lib/normalize';
import type {
  CompanyDataset,
  CompanyRecord,
  CsvParseStats,
  RawCompanyCsvRow,
} from '@/types/company';

const STATUS_DISPLAY_ORDER = [
  'Active',
  'Amalgamated',
  'Strike Off',
  'Under Liquidation',
];

function cleanCell(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function parseOptionalNumber(raw: string): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseOptionalDate(raw: string): string | null {
  if (!raw) return null;
  return /^\d{4}-\d{2}-\d{2}$/.test(raw) ? raw : raw;
}

/**
 * Parses a FileSure company registry CSV string via PapaParse, validates schema,
 * normalizes text/CIN values, deduplicates by normalized CIN, and extracts actual
 * state and status facet values from the dataset.
 */
export function parseCompaniesCsv(csvText: string): CompanyDataset {
  const trimmed = csvText.trim();
  if (!trimmed) {
    throw new Error('The company registry CSV file is empty.');
  }

  const parsed = Papa.parse<RawCompanyCsvRow>(trimmed, {
    header: true,
    skipEmptyLines: 'greedy',
    transformHeader: (header) => header.trim(),
  });

  if (parsed.errors.length > 0 && parsed.data.length === 0) {
    throw new Error(
      `Unable to parse company CSV: ${parsed.errors[0]?.message ?? 'Malformed CSV syntax'}`
    );
  }

  const availableColumns = (parsed.meta.fields ?? []).filter(Boolean);
  if (availableColumns.length === 0) {
    throw new Error('The CSV header row could not be detected.');
  }

  const missingFieldCounts: Record<string, number> = {};
  for (const col of availableColumns) {
    missingFieldCounts[col] = 0;
  }

  const seenCins = new Set<string>();
  const records: CompanyRecord[] = [];
  const stateSet = new Set<string>();
  const statusSet = new Set<string>();

  let skippedRows = 0;
  let duplicateCinRows = 0;

  for (let index = 0; index < parsed.data.length; index += 1) {
    const row = parsed.data[index];
    if (!row) {
      skippedRows += 1;
      continue;
    }

    for (const col of availableColumns) {
      const rawVal = row[col as keyof RawCompanyCsvRow];
      if (!rawVal || String(rawVal).trim() === '') {
        missingFieldCounts[col] = (missingFieldCounts[col] ?? 0) + 1;
      }
    }

    const companyNumber = cleanCell(row.company_number);
    const name = cleanCell(row.name);
    const oldNameRaw = cleanCell(row.old_name);
    const state = cleanCell(row.state);
    const incorporatedRaw = cleanCell(row.incorporated);
    const status = cleanCell(row.status);
    const paidUpCapitalRaw = cleanCell(row.paid_up_capital_inr);

    if (!companyNumber && !name) {
      skippedRows += 1;
      continue;
    }

    const normalizedCin = normalizeCin(companyNumber);
    const dedupeKey = normalizedCin || `ROW-${index + 1}-${normalizeText(name)}`;

    if (normalizedCin && seenCins.has(normalizedCin)) {
      duplicateCinRows += 1;
      continue;
    }
    if (normalizedCin) {
      seenCins.add(normalizedCin);
    }

    if (state) {
      stateSet.add(state);
    }
    if (status) {
      statusSet.add(status);
    }

    const oldName = oldNameRaw || null;

    records.push({
      id: dedupeKey,
      companyNumber: companyNumber || 'Not recorded',
      normalizedCin,
      name: name || 'Unnamed Entity',
      normalizedName: normalizeText(name),
      canonicalName: canonicalizeCompanyName(name),
      oldName,
      normalizedOldName: oldName ? normalizeText(oldName) : '',
      canonicalOldName: oldName ? canonicalizeCompanyName(oldName) : '',
      state: state || 'Not recorded',
      incorporated: parseOptionalDate(incorporatedRaw),
      status: status || 'Unknown',
      paidUpCapitalInr: parseOptionalNumber(paidUpCapitalRaw),
    });
  }

  if (records.length === 0) {
    throw new Error('The CSV contains headers but zero company records.');
  }

  const states = Array.from(stateSet).sort((a, b) => a.localeCompare(b));
  const statuses = Array.from(statusSet).sort((a, b) => {
    const idxA = STATUS_DISPLAY_ORDER.indexOf(a);
    const idxB = STATUS_DISPLAY_ORDER.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return a.localeCompare(b);
  });

  const stats: CsvParseStats = {
    totalRowsRead: parsed.data.length,
    validRecords: records.length,
    skippedRows,
    duplicateCinRows,
    missingFieldCounts,
  };

  return {
    records,
    states,
    statuses,
    availableColumns,
    stats,
  };
}
