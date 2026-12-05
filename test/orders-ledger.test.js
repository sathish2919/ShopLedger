'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');

function sampleOrders() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function meeraLedger() {
  return {
    customers: [{
      id: 7,
      name: 'Meera',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200
    }],
    settlements: [],
    nextSettlementId: 1
  };
}

test('orders.list sorts DD/MM/YYYY orders newest first by calendar date', function () {
  assert.deepEqual(orders.list(sampleOrders()).map(function (order) { return order.id; }), [1, 2, 3]);
});

test('orders.list applies inclusive YYYY-MM-DD from and to filters to DD/MM/YYYY orders', function () {
  var db = sampleOrders();
  assert.deepEqual(orders.list(db, { from: '2022-01-01' }).map(function (order) { return order.id; }), [1, 2]);
  assert.deepEqual(orders.list(db, { to: '2022-01-31' }).map(function (order) { return order.id; }), [2, 3]);
  assert.deepEqual(orders.list(db, { from: '2022-01-01', to: '2022-03-15' }).map(function (order) { return order.id; }), [1, 2]);
});

test('dates.normalizeDateKey converts DD/MM/YYYY and preserves YYYY-MM-DD as a sortable key', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
  assert.equal(dates.normalizeDateKey('15/03/2022'), '2022-03-15');
  assert.equal(dates.normalizeDateKey('5/3/2022'), '2022-03-05');
  assert.equal(dates.normalizeDateKey('2022-3'), '2022-3');
  assert.equal(dates.normalizeDateKey('  '), '');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: numeric settlement reduces Meera balance by 500', function () {
  var db = meeraLedger();
  var result = ledger.recordSettlement(db, 7, 500, 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('numeric string settlement is converted before updating Meera totals', function () {
  var db = meeraLedger();
  var result = ledger.recordSettlement(db, 7, '500', 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: zero and negative settlements are rejected without changing totals', function () {
  [0, -500].forEach(function (amount) {
    var db = meeraLedger();
    var result = ledger.recordSettlement(db, 7, amount, 'cash');
    assert.equal(result.ok, false);
    assert.equal(db.customers[0].totalSettled, 1200);
    assert.equal(db.settlements.length, 0);
  });
});

test('non-numeric and non-finite settlement amounts are rejected without changing totals', function () {
  ['not-a-number', NaN, Infinity].forEach(function (amount) {
    var db = meeraLedger();
    var result = ledger.recordSettlement(db, 7, amount, 'cash');
    assert.equal(result.ok, false);
    assert.equal(db.customers[0].totalSettled, 1200);
    assert.equal(db.settlements.length, 0);
  });
});
