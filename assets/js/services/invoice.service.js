import { currency, dateTimeShort, paymentMethodLabel, paymentStatusLabel } from '../utils/formatters.js';

const getPdfDocument = () => {
  const jspdf = window.jspdf;
  if (!jspdf) throw new Error('Library PDF tidak tersedia.');
  return jspdf.jsPDF;
};

const getPaymentSnapshot = (transaction) => {
  const total = Number(transaction.total || 0);
  const amountPaid = Number(transaction.amountPaid ?? total);
  const cashAmount = Number(transaction.cashAmount || 0);
  const nonCashAmount = Number(
    transaction.nonCashAmount || (transaction.paymentMethod === 'non_cash' || transaction.paymentMethod === 'qris' ? total : 0),
  );
  const dueAmount = Math.max(Number(transaction.dueAmount || 0), 0);
  const changeAmount = Math.max(Number(transaction.changeAmount || 0), 0);
  const paymentStatus = transaction.paymentStatus || (dueAmount > 0 ? 'partial' : 'paid');

  return {
    total,
    amountPaid,
    cashAmount,
    nonCashAmount,
    dueAmount,
    changeAmount,
    paymentStatus,
    methodLabel: paymentMethodLabel(transaction.paymentMethod),
  };
};

const generatePdf = (transaction) => {
  const JsPdf = getPdfDocument();
  const payment = getPaymentSnapshot(transaction);
  const pdf = new JsPdf({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const marginX = 18;
  let y = 20;

  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(18);
  pdf.text(transaction.store.storeName, marginX, y);

  y += 7;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text(transaction.store.storeAddress || '-', marginX, y);
  y += 5;
  pdf.text(transaction.store.storePhone || '-', marginX, y);

  y += 10;
  pdf.setDrawColor(230, 230, 230);
  pdf.line(marginX, y, 190, y);

  y += 8;
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(14);
  pdf.text('Invoice Transaksi', marginX, y);

  y += 8;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text(`No Invoice : ${transaction.invoiceNumber}`, marginX, y);
  y += 5;
  pdf.text(`Tanggal    : ${dateTimeShort(transaction.createdAt)}`, marginX, y);
  y += 5;
  pdf.text(`Kasir      : ${transaction.cashierName}`, marginX, y);
  y += 5;
  pdf.text(`Pembayaran : ${payment.methodLabel}`, marginX, y);
  y += 5;
  pdf.text(`Total Bayar: ${currency(payment.amountPaid)}`, marginX, y);
  if (transaction.paymentMethod === 'split') {
    y += 5;
    pdf.text(`Tunai      : ${currency(payment.cashAmount)}`, marginX, y);
    y += 5;
    pdf.text(`Non Tunai  : ${currency(payment.nonCashAmount)}`, marginX, y);
  }
  y += 5;
  pdf.text(
    `${payment.dueAmount > 0 ? 'Kurang Bayar' : payment.changeAmount > 0 ? 'Kembalian  ' : 'Status      '} : ${payment.dueAmount > 0 ? currency(payment.dueAmount) : payment.changeAmount > 0 ? currency(payment.changeAmount) : paymentStatusLabel(payment.paymentStatus)}`,
    marginX,
    y,
  );

  y += 8;
  pdf.line(marginX, y, 190, y);
  y += 7;

  transaction.items.forEach((item) => {
    pdf.setFont('helvetica', 'bold');
    pdf.text(item.name, marginX, y);
    y += 5;
    pdf.setFont('helvetica', 'normal');
    pdf.text(`${item.qty} x ${currency(item.unitPrice)}`, marginX, y);
    pdf.text(currency(item.lineTotal), 190, y, { align: 'right' });
    y += 7;
  });

  pdf.line(marginX, y, 190, y);
  y += 8;
  pdf.setFont('helvetica', 'bold');
  pdf.text('Total', marginX, y);
  pdf.text(currency(transaction.total), 190, y, { align: 'right' });

  y += 16;
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(10);
  pdf.text(transaction.store.invoiceFooter || '', marginX, y);

  return pdf;
};

const downloadPdf = (transaction) => {
  const pdf = generatePdf(transaction);
  pdf.save(`${transaction.invoiceNumber}.pdf`);
};

const getPrintableHtml = (transaction) => {
  const payment = getPaymentSnapshot(transaction);
  return `
    <!doctype html>
    <html lang="id">
    <head>
      <meta charset="utf-8" />
      <title>${transaction.invoiceNumber}</title>
      <style>
        body{font-family:Arial,sans-serif;padding:24px;color:#222}
        .header{margin-bottom:16px}
        .title{font-size:22px;font-weight:700}
        .muted{color:#666;font-size:12px}
        .divider{border-top:1px solid #ddd;margin:14px 0}
        .row{display:flex;justify-content:space-between;gap:12px;padding:6px 0}
        .total{font-weight:700}
      </style>
    </head>
    <body>
      <div class="header">
        <div class="title">${transaction.store.storeName}</div>
        <div class="muted">${transaction.store.storeAddress || '-'}</div>
        <div class="muted">${transaction.store.storePhone || '-'}</div>
      </div>
      <div class="divider"></div>
      <div class="row"><span>No Invoice</span><strong>${transaction.invoiceNumber}</strong></div>
      <div class="row"><span>Tanggal</span><strong>${dateTimeShort(transaction.createdAt)}</strong></div>
      <div class="row"><span>Kasir</span><strong>${transaction.cashierName}</strong></div>
      <div class="row"><span>Pembayaran</span><strong>${payment.methodLabel}</strong></div>
      ${transaction.paymentMethod === 'split' ? `
        <div class="row"><span>Tunai</span><strong>${currency(payment.cashAmount)}</strong></div>
        <div class="row"><span>Non Tunai</span><strong>${currency(payment.nonCashAmount)}</strong></div>
      ` : ''}
      <div class="row"><span>Total Dibayar</span><strong>${currency(payment.amountPaid)}</strong></div>
      <div class="row"><span>${payment.dueAmount > 0 ? 'Kurang Bayar' : payment.changeAmount > 0 ? 'Kembalian' : 'Status Pembayaran'}</span><strong>${payment.dueAmount > 0 ? currency(payment.dueAmount) : payment.changeAmount > 0 ? currency(payment.changeAmount) : paymentStatusLabel(payment.paymentStatus)}</strong></div>
      <div class="divider"></div>
      ${transaction.items
        .map(
          (item) => `
            <div class="row"><span>${item.name}<br><small class="muted">${item.qty} x ${currency(item.unitPrice)}</small></span><strong>${currency(item.lineTotal)}</strong></div>
          `,
        )
        .join('')}
      <div class="divider"></div>
      <div class="row total"><span>Total</span><span>${currency(transaction.total)}</span></div>
      <div style="margin-top:20px" class="muted">${transaction.store.invoiceFooter || ''}</div>
    </body>
    </html>
  `;
};

const printInvoice = (transaction) => {
  const printWindow = window.open('', '_blank', 'width=900,height=700');
  if (!printWindow) throw new Error('Popup print diblokir browser.');

  printWindow.document.open();
  printWindow.document.write(getPrintableHtml(transaction));
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 400);
};

const shareInvoice = async (transaction) => {
  const payment = getPaymentSnapshot(transaction);
  const summaryTail = payment.dueAmount > 0
    ? `Kurang bayar: ${currency(payment.dueAmount)}`
    : payment.changeAmount > 0
      ? `Kembalian: ${currency(payment.changeAmount)}`
      : `Status: ${paymentStatusLabel(payment.paymentStatus)}`;

  const text = `Invoice ${transaction.invoiceNumber}\nTotal: ${currency(transaction.total)}\nMetode: ${payment.methodLabel}\nDibayar: ${currency(payment.amountPaid)}\n${summaryTail}`;

  if (navigator.share) {
    await navigator.share({
      title: transaction.invoiceNumber,
      text,
    });
    return;
  }

  await navigator.clipboard.writeText(text);
  throw new Error('Web Share tidak tersedia. Ringkasan invoice sudah disalin ke clipboard.');
};

export const invoiceService = {
  downloadPdf,
  printInvoice,
  shareInvoice,
};
