import { APP_CONFIG } from '../config.js';

const FOLONI_LOGO = './assets/img/logo-foloni.png';
import { topHeader, bottomNav, productGridCard, productListRow, cartRow, historyRow, emptyState } from './components.js';
import { currency, dateTimeLong, dateTimeShort, compactNumber, paymentMethodLabel, paymentStatusLabel } from '../utils/formatters.js';

const paymentMethods = [
  { key: 'cash', label: 'Tunai', note: 'Hitung uang dibayar dan kembalian secara otomatis.' },
  { key: 'non_cash', label: 'Non Tunai', note: 'Cocok untuk QRIS, transfer, kartu, atau e-wallet.' },
  { key: 'split', label: 'Split Payment', note: 'Gabungkan pembayaran tunai dan non tunai dalam satu transaksi.' },
];

const renderPaymentResult = (paymentSummary) => {
  const hasDue = Number(paymentSummary.dueAmount || 0) > 0;
  const hasChange = Number(paymentSummary.changeAmount || 0) > 0;
  const label = hasDue ? 'Kurang Bayar' : hasChange ? 'Kembalian' : 'Status Pembayaran';
  const value = hasDue
    ? currency(paymentSummary.dueAmount)
    : hasChange
      ? currency(paymentSummary.changeAmount)
      : paymentStatusLabel(paymentSummary.paymentStatus);

  return `
    <div class="payment-result ${hasDue ? 'due' : ''}">
      <div class="payment-result-title" data-payment-output="result-label">${label}</div>
      <div class="payment-result-value" data-payment-output="result-value">${value}</div>
    </div>
  `;
};

const renderPaymentFields = ({ totals, paymentMethod, paymentDraft, paymentSummary }) => {
  if (paymentMethod === 'non_cash') {
    return `
      <div class="payment-detail-card mb-4">
        <div class="payment-detail-row">
          <div>
            <div class="item-meta-title">Total Tagihan</div>
            <div class="item-meta-sub">Pembayaran non tunai dianggap lunas penuh.</div>
          </div>
          <div class="item-meta-title">${currency(totals.subtotal)}</div>
        </div>
        <div class="payment-detail-row">
          <div class="item-meta-title">Total Dibayar</div>
          <div class="item-meta-title" data-payment-output="amount-paid">${currency(paymentSummary.amountPaid)}</div>
        </div>
        ${renderPaymentResult(paymentSummary)}
      </div>
    `;
  }

  if (paymentMethod === 'split') {
    return `
      <div class="payment-detail-card mb-4">
        <div class="payment-detail-row">
          <div>
            <div class="item-meta-title">Total Tagihan</div>
            <div class="item-meta-sub">Masukkan nominal tunai dan non tunai.</div>
          </div>
          <div class="item-meta-title">${currency(totals.subtotal)}</div>
        </div>
        <div class="payment-detail-row payment-detail-row-stack">
          <label class="form-label mb-1">Bayar Tunai</label>
          <div class="payment-input-wrap">
            <span class="payment-input-prefix">Rp</span>
            <input class="form-control payment-money-input" type="text" inputmode="numeric" placeholder="0" data-payment-input="splitCash" value="${paymentDraft.splitCash ? Number(paymentDraft.splitCash).toLocaleString('id-ID') : ''}">
          </div>
        </div>
        <div class="payment-detail-row payment-detail-row-stack">
          <label class="form-label mb-1">Bayar Non Tunai</label>
          <div class="payment-input-wrap">
            <span class="payment-input-prefix">Rp</span>
            <input class="form-control payment-money-input" type="text" inputmode="numeric" placeholder="0" data-payment-input="splitNonCash" value="${paymentDraft.splitNonCash ? Number(paymentDraft.splitNonCash).toLocaleString('id-ID') : ''}">
          </div>
        </div>
        <div class="payment-detail-row">
          <div class="item-meta-title">Total Dibayar</div>
          <div class="item-meta-title" data-payment-output="amount-paid">${currency(paymentSummary.amountPaid)}</div>
        </div>
        ${renderPaymentResult(paymentSummary)}
      </div>
    `;
  }

  return `
    <div class="payment-detail-card mb-4">
      <div class="payment-detail-row">
        <div>
          <div class="item-meta-title">Total Tagihan</div>
          <div class="item-meta-sub">Masukkan nominal uang yang diterima kasir.</div>
        </div>
        <div class="item-meta-title">${currency(totals.subtotal)}</div>
      </div>
      <div class="payment-detail-row payment-detail-row-stack">
        <label class="form-label mb-1">Uang Dibayarkan</label>
        <div class="payment-input-wrap">
          <span class="payment-input-prefix">Rp</span>
          <input class="form-control payment-money-input" type="text" inputmode="numeric" placeholder="0" data-payment-input="cashPaid" value="${paymentDraft.cashPaid ? Number(paymentDraft.cashPaid).toLocaleString('id-ID') : ''}">
        </div>
      </div>
      <div class="payment-detail-row">
        <div class="item-meta-title">Total Dibayar</div>
        <div class="item-meta-title" data-payment-output="amount-paid">${currency(paymentSummary.amountPaid)}</div>
      </div>
      ${renderPaymentResult(paymentSummary)}
    </div>
  `;
};

