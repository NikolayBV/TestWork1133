import axios from 'axios';
import { User, ProductsResponse, RefreshTokenResponse } from '@/types';

const BASE_URL = 'https://dummyjson.com';

const api = axios.create({
    baseURL: BASE_URL,
});

const saveTokens = (accessToken: string, refreshToken: string) => {
    if (typeof window !== 'undefined') {
        localStorage.setItem('access_ token', accessToken);
        localStorage.setItem('refresh_token', refreshToken);
    }
};

const removeTokens = () => {
    if (typeof window !== 'undefined') {
        localStorage.removeItem('access_ token');
        localStorage.removeItem('refresh_token');
    }
};

const getTokens = () => {
    if (typeof window !== 'undefined') {
        return {
            accessToken: localStorage.getItem('access_ token'),
            refreshToken: localStorage.getItem('refresh_token'),
        };
    }
    return { accessToken: null, refreshToken: null };
};

api.interceptors.request.use((config) => {
    const { accessToken } = getTokens();
    if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
            originalRequest._retry = true;

            const { refreshToken } = getTokens();

            if (refreshToken) {
                try {
                    const response = await api.post<RefreshTokenResponse>('/auth/refresh', {
                        refreshToken,
                        expiresInMins: 30,
                    });

                    const { accessToken: newToken, refreshToken: newRefreshToken } = response.data;

                    saveTokens(newToken, newRefreshToken);
                    
                    originalRequest.headers.Authorization = `Bearer ${newToken}`;
                    
                    return api(originalRequest);
                } catch (refreshError) {
                    removeTokens();
                    if (typeof window !== 'undefined') {
                        window.location.href = '/login';
                    }
                    return Promise.reject(refreshError);
                }
            }
        }

        return Promise.reject(error);
    }
);

export const authAPI = {
    login: async (username: string, password: string): Promise<User> => {
        const response = await api.post('/auth/login', {
            username,
            password,
        });

        const { accessToken, refreshToken } = response.data;
        saveTokens(accessToken, refreshToken);

        return response.data;
    },

    refresh: async (refreshToken: string, expiresInMins: number = 30): Promise<RefreshTokenResponse> => {
        const response = await api.post<RefreshTokenResponse>('/auth/refresh', {
            refreshToken,
            expiresInMins,
        });

        const { accessToken: newToken, refreshToken: newRefreshToken } = response.data;
        saveTokens(newToken, newRefreshToken);

        return response.data;
    },

    logout: () => {
        removeTokens();
    },
};

export const productsAPI = {
    getProducts: async (limit: number = 12): Promise<ProductsResponse> => {
        const response = await api.get(`/products?limit=${limit}`);
        return response.data;
    },
};

export { getTokens, saveTokens, removeTokens };
export default api;