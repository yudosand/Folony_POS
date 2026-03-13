import { APP_CONFIG } from '../config.js';

export const DEMO_USERS = [
  {
    id: 'usr-demo-001',
    name: 'Yudosand',
    email: 'demo@foloni.com',
    password: '123456',
  },
];

export const SAMPLE_PRODUCTS = [
  {
    id: 'prd-001',
    name: 'Indomie Goreng',
    stock: 100,
    buyPrice: 2600,
    sellPrice: 3500,
    image: './assets/img/product-noodles-red.svg',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prd-002',
    name: 'Indomie Soto',
    stock: 96,
    buyPrice: 2600,
    sellPrice: 3500,
    image: './assets/img/product-noodles-green.svg',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prd-003',
    name: 'Indomie Rendang',
    stock: 92,
    buyPrice: 2700,
    sellPrice: 3600,
    image: './assets/img/product-noodles-purple.svg',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prd-004',
    name: 'Tissue Sulap',
    stock: 42,
    buyPrice: 9800,
    sellPrice: 12000,
    image: './assets/img/product-black.svg',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prd-005',
    name: 'Nugget Fiesta',
    stock: 26,
    buyPrice: 21000,
    sellPrice: 24500,
    image: './assets/img/product-fiesta.svg',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'prd-006',
    name: 'Sunpride Nanas',
    stock: 19,
    buyPrice: 14500,
    sellPrice: 18000,
    image: './assets/img/product-sunpride.svg',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export const DEFAULT_SETTINGS = {
  storeName: APP_CONFIG.DEFAULT_STORE_NAME,
  storeAddress: APP_CONFIG.DEFAULT_STORE_ADDRESS,
  storePhone: APP_CONFIG.DEFAULT_STORE_PHONE,
  invoiceFooter: APP_CONFIG.DEFAULT_INVOICE_FOOTER,
};
