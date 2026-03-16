import assert from 'node:assert/strict';

const store = new Map();
global.localStorage = {
  getItem: (key) => (store.has(key) ? store.get(key) : null),
  setItem: (key, value) => store.set(key, String(value)),
  removeItem: (key) => store.delete(key),
  clear: () => store.clear(),
};

const { storageService } = await import('../assets/js/services/storage.service.js');
const { authService } = await import('../assets/js/services/auth.service.js');
const { productService } = await import('../assets/js/services/product.service.js');
const { cartService } = await import('../assets/js/services/cart.service.js');
const { transactionService } = await import('../assets/js/services/transaction.service.js');

storageService.ensureSeedData();

assert.ok(storageService.getProducts().length >= 1, 'seed products should exist');

const session = await authService.login({
  email: 'demo@foloni.com',
  password: '123456',
});

assert.equal(session.user.email, 'demo@foloni.com');

const baseProductCount = productService.list().length;
const newProduct = productService.create({
  name: 'Produk Test',
  stock: 5,
  buyPrice: 1000,
  sellPrice: 1500,
  image: './assets/img/product-generic.svg',
});

assert.equal(productService.list().length, baseProductCount + 1);
assert.equal(newProduct.name, 'Produk Test');

cartService.addItem(newProduct.id);
cartService.changeQty(newProduct.id, 1);

const totals = cartService.getTotals();
assert.equal(totals.totalQty, 2);
assert.equal(totals.subtotal, 3000);

const transaction = transactionService.create({
  user: session.user,
  paymentMethod: 'non_cash',
  paymentDetail: { nonCashAmount: 3000 },
  cartItems: cartService.list(),
  settings: storageService.getSettings(),
});

assert.ok(transaction.invoiceNumber.startsWith('INV'));
assert.equal(transaction.total, 3000);
assert.equal(transaction.paymentStatus, 'paid');
assert.equal(transaction.nonCashAmount, 3000);
assert.equal(cartService.list().length, 0);
assert.equal(productService.getById(newProduct.id).stock, 3);

console.log('Smoke tests passed.');

// front-card qty scenario
const sampleProduct = productService.list()[0];
cartService.clear();
cartService.addItem(sampleProduct.id);
assert.equal(cartService.list()[0].qty, 1);
cartService.changeQty(sampleProduct.id, 1);
assert.equal(cartService.list()[0].qty, 2);
cartService.changeQty(sampleProduct.id, -1);
assert.equal(cartService.list()[0].qty, 1);
cartService.changeQty(sampleProduct.id, -1);
assert.equal(cartService.list().length, 0);

// create product appears immediately in service list without reload
const instantProduct = productService.create({
  name: 'Produk Instant Muncul',
  stock: 7,
  buyPrice: 2000,
  sellPrice: 3000,
  image: './assets/img/product-generic.svg',
});
assert.equal(productService.getById(instantProduct.id)?.name, 'Produk Instant Muncul');

// split payment persists correctly
cartService.addItem(instantProduct.id);
const splitTransaction = transactionService.create({
  user: session.user,
  paymentMethod: 'split',
  paymentDetail: {
    cashAmount: 1000,
    nonCashAmount: 2000,
  },
  cartItems: cartService.list(),
  settings: storageService.getSettings(),
});
assert.equal(splitTransaction.amountPaid, 3000);
assert.equal(splitTransaction.cashAmount, 1000);
assert.equal(splitTransaction.nonCashAmount, 2000);
assert.equal(splitTransaction.paymentStatus, 'paid');

// partial cash payment is allowed
cartService.addItem(sampleProduct.id);
const partialTransaction = transactionService.create({
  user: session.user,
  paymentMethod: 'cash',
  paymentDetail: {
    cashAmount: 1000,
  },
  cartItems: cartService.list(),
  settings: storageService.getSettings(),
});
assert.equal(partialTransaction.paymentStatus, 'partial');
assert.ok(partialTransaction.dueAmount > 0);
