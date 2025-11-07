import axios from 'axios';

const BASE = process.env.REACT_APP_API_BASE || 'http://localhost:4000';

// Create an axios instance
const api = axios.create({
  baseURL: BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

// Attach Authorization header automatically if token exists
api.interceptors.request.use((cfg) => {
  try {
    const token = localStorage.getItem('token');
    if (token) cfg.headers = { ...cfg.headers, Authorization: `Bearer ${token}` };
  } catch (e) {
    // ignore
  }
  return cfg;
}, (error) => Promise.reject(error));

// Response interceptor to handle 401 globally
api.interceptors.response.use((res) => res, (err) => {
  if (err && err.response && err.response.status === 401) {
    try {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    } catch (e) {}
    const e = new Error('Unauthorized');
    e.code = 401;
    return Promise.reject(e);
  }
  return Promise.reject(err);
});

export async function getProducts() {
  const resp = await api.get('/api/products');
  return resp.data;
}

export async function getCart() {
  const resp = await api.get('/api/cart');
  return resp.data;
}

export async function addToCart(productId, qty = 1) {
  const resp = await api.post('/api/cart', { productId, qty });
  return resp.data;
}

export async function updateCartItem(id, qty) {
  const resp = await api.put(`/api/cart/${id}`, { qty });
  return resp.data;
}

export async function removeCartItem(id) {
  const resp = await api.delete(`/api/cart/${id}`);
  return resp.data;
}

export async function checkout(payload) {
  const resp = await api.post('/api/checkout', payload);
  return resp.data;
}

// Auth
export async function signup(name, email, password) {
  const resp = await api.post('/api/signup', { name, email, password });
  return resp.data;
}
export async function login(email, password) {
  const resp = await api.post('/api/login', { email, password });
  return resp.data;
}
