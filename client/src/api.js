const API_BASE = '/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = {};
  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    const err = new Error(data.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.errors = data.errors;
    throw err;
  }

  return data;
}

export const api = {
  getProducts: ({ search, category } = {}) => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category && category !== 'All') params.set('category', category);
    const qs = params.toString();
    return request(`/products${qs ? `?${qs}` : ''}`);
  },
  getCategories: () => request('/products/categories'),
  getProduct: (id) => request(`/products/${id}`),
  createProduct: (payload, token) =>
    request('/products', { method: 'POST', body: payload, token }),
  updateProduct: (id, payload, token) =>
    request(`/products/${id}`, { method: 'PUT', body: payload, token }),
  deleteProduct: (id, token) =>
    request(`/products/${id}`, { method: 'DELETE', token }),
  login: (email, password) =>
    request('/admin/login', { method: 'POST', body: { email, password } }),
  me: (token) => request('/admin/me', { token }),
};
