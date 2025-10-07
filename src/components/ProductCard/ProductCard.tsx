'use client';

import { Product } from '@/types';
import { useAuthStore } from '@/store/authStore';
import styles from './ProductCard.module.scss';

interface ProductCardProps {
    product: Product;
}

export const ProductCard = ({ product }: ProductCardProps) => {
    const { isAuthenticated } = useAuthStore();

    const handleAddToCart = () => {
        console.log('Add to cart:', product.id);
    };

    return (
        <div className={styles.card}>
            <div className={styles.imageContainer}>
                <img
                    src={product.thumbnail}
                    alt={product.title}
                    className={styles.image}
                />
            </div>

            <div className={styles.content}>
                <h3 className={styles.title}>{product.title}</h3>
                <p className={styles.category}>{product.category}</p>
                <p className={styles.price}>${product.price}</p>

                {isAuthenticated && (
                    <button
                        onClick={handleAddToCart}
                        className={styles.addToCartButton}
                    >
                        Add to cart
                    </button>
                )}
            </div>
        </div>
    );
};