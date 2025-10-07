'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { LoadingSpinner } from '@/components/LoadingSpinner/LoadingSpinner';
import styles from './page.module.scss';

export default function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<{ username?: string; password?: string }>({});

    const { login, isLoading, error, isAuthenticated, clearError } = useAuthStore();
    const router = useRouter();
    
    useEffect(() => {
        if (isAuthenticated) {
            router.push('/');
        }
    }, [isAuthenticated, router]);
    
    useEffect(() => {
        if (error) clearError();
        setErrors({});
    }, [username, password, error, clearError]);

    const validateForm = (): boolean => {
        const newErrors: { username?: string; password?: string } = {};

        if (!username.trim()) {
            newErrors.username = 'Username is required';
        } else if (username.trim().length < 3) {
            newErrors.username = 'Username must be at least 3 characters';
        }

        if (!password) {
            newErrors.password = 'Password is required';
        } else if (password.length < 3) {
            newErrors.password = 'Password must be at least 3 characters';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!validateForm()) return;

        try {
            await login(username, password);
        } catch (err) {
        }
    };

    return (
        <div className={styles.container}>
            <div className={styles.loginCard}>
                <h1 className={styles.title}>Login</h1>
                <p className={styles.subtitle}>Sign in to your account</p>

                <form onSubmit={handleSubmit} className={styles.form}>
                    <div className={styles.formGroup}>
                        <label htmlFor="username" className={styles.label}>
                            Username
                        </label>
                        <input
                            id="username"
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className={`${styles.input} ${errors.username ? styles.inputError : ''}`}
                            placeholder="Enter your username"
                            disabled={isLoading}
                        />
                        {errors.username && (
                            <span className={styles.errorText}>{errors.username}</span>
                        )}
                    </div>

                    <div className={styles.formGroup}>
                        <label htmlFor="password" className={styles.label}>
                            Password
                        </label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
                            placeholder="Enter your password"
                            disabled={isLoading}
                        />
                        {errors.password && (
                            <span className={styles.errorText}>{errors.password}</span>
                        )}
                    </div>

                    {error && (
                        <div className={styles.apiError}>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className={styles.loginButton}
                    >
                        {isLoading ? <LoadingSpinner /> : 'Login'}
                    </button>
                </form>

                <div className={styles.demoCredentials}>
                    <h3>Demo Credentials:</h3>
                    <p>Username: <strong>emilys</strong></p>
                    <p>Password: <strong>emilyspass</strong></p>
                </div>
            </div>
        </div>
    );
}