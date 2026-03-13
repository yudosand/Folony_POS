import { storageService } from './storage.service.js';
import { uuid } from '../utils/helpers.js';

const list = () => storageService.getProducts();

const getById = (productId) => list().find((product) => product.id === productId);

const search = (keyword = '') => {
  const q = keyword.trim().toLowerCase();
  if (!q) return list();
  return list().filter((product) => product.name.toLowerCase().includes(q));
};

const create = (payload) => {
  const newProduct = {
    id: uuid('prd'),
    name: payload.name,
    stock: Number(payload.stock),
    buyPrice: Number(payload.buyPrice),
    sellPrice: Number(payload.sellPrice),
    image: payload.image,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const products = [newProduct, ...list()];
  storageService.saveProducts(products);
  return newProduct;
};

const update = (productId, payload) => {
  const products = list().map((product) =>
    product.id === productId
      ? {
          ...product,
          ...payload,
          stock: Number(payload.stock),
          buyPrice: Number(payload.buyPrice),
          sellPrice: Number(payload.sellPrice),
          updatedAt: new Date().toISOString(),
        }
      : product,
  );

  storageService.saveProducts(products);
  return products.find((product) => product.id === productId);
};

const remove = (productId) => {
  const products = list().filter((product) => product.id !== productId);
  storageService.saveProducts(products);
  return true;
};

const decreaseStock = (items = []) => {
  const products = list().map((product) => {
    const purchased = items.find((item) => item.productId === product.id);
    if (!purchased) return product;
    return {
      ...product,
      stock: Math.max(0, Number(product.stock) - Number(purchased.qty)),
      updatedAt: new Date().toISOString(),
    };
  });

  storageService.saveProducts(products);
};

export const productService = {
  list,
  getById,
  search,
  create,
  update,
  remove,
  decreaseStock,
};
