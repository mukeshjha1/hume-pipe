export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';
export const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }
  const token = localStorage.getItem('humepipe_admin_token');
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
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
  login: (email, password) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  dashboard: () => request('/admin/dashboard'),
  orders: (status) => request(`/admin/orders${status ? `?status=${status}` : ''}`),
  order: (id) => request(`/admin/orders/${id}`),
  updateStatus: (id, status) =>
    request(`/admin/orders/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  adminProducts: () => request('/admin/products'),
  saveProduct: (payload, file, id) => {
    const fd = new FormData();
    Object.entries(payload).forEach(([k, v]) => {
      if (v !== undefined && v !== null) fd.append(k, String(v));
    });
    if (file) fd.append('image', file);
    if (id) {
      return request(`/admin/products/${id}`, { method: 'PUT', body: fd });
    }
    return request('/admin/products', { method: 'POST', body: fd });
  },
  deleteProduct: (id) => request(`/admin/products/${id}`, { method: 'DELETE' }),
};

export function formatINR(n) {
  return Number(n || 0).toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  });
}

export function productImage(p) {
  if (!p?.image_url) return null;
  if (p.image_url.startsWith('http')) return p.image_url;
  return `${API_ORIGIN}${p.image_url}`;
}
