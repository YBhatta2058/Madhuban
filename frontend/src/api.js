const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  };

  const res = await fetch(url, config);
  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong');
  }

  return data;
}

// Products
export const getProducts = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return request(`/products${query ? `?${query}` : ''}`);
};

export const getProduct = (id) => request(`/products/${id}`);

export const getCategories = () => request('/products/categories');

// Brands in use on the storefront (name + logo), for the product filter
export const getBrands = () => request('/products/brands');

// Brand management (admin)
export const getAllBrands = () => request('/brands');

export const createBrand = (data) =>
  request('/brands', { method: 'POST', body: JSON.stringify(data) });

export const updateBrand = (id, data) =>
  request(`/brands/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteBrand = (id) =>
  request(`/brands/${id}`, { method: 'DELETE' });

export const createProduct = (data) =>
  request('/products', { method: 'POST', body: JSON.stringify(data) });

export const updateProduct = (id, data) =>
  request(`/products/${id}`, { method: 'PUT', body: JSON.stringify(data) });

export const deleteProduct = (id) =>
  request(`/products/${id}`, { method: 'DELETE' });

// Orders
export const getOrders = (params = {}) => {
  const query = new URLSearchParams(params).toString();
  return request(`/orders${query ? `?${query}` : ''}`);
};

export const getOrder = (id) => request(`/orders/${id}`);

export const createOrder = (data) =>
  request('/orders', { method: 'POST', body: JSON.stringify(data) });

export const updateOrderStatus = (id, status) =>
  request(`/orders/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });

// Upload
export const uploadImage = async (file, folder) => {
  const formData = new FormData();
  formData.append('image', file);
  const query = folder ? `?folder=${folder}` : '';
  const res = await fetch(`${API_BASE}/upload${query}`, { method: 'POST', body: formData });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Upload failed');
  return data;
};

// Stats
export const getStats = () => request('/stats');
