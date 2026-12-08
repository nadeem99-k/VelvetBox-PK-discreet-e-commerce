import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import productsData from '../data/products.json';
import { CartItem, OrderRecord, Product } from '../types';

const CATALOG_BY_ID = new Map<number, Product>(
  (productsData as Product[]).map((p) => [p.id, p])
);

interface ToastMessage {
  id: number;
  text: string;
  tone?: 'rose' | 'emerald' | 'amber';
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: number[];
  recentlyViewed: number[];
  discreetMode: boolean;
  ageVerified: boolean;
  isCartOpen: boolean;
  promoCode: string;
  discountAmount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
  cartCount: number;
  localOrders: OrderRecord[];
  toasts: ToastMessage[];
  setIsCartOpen: (open: boolean) => void;
  toggleDiscreetMode: () => void;
  verifyAge: () => void;
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => void;
  recordViewedProduct: (productId: number) => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  clearPromoCode: () => void;
  saveLocalOrder: (order: OrderRecord) => void;
  notify: (text: string, tone?: 'rose' | 'emerald' | 'amber') => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved: CartItem[] = JSON.parse(localStorage.getItem('vb_cart') || '[]');
      return saved
        .map((item) => {
          const fresh = CATALOG_BY_ID.get(item.product?.id);
          return fresh ? { ...item, product: fresh } : null;
        })
        .filter((x): x is CartItem => Boolean(x));
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('vb_wishlist') || '[]');
    } catch {
      return [];
    }
  });

  const [recentlyViewed, setRecentlyViewed] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('vb_recent') || '[]');
    } catch {
      return [];
    }
  });

  const [discreetMode, setDiscreetMode] = useState<boolean>(() => {
    return localStorage.getItem('vb_discreet') === 'true';
  });

  const [ageVerified, setAgeVerified] = useState<boolean>(() => {
    return localStorage.getItem('vb_age_ok') === 'true';
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [promoCode, setPromoCode] = useState<string>(() => localStorage.getItem('vb_promo') || '');
  const [localOrders, setLocalOrders] = useState<OrderRecord[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('vb_orders') || '[]');
    } catch {
      return [];
    }
  });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    localStorage.setItem('vb_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('vb_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem('vb_recent', JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  useEffect(() => {
    localStorage.setItem('vb_discreet', String(discreetMode));
    document.title = discreetMode
      ? 'VelvetBox Wellness — Personal Care Store'
      : 'VelvetBox PK — Free Delivery Cash on Delivery Store Pakistan';
  }, [discreetMode]);

  useEffect(() => {
    localStorage.setItem('vb_promo', promoCode);
  }, [promoCode]);

  useEffect(() => {
    localStorage.setItem('vb_orders', JSON.stringify(localOrders));
  }, [localOrders]);

  const notify = (text: string, tone: 'rose' | 'emerald' | 'amber' = 'rose') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  const subtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    const code = promoCode.trim().toUpperCase();
    if (!subtotal) return 0;
    if (code === 'VELVET10') return Math.round(subtotal * 0.1);
    if (code === 'PAK500') return Math.min(500, subtotal);
    return 0;
  }, [promoCode, subtotal]);

  // Single option: Free Delivery on Cash across all Pakistan
  const shippingFee = 0;

  const total = Math.max(0, subtotal - discountAmount);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { product, quantity }];
    });
    notify(
      `Added "${discreetMode ? 'Private Item #' + product.id : product.title}" to cart`,
      'emerald'
    );
  };

  const removeFromCart = (productId: number) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode('');
  };

  const toggleWishlist = (productId: number) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      notify(exists ? 'Removed from saved list' : 'Saved to wishlist', 'rose');
      return next;
    });
  };

  const recordViewedProduct = (productId: number) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  };

  const toggleDiscreetMode = () => {
    setDiscreetMode((prev) => {
      const next = !prev;
      notify(
        next ? 'Privacy Blur ON — photos hidden' : 'Privacy Blur OFF — photos visible',
        'amber'
      );
      return next;
    });
  };

  const verifyAge = () => {
    localStorage.setItem('vb_age_ok', 'true');
    setAgeVerified(true);
  };

  const applyPromoCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (clean === 'VELVET10') {
      setPromoCode('VELVET10');
      notify('10% discount applied (VELVET10)', 'emerald');
      return { ok: true, message: '10% off applied!' };
    }
    if (clean === 'PAK500') {
      setPromoCode('PAK500');
      notify('Rs. 500 discount applied (PAK500)', 'emerald');
      return { ok: true, message: 'Rs. 500 off applied!' };
    }
    return { ok: false, message: 'Try VELVET10 (10% off) or PAK500 (Rs. 500 off).' };
  };

  const clearPromoCode = () => setPromoCode('');

  const saveLocalOrder = (order: OrderRecord) => {
    setLocalOrders((prev) => [order, ...prev.filter((o) => o.trackingId !== order.trackingId)]);
  };

  return (
    <StoreContext.Provider
      value={{
        cart,
        wishlist,
        recentlyViewed,
        discreetMode,
        ageVerified,
        isCartOpen,
        promoCode,
        discountAmount,
        subtotal,
        shippingFee,
        total,
        cartCount,
        localOrders,
        toasts,
        setIsCartOpen,
        toggleDiscreetMode,
        verifyAge,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        recordViewedProduct,
        applyPromoCode,
        clearPromoCode,
        saveLocalOrder,
        notify,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
