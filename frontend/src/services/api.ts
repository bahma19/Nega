const API_BASE = (import.meta.env.VITE_API_URL as string) || 'http://localhost:4000/api';

type RequestOptions = RequestInit & { _retry?: boolean };

async function request<T = any>(path: string, opts: RequestOptions = {}): Promise<T> {
  const url = path.startsWith('http') ? path : `${API_BASE}${path.startsWith('/') ? '' : '/'}${path}`;
  const init: RequestInit = {
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(opts.body && !(opts.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...(opts.headers || {}),
    },
    ...opts,
  };

  if (init.body && typeof init.body !== 'string' && !(init.body instanceof FormData)) {
    init.body = JSON.stringify(init.body);
  }

  const res = await fetch(url, init);

  if (res.status === 401 && !opts._retry) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return request<T>(path, { ...opts, _retry: true });
    }
  }

  const text = await res.text();
  const data = text ? JSON.parse(text) : null;

  if (!res.ok) {
    const err: any = new Error(data?.error || data?.message || res.statusText || 'Request failed');
    err.status = res.status;
    err.body = data;
    throw err;
  }

  return data;
}

async function tryRefresh(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
    return res.ok;
  } catch {
    return false;
  }
}

// convenience helpers
export const api = {
  get: async <T = any>(path: string) => request<T>(path, { method: 'GET' }),
  post: async <T = any>(path: string, body?: any) => request<T>(path, { method: 'POST', body }),
  put: async <T = any>(path: string, body?: any) => request<T>(path, { method: 'PUT', body }),
  del: async <T = any>(path: string) => request<T>(path, { method: 'DELETE' }),
  raw: request,
};

// Auth API calls
export const registerUser = async (userData: { email: string; username: string; password: string }) => {
  return api.post('/auth/register', userData);
};

export const loginUser = async (credentials: { email: string; password: string }) => {
  return api.post('/auth/login', credentials);
};

export const logoutUser = async () => {
  return api.post('/auth/logout');
};

export const fetchMe = async () => {
  return api.get('/auth/me');
};

// Product API calls
export const fetchProducts = async (query = '') => {
  return api.get(`/products${query ? `?${query}` : ''}`);
};

export const fetchProductById = async (productId: string) => {
  return api.get(`/products/${productId}`);
};

// Cart API calls
export const addToCart = async (productId: string, qty = 1) => {
  return api.post('/cart/add', { productId, qty });
};

export const getCart = async () => {
  return api.get('/cart');
};

export const removeFromCart = async (productId: string) => {
  return api.post('/cart/remove', { productId });
};

export const clearCart = async () => {
  return api.post('/cart/clear');
};

// Order API calls
export const createOrder = async (orderData: any) => {
  return api.post('/orders/checkout', orderData);
};

export const fetchUserOrders = async () => {
  return api.get('/orders');
};