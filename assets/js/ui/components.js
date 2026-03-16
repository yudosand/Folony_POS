import { currency, compactNumber, dateTimeShort, paymentMethodLabel, paymentStatusLabel } from '../utils/formatters.js';

export const topHeader = ({ title, back = false, subtitle = '', slim = false, backRoute = '#/home' }) => `
  <div class="top-header ${slim ? 'slim' : ''}">
    <div class="d-flex align-items-center justify-content-between">
      ${back ? `<button type="button" class="back-circle" data-action="go-back" data-back-route="${backRoute}"><i class="bi bi-arrow-left"></i></button>` : '<div style="width:42px"></div>'}
      <div class="demo-badge"><i class="bi bi-phone"></i> Mobile Demo</div>
      <div style="width:42px"></div>
    </div>
    <div class="title">${title}</div>
    ${subtitle ? `<div class="subtitle">${subtitle}</div>` : ''}
  </div>
`;

export const bottomNav = (currentRoute = '#/home') => `
  <nav class="bottom-nav">
    ${[
      { route: '#/home', icon: 'bi-house-door-fill', label: 'Home' },
      { route: '#/products', icon: 'bi-clipboard2-data-fill', label: 'Produk' },
      { route: '#/history', icon: 'bi-receipt-cutoff', label: 'Transaksi' },
      { route: '#/account', icon: 'bi-person-fill', label: 'Akun' },
    ]
      .map(
        (item) => `
          <div class="nav-item ${currentRoute === item.route ? 'active' : ''}" data-route="${item.route}">
            <i class="bi ${item.icon}"></i>
            <span>${item.label}</span>
          </div>
        `,
      )
      .join('')}
  </nav>
`;

export const productGridCard = (product) => {
  const cartQty = Number(product.cartQty || 0);
  const stock = Number(product.stock || 0);
  const isOutOfStock = stock <= 0;

  return `
    <div class="product-card ${isOutOfStock ? 'out-of-stock' : ''}">
      <div class="thumb">
        <img src="${product.image}" alt="${product.name}">
      </div>
      <div class="title">${product.name}</div>
      <div class="price">${currency(product.sellPrice)}</div>
      <div class="stock-label">Stok: ${compactNumber(stock)}</div>
      <div class="product-card-action-row">
        ${cartQty > 0 ? `
          <div class="qty-control qty-control-card">
            <button type="button" class="qty-btn qty-btn-card" data-card-qty="${product.id}" data-delta="-1">-</button>
            <div class="badge-qty badge-qty-card">${cartQty}</div>
            <button type="button" class="qty-btn qty-btn-card" data-card-qty="${product.id}" data-delta="1" ${cartQty >= stock ? 'disabled' : ''}>+</button>
          </div>
        ` : `
          <button type="button" class="add-badge add-badge-inline" data-add-cart="${product.id}" ${isOutOfStock ? 'disabled' : ''}>
            <i class="bi bi-plus"></i>
          </button>
        `}
      </div>
    </div>
  `;
};

export const productListRow = (product) => `
  <div class="product-list-item">
    <div class="d-flex align-items-center gap-3">
      <img src="${product.image}" alt="${product.name}" width="48" height="48" style="border-radius:12px;object-fit:cover;">
      <div>
        <div class="item-meta-title">${product.name}</div>
        <div class="item-meta-sub">${currency(product.sellPrice)} · Qty: ${compactNumber(product.stock)}</div>
      </div>
    </div>
    <div class="d-flex align-items-center gap-2">
      <button class="btn btn-sm btn-light rounded-pill px-3" data-edit-product="${product.id}"><i class="bi bi-pencil"></i></button>
      <button class="btn btn-sm btn-light rounded-pill px-3" data-delete-product="${product.id}"><i class="bi bi-trash3 text-danger-fo"></i></button>
    </div>
  </div>
`;

export const cartRow = (item) => `
  <div class="product-list-item">
    <div class="d-flex align-items-center gap-3">
      <img src="${item.image}" alt="${item.name}" width="48" height="48" style="border-radius:12px;object-fit:cover;">
      <div>
        <div class="item-meta-title">${item.name}</div>
        <div class="item-meta-sub">${currency(item.unitPrice)}</div>
      </div>
    </div>
    <div class="d-flex flex-column align-items-end gap-2">
      <div class="item-meta-title">${currency(item.lineTotal)}</div>
      <div class="qty-control">
        <div class="qty-btn" data-cart-qty="${item.productId}" data-delta="-1">-</div>
        <div class="badge-qty">${item.qty}</div>
        <div class="qty-btn" data-cart-qty="${item.productId}" data-delta="1">+</div>
      </div>
    </div>
  </div>
`;

export const historyRow = (transaction) => `
  <div class="history-item pointer" data-open-invoice="${transaction.id}">
    <div>
      <div class="item-meta-title">${transaction.invoiceNumber}</div>
      <div class="item-meta-sub">${dateTimeShort(transaction.createdAt)} · ${paymentMethodLabel(transaction.paymentMethod)} · ${paymentStatusLabel(transaction.paymentStatus)}</div>
    </div>
    <div class="text-end">
      <div class="item-meta-title">${currency(transaction.total)}</div>
      <div class="item-meta-sub">${transaction.items.length} item</div>
    </div>
  </div>
`;

export const emptyState = (message, icon = 'bi-inbox') => `
  <div class="empty-state">
    <i class="bi ${icon}" style="font-size:36px;"></i>
    <div class="mt-2">${message}</div>
  </div>
`;

export const settingRow = ({ label, value, icon = 'bi-chevron-right' }) => `
  <div class="setting-item">
    <div>
      <div class="item-meta-title">${label}</div>
      <div class="item-meta-sub">${value}</div>
    </div>
    <i class="bi ${icon} text-muted-fo"></i>
  </div>
`;
