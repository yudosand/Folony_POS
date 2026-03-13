import { storageService } from './storage.service.js';
import { productService } from './product.service.js';

const list = () => storageService.getCart();

const save = (cart) => storageService.saveCart(cart);

const addItem = (productId) => {
  const product = productService.getById(productId);
  if (!product) throw new Error('Produk tidak ditemukan.');
  if (product.stock <= 0) throw new Error('Stok produk habis.');

  const cart = list();
  const existingItem = cart.find((item) => item.productId === productId);
  const nextQty = existingItem ? existingItem.qty + 1 : 1;

  if (nextQty > product.stock) {
    throw new Error('Qty melebihi stok yang tersedia.');
  }

  const nextCart = existingItem
    ? cart.map((item) =>
        item.productId === productId ? { ...item, qty: nextQty, lineTotal: nextQty * item.unitPrice } : item,
      )
    : [
        ...cart,
        {
          productId,
          name: product.name,
          qty: 1,
          unitPrice: product.sellPrice,
          lineTotal: product.sellPrice,
          image: product.image,
        },
      ];

  save(nextCart);
  return nextCart;
};

const changeQty = (productId, delta) => {
  const product = productService.getById(productId);
  const cart = list();
  const item = cart.find((entry) => entry.productId === productId);
  if (!item || !product) return cart;

  const nextQty = item.qty + delta;
  if (nextQty <= 0) {
    return removeItem(productId);
  }
  if (nextQty > product.stock) {
    throw new Error('Qty melebihi stok.');
  }

  const nextCart = cart.map((entry) =>
    entry.productId === productId
      ? { ...entry, qty: nextQty, unitPrice: product.sellPrice, lineTotal: nextQty * product.sellPrice }
      : entry,
  );

  save(nextCart);
  return nextCart;
};

const removeItem = (productId) => {
  const nextCart = list().filter((item) => item.productId !== productId);
  save(nextCart);
  return nextCart;
};

const clear = () => storageService.clearCart();

const getTotals = () => {
  const items = list();
  return {
    totalQty: items.reduce((sum, item) => sum + Number(item.qty || 0), 0),
    subtotal: items.reduce((sum, item) => sum + Number(item.lineTotal || 0), 0),
  };
};

export const cartService = {
  list,
  addItem,
  changeQty,
  removeItem,
  clear,
  getTotals,
};
