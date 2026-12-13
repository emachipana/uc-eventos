import axios from 'axios';
import { ENV } from '../config/env';

export const TOKEN_KEY = 'token';

let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = handler;
};

export const extractErrorMessage = (
  error,
  fallback = 'Ocurrió un error inesperado'
) => {
  if (error?.response?.data?.error && typeof error.response.data.error === 'string') {
    return error.response.data.error;
  }
  if (
    error?.response?.data?.message &&
    typeof error.response.data.message === 'string'
  ) {
    return error.response.data.message;
  }
  if (error?.message === 'Network Error') {
    return 'No se pudo conectar con el servidor';
  }
  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message;
  }
  return fallback;
};

export const api = axios.create({
  baseURL: ENV.API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem(TOKEN_KEY);
      if (typeof unauthorizedHandler === 'function') {
        unauthorizedHandler();
      } else if (
        typeof window !== 'undefined' &&
        window.location &&
        window.location.pathname !== '/login'
      ) {
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  }
);
