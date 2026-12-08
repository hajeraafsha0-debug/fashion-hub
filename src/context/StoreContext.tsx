import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Banners, CartItem, Product } from '../types';

const CART_STORAGE_KEY = 'afsha_fashions_hub_cart_v1';

const DEFAULT_BANNERS: Banners = {
  announcementText:
    'Complimentary Pan-India Delivery on Orders Above ₹2,999 · Direct Concierge Ordering via WhatsApp',
  heroEyebrow: 'Autumn / Winter Atelier Collection',
  heroHeadline: 'Discover Your Style, Define Your Elegance.',
  heroSubtitle:
    "Afsha Fashion's Hub brings together heirloom Indian silhouettes, refined western tailoring, and breathable everyday luxury in our signature palette of espresso brown, powder blue, and warm cream.",
  heroImage: '/src/assets/images/hero_fashion_banner_1796290951712.jpg',
  promoEyebrow: 'Festive & Occasion Capsule',
  promoTitle: 'Handcrafted Velvet & Chanderi Separates',
  promoSubtitle: 'Tailored in small batches for effortless grace from intimate gatherings to grand celebrations.',
  promoImage: '/src/assets/images/party_evening_lehenga_1796290954489.jpg',
};

interface ToastState {
  message: string;
  tone: 'success' | 'error';
}

interface StoreContextValue {
  products: Product[];
  banners: Banners;
  loading: boolean;
  error: string | null;
  storeMode: string;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  deliveryCharges: number;
  cartTotal: number;
  addToCart: (product: Product, size: string, color: string, colorHex: string, quantity?: number) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  refreshStorefront: () => Promise<void>;
  toast: ToastState | null;
  showToast: (message: string, tone?: 'success' | 'error') => void;
  dismissToast: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banners>(DEFAULT_BANNERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [storeMode, setStoreMode] = useState('local-demo-store');
  const [cart, setCart] = useState<CartItem[]>(loadStoredCart);
  const [toast, setToast] = useState<ToastState | null>(null);

  const showToast = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  const refreshStorefront = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/storefront');
      if (!res.ok) {
        throw new Error('Unable to load storefront catalog.');
      }
      const data = await res.json();
      setProducts(Array.isArray(data.products) ? data.products : []);
      if (data.banners) {
        setBanners(data.banners);
      }
      if (data.storeMode) {
        setStoreMode(data.storeMode);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load catalog.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStorefront();
  }, [refreshStorefront]);

  const addToCart = useCallback(
    (product: Product, size: string, color: string, colorHex: string, quantity = 1) => {
      if (!product.inStock || product.stockCount <= 0) {
        showToast(`${product.name} is currently out of stock.`, 'error');
        return;
      }
      const unitPrice = product.discountPrice !== null && product.discountPrice > 0 ? product.discountPrice : product.price;
      const key = `${product.id}__${size}__${color}`;
      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, quantity: Math.min(20, item.quantity + quantity) }
              : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            category: product.category,
            size,
            color,
            colorHex,
            quantity: Math.min(20, Math.max(1, quantity)),
            unitPrice,
            originalPrice: product.price,
            image: product.images[0] || '',
          },
        ];
      });
      showToast(`Added ${product.name} (${size}) to your bag.`, 'success');
    },
    [showToast]
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, quantity: Math.min(20, quantity) } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );
  const deliveryCharges = useMemo(() => {
    if (cartSubtotal === 0) return 0;
    return cartSubtotal >= 2999 ? 0 : 149;
  }, [cartSubtotal]);
  const cartTotal = cartSubtotal + deliveryCharges;

  return (
    <StoreContext.Provider
      value={{
        products,
        banners,
        loading,
        error,
        storeMode,
        cart,
        cartCount,
        cartSubtotal,
        deliveryCharges,
        cartTotal,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        refreshStorefront,
        toast,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