const renderInvoicePaymentRows = (transaction) => {
  const amountPaid = Number(transaction.amountPaid ?? transaction.total ?? 0);
  const cashAmount = Number(transaction.cashAmount || 0);
  const nonCashAmount = Number(transaction.nonCashAmount || 0);
  const dueAmount = Number(transaction.dueAmount || 0);
  const changeAmount = Number(transaction.changeAmount || 0);

  return `
    <div class="invoice-row">
      <div class="invoice-key">Metode Pembayaran</div>
      <div class="invoice-value">${paymentMethodLabel(transaction.paymentMethod)}</div>
    </div>
    ${transaction.paymentMethod === 'split' ? `
      <div class="invoice-row">
        <div class="invoice-key">Tunai</div>
        <div class="invoice-value">${currency(cashAmount)}</div>
      </div>
      <div class="invoice-row">
        <div class="invoice-key">Non Tunai</div>
        <div class="invoice-value">${currency(nonCashAmount)}</div>
      </div>
    ` : ''}
    <div class="invoice-row">
      <div class="invoice-key">Total Dibayar</div>
      <div class="invoice-value">${currency(amountPaid)}</div>
    </div>
    <div class="invoice-row">
      <div class="invoice-key">${dueAmount > 0 ? 'Kurang Bayar' : changeAmount > 0 ? 'Kembalian' : 'Status Pembayaran'}</div>
      <div class="invoice-value">${dueAmount > 0 ? currency(dueAmount) : changeAmount > 0 ? currency(changeAmount) : paymentStatusLabel(transaction.paymentStatus)}</div>
    </div>
  `;
};

export const renderLoginView = () => `
  <div class="mobile-shell auth-shell">
    <div class="auth-page">
      <div class="auth-top auth-top-login">
        <div class="auth-top-badge">Foloni POS Demo</div>
        <div class="auth-logo-panel">
          <img src="${FOLONI_LOGO}" alt="Foloni" class="auth-logo-image">
        </div>
        <div class="auth-headline">Masuk ke akun Anda</div>
        <div class="auth-copy">Kelola produk, checkout, dan invoice dalam satu tampilan mobile web yang rapi.</div>
      </div>
      <div class="auth-card auth-card-main">
        <div class="auth-title-row auth-title-row-stack">
          <div class="auth-title auth-title-left">Login</div>
          <div class="auth-subtitle auth-subtitle-left">Masukkan email dan password untuk mulai transaksi.</div>
        </div>
        ${APP_CONFIG.USE_MOCK_AUTH ? `<div class="info-banner"><i class="bi bi-info-circle"></i><div>Mode demo aktif. Gunakan email <strong>demo@foloni.com</strong> dan password <strong>123456</strong>.</div></div>` : ''}
        <form id="login-form" class="d-grid gap-3">
          <div>
            <label class="form-label">Email</label>
            <div class="auth-input-wrap">
              <i class="bi bi-envelope"></i>
              <input class="form-control auth-input" type="email" name="email" placeholder="Masukkan email" required>
            </div>
          </div>
          <div>
            <label class="form-label">Password</label>
            <div class="auth-input-wrap">
              <i class="bi bi-lock"></i>
              <input class="form-control auth-input" type="password" name="password" placeholder="Masukkan password" required>
            </div>
          </div>
          <button type="submit" class="btn-primary-fo">Masuk Sekarang</button>
        </form>
        <div class="auth-switch auth-switch-left">
          <span class="text-muted-fo">Belum punya akun?</span>
          <a href="#/register" class="auth-switch-link">Daftar</a>
        </div>
      </div>
    </div>
  </div>
`;

