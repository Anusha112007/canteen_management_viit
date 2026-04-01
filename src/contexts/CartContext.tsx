import React, { createContext, useContext, useState, useEffect } from 'react';
import { MenuItem, CartItem } from '../types';
import { useAuth } from './AuthContext';

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: MenuItem) => void;
  removeFromCart: (itemId: string) => void;
  removeItems: (itemIds: string[]) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  loadOrder: (items: CartItem[]) => void;
  undoRemoveFromCart: () => void;
  total: number;
}

const CartContext = createContext<CartContextType>({
  cart: [],
  addToCart: () => {},
  removeFromCart: () => {},
  removeItems: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  loadOrder: () => {},
  undoRemoveFromCart: () => {},
  total: 0,
});

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  
  // Synchronous initialization prevents the "wipe on reload" bug
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (user && user.role === 'user') {
      const saved = localStorage.getItem(`canteen_cart_${user.id}`);
      return saved ? JSON.parse(saved) : [];
    }
    return [];
  });
  const [lastRemovedItem, setLastRemovedItem] = useState<CartItem | null>(null);

  // When user identity swaps, safely load their cart
  useEffect(() => {
    if (user && user.role === 'user') {
      const saved = localStorage.getItem(`canteen_cart_${user.id}`);
      setCart(saved ? JSON.parse(saved) : []);
    } else {
      setCart([]);
    }
  }, [user?.id]);

  // Private helper to save exactly the state we want safely
  const _saveCart = (newCart: CartItem[]) => {
    setCart(newCart);
    if (user && user.role === 'user') {
      localStorage.setItem(`canteen_cart_${user.id}`, JSON.stringify(newCart));
    }
  };

  // Calculate total dynamically
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const addToCart = (item: MenuItem) => {
    let newCart: CartItem[];
    const existing = cart.find(i => i.id === item.id);
    if (existing) {
      newCart = cart.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
    } else {
      newCart = [...cart, { ...item, quantity: 1 }];
    }
    _saveCart(newCart);
  };

  const removeFromCart = (itemId: string) => {
    const item = cart.find(i => i.id === itemId);
    if (item) setLastRemovedItem(item);
    const newCart = cart.filter(i => i.id !== itemId);
    _saveCart(newCart);
  };

  const removeItems = (itemIds: string[]) => {
    const newCart = cart.filter(i => !itemIds.includes(i.id));
    _saveCart(newCart);
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    let newCart: CartItem[];
    if (quantity <= 0) {
      newCart = cart.filter(i => i.id !== itemId);
    } else {
      newCart = cart.map(i => i.id === itemId ? { ...i, quantity } : i);
    }
    _saveCart(newCart);
  };

  const clearCart = () => _saveCart([]);
  
  const loadOrder = (items: CartItem[]) => _saveCart(items);

  const undoRemoveFromCart = () => {
    if (lastRemovedItem) {
      const existing = cart.find(i => i.id === lastRemovedItem.id);
      let newCart: CartItem[];
      if (existing) {
        newCart = cart.map(i => i.id === lastRemovedItem.id ? { ...i, quantity: i.quantity + lastRemovedItem.quantity } : i);
      } else {
        newCart = [...cart, lastRemovedItem];
      }
      _saveCart(newCart);
      setLastRemovedItem(null);
    }
  };

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, removeItems, updateQuantity, clearCart, loadOrder, undoRemoveFromCart, total }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);
