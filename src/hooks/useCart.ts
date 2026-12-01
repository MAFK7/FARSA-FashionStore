import { useContext } from 'react';
import { CartContext, type CartContextValue } from '../context/cartStore';

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart harus digunakan di dalam CartProvider.');
  }
  return context;
}
