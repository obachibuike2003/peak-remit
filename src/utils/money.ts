/** Amounts are whole kobo everywhere (100 kobo = ₦1). Format only when displaying. */
export type Kobo = number;

const NAIRA = '\u20A6';
const MINUS = '\u2212';

interface FormatOptions {
  /** Leave out ".00" when there are no kobo. */
  trimZeros?: boolean;
  /** Show + or − in front, for money in and money out. */
  signed?: boolean;
}

export function formatNaira(kobo: Kobo, { trimZeros = false, signed = false }: FormatOptions = {}) {
  const abs = Math.abs(Math.trunc(kobo));
  const whole = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const rest = abs % 100;
  const decimals = trimZeros && rest === 0 ? '' : `.${String(rest).padStart(2, '0')}`;
  const sign = kobo < 0 ? MINUS : signed && kobo > 0 ? '+' : '';
  return `${sign}${NAIRA}${whole}${decimals}`;
}

/** Reads typed text such as "12,500.50" into kobo. Returns null when it is not an amount. */
export function parseNaira(input: string): Kobo | null {
  const match = /^(\d+)(?:\.(\d{0,2}))?$/.exec(input.replace(/[,\s\u20A6]/g, ''));
  if (!match) return null;
  const kobo = Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  return Number.isSafeInteger(kobo) ? kobo : null;
}

/** Adds commas while someone types: "12500.5" becomes "12,500.5". */
export function formatTyped(input: string) {
  const [whole = '', ...rest] = input.replace(/[^\d.]/g, '').split('.');
  const naira = whole.replace(/^0+(?=\d)/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return rest.length > 0 ? `${naira || '0'}.${rest.join('').slice(0, 2)}` : naira;
}