export const renderRegisterView = () => `
  <div class="mobile-shell auth-shell">
    <div class="auth-page">
      <div class="auth-top auth-top-register">
        <div class="auth-top-row">
          <button type="button" class="back-circle auth-back-circle" data-action="go-back" data-back-route="#/login"><i class="bi bi-arrow-left"></i></button>
          <div class="auth-top-badge">Buat Akun Baru</div>
        </div>
        <div class="auth-logo-panel auth-logo-panel-small">
          <img src="${FOLONI_LOGO}" alt="Foloni" class="auth-logo-image">
        </div>
        <div class="auth-headline">Siapkan akun kasir Anda</div>
        <div class="auth-copy">Isi beberapa data sederhana, lalu Anda bisa langsung mencoba alur POS demo.</div>
      </div>
      <div class="auth-card auth-card-main">
        <div class="auth-title-row auth-title-row-stack">
          <div class="auth-title auth-title-left">Daftar</div>
          <div class="auth-subtitle auth-subtitle-left">Lengkapi data berikut untuk membuat akun baru.</div>
        </div>
        <form id="register-form" class="d-grid gap-3">
          <div>
            <label class="form-label">Nama Lengkap</label>
            <div class="auth-input-wrap">
              <i class="bi bi-person"></i>
              <input class="form-control auth-input" name="name" placeholder="Masukkan nama lengkap" required>
            </div>
          </div>
          <div>
            <label class="form-label">Email</label>
            <div class="auth-input-wrap">
              <i class="bi bi-envelope"></i>
              <input class="form-control auth-input" type="email" name="email" placeholder="Masukkan email" required>
            </div>
          </div>
          <div>
            <label class="form-label">Password</label>
            <div class="auth-input-wrap">
              <i class="bi bi-lock"></i>
              <input class="form-control auth-input" type="password" name="password" minlength="6" placeholder="Minimal 6 karakter" required>
            </div>
          </div>
          <button type="submit" class="btn-primary-fo">Daftar & Masuk</button>
        </form>
        <div class="auth-switch auth-switch-left">
          <span class="text-muted-fo">Sudah punya akun?</span>
          <a href="#/login" class="auth-switch-link">Masuk</a>
        </div>
      </div>
    </div>
  </div>
`;

export const renderHomeView = ({ user, summary, products, cartTotals }) => `
  <div class="mobile-shell">
    <div class="screen">
      <div class="content">
        <div class="greeting-row">
          <div>
            <div style="font-size:28px;font-weight:700;line-height:1.2">Halo, ${user.name}</div>
            <div class="text-muted-fo mt-1">${dateTimeLong(new Date())}</div>
          </div>
        </div>

        <div class="d-flex justify-content-between align-items-center mb-2">
          <div class="section-label mb-0">Overview</div>
          <div class="text-muted-fo" style="font-size:12px">Hari Ini</div>
        </div>

        <div class="overview-card">
          <div class="overview-grid">
            <div>
              <div style="font-size:13px">Omzet Hari Ini</div>
              <div style="font-size:18px;font-weight:700">${currency(summary.omzet)}</div>
            </div>
            <div>
              <div style="font-size:13px">Total Transaksi</div>
              <div style="font-size:18px;font-weight:700">${compactNumber(summary.totalTransactions)} Transaksi</div>
            </div>
          </div>
          <div>
            <a href="#/history" class="btn-report">Lihat Laporan Transaksi</a>
          </div>
        </div>

        <div class="d-flex justify-content-between align-items-center mb-3">
          <div class="section-label mb-0">Daftar Produk</div>
          <div class="search-pill" style="max-width:140px">
            <i class="bi bi-search text-muted-fo"></i>
            <input id="home-search" placeholder="Cari produk">
          </div>
        </div>

        <div class="product-grid" id="home-product-grid">
          ${products.length ? products.map(productGridCard).join('') : emptyState('Belum ada produk untuk ditampilkan.', 'bi-box-seam')}
        </div>

        <div class="fab-wrap">
          <div class="pill-total pointer" data-route="#/checkout">
            <span>Produk Yang Dipilih</span>
            <span>${compactNumber(cartTotals.totalQty)} Produk</span>
          </div>
        </div>
      </div>
    </div>
    ${bottomNav('#/home')}
  </div>
`;

