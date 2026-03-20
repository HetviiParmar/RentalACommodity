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

// Handle responses
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Something went wrong';
    return Promise.reject(new Error(message));
  }
);

// Auth Services
export const authService = {
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  getProfile: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  updateProfile: async (userData) => {
    const response = await api.put('/auth/profile', userData);
    return response.data;
  },

  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data.resetToken;
  },

  resetPassword: async (token, password, confirmPassword) => {
    const response = await api.post(`/auth/reset-password/${token}`, {
      password,
      confirmPassword,
    });
    return response.message;
  },
};

// Listing Services
export const listingService = {
  getListings: async (filters = {}) => {
    const queryString = new URLSearchParams(filters).toString();
    const response = await api.get(`/listings?${queryString}`);
    return response;
  },

  getListing: async (id) => {
    const response = await api.get(`/listings/${id}`);
    return response.data;
  },

  createListing: async (listingData, imagesFiles) => {
    // If images are provided, send multipart/form-data
    if (imagesFiles && imagesFiles.length) {
      const formData = new FormData();
      // basic fields
      Object.entries(listingData).forEach(([key, value]) => {
        if (value === undefined || value === null) return;
        if (typeof value === 'object' && !Array.isArray(value)) {
          // flatten one level for location/specs/price
          Object.entries(value).forEach(([subKey, subVal]) => {
            if (subVal !== undefined && subVal !== null) {
              formData.append(subKey, subVal);
            }
          });
        } else if (Array.isArray(value)) {
          formData.append(key, value.join(','));
        } else {
          formData.append(key, value);
        }
      });
      // images
      Array.from(imagesFiles).forEach((file) => {
        formData.append('images', file);
      });
      const response = await api.post('/listings', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    }
    const response = await api.post('/listings', listingData);
    return response.data;
  },

  updateListing: async (id, listingData, imagesFiles) => {
    if (imagesFiles && imagesFiles.length) {
      const formData = new FormData();
      Object.entries(listingData).forEach(([key, value]) => {
        if (value === undefined || value === null) return;
        if (typeof value === 'object' && !Array.isArray(value)) {
          Object.entries(value).forEach(([subKey, subVal]) => {
            if (subVal !== undefined && subVal !== null) {
              formData.append(subKey, subVal);
            }
          });
        } else if (Array.isArray(value)) {
          formData.append(key, value.join(','));
        } else {
          formData.append(key, value);
        }
      });
      Array.from(imagesFiles).forEach((file) => {
        formData.append('images', file);
      });
      const response = await api.put(`/listings/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    }
    const response = await api.put(`/listings/${id}`, listingData);
    return response.data;
  },

  deleteListing: async (id) => {
    const response = await api.delete(`/listings/${id}`);
    return response;
  },

  getMyListings: async () => {
    const response = await api.get('/listings/seller/my-listings');
    return response.data;
  },
};

// Booking Services
export const bookingService = {
  createPaymentIntent: async (bookingData) => {
    const response = await api.post('/bookings/create-payment-intent', bookingData);
    // backend returns { success, pricing, paymentIntentId }
    return response;
  },

  confirmBooking: async (confirmationData) => {
    const response = await api.post('/bookings/confirm', confirmationData);
    return response.data;
  },

  getMyBookings: async () => {
    const response = await api.get('/bookings/my-bookings');
    return response.data;
  },

  getSellerBookings: async () => {
    const response = await api.get('/bookings/seller-bookings');
    return response.data;
  },

  getBooking: async (id) => {
    const response = await api.get(`/bookings/${id}`);
    return response.data;
  },

  cancelBooking: async (id, reason) => {
    const response = await api.put(`/bookings/${id}/cancel`, { reason });
    return response.data;
  },
};

// Dashboard Services
export const dashboardService = {
  getCustomerDashboard: async () => {
    const response = await api.get('/dashboard/customer');
    return response.data;
  },

  getSellerDashboard: async () => {
    const response = await api.get('/dashboard/seller');
    return response.data;
  },
};

// Wishlist Services
export const wishlistService = {
  getWishlist: async () => {
    const response = await api.get('/wishlist');
    // response is already the JSON body due to interceptor
    // { success, count, data: [...] }
    return response;
  },
  add: async (listingId) => {
    const response = await api.post(`/wishlist/${listingId}`);
    return response.data;
  },
  remove: async (listingId) => {
    const response = await api.delete(`/wishlist/${listingId}`);
    return response.data;
  },
};

// Review Services
export const reviewService = {
  createReview: async (reviewData) => {
    const response = await api.post('/reviews', reviewData);
    return response.data;
  },

  getMyReviews: async () => {
    const response = await api.get('/reviews/my-reviews');
    return response.data;
  },

  getSellerReviews: async () => {
    const response = await api.get('/reviews/seller-reviews');
    return response.data;
  },

  getListingReviews: async (listingId) => {
    const response = await api.get(`/reviews/listing/${listingId}`);
    return response.data;
  },

  replyToReview: async (id, reply) => {
    const response = await api.put(`/reviews/${id}/reply`, { reply });
    return response.data;
  },
};

export default api;
