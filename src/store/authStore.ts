import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthState } from '@/types';
import { authAPI, getTokens } from '@/services/api';

export const useAuthStore = create<AuthState>()(
    persist(
        (set, get) => ({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,

            login: async (username: string, password: string) => {
                set({ isLoading: true, error: null });

                try {
                    const user = await authAPI.login(username, password);
                    set({
                        user,
                        isAuthenticated: true,
                        isLoading: false
                    });
                } catch (error: any) {
                    set({
                        error: error.message || 'Login failed',
                        isLoading: false,
                        user: null,
                        isAuthenticated: false
                    });
                    throw error;
                }
            },

            logout: () => {
                authAPI.logout();
                set({
                    user: null,
                    isAuthenticated: false,
                    error: null
                });
            },

            refreshToken: async (): Promise<boolean> => {
                const { refreshToken } = getTokens();

                if (!refreshToken) {
                    get().logout();
                    return false;
                }

                try {
                    const userData = await authAPI.refresh(refreshToken, 30);
                    set({
                        user: userData,
                        isAuthenticated: true
                    });
                    return true;
                } catch (error) {
                    console.error('Token refresh failed:', error);
                    get().logout();
                    return false;
                }
            },

            initializeAuth: () => {
                const { accessToken, refreshToken } = getTokens();

                if (accessToken) {
                    set({
                        isAuthenticated: true,
                        user: get().user || {
                            id: 0,
                            username: 'user',
                            email: '',
                            firstName: 'User',
                            lastName: '',
                            gender: '',
                            image: '',
                            accessToken: accessToken,
                            refreshToken: refreshToken || "",
                        }
                    });
                } else {
                    set({
                        isAuthenticated: false,
                        user: null
                    });
                }
            },

            clearError: () => set({ error: null }),
        }),
        {
            name: 'auth-storage',
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated
            }),
        }
    )
);