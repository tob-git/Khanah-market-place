import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  logout: () => api.post('/auth/logout'),
};

// Category API calls
export const categoryAPI = {
  getActiveCategories: () => api.get('/categories/active'),
  getCategoryById: (id) => api.get(`/categories/${id}`),
};

// Product API calls
export const productAPI = {
  getAllProducts: (params) => api.get('/products', { params }),
  getProductById: (id) => api.get(`/products/${id}`),
  // Fetch products using the generic products endpoint so we can pass filters.
  // Usage: getProductsByCategory(categoryId, { search, minPrice, maxPrice, page, limit })
  getProductsByCategory: (categoryId, params = {}) => api.get('/products', { params: { ...params, category: categoryId } }),
  getSellerProducts: () => api.get('/products/seller'),
  createProduct: (productData) => api.post('/products', productData),
  updateProduct: (id, productData) => api.put(`/products/${id}`, productData),
  deleteProduct: (id) => api.delete(`/products/${id}`),
};

// Order API calls
export const orderAPI = {
  createOrder: (orderData) => api.post('/orders', orderData),
  getBuyerOrders: () => api.get('/orders/buyer'),
  getSellerOrders: () => api.get('/orders/seller'),
  getOrderById: (id) => api.get(`/orders/${id}`),
  updateOrderStatus: (id, statusData) => api.patch(`/orders/${id}/status`, statusData),
  cancelOrder: (id) => api.patch(`/orders/${id}/cancel`),
};

// Location API calls
export const locationAPI = {
  getAllLocations: () => api.get('/locations'),
  getGovernorate: (governorate) => api.get(`/locations/${governorate}`),
};

// Flag API calls
export const flagAPI = {
  createFlag: (flagData) => api.post('/flags', flagData),
  getMyFlags: () => api.get('/flags/my-flags'),
  getReceivedFlags: () => api.get('/flags/received'),
  getOrderFlags: (orderId) => api.get(`/flags/order/${orderId}`),
  getUserFlagCount: (userId) => api.get(`/flags/user/${userId}/count`),
};

// Rating API calls
export const ratingAPI = {
  createRating: (ratingData) => api.post('/ratings', ratingData),
  getOrderRatings: (orderId) => api.get(`/ratings/order/${orderId}`),
  getSellerAverageRating: (sellerId) => api.get(`/ratings/seller/${sellerId}/average`),
  getProductAverageRating: (productId) => api.get(`/ratings/product/${productId}/average`),
};

// Comment API calls
export const commentAPI = {
  getOrderComments: (orderId) => api.get(`/comments/order/${orderId}`),
  addOrderComment: (orderId, content) => api.post(`/comments/order/${orderId}`, { content }),
  updateComment: (commentId, content) => api.put(`/comments/${commentId}`, { content }),
  deleteComment: (commentId) => api.delete(`/comments/${commentId}`),
};

// Review API calls
export const reviewAPI = {
  getProductReviewSummary: (productId) => api.get(`/reviews/product/${productId}/summary`),
};

export default api;