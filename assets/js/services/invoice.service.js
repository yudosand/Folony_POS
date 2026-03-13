import { currency, dateTimeShort } from '../utils/formatters.js';

const getPdfDocument = () => {
  const jspdf = window.jspdf;
  if (!jspdf) throw new Error('Library PDF tidak tersedia.');
  return jspdf.jsPDF;
};

const generatePdf = (transaction) => {
  const JsPdf = getPdfDocument();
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
  pdf.text(`Pembayaran : ${transaction.paymentMethod.toUpperCase()}`, marginX, y);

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

const getPrintableHtml = (transaction) => `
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
    <div class="row"><span>Pembayaran</span><strong>${transaction.paymentMethod.toUpperCase()}</strong></div>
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
  const text = `Invoice ${transaction.invoiceNumber}\nTotal: ${currency(transaction.total)}\nMetode: ${transaction.paymentMethod.toUpperCase()}`;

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
