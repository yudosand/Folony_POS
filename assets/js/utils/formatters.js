export const currency = (value = 0) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export const dateTimeLong = (value) =>
  new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(value));

export const dateTimeShort = (value) =>
  new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value));

export const compactNumber = (value = 0) =>
  new Intl.NumberFormat('id-ID').format(Number(value || 0));

export const capitalize = (value = '') =>
  value.charAt(0).toUpperCase() + value.slice(1);

export const paymentMethodLabel = (value = '') => {
  const key = String(value || '').toLowerCase();
  const labels = {
    cash: 'Tunai',
    non_cash: 'Non Tunai',
    split: 'Split Payment',
    qris: 'QRIS',
  };
  return labels[key] || 'Tunai';
};

export const paymentStatusLabel = (value = 'paid') => {
  const key = String(value || 'paid').toLowerCase();
  return key === 'partial' ? 'Kurang Bayar' : 'Lunas';
};
