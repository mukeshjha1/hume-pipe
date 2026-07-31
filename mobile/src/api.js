import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'humepipe_api_base';

const DEFAULT_API =
  process.env.EXPO_PUBLIC_API_URL ||
  Constants.expoConfig?.extra?.apiUrl ||
  'http://192.168.1.3:4000/api';

let apiBase = DEFAULT_API;
let readyPromise = null;

function normalizeBase(url) {
  const trimmed = String(url || '').trim().replace(/\/$/, '');
  if (!trimmed) return DEFAULT_API;
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

export function getApiBase() {
  return apiBase;
}

export function getDefaultApiBase() {
  return DEFAULT_API;
}

export async function initApiBase() {
  if (!readyPromise) {
    readyPromise = (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) apiBase = normalizeBase(saved);
      } catch {
        /* ignore */
      }
      return apiBase;
    })();
  }
  return readyPromise;
}

export async function setApiBase(url) {
  apiBase = normalizeBase(url);
  await AsyncStorage.setItem(STORAGE_KEY, apiBase);
  return apiBase;
}

export function getApiOrigin() {
  return apiBase.replace(/\/api\/?$/, '');
}

async function request(path, options = {}) {
  await initApiBase();
  let res;
  try {
    res = await fetch(`${apiBase}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });
  } catch (err) {
    throw new Error(
      `API unreachable: ${apiBase}\n` +
        `Phone + PC same Wi‑Fi? Backend running?\n` +
        `Open Settings and set your PC IP.\n(${err.message})`
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const api = {
  getCategories: () => request('/categories'),
  getProducts: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/products${q ? `?${q}` : ''}`);
  },
  getProduct: (id) => request(`/products/${id}`),
  quote: (items) => request('/orders/quote', { method: 'POST', body: JSON.stringify({ items }) }),
  createOrder: (payload) => request('/orders', { method: 'POST', body: JSON.stringify(payload) }),
};

export function formatINR(n) {
  return `₹${Number(n || 0).toLocaleString('en-IN')}`;
}

export function productImage(p) {
  if (!p?.image_url) return null;
  if (p.image_url.startsWith('http')) return p.image_url;
  return `${getApiOrigin()}${p.image_url}`;
}
