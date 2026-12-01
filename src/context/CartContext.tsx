import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { convertUsdToIdr, type Product } from '../services/productService';
import {
  CartContext,
  type CartContextValue,
  type CartItem,
} from './cartStore';

const STORAGE_KEY = 'farsa_cart_v1';

function loadStoredCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        'product' in item &&
        'quantity' in item &&
        typeof item.quantity === 'number' &&
        item.quantity > 0 &&
        Boolean(item.product) &&
        typeof item.product.id === 'number',
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadStoredCart);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Abaikan kegagalan penyimpanan lokal jika kuota/izin dibatasi.
    }
  }, [items]);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    if (quantity <= 0 || product.stock <= 0) {
      return;
    }

    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(
          existing.quantity + quantity,
          product.stock || existing.quantity + quantity,
        );
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, product, quantity: nextQty }
            : item,
        );
      }

      const initialQty = Math.min(quantity, product.stock || quantity);
      return [...prev, { product, quantity: initialQty }];
    });
  }, []);

  const increaseQuantity = useCallback((productId: number) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.product.id !== productId) {
          return item;
        }
        const maxQty =
          item.product.stock > 0 ? item.product.stock : item.quantity + 1;
        return {
          ...item,
          quantity: Math.min(item.quantity + 1, maxQty),
        };
      }),
    );
  }, []);

  const decreaseQuantity = useCallback((productId: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity - 1 }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  const totalPriceIdr = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + convertUsdToIdr(item.product.price) * item.quantity,
        0,
      ),
    [items],
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      totalPriceIdr,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeFromCart,
      clearCart,
    }),
    [
      items,
      totalItems,
      totalPriceIdr,
      addToCart,
      increaseQuantity,
      decreaseQuantity,
      removeFromCart,
      clearCart,
    ],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
