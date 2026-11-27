import axios from 'axios';
import toast from 'react-hot-toast';

const API_URL = 'http://localhost:5000/api';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add token to requests if it exists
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
            localStorage.removeItem('user');
            window.location.href = '/login';
            toast.error('Session expired. Please login again.');
        }
        return Promise.reject(error);
    }
);

// Auth API calls
export const authAPI = {
    register: async (userData) => {
        try {
            const response = await api.post('/auth/register', userData);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },
    
    login: async (credentials) => {
        try {
            const response = await api.post('/auth/login', credentials);
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },
    
    getMe: async () => {
        try {
            const response = await api.get('/auth/me');
            return response.data;
        } catch (error) {
            throw error.response?.data || error;
        }
    },
};

// Items API calls
export const itemsAPI = {
    getAll: (params) => api.get('/items', { params }),
    getOne: (id) => api.get(`/items/${id}`),
    create: (data) => api.post('/items', data),
    update: (id, data) => api.put(`/items/${id}`, data),
    delete: (id) => api.delete(`/items/${id}`),
    softDelete: (id) => api.delete(`/items/${id}/soft`),  
    restore: (id) => api.post(`/items/${id}/restore`),
    permanentDelete: (id) => api.delete(`/items/${id}/permanent`),
    getTrashed: () => api.get('/items/trash'),
};


export const profileAPI = {
    getProfile: () => api.get('/profile/me'),
    updateProfile: (data) => api.put('/profile/me', data),
    updateAvatar: (avatarData) => api.post('/profile/avatar', { avatar: avatarData }),
    changePassword: (passwordData) => api.post('/profile/change-password', passwordData),
    deleteAccount: () => api.delete('/profile/me'),
};

export default api;