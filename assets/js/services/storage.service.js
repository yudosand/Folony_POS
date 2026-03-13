import { APP_CONFIG } from '../config.js';
import { DEFAULT_SETTINGS, DEMO_USERS, SAMPLE_PRODUCTS } from '../data/sample-data.js';
import { safeJsonParse } from '../utils/helpers.js';

const { STORAGE_KEYS } = APP_CONFIG;

const read = (key, fallback) => safeJsonParse(localStorage.getItem(key), fallback);

const write = (key, value) => {
  localStorage.setItem(key, JSON.stringify(value));
  return value;
};

const ensureSeedData = () => {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    write(STORAGE_KEYS.USERS, DEMO_USERS);
  }

  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    write(STORAGE_KEYS.PRODUCTS, SAMPLE_PRODUCTS);
  }

  if (!localStorage.getItem(STORAGE_KEYS.CART)) {
    write(STORAGE_KEYS.CART, []);
  }

  if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
    write(STORAGE_KEYS.TRANSACTIONS, []);
  }

  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    write(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  }

  if (!localStorage.getItem(STORAGE_KEYS.SEQUENCE)) {
    write(STORAGE_KEYS.SEQUENCE, { invoiceCounter: 1 });
  }
};

const getUsers = () => read(STORAGE_KEYS.USERS, []);
const saveUsers = (users) => write(STORAGE_KEYS.USERS, users);

const getSession = () => read(STORAGE_KEYS.SESSION, null);
const saveSession = (session) => write(STORAGE_KEYS.SESSION, session);
const clearSession = () => localStorage.removeItem(STORAGE_KEYS.SESSION);

const getProducts = () => read(STORAGE_KEYS.PRODUCTS, []);
const saveProducts = (products) => write(STORAGE_KEYS.PRODUCTS, products);

const getCart = () => read(STORAGE_KEYS.CART, []);
const saveCart = (cart) => write(STORAGE_KEYS.CART, cart);
const clearCart = () => write(STORAGE_KEYS.CART, []);

const getTransactions = () => read(STORAGE_KEYS.TRANSACTIONS, []);
const saveTransactions = (transactions) => write(STORAGE_KEYS.TRANSACTIONS, transactions);

const getSettings = () => read(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
const saveSettings = (settings) => write(STORAGE_KEYS.SETTINGS, settings);

const getSequence = () => read(STORAGE_KEYS.SEQUENCE, { invoiceCounter: 1 });
const saveSequence = (payload) => write(STORAGE_KEYS.SEQUENCE, payload);

export const storageService = {
  ensureSeedData,
  getUsers,
  saveUsers,
  getSession,
  saveSession,
  clearSession,
  getProducts,
  saveProducts,
  getCart,
  saveCart,
  clearCart,
  getTransactions,
  saveTransactions,
  getSettings,
  saveSettings,
  getSequence,
  saveSequence,
};
