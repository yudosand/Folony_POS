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

const create = ({ user, paymentMethod, cartItems, settings }) => {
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

  const transaction = {
    id: uuid('trx'),
    invoiceNumber: createInvoiceNumber(),
    cashierName: user.name,
    paymentMethod,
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
