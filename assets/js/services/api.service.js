import { APP_CONFIG } from '../config.js';

const buildUrl = (path = '') => {
  if (!APP_CONFIG.API_BASE_URL) {
    throw new Error('API_BASE_URL belum diisi di config.js');
  }
  return `${APP_CONFIG.API_BASE_URL}${path}`;
};

const parseResponse = async (response) => {
  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      payload?.message ||
      payload?.error ||
      (typeof payload === 'string' ? payload : 'Terjadi kesalahan pada server.');
    throw new Error(message);
  }

  return payload;
};

const post = async (path, body) => {
  const response = await fetch(buildUrl(path), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });
  return parseResponse(response);
};

export const apiService = {
  post,
};
