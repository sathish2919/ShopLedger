var test = require('node:test');
var assert = require('node:assert');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

test('CURRENT BEHAVIOUR: check allows buying the last sellable unit', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];
  var result = inventory.check(products, [{ id: 1, qty: 1 }]);

  assert.deepStrictEqual(result, { ok: true });
});

test('CURRENT BEHAVIOUR: check rejects qty 2 and accepts qty 0 with one sellable unit', function () {
  var products = [{ id: 1, name: 'Widget', stock: 1, reserved: 0 }];

  assert.strictEqual(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: check allows buying the single unit left after reservations', function () {
  var products = [{ id: 1, name: 'Widget', stock: 4, reserved: 3 }];

  assert.strictEqual(inventory.getSellableStock(products[0]), 1);
  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 0 }]), { ok: true });
});

test('CURRENT BEHAVIOUR: cancelling a reserved pending order restores stock but leaves reserved unchanged', function () {
  var product = { id: 7, sku: 'SKU-7', name: 'Widget', hsn: '1234', price: 10, stock: 5, reserved: 2 };
  var db = {
    products: [product],
    orders: [{
      id: 1001,
      status: 'pending',
      paymentMode: 'cash',
      items: [{ id: 7, sku: 'SKU-7', name: 'Widget', hsn: '1234', price: 10, qty: 2 }],
      total: 20
    }]
  };
  var before = { stock: product.stock, reserved: product.reserved };

  inventory.reserve(db.products, db.orders[0].items);
  var afterReserve = { stock: product.stock, reserved: product.reserved };
  var result = orders.cancel(db, 1001, 'test cancellation');
  var afterCancel = { stock: product.stock, reserved: product.reserved };

  assert.deepStrictEqual(before, { stock: 5, reserved: 2 });
  assert.deepStrictEqual(afterReserve, { stock: 3, reserved: 2 });
  assert.deepStrictEqual(afterCancel, { stock: 5, reserved: 2 });
  assert.strictEqual(result.ok, true);
  assert.strictEqual(db.orders[0].status, 'cancelled');
});

test('FIXED BEHAVIOUR: check allows exactly the sellable quantity and rejects more', function () {
  var products = [{ id: 1, name: 'Widget', stock: 4, reserved: 3 }];

  assert.deepStrictEqual(inventory.check(products, [{ id: 1, qty: 1 }]), { ok: true });
  assert.strictEqual(inventory.check(products, [{ id: 1, qty: 2 }]).ok, false);
});

test('FIXED BEHAVIOUR: cancelling a pending order restores stock once', function () {
  var product = { id: 7, sku: 'SKU-7', name: 'Widget', hsn: '1234', price: 10, stock: 5, reserved: 2 };
  var db = {
    products: [product],
    orders: [{
      id: 1001,
      status: 'pending',
      paymentMode: 'cash',
      items: [{ id: 7, sku: 'SKU-7', name: 'Widget', hsn: '1234', price: 10, qty: 2 }],
      total: 20
    }]
  };

  inventory.reserve(db.products, db.orders[0].items);
  assert.deepStrictEqual({ stock: product.stock, reserved: product.reserved }, { stock: 3, reserved: 2 });
  assert.strictEqual(orders.cancel(db, 1001, 'test cancellation').ok, true);
  assert.deepStrictEqual({ stock: product.stock, reserved: product.reserved }, { stock: 5, reserved: 2 });
  assert.strictEqual(orders.cancel(db, 1001, 'duplicate cancellation').ok, false);
  assert.deepStrictEqual({ stock: product.stock, reserved: product.reserved }, { stock: 5, reserved: 2 });
});
