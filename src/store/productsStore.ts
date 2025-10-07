import { create } from 'zustand';
import { ProductsState } from '@/types';
import { productsAPI } from '@/services/api';

export const useProductsStore = create<ProductsState>((set) => ({
    products: [],
    isLoading: false,
    error: null,

    fetchProducts: async (limit: number = 12) => {
        set({ isLoading: true, error: null });

        try {
            const response = await productsAPI.getProducts(limit);
            set({ products: response.products, isLoading: false });
        } catch (error: any) {
            set({
                error: error.message || 'Failed to fetch products',
                isLoading: false
            });
        }
    },
}));