export const renderProductsView = ({ products }) => `
  <div class="mobile-shell">
    <div class="screen">
      ${topHeader({ title: 'Produk Saya', slim: true })}
      <div class="content">
        <div class="d-flex align-items-center justify-content-between gap-3 mb-3">
          <div class="section-label mb-0">Daftar Produk</div>
          <div class="search-pill flex-grow-1">
            <i class="bi bi-search text-muted-fo"></i>
            <input id="product-search" placeholder="Cari Produk">
          </div>
        </div>

        <div class="list-card" id="products-list">
          ${products.length ? products.map(productListRow).join('') : emptyState('Belum ada produk. Tambah produk baru untuk mulai.')}
        </div>

        <div class="fab-wrap">
          <button class="btn-primary-fo" id="open-product-actions">+ Tambah Produk Baru</button>
        </div>
      </div>
    </div>
    ${bottomNav('#/products')}
  </div>

  <div class="modal fade modal-sheet" id="productActionModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-body d-grid gap-3">
          <div class="action-tile" id="scan-barcode-disabled"><i class="bi bi-upc-scan"></i> Scan Barcode</div>
          <button type="button" class="action-tile btn-reset" id="open-manual-product-form"><i class="bi bi-plus-circle"></i> Tambah Manual</button>
        </div>
      </div>
    </div>
  </div>
`;

export const renderProductFormView = ({ mode, product }) => `
  <div class="mobile-shell">
    <div class="screen">
      ${topHeader({ title: mode === 'edit' ? 'Edit Produk' : 'Tambah Produk', back: true, backRoute: '#/products' })}
      <div class="content">
        <form id="product-form" class="form-card d-grid gap-3" data-mode="${mode}" data-product-id="${product?.id || ''}">
          <label class="upload-box pointer">
            ${product?.image ? `<img src="${product.image}" alt="${product.name}" class="preview-box" id="image-preview">` : `<i class="bi bi-cloud-upload" style="font-size:28px"></i><div>Upload Foto Produk</div>`}
            <input type="file" name="imageFile" accept="image/*" hidden>
          </label>

          <div>
            <label class="form-label">Nama Produk</label>
            <input class="form-control" name="name" placeholder="Masukkan Nama Produk" value="${product?.name || ''}" required>
          </div>
          <div>
            <label class="form-label">Jumlah Stok</label>
            <input class="form-control" name="stock" type="number" min="0" placeholder="Masukkan Jumlah Stok" value="${product?.stock ?? ''}" required>
          </div>
          <div>
            <label class="form-label">Harga Beli</label>
            <input class="form-control" name="buyPrice" type="text" inputmode="numeric" data-currency="true" placeholder="Masukkan Harga Beli" value="${product?.buyPrice ? Number(product.buyPrice).toLocaleString('id-ID') : ''}" required>
          </div>
          <div>
            <label class="form-label">Harga Jual</label>
            <input class="form-control" name="sellPrice" type="text" inputmode="numeric" data-currency="true" placeholder="Masukkan Harga Jual" value="${product?.sellPrice ? Number(product.sellPrice).toLocaleString('id-ID') : ''}" required>
          </div>

          <input type="hidden" name="image" value="${product?.image || './assets/img/product-generic.svg'}">
          <button class="btn-primary-fo" type="submit">${mode === 'edit' ? 'Simpan Perubahan' : 'Tambah Produk'}</button>
        </form>
      </div>
    </div>
  </div>
`;

export const renderCheckoutView = ({ cartItems, totals, paymentMethod, paymentDraft, paymentSummary }) => `
  <div class="mobile-shell">
    <div class="screen">
      ${topHeader({ title: 'Checkout', back: true, backRoute: '#/home' })}
      <div class="content">
        <div class="section-label">Ringkasan</div>
        <div class="list-card mb-3">
          ${cartItems.length ? cartItems.map(cartRow).join('') : emptyState('Belum ada item di keranjang.', 'bi-cart3')}
          <div class="invoice-row pt-3 border-top mt-3">
            <div class="item-meta-title">Total</div>
            <div class="item-meta-title">${currency(totals.subtotal)}</div>
          </div>
        </div>

        <div class="section-label">Dibayar Menggunakan</div>
        <div class="mb-3">
          ${paymentMethods
            .map(
              (method) => `
                <div class="payment-option ${paymentMethod === method.key ? 'active' : ''}" data-payment-method="${method.key}">
                  <div class="radio-circle"></div>
                  <div class="payment-option-content">
                    <div class="payment-option-label">${method.label}</div>
                    <div class="payment-option-note">${method.note}</div>
                  </div>
                </div>
              `,
            )
            .join('')}
        </div>

        ${renderPaymentFields({ totals, paymentMethod, paymentDraft, paymentSummary })}

        <button id="save-transaction" class="btn-primary-fo" ${!cartItems.length ? 'disabled' : ''}>Simpan Transaksi</button>
      </div>
    </div>
  </div>
`;

