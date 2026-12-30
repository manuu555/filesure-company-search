import { parseCompaniesCsv } from '@/lib/csvParser';
import type { CompanyDataset } from '@/types/company';

const DEFAULT_CSV_URL = `${import.meta.env.BASE_URL}data/companies.csv`;

let cachedDataset: CompanyDataset | null = null;
let inflightLoad: Promise<CompanyDataset> | null = null;

export async function loadCompanyDataset(
  csvUrl: string = DEFAULT_CSV_URL,
  options: { forceRefresh?: boolean } = {}
): Promise<CompanyDataset> {
  if (!options.forceRefresh && cachedDataset && csvUrl === DEFAULT_CSV_URL) {
    return cachedDataset;
  }

  if (!options.forceRefresh && inflightLoad && csvUrl === DEFAULT_CSV_URL) {
    return inflightLoad;
  }

  const fetchTask = (async () => {
    const response = await fetch(csvUrl, {
      headers: {
        Accept: 'text/csv,text/plain;q=0.9,*/*;q=0.8',
      },
    });

    if (!response.ok) {
      throw new Error(
        `Failed to load registry CSV (HTTP ${response.status} ${response.statusText || 'Error'}).`
      );
    }

    const csvText = await response.text();
    const dataset = parseCompaniesCsv(csvText);

    if (csvUrl === DEFAULT_CSV_URL) {
      cachedDataset = dataset;
    }
    return dataset;
  })();

  if (csvUrl === DEFAULT_CSV_URL) {
    inflightLoad = fetchTask.finally(() => {
      inflightLoad = null;
    });
    return inflightLoad;
  }

  return fetchTask;
}

export function clearCompanyDatasetCache(): void {
  cachedDataset = null;
  inflightLoad = null;
}
