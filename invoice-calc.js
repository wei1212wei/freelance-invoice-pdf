/**
 * Multi-Currency Freelance Invoice & Quote Calculation Engine
 * Pure ES module with zero dependencies — shared by index.html & node --test.
 */

export const CURRENCIES = {
  USD: { symbol: '$', decimals: 2, locale: 'en-US', label: 'USD ($)' },
  EUR: { symbol: '€', decimals: 2, locale: 'de-DE', label: 'EUR (€)' },
  GBP: { symbol: '£', decimals: 2, locale: 'en-GB', label: 'GBP (£)' },
  CAD: { symbol: 'CA$', decimals: 2, locale: 'en-CA', label: 'CAD (CA$)' },
  AUD: { symbol: 'A$', decimals: 2, locale: 'en-AU', label: 'AUD (A$)' },
  TWD: { symbol: 'NT$', decimals: 0, locale: 'zh-TW', label: 'TWD (NT$)' },
  JPY: { symbol: '¥', decimals: 0, locale: 'ja-JP', label: 'JPY (¥)' }
};

export function formatMoney(amount, currencyCode = 'USD') {
  const cfg = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const n = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  const formatted = n.toLocaleString('en-US', {
    minimumFractionDigits: cfg.decimals,
    maximumFractionDigits: cfg.decimals
  });
  return `${cfg.symbol}${formatted}`;
}

export function calculateInvoiceTotals({
  items = [],
  discountPct = 0,
  taxPct = 0
} = {}) {
  const normalizedItems = (Array.isArray(items) ? items : []).map((it) => {
    const qty = Math.max(0, Number(it.qty) || 0);
    const rate = Math.max(0, Number(it.rate) || 0);
    const amount = Math.round(qty * rate * 100) / 100;
    return {
      description: String(it.description || '').trim(),
      qty,
      rate,
      amount
    };
  });

  const subtotal = Math.round(normalizedItems.reduce((acc, it) => acc + it.amount, 0) * 100) / 100;
  const cleanDiscountPct = Math.min(100, Math.max(0, Number(discountPct) || 0));
  const cleanTaxPct = Math.min(100, Math.max(0, Number(taxPct) || 0));

  const discountAmount = Math.round(subtotal * (cleanDiscountPct / 100) * 100) / 100;
  const taxableSubtotal = Math.max(0, Math.round((subtotal - discountAmount) * 100) / 100);
  const taxAmount = Math.round(taxableSubtotal * (cleanTaxPct / 100) * 100) / 100;
  const total = Math.round((taxableSubtotal + taxAmount) * 100) / 100;

  return {
    items: normalizedItems,
    subtotal,
    discountPct: cleanDiscountPct,
    discountAmount,
    taxableSubtotal,
    taxPct: cleanTaxPct,
    taxAmount,
    total
  };
}

/**
 * Pure UTC date addition for Net-7 / Net-15 / Net-30 payment due dates.
 */
export function computeDueDateIso(issueDateIso, netDays = 15) {
  if (!issueDateIso || typeof issueDateIso !== 'string') return '';
  const m = issueDateIso.trim().match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (!m) return '';
  const utc = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  const due = new Date(utc + Math.max(0, Number(netDays) || 0) * 86400000);
  return `${due.getUTCFullYear()}-${String(due.getUTCMonth() + 1).padStart(2, '0')}-${String(due.getUTCDate()).padStart(2, '0')}`;
}
