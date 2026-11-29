'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function line(name, sku, price, qty, hsn, gstRate) {
  return { name, sku, price, qty, hsn, gstRate };
}

function calculate(id, items, coupon) {
  const order = { id, items, coupon };
  return {
    invoice: invoice.computeInvoiceFigures(order),
    pricing: pricing.computeTotals(items, coupon)
  };
}

test('invoice matches checkout for mixed HSN rates with SAVE10 before tax', () => {
  const items = [
    { id: 1, name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', price: 640, qty: 1, hsn: '1006' },
    { id: 6, name: 'A2 Gir Cow Ghee 500ml', sku: 'DRY-001', price: 450, qty: 1, hsn: '0405' }
  ];
  const result = calculate(1001, items, 'SAVE10');

  assert.deepEqual(result.invoice, {
    subtotal: 1090,
    discount: 109,
    tax: 77.4,
    cgst: 38.7,
    sgst: 38.7,
    total: 1058.4,
    rows: [
      { name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 28.8 },
      { name: 'A2 Gir Cow Ghee 500ml', sku: 'DRY-001', hsn: '0405', qty: 1, price: 450, gstPercent: 12, line: 450, lineTax: 48.6 }
    ]
  });
  assert.deepEqual(
    { subtotal: result.pricing.subtotal, discount: result.pricing.discount, tax: result.pricing.tax, total: result.pricing.total },
    { subtotal: 1090, discount: 109, tax: 77.4, total: 1058.4 }
  );
});

test('CURRENT BEHAVIOUR: #1001 invoice figures for 5% and 12% HSN items without a coupon', () => {
  const items = [
    line('Indrayani Basmati Rice 5kg', 'GRN-001', 640, 1, '1006', 5),
    line('A2 Gir Cow Ghee 500ml', 'DRY-001', 450, 1, '0405', 12)
  ];
  const result = calculate(1001, items, '');

  assert.deepEqual(result.invoice, {
    subtotal: 1090,
    discount: 0,
    tax: 86,
    cgst: 43,
    sgst: 43,
    total: 1176,
    rows: [
      { name: 'Indrayani Basmati Rice 5kg', sku: 'GRN-001', hsn: '1006', qty: 1, price: 640, gstPercent: 5, line: 640, lineTax: 32 },
      { name: 'A2 Gir Cow Ghee 500ml', sku: 'DRY-001', hsn: '0405', qty: 1, price: 450, gstPercent: 12, line: 450, lineTax: 54 }
    ]
  });
  assert.deepEqual(
    { subtotal: result.pricing.subtotal, discount: result.pricing.discount, tax: result.pricing.tax, total: result.pricing.total },
    { subtotal: 1090, discount: 0, tax: 86, total: 1176 }
  );
});

test('CURRENT BEHAVIOUR: #1002 SAVE10 invoice matches checkout discount before tax', () => {
  const items = [line('Syrup Concentrate', 'SYR-001', 600, 1, '2106', 18)];
  const result = calculate(1002, items, 'SAVE10');

  assert.deepEqual(result.invoice, {
    subtotal: 600,
    discount: 60,
    tax: 97.2,
    cgst: 48.6,
    sgst: 48.6,
    total: 637.2,
    rows: [
      { name: 'Syrup Concentrate', sku: 'SYR-001', hsn: '2106', qty: 1, price: 600, gstPercent: 18, line: 600, lineTax: 97.2 }
    ]
  });
  assert.deepEqual(
    { subtotal: result.pricing.subtotal, discount: result.pricing.discount, tax: result.pricing.tax, total: result.pricing.total },
    { subtotal: 600, discount: 60, tax: 97.2, total: 637.2 }
  );
});

test('CURRENT BEHAVIOUR: #1004 SAVE10 invoice honors the configured ₹150 cap before tax', () => {
  const items = [line('Groundnut Oil 5L', 'OIL-002', 1120, 2, '1508', 5)];
  const result = calculate(1004, items, 'SAVE10');

  assert.deepEqual(result.invoice, {
    subtotal: 2240,
    discount: 150,
    tax: 104.5,
    cgst: 52.25,
    sgst: 52.25,
    total: 2194.5,
    rows: [
      { name: 'Groundnut Oil 5L', sku: 'OIL-002', hsn: '1508', qty: 2, price: 1120, gstPercent: 5, line: 2240, lineTax: 104.5 }
    ]
  });
  assert.deepEqual(
    { subtotal: result.pricing.subtotal, discount: result.pricing.discount, tax: result.pricing.tax, total: result.pricing.total },
    { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  );
});

test('CURRENT BEHAVIOUR: #1008 invoice figures for all-18% items without a coupon', () => {
  const items = [
    line('Assam CTC Masala Chai 250g', 'BEV-001', 140, 1, '0902', 18),
    line('Pasteurized Table Butter 500g', 'DRY-002', 260, 1, '0405', 18)
  ];
  const result = calculate(1008, items, '');

  assert.deepEqual(result.invoice, {
    subtotal: 400,
    discount: 0,
    tax: 72,
    cgst: 36,
    sgst: 36,
    total: 472,
    rows: [
      { name: 'Assam CTC Masala Chai 250g', sku: 'BEV-001', hsn: '0902', qty: 1, price: 140, gstPercent: 18, line: 140, lineTax: 25.2 },
      { name: 'Pasteurized Table Butter 500g', sku: 'DRY-002', hsn: '0405', qty: 1, price: 260, gstPercent: 18, line: 260, lineTax: 46.8 }
    ]
  });
  assert.deepEqual(
    { subtotal: result.pricing.subtotal, discount: result.pricing.discount, tax: result.pricing.tax, total: result.pricing.total },
    { subtotal: 400, discount: 0, tax: 72, total: 472 }
  );
});
