import { APP_CONFIG } from '../config.js';
import { apiService } from './api.service.js';
import { storageService } from './storage.service.js';
import { uuid } from '../utils/helpers.js';

const createSessionPayload = ({ user, token, expiresInSeconds }) => {
  const issuedAt = Date.now();
  const expiresAt = expiresInSeconds
    ? issuedAt + expiresInSeconds * 1000
    : issuedAt + APP_CONFIG.TOKEN_MAX_AGE_HOURS * 60 * 60 * 1000;

  return {
    token,
    user,
    issuedAt,
    expiresAt,
  };
};

const loginMock = async ({ email, password }) => {
  const users = storageService.getUsers();
  const user = users.find(
    (item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password,
  );

  if (!user) {
    throw new Error('Email atau password salah.');
  }

  const session = createSessionPayload({
    user: { id: user.id, name: user.name, email: user.email },
    token: `mock-token-${user.id}`,
  });

  storageService.saveSession(session);
  return session;
};

const registerMock = async ({ name, email, password }) => {
  const users = storageService.getUsers();
  const isEmailUsed = users.some((item) => item.email.toLowerCase() === email.toLowerCase());

  if (isEmailUsed) {
    throw new Error('Email sudah terdaftar.');
  }

  const newUser = {
    id: uuid('usr'),
    name,
    email,
    password,
  };

  storageService.saveUsers([newUser, ...users]);

  const session = createSessionPayload({
    user: { id: newUser.id, name: newUser.name, email: newUser.email },
    token: `mock-token-${newUser.id}`,
  });

  storageService.saveSession(session);
  return session;
};

const loginApi = async ({ email, password }) => {
  const payload = await apiService.post(APP_CONFIG.AUTH_ENDPOINTS.LOGIN, { email, password });

  const token = payload?.data?.token || payload?.token;
  const user = payload?.data?.user || payload?.user;
  const expiresInSeconds = payload?.data?.expires_in || payload?.expires_in;

  if (!token || !user) {
    throw new Error('Format response login tidak sesuai.');
  }

  const session = createSessionPayload({
    user: {
      id: user.id,
      name: user.name || user.full_name || 'User',
      email: user.email || email,
    },
    token,
    expiresInSeconds,
  });

  storageService.saveSession(session);
  return session;
};

const registerApi = async ({ name, email, password }) => {
  const payload = await apiService.post(APP_CONFIG.AUTH_ENDPOINTS.REGISTER, {
    name,
    email,
    password,
  });

  const token = payload?.data?.token || payload?.token;
  const user = payload?.data?.user || payload?.user;
  const expiresInSeconds = payload?.data?.expires_in || payload?.expires_in;

  if (!token || !user) {
    throw new Error('Format response register tidak sesuai.');
  }

  const session = createSessionPayload({
    user: {
      id: user.id,
      name: user.name || name,
      email: user.email || email,
    },
    token,
    expiresInSeconds,
  });

  storageService.saveSession(session);
  return session;
};

const isSessionExpired = (session) => !session || Date.now() > Number(session.expiresAt || 0);

const getCurrentSession = () => {
  const session = storageService.getSession();
  if (!session) return null;
  if (isSessionExpired(session)) {
    storageService.clearSession();
    return null;
  }
  return session;
};

const logout = () => {
  storageService.clearSession();
};

const login = async (payload) =>
  APP_CONFIG.USE_MOCK_AUTH ? loginMock(payload) : loginApi(payload);

const register = async (payload) =>
  APP_CONFIG.USE_MOCK_AUTH ? registerMock(payload) : registerApi(payload);

export const authService = {
  login,
  register,
  logout,
  getCurrentSession,
  isSessionExpired,
};
