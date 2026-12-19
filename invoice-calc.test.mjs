import test from 'node:test';
import assert from 'node:assert/strict';
import { formatMoney, calculateInvoiceTotals, computeDueDateIso } from './invoice-calc.js';

test('calculateInvoiceTotals computes line items, discount, and tax accurately', () => {
  const res = calculateInvoiceTotals({
    items: [
      { description: 'UI/UX Design Sprint', qty: 10, rate: 120 },
      { description: 'Frontend React Integration', qty: 8, rate: 150 }
    ],
    discountPct: 10,
    taxPct: 5
  });
  // subtotal = 1200 + 1200 = 2400; discount 10% = 240; taxable = 2160; tax 5% = 108; total = 2268
  assert.equal(res.subtotal, 2400);
  assert.equal(res.discountAmount, 240);
  assert.equal(res.taxableSubtotal, 2160);
  assert.equal(res.taxAmount, 108);
  assert.equal(res.total, 2268);
});

test('formatMoney formats USD/EUR with 2 decimals and TWD/JPY with 0 decimals', () => {
  assert.equal(formatMoney(2268, 'USD'), '$2,268.00');
  assert.equal(formatMoney(1500.5, 'EUR'), '€1,500.50');
  assert.equal(formatMoney(38000, 'TWD'), 'NT$38,000');
  assert.equal(formatMoney(50000, 'JPY'), '¥50,000');
});

test('computeDueDateIso handles Net-15 and Net-30 across year boundaries cleanly', () => {
  assert.equal(computeDueDateIso('2026-12-19', 15), '2027-01-03');
  assert.equal(computeDueDateIso('2026-12-19', 30), '2027-01-18');
  assert.equal(computeDueDateIso('bad-date', 15), '');
});
