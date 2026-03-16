import { storageService } from './services/storage.service.js';
import { authService } from './services/auth.service.js';
import { productService } from './services/product.service.js';
import { cartService } from './services/cart.service.js';
import { transactionService } from './services/transaction.service.js';
import { invoiceService } from './services/invoice.service.js';
import { fileToDataUrl } from './utils/helpers.js';
import { currency } from './utils/formatters.js';
import {
  renderLoginView,
  renderRegisterView,
  renderHomeView,
  renderProductsView,
  renderProductFormView,
  renderCheckoutView,
  renderHistoryView,
  renderInvoiceView,
  renderAccountView,
} from './ui/views.js';

const appRoot = document.getElementById('app');

const createEmptyPaymentDraft = () => ({
  cashPaid: '',
  splitCash: '',
  splitNonCash: '',
});

const state = {
  paymentMethod: 'cash',
  homeSearch: '',
  paymentDraft: createEmptyPaymentDraft(),
};

const navigate = (route, options = {}) => {
  const nextRoute = String(route || '');
  if (window.location.hash === nextRoute) {
    render();
    return;
  }

  window.location.hash = nextRoute;

  if (options.immediate) {
    render();
  }
};

const showToast = (message, variant = 'dark') => {
  let container = document.querySelector('.toast-area');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-area';
    document.body.appendChild(container);
  }

  const toastId = `toast-${Date.now()}`;
  container.insertAdjacentHTML(
    'beforeend',
    `
      <div id="${toastId}" class="toast align-items-center text-bg-${variant} border-0 mb-2" role="alert">
        <div class="d-flex">
          <div class="toast-body">${message}</div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>
    `,
  );

  const toastElement = document.getElementById(toastId);
  const bsToast = new bootstrap.Toast(toastElement, { delay: 2600 });
  bsToast.show();
  toastElement.addEventListener('hidden.bs.toast', () => toastElement.remove());
};

const requireAuth = () => {
  const session = authService.getCurrentSession();
  if (!session) {
    navigate('#/login');
    return null;
  }
  return session;
};

const getRouteInfo = () => {
  const hash = window.location.hash || '#/login';
  const parts = hash.slice(2).split('/');
  return {
    hash,
    page: parts[0] || 'login',
    params: parts.slice(1),
  };
};

const render = () => {
  storageService.ensureSeedData();
  const route = getRouteInfo();
  const session = authService.getCurrentSession();

  if (!session && !['login', 'register'].includes(route.page)) {
    navigate('#/login');
    return;
  }

  switch (route.page) {
    case 'login':
      appRoot.innerHTML = renderLoginView();
      bindSharedEvents();
      bindAuthEvents();
      break;
    case 'register':
      appRoot.innerHTML = renderRegisterView();
      bindSharedEvents();
      bindAuthEvents();
      break;
    case 'home': {
      const cartItems = cartService.list();
      const cartMap = new Map(cartItems.map((item) => [item.productId, Number(item.qty || 0)]));
      const products = productService.search(state.homeSearch).map((product) => ({
        ...product,
        cartQty: cartMap.get(product.id) || 0,
      }));

      appRoot.innerHTML = renderHomeView({
        user: session.user,
        summary: transactionService.summaryToday(),
        products,
        cartTotals: cartService.getTotals(),
      });
      bindSharedEvents();
      bindHomeEvents();
      break;
    }
    case 'products':
      if (route.params[0] === 'new') {
        appRoot.innerHTML = renderProductFormView({ mode: 'create', product: null });
        bindSharedEvents();
        bindProductFormEvents();
      } else if (route.params[0] === 'edit') {
        const product = productService.getById(route.params[1]);
        appRoot.innerHTML = renderProductFormView({ mode: 'edit', product });
        bindSharedEvents();
        bindProductFormEvents();
      } else {
        appRoot.innerHTML = renderProductsView({ products: productService.list() });
        bindSharedEvents();
        bindProductEvents();
      }
      break;
    case 'checkout':
      const checkoutTotals = cartService.getTotals();
      appRoot.innerHTML = renderCheckoutView({
        cartItems: cartService.list(),
        totals: checkoutTotals,
        paymentMethod: state.paymentMethod,
        paymentDraft: state.paymentDraft,
        paymentSummary: getCheckoutPaymentSummary(checkoutTotals.subtotal),
      });
      bindSharedEvents();
      bindCheckoutEvents();
      break;
    case 'history':
      appRoot.innerHTML = renderHistoryView({ transactions: transactionService.list() });
      bindSharedEvents();
      break;
    case 'invoice': {
      const transaction = transactionService.getById(route.params[0]);
      if (!transaction) {
        showToast('Invoice tidak ditemukan.', 'danger');
        navigate('#/history');
        return;
      }
      appRoot.innerHTML = renderInvoiceView({ transaction });
      bindSharedEvents();
      bindInvoiceEvents();
      break;
    }
    case 'account':
      appRoot.innerHTML = renderAccountView({
        user: session.user,
        settings: storageService.getSettings(),
        session,
      });
      bindSharedEvents();
      bindAccountEvents();
      break;
    default:
      navigate(session ? '#/home' : '#/login');
  }
};

const bindSharedEvents = () => {
  document.querySelectorAll('[data-route]').forEach((element) => {
    element.addEventListener('click', () => {
      navigate(element.dataset.route);
    });
  });

  document.querySelectorAll('[data-action="go-back"]').forEach((element) => {
    element.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      navigate(element.dataset.backRoute || '#/home', { immediate: true });
    });
  });

  document.querySelectorAll('[data-add-cart]').forEach((element) => {
    element.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      try {
        cartService.addItem(element.dataset.addCart);
        showToast('Produk ditambahkan ke keranjang.', 'success');
        render();
      } catch (error) {
        showToast(error.message, 'danger');
      }
    });
  });

  document.querySelectorAll('[data-card-qty]').forEach((element) => {
    element.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      try {
        cartService.changeQty(element.dataset.cardQty, Number(element.dataset.delta));
        render();
      } catch (error) {
        showToast(error.message, 'danger');
      }
    });
  });

  document.querySelectorAll('[data-open-invoice]').forEach((element) => {
    element.addEventListener('click', () => {
      navigate(`#/invoice/${element.dataset.openInvoice}`);
    });
  });
};

const bindAuthEvents = () => {
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  if (loginForm) {
    loginForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(loginForm);
      try {
        await authService.login({
          email: String(formData.get('email') || '').trim(),
          password: String(formData.get('password') || '').trim(),
        });
        showToast('Login berhasil.', 'success');
        navigate('#/home');
      } catch (error) {
        showToast(error.message, 'danger');
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const formData = new FormData(registerForm);
      try {
        await authService.register({
          name: String(formData.get('name') || '').trim(),
          email: String(formData.get('email') || '').trim(),
          password: String(formData.get('password') || '').trim(),
        });
        showToast('Akun berhasil dibuat.', 'success');
        navigate('#/home');
      } catch (error) {
        showToast(error.message, 'danger');
      }
    });
  }
};

const bindHomeEvents = () => {
  const searchInput = document.getElementById('home-search');
  if (searchInput) {
    searchInput.value = state.homeSearch;
    searchInput.addEventListener('input', (event) => {
      state.homeSearch = event.target.value;
      render();
    });
  }
};

const bindProductEvents = () => {
  const searchInput = document.getElementById('product-search');
  const listContainer = document.getElementById('products-list');

  if (searchInput && listContainer) {
    searchInput.addEventListener('input', (event) => {
      const products = productService.search(event.target.value);
      listContainer.innerHTML = products.length
        ? products.map((product) => `
            <div class="product-list-item">
              <div class="d-flex align-items-center gap-3">
                <img src="${product.image}" alt="${product.name}" width="48" height="48" style="border-radius:12px;object-fit:cover;">
                <div>
                  <div class="item-meta-title">${product.name}</div>
                  <div class="item-meta-sub">Rp ${Number(product.sellPrice).toLocaleString('id-ID')} · Qty: ${Number(product.stock).toLocaleString('id-ID')}</div>
                </div>
              </div>
              <div class="d-flex align-items-center gap-2">
                <button class="btn btn-sm btn-light rounded-pill px-3" data-edit-product="${product.id}"><i class="bi bi-pencil"></i></button>
                <button class="btn btn-sm btn-light rounded-pill px-3" data-delete-product="${product.id}"><i class="bi bi-trash3 text-danger-fo"></i></button>
              </div>
            </div>
          `).join('')
        : '<div class="empty-state"><i class="bi bi-search"></i><div class="mt-2">Produk tidak ditemukan.</div></div>';
      bindProductActionButtons();
    });
  }

  document.getElementById('open-product-actions')?.addEventListener('click', () => {
    const modal = new bootstrap.Modal(document.getElementById('productActionModal'));
    modal.show();
  });

  document.getElementById('scan-barcode-disabled')?.addEventListener('click', () => {
    showToast('Fitur barcode direncanakan untuk fase berikutnya.', 'warning');
  });

  document.getElementById('open-manual-product-form')?.addEventListener('click', () => {
    const modalElement = document.getElementById('productActionModal');
    const modalInstance = bootstrap.Modal.getInstance(modalElement) || new bootstrap.Modal(modalElement);

    modalElement.addEventListener(
      'hidden.bs.modal',
      () => {
        navigate('#/products/new', { immediate: true });
      },
      { once: true },
    );

    modalInstance.hide();
  });

  bindProductActionButtons();
};

const bindProductActionButtons = () => {
  document.querySelectorAll('[data-edit-product]').forEach((button) => {
    button.addEventListener('click', () => {
      navigate(`#/products/edit/${button.dataset.editProduct}`);
    });
  });

  document.querySelectorAll('[data-delete-product]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!confirm('Hapus produk ini?')) return;
      productService.remove(button.dataset.deleteProduct);
      showToast('Produk berhasil dihapus.', 'success');
      render();
    });
  });
};

const digitsOnly = (value = '') => String(value).replace(/\D/g, '');

const formatRupiahInputValue = (value = '') => {
  const digits = digitsOnly(value);
  return digits ? Number(digits).toLocaleString('id-ID') : '';
};

const getCheckoutPaymentSummary = (total = 0) => {
  const grandTotal = Number(total || 0);

  if (state.paymentMethod === 'non_cash') {
    return {
      cashAmount: 0,
      nonCashAmount: grandTotal,
      amountPaid: grandTotal,
      changeAmount: 0,
      dueAmount: 0,
      paymentStatus: 'paid',
    };
  }

  if (state.paymentMethod === 'split') {
    const cashAmount = Number(state.paymentDraft.splitCash || 0);
    const nonCashAmount = Number(state.paymentDraft.splitNonCash || 0);
    const amountPaid = cashAmount + nonCashAmount;
    return {
      cashAmount,
      nonCashAmount,
      amountPaid,
      changeAmount: Math.max(amountPaid - grandTotal, 0),
      dueAmount: Math.max(grandTotal - amountPaid, 0),
      paymentStatus: amountPaid >= grandTotal ? 'paid' : 'partial',
    };
  }

  const cashAmount = Number(state.paymentDraft.cashPaid || 0);
  return {
    cashAmount,
    nonCashAmount: 0,
    amountPaid: cashAmount,
    changeAmount: Math.max(cashAmount - grandTotal, 0),
    dueAmount: Math.max(grandTotal - cashAmount, 0),
    paymentStatus: cashAmount >= grandTotal ? 'paid' : 'partial',
  };
};

const updateCheckoutSummaryUi = () => {
  const summary = getCheckoutPaymentSummary(cartService.getTotals().subtotal);
  const resultLabel = summary.dueAmount > 0 ? 'Kurang Bayar' : summary.changeAmount > 0 ? 'Kembalian' : 'Status Pembayaran';
  const resultValue = summary.dueAmount > 0
    ? currency(summary.dueAmount)
    : summary.changeAmount > 0
      ? currency(summary.changeAmount)
      : 'Lunas';

  document.querySelectorAll('[data-payment-output="amount-paid"]').forEach((element) => {
    element.textContent = currency(summary.amountPaid);
  });

  document.querySelectorAll('[data-payment-output="result-label"]').forEach((element) => {
    element.textContent = resultLabel;
  });

  document.querySelectorAll('[data-payment-output="result-value"]').forEach((element) => {
    element.textContent = resultValue;
  });
};

const resetCheckoutPaymentState = () => {
  state.paymentMethod = 'cash';
  state.paymentDraft = createEmptyPaymentDraft();
};

const bindProductFormEvents = () => {
  const form = document.getElementById('product-form');
  if (!form) return;

  const fileInput = form.querySelector('input[name="imageFile"]');
  const hiddenImage = form.querySelector('input[name="image"]');
  const uploadBox = form.querySelector('.upload-box');
  const currencyInputs = form.querySelectorAll('[data-currency]');

  currencyInputs.forEach((input) => {
    input.value = formatRupiahInputValue(input.value);
    input.addEventListener('input', (event) => {
      const formatted = formatRupiahInputValue(event.target.value);
      event.target.value = formatted;
    });
  });

  uploadBox?.addEventListener('click', () => fileInput.click());

  fileInput?.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      hiddenImage.value = dataUrl;
      uploadBox.innerHTML = `<img src="${dataUrl}" alt="Preview" class="preview-box" id="image-preview">`;
    } catch (error) {
      showToast(error.message, 'danger');
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get('name') || '').trim(),
      stock: Number(formData.get('stock') || 0),
      buyPrice: Number(digitsOnly(formData.get('buyPrice') || 0) || 0),
      sellPrice: Number(digitsOnly(formData.get('sellPrice') || 0) || 0),
      image: String(formData.get('image') || './assets/img/product-generic.svg'),
    };

    try {
      if (form.dataset.mode === 'edit') {
        productService.update(form.dataset.productId, payload);
        showToast('Produk berhasil diperbarui.', 'success');
      } else {
        productService.create(payload);
        showToast('Produk berhasil ditambahkan.', 'success');
      }
      navigate('#/products', { immediate: true });
    } catch (error) {
      showToast(error.message, 'danger');
    }
  });
};

