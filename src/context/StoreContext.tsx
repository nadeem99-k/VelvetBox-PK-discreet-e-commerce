import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import productsData from '../data/products.json';
import { DEFAULT_STORE_SETTINGS } from '../data/pakistan';
import { CartItem, OrderRecord, Product, StoreSettings, UserProfile } from '../types';

const BUNDLED_PRODUCTS = productsData as Product[];

interface ToastMessage {
  id: number;
  text: string;
  tone?: 'rose' | 'emerald' | 'amber';
}

interface StoreContextValue {
  products: Product[];
  settings: StoreSettings;
  adminToken: string;
  setAdminToken: (token: string) => void;
  userToken: string;
  currentUser: UserProfile | null;
  authLoading: boolean;
  setUserSession: (token: string, user: UserProfile) => void;
  refreshCurrentUser: () => Promise<void>;
  logoutUser: () => void;
  refreshProducts: () => Promise<void>;
  refreshSettings: () => Promise<void>;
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
  const [products, setProducts] = useState<Product[]>(BUNDLED_PRODUCTS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [adminToken, setAdminTokenState] = useState<string>(() => {
    return localStorage.getItem('vb_admin_token') || '';
  });
  const [userToken, setUserTokenState] = useState<string>(() => {
    return localStorage.getItem('vb_user_token') || '';
  });
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('vb_user_profile');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [authLoading, setAuthLoading] = useState<boolean>(Boolean(localStorage.getItem('vb_user_token')));

  const setAdminToken = useCallback((token: string) => {
    setAdminTokenState(token);
    if (token) {
      localStorage.setItem('vb_admin_token', token);
    } else {
      localStorage.removeItem('vb_admin_token');
    }
  }, []);

  const setUserSession = useCallback((token: string, user: UserProfile) => {
    setUserTokenState(token);
    setCurrentUser(user);
    localStorage.setItem('vb_user_token', token);
    localStorage.setItem('vb_user_profile', JSON.stringify(user));
  }, []);

  const logoutUser = useCallback(() => {
    setUserTokenState('');
    setCurrentUser(null);
    localStorage.removeItem('vb_user_token');
    localStorage.removeItem('vb_user_profile');
  }, []);

  const refreshCurrentUser = useCallback(async () => {
    const tok = localStorage.getItem('vb_user_token') || '';
    if (!tok) {
      setAuthLoading(false);
      return;
    }
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${tok}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setCurrentUser(data.user);
          localStorage.setItem('vb_user_profile', JSON.stringify(data.user));
        }
      } else if (res.status === 401) {
        logoutUser();
      }
    } catch {
      // keep cached profile offline
    } finally {
      setAuthLoading(false);
    }
  }, [logoutUser]);

  const refreshProducts = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        }
      }
    } catch {
      // fallback to bundled products
    }
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        if (data && data.easypaisa) {
          setSettings({ ...DEFAULT_STORE_SETTINGS, ...data });
        }
      }
    } catch {
      // fallback to defaults
    }
  }, []);

  useEffect(() => {
    refreshProducts();
    refreshSettings();
    refreshCurrentUser();
  }, [refreshProducts, refreshSettings, refreshCurrentUser]);

  const productsById = useMemo(
    () => new Map<number, Product>(products.map((p) => [p.id, p])),
    [products]
  );

  const [cart, setCart] = useState<CartItem[]>(() => {
    const initialMap = new Map(BUNDLED_PRODUCTS.map((p) => [p.id, p]));
    try {
      const saved: CartItem[] = JSON.parse(localStorage.getItem('vb_cart') || '[]');
      return saved
        .map((item) => {
          const fresh = initialMap.get(item.product?.id);
          return fresh ? { ...item, product: fresh } : null;
        })
        .filter((x): x is CartItem => Boolean(x));
    } catch {
      return [];
    }
  });

  // Keep cart items synced with live product prices/stock
  useEffect(() => {
    setCart((prev) =>
      prev
        .map((item) => {
          const fresh = productsById.get(item.product.id);
          return fresh ? { ...item, product: fresh } : item;
        })
    );
  }, [productsById]);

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
      ? `${settings.storeName} Wellness — Personal Care Store`
      : `${settings.storeName} — Free Delivery Cash on Delivery Store Pakistan`;
  }, [discreetMode, settings.storeName]);

  useEffect(() => {
    localStorage.setItem('vb_promo', promoCode);
  }, [promoCode]);

  useEffect(() => {
    localStorage.setItem('vb_orders', JSON.stringify(localOrders));
  }, [localOrders]);

  const notify = useCallback((text: string, tone: 'rose' | 'emerald' | 'amber' = 'rose') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const subtotal = useMemo(
    () => cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    const code = promoCode.trim().toUpperCase();
    if (!subtotal || !code) return 0;
    const matched = (settings.promoCodes || []).find(
      (p) => p.active && p.code.toUpperCase() === code
    );
    if (!matched) return 0;
    if (matched.type === 'percent') {
      return Math.round(subtotal * (matched.value / 100));
    }
    return Math.min(matched.value, subtotal);
  }, [promoCode, subtotal, settings.promoCodes]);

  const shippingFee = 0;
  const total = Math.max(0, subtotal - discountAmount);

  const cartCount = useMemo(
    () => cart.reduce((acc, item) => acc + item.quantity, 0),
    [cart]
  );

  const addToCart = useCallback(
    (product: Product, quantity = 1) => {
      if (product.inStock === false) {
        notify('Sorry, this item is currently out of stock.', 'amber');
        return;
      }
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
    },
    [discreetMode, notify]
  );

  const removeFromCart = useCallback((productId: number) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  }, []);

  const updateQuantity = useCallback(
    (productId: number, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(productId);
        return;
      }
      setCart((prev) =>
        prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i))
      );
    },
    [removeFromCart]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode('');
  }, []);

  const toggleWishlist = useCallback(
    (productId: number) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        notify(exists ? 'Removed from saved list' : 'Saved to wishlist', 'rose');
        return next;
      });
    },
    [notify]
  );

  const recordViewedProduct = useCallback((productId: number) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  }, []);

  const toggleDiscreetMode = useCallback(() => {
    setDiscreetMode((prev) => {
      const next = !prev;
      notify(
        next ? 'Privacy Blur ON — photos hidden' : 'Privacy Blur OFF — photos visible',
        'amber'
      );
      return next;
    });
  }, [notify]);

  const verifyAge = useCallback(() => {
    localStorage.setItem('vb_age_ok', 'true');
    setAgeVerified(true);
  }, []);

  const applyPromoCode = useCallback(
    (code: string) => {
      const clean = code.trim().toUpperCase();
      const matched = (settings.promoCodes || []).find(
        (p) => p.active && p.code.toUpperCase() === clean
      );
      if (matched) {
        setPromoCode(clean);
        const label =
          matched.label ||
          (matched.type === 'percent' ? `${matched.value}% off` : `Rs. ${matched.value} off`);
        notify(`${label} applied (${clean})`, 'emerald');
        return { ok: true, message: `${label} applied!` };
      }
      const activeList = (settings.promoCodes || [])
        .filter((p) => p.active)
        .map((p) => p.code)
        .join(', ');
      return {
        ok: false,
        message: activeList ? `Invalid code. Active codes: ${activeList}` : 'Invalid promo code.',
      };
    },
    [notify, settings.promoCodes]
  );

  const clearPromoCode = useCallback(() => setPromoCode(''), []);

  const saveLocalOrder = useCallback((order: OrderRecord) => {
    setLocalOrders((prev) => [order, ...prev.filter((o) => o.trackingId !== order.trackingId)]);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        products,
        settings,
        adminToken,
        setAdminToken,
        userToken,
        currentUser,
        authLoading,
        setUserSession,
        refreshCurrentUser,
        logoutUser,
        refreshProducts,
        refreshSettings,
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
