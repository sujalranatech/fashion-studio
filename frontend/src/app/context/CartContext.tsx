'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';


export interface CartItem {
    id: number;
    productId: number;
    name: string;
    image: string;
    price: number;
    size: string;
    color: string;
    quantity: number;
}

interface CartContextType {
    isLoaded: boolean;
    items: CartItem[];
    addToCart: (item: Omit<CartItem, 'id'>) => void;
    updateQuantity: (id: number, delta: number) => void;
    removeItem: (id: number) => void;
    clearCart: () => void;
    totalCount: number;
    subtotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        try {
            const saved = localStorage.getItem('fashion_cart');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) setItems(parsed.filter(item => Number.isSafeInteger(item.productId) && Number.isSafeInteger(item.quantity) && item.quantity > 0 && item.quantity <= 99 && typeof item.name === "string" && typeof item.image === "string" && typeof item.size === "string" && typeof item.color === "string" && Number.isFinite(item.price) && item.price > 0));
            }
        } catch {
            // fallback
        } finally {
            setIsLoaded(true);
        }
    }, []);

    useEffect(() => {
        if (isLoaded) {
            try {
                localStorage.setItem('fashion_cart', JSON.stringify(items));
            } catch {
                // ignore
            }
        }
    }, [items, isLoaded]);

    const addToCart = (newItem: Omit<CartItem, 'id'>) => {
        setItems((prev) => {
            const existingIndex = prev.findIndex(
                (i) => i.productId === newItem.productId && i.size === newItem.size && i.color === newItem.color
            );

            if (existingIndex > -1) {
                const updated = [...prev];
                updated[existingIndex] = { ...updated[existingIndex], quantity: Math.min(99, updated[existingIndex].quantity + newItem.quantity) };
                return updated;
            }

            return [...prev, { ...newItem, id: Date.now() }];
        });
    };

    const updateQuantity = (id: number, delta: number) => {
        setItems((prev) =>
            prev
                .map((item) => {
                    if (item.id === id) {
                        const newQ = item.quantity + delta;
                        return newQ > 0 ? { ...item, quantity: Math.min(99, newQ) } : null;
                    }
                    return item;
                })
                .filter(Boolean) as CartItem[]
        );
    };

    const removeItem = (id: number) => {
        setItems((prev) => prev.filter((item) => item.id !== id));
    };

    const clearCart = useCallback(() => { setItems([]); }, []);

    const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return (
        <CartContext.Provider
            value={{
                isLoaded,
                items,
                addToCart,
                updateQuantity,
                removeItem,
                clearCart,
                totalCount,
                subtotal,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
}
