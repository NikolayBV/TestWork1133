'use client';

import { useEffect } from 'react';
import { useProductsStore } from '@/store/productsStore';
import { ProductCard } from '@/components/ProductCard/ProductCard';
import { LoadingSpinner } from '@/components/LoadingSpinner/LoadingSpinner';
import styles from './page.module.scss';

export default function Home() {
    const { products, isLoading, error, fetchProducts } = useProductsStore();

    useEffect(() => {
        fetchProducts(12);
    }, [fetchProducts]);

    if (error) {
        return (
            <div className={styles.errorContainer}>
                <h2>Error loading products</h2>
                <p>{error}</p>
                <button
                    onClick={() => fetchProducts(12)}
                    className={styles.retryButton}
                >
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Our Products</h1>
                <p className={styles.subtitle}>Discover our amazing collection of products</p>
            </div>

            {isLoading ? (
                <LoadingSpinner />
            ) : (
                <div className={styles.productsGrid}>
                    {products.map((product) => (
                        <ProductCard key={product.id} product={product} />
                    ))}
                </div>
            )}
        </div>
    );
}