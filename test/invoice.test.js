var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

var orders = [
  {
    id: 1001,
    coupon: '',
    items: [
      { name: 'Rice', price: 1000, qty: 1, hsn: '1006', gstRate: 5 },
      { name: 'Ghee', price: 500, qty: 2, hsn: '0405', gstRate: 12 }
    ],
    expected: { subtotal: 2000, discount: 0, tax: 170, cgst: 85, sgst: 85, total: 2170 }
  },
  {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      { name: 'Tea', price: 1000, qty: 1, hsn: '0902', gstRate: 18 }
    ],
    expected: { subtotal: 1000, discount: 100, tax: 162, cgst: 81, sgst: 81, total: 1062 }
  },
  {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      { name: 'Rice', price: 2240, qty: 1, hsn: '1006', gstRate: 5 }
    ],
    expected: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5 }
  },
  {
    id: 1008,
    coupon: '',
    items: [
      { name: 'Coffee', price: 1000, qty: 1, hsn: '0901', gstRate: 18 }
    ],
    expected: { subtotal: 1000, discount: 0, tax: 180, cgst: 90, sgst: 90, total: 1180 }
  }
];

orders.forEach(function (order) {
  test('CURRENT BEHAVIOUR: invoice for order #' + order.id, function () {
    var actual = invoice.computeInvoiceFigures(order);
    var checkout = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual(
      {
        subtotal: actual.subtotal,
        discount: actual.discount,
        tax: actual.tax,
        cgst: actual.cgst,
        sgst: actual.sgst,
        total: actual.total
      },
      order.expected
    );
    assert.equal(checkout.subtotal, order.expected.subtotal);
  });
});

test('Invoice matches checkout subtotal, GST split, and total for every order', function () {
  orders.forEach(function (order) {
    var actual = invoice.computeInvoiceFigures(order);
    var checkout = pricing.computeTotals(order.items, order.coupon);

    assert.deepEqual(
      {
        subtotal: actual.subtotal,
        discount: actual.discount,
        tax: actual.tax,
        cgst: actual.cgst,
        sgst: actual.sgst,
        total: actual.total
      },
      {
        subtotal: checkout.subtotal,
        discount: checkout.discount,
        tax: checkout.tax,
        cgst: checkout.cgst,
        sgst: checkout.sgst,
        total: checkout.total
      },
      'order #' + order.id
    );
    assert.deepEqual(
      actual.rows.map(function (row) {
        return { hsn: row.hsn, gstPercent: row.gstPercent, line: row.line, lineTax: row.lineTax };
      }),
      checkout.lines.map(function (line) {
        return { hsn: line.hsn, gstPercent: line.gstPercent, line: line.gross, lineTax: line.tax };
      }),
      'line GST for order #' + order.id
    );
  });
});
