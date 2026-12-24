const formats = new Map<string, Intl.NumberFormat>();

function format(currency: string, fraction: boolean): Intl.NumberFormat {
  const key = `${currency}:${fraction}`;
  let f = formats.get(key);
  if (!f) {
    f = new Intl.NumberFormat('en', {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      ...(fraction ? {} : { minimumFractionDigits: 0, maximumFractionDigits: 0 }),
    });
    formats.set(key, f);
  }
  return f;
}

function digits(currency: string): number {
  return format(currency, true).resolvedOptions().maximumFractionDigits ?? 2;
}

/** Minor units to a price: 490000 NGN → ₦4,900; 490050 → ₦4,900.50. */
export function money(minor: number, currency: string): string {
  const scale = 10 ** digits(currency);
  const whole = minor % scale === 0;
  return format(currency, !whole).format(minor / scale);
}
