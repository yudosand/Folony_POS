import { storageService } from './storage.service.js';
import { productService } from './product.service.js';
import { uuid } from '../utils/helpers.js';

const list = () => storageService.getTransactions();

const getById = (transactionId) => list().find((transaction) => transaction.id === transactionId);

const createInvoiceNumber = () => {
  const sequence = storageService.getSequence();
  const counter = Number(sequence.invoiceCounter || 1);
  const now = new Date();
  const dateToken = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate(),
  ).padStart(2, '0')}`;
  const invoiceNumber = `INV${dateToken}${String(counter).padStart(4, '0')}`;
  storageService.saveSequence({ invoiceCounter: counter + 1 });
  return invoiceNumber;
};

const normalizePayment = (paymentMethod, subtotal, paymentDetail = {}) => {
  const safeTotal = Number(subtotal || 0);
  let cashAmount = Number(paymentDetail.cashAmount || 0);
  let nonCashAmount = Number(paymentDetail.nonCashAmount || 0);
  let amountPaid = Number(paymentDetail.amountPaid || 0);

  if (paymentMethod === 'non_cash') {
    nonCashAmount = safeTotal;
    amountPaid = safeTotal;
    cashAmount = 0;
  }

  if (paymentMethod === 'cash') {
    cashAmount = amountPaid || cashAmount;
    nonCashAmount = 0;
    amountPaid = cashAmount;
  }

  if (paymentMethod === 'split') {
    amountPaid = cashAmount + nonCashAmount;
  }

  const dueAmount = Math.max(safeTotal - amountPaid, 0);
  const changeAmount = Math.max(amountPaid - safeTotal, 0);

  return {
    cashAmount,
    nonCashAmount,
    amountPaid,
    dueAmount,
    changeAmount,
    paymentStatus: dueAmount > 0 ? 'partial' : 'paid',
  };
};

const create = ({ user, paymentMethod, paymentDetail = {}, cartItems, settings }) => {
  if (!cartItems.length) {
    throw new Error('Keranjang masih kosong.');
  }

  const productMap = new Map(productService.list().map((item) => [item.id, item]));

  const items = cartItems.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) throw new Error(`Produk tidak ditemukan: ${item.name}`);
    if (product.stock < item.qty) throw new Error(`Stok ${product.name} tidak mencukupi.`);
    return {
      productId: product.id,
      name: product.name,
      qty: Number(item.qty),
      unitPrice: Number(product.sellPrice),
      lineTotal: Number(item.qty) * Number(product.sellPrice),
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const payment = normalizePayment(paymentMethod, subtotal, paymentDetail);

  const transaction = {
    id: uuid('trx'),
    invoiceNumber: createInvoiceNumber(),
    cashierName: user.name,
    paymentMethod,
    paymentStatus: payment.paymentStatus,
    cashAmount: payment.cashAmount,
    nonCashAmount: payment.nonCashAmount,
    amountPaid: payment.amountPaid,
    changeAmount: payment.changeAmount,
    dueAmount: payment.dueAmount,
    subtotal,
    total: subtotal,
    items,
    createdAt: new Date().toISOString(),
    store: settings,
  };

  const transactions = [transaction, ...list()];
  storageService.saveTransactions(transactions);
  productService.decreaseStock(items);
  storageService.clearCart();

  return transaction;
};

const summaryToday = () => {
  const todayToken = new Date().toISOString().slice(0, 10);
  const todaysTransactions = list().filter((item) => item.createdAt.slice(0, 10) === todayToken);
  return {
    omzet: todaysTransactions.reduce((sum, item) => sum + Number(item.total || 0), 0),
    totalTransactions: todaysTransactions.length,
  };
};

export const transactionService = {
  list,
  getById,
  create,
  summaryToday,
};