const bindCheckoutEvents = () => {
  document.querySelectorAll('[data-cart-qty]').forEach((element) => {
    element.addEventListener('click', () => {
      try {
        cartService.changeQty(element.dataset.cartQty, Number(element.dataset.delta));
        render();
      } catch (error) {
        showToast(error.message, 'danger');
      }
    });
  });

  document.querySelectorAll('[data-payment-method]').forEach((element) => {
    element.addEventListener('click', () => {
      state.paymentMethod = element.dataset.paymentMethod;
      render();
    });
  });

  document.querySelectorAll('[data-payment-input]').forEach((input) => {
    input.addEventListener('input', (event) => {
      const key = event.target.dataset.paymentInput;
      const rawValue = digitsOnly(event.target.value);
      state.paymentDraft[key] = rawValue;
      event.target.value = formatRupiahInputValue(rawValue);
      updateCheckoutSummaryUi();
    });
  });

  updateCheckoutSummaryUi();

  document.getElementById('save-transaction')?.addEventListener('click', () => {
    try {
      const session = requireAuth();
      if (!session) return;

      const totals = cartService.getTotals();
      const transaction = transactionService.create({
        user: session.user,
        paymentMethod: state.paymentMethod,
        paymentDetail: getCheckoutPaymentSummary(totals.subtotal),
        cartItems: cartService.list(),
        settings: storageService.getSettings(),
      });

      resetCheckoutPaymentState();
      showToast('Transaksi berhasil disimpan.', 'success');
      navigate(`#/invoice/${transaction.id}`);
    } catch (error) {
      showToast(error.message, 'danger');
    }
  });
};

const bindInvoiceEvents = () => {
  document.querySelectorAll('[data-invoice-print]').forEach((button) => {
    button.addEventListener('click', () => {
      const transaction = transactionService.getById(button.dataset.invoicePrint);
      try {
        invoiceService.printInvoice(transaction);
      } catch (error) {
        showToast(error.message, 'danger');
      }
    });
  });

  document.querySelectorAll('[data-invoice-pdf]').forEach((button) => {
    button.addEventListener('click', () => {
      const transaction = transactionService.getById(button.dataset.invoicePdf);
      try {
        invoiceService.downloadPdf(transaction);
        showToast('PDF invoice berhasil dibuat.', 'success');
      } catch (error) {
        showToast(error.message, 'danger');
      }
    });
  });

  document.querySelectorAll('[data-invoice-share]').forEach((button) => {
    button.addEventListener('click', async () => {
      const transaction = transactionService.getById(button.dataset.invoiceShare);
      try {
        await invoiceService.shareInvoice(transaction);
        showToast('Invoice berhasil dibagikan.', 'success');
      } catch (error) {
        showToast(error.message, 'warning');
      }
    });
  });
};

const bindAccountEvents = () => {
  const form = document.getElementById('settings-form');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      storageService.saveSettings({
        storeName: String(formData.get('storeName') || '').trim(),
        storeAddress: String(formData.get('storeAddress') || '').trim(),
        storePhone: String(formData.get('storePhone') || '').trim(),
        invoiceFooter: String(formData.get('invoiceFooter') || '').trim(),
      });
      showToast('Pengaturan toko berhasil disimpan.', 'success');
    });
  }

  document.getElementById('logout-btn')?.addEventListener('click', () => {
    authService.logout();
    showToast('Anda sudah logout.', 'success');
    navigate('#/login');
  });
};

window.addEventListener('hashchange', render);
window.addEventListener('load', () => {
  storageService.ensureSeedData();
  const session = authService.getCurrentSession();
  if (!window.location.hash) {
    navigate(session ? '#/home' : '#/login');
  } else {
    render();
  }
});
