const inrFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

export function formatPaidUpCapital(amount: number | null): string {
  if (amount === null || !Number.isFinite(amount)) {
    return 'Not recorded';
  }
  return inrFormatter.format(amount);
}

export function formatIncorporationDate(isoDate: string | null): string {
  if (!isoDate) {
    return 'Not recorded';
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) {
    return isoDate;
  }

  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month, day));
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }

  return dateFormatter.format(parsed);
}

export function formatCount(count: number): string {
  return new Intl.NumberFormat('en-IN').format(count);
}