export const renderHistoryView = ({ transactions }) => `
  <div class="mobile-shell">
    <div class="screen">
      ${topHeader({ title: 'Riwayat Transaksi', slim: true })}
      <div class="content">
        <div class="list-card">
          ${transactions.length ? transactions.map(historyRow).join('') : emptyState('Belum ada transaksi tersimpan.', 'bi-receipt')}
        </div>
      </div>
    </div>
    ${bottomNav('#/history')}
  </div>
`;

export const renderInvoiceView = ({ transaction }) => `
  <div class="mobile-shell">
    <div class="screen">
      ${topHeader({ title: 'Transaksi Berhasil', back: true, backRoute: '#/history' })}
      <div class="content">
        <div class="invoice-card">
          <div class="text-center mb-3">
            <img src="${FOLONI_LOGO}" alt="Foloni" class="invoice-logo">
            <div style="font-size:18px;font-weight:700">${transaction.store.storeName}</div>
            <div class="text-muted-fo" style="font-size:12px">${dateTimeShort(transaction.createdAt)}</div>
          </div>

          <div class="invoice-row">
            <div class="invoice-key">ID Trans</div>
            <div class="invoice-value">${transaction.invoiceNumber}</div>
          </div>
          <div class="invoice-row">
            <div class="invoice-key">Kasir</div>
            <div class="invoice-value">${transaction.cashierName}</div>
          </div>
          ${renderInvoicePaymentRows(transaction)}

          <div class="border-top my-3"></div>

          ${transaction.items
            .map(
              (item) => `
                <div class="invoice-row">
                  <div>
                    <div class="invoice-key">${item.name}</div>
                    <div class="text-muted-fo" style="font-size:12px">${item.qty} x ${currency(item.unitPrice)}</div>
                  </div>
                  <div class="invoice-value">${currency(item.lineTotal)}</div>
                </div>
              `,
            )
            .join('')}

          <div class="border-top my-3"></div>

          <div class="invoice-row">
            <div class="invoice-key">Subtotal</div>
            <div class="invoice-value">${currency(transaction.subtotal)}</div>
          </div>
          <div class="invoice-row">
            <div class="invoice-total">Total</div>
            <div class="invoice-total">${currency(transaction.total)}</div>
          </div>

          <div class="text-center text-muted-fo mt-4" style="font-size:11px">${transaction.store.invoiceFooter}</div>
        </div>

        <div class="row g-3 mt-1">
          <div class="col-6"><button class="btn-outline-fo" data-invoice-share="${transaction.id}"><i class="bi bi-share me-2"></i>Bagikan</button></div>
          <div class="col-6"><button class="btn-outline-fo" data-invoice-print="${transaction.id}"><i class="bi bi-printer me-2"></i>Print</button></div>
        </div>
        <div class="mt-3">
          <button class="btn-primary-fo" data-invoice-pdf="${transaction.id}">Download PDF</button>
        </div>
        <div class="mt-3">
          <button class="btn-soft-fo" data-route="#/home">Buat Transaksi Baru</button>
        </div>
      </div>
    </div>
  </div>
`;

export const renderAccountView = ({ user, settings }) => `
  <div class="mobile-shell">
    <div class="screen">
      ${topHeader({ title: 'Akun & Pengaturan', slim: true })}
      <div class="content">
        <div class="card-soft mb-3 account-profile-card">
          <img src="${FOLONI_LOGO}" alt="Foloni" class="account-logo">
          <div style="font-size:18px;font-weight:700">${user.name}</div>
          <div class="text-muted-fo" style="font-size:13px">${user.email}</div>
        </div>

        <form id="settings-form" class="form-card d-grid gap-3">
          <div>
            <label class="form-label">Nama Toko</label>
            <input class="form-control" name="storeName" value="${settings.storeName}" required>
          </div>
          <div>
            <label class="form-label">Alamat Toko</label>
            <input class="form-control" name="storeAddress" value="${settings.storeAddress}">
          </div>
          <div>
            <label class="form-label">Nomor HP</label>
            <input class="form-control" name="storePhone" value="${settings.storePhone}">
          </div>
          <div>
            <label class="form-label">Footer Invoice</label>
            <textarea class="form-control" name="invoiceFooter" rows="3">${settings.invoiceFooter}</textarea>
          </div>
          <button type="submit" class="btn-primary-fo">Simpan Pengaturan</button>
        </form>

        <div class="mt-3">
          <button id="logout-btn" class="btn-outline-fo">Logout</button>
        </div>
      </div>
    </div>
    ${bottomNav('#/account')}
  </div>
`;
