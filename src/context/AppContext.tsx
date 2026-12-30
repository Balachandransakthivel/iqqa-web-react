import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  COUPONS,
  DEFAULT_ADDRESSES,
  DEFAULT_ORDERS,
  FREE_DELIVERY_CONFIG,
  PRODUCTS,
} from '../data/catalog';
import {
  Address,
  CartItem,
  Coupon,
  OrderModel,
  Product,
  ProductVariant,
  UserProfile,
} from '../types';

const STORAGE_KEYS = {
  cart: 'iqqa_web_cart',
  addresses: 'iqqa_web_addresses',
  selectedAddress: 'iqqa_web_selected_address',
  orders: 'iqqa_web_orders',
  favorites: 'iqqa_web_favorites',
  recentSearches: 'iqqa_web_recent_searches',
  user: 'iqqa_web_user',
  accounts: 'iqqa_web_accounts',
  coupon: 'iqqa_web_coupon',
};

interface StoredAccount {
  id: string;
  name: string;
  email: string;
  phone: string;
  password: string;
}

interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface PlaceOrderInput {
  address: Address;
  paymentMethod: string;
  paymentStatus: OrderModel['paymentStatus'];
  paymentId?: string;
}

interface AppContextValue {
  // User
  user: UserProfile;
  updateUser: (updates: Partial<UserProfile>) => void;
  loginDemo: (identifier: string, name?: string) => void;
  loginWithPassword: (identifier: string, password: string) => { ok: boolean; message: string };
  registerAccount: (input: RegisterInput) => { ok: boolean; message: string };
  logoutDemo: () => void;

  // Cart
  cart: CartItem[];
  totalItemCount: number;
  subtotal: number;
  mrpTotal: number;
  productDiscount: number;
  appliedCoupon: Coupon | null;
  couponDiscount: number;
  deliveryFee: number;
  finalTotal: number;
  freeDeliveryRemaining: number;
  freeDeliveryUnlocked: boolean;
  addToCart: (product: Product, variant?: ProductVariant) => void;
  incrementItem: (productId: string, variantId: string) => void;
  decrementItem: (productId: string, variantId?: string) => void;
  removeItem: (productId: string, variantId: string) => void;
  clearCart: () => void;
  getProductQuantity: (productId: string, variantId?: string) => number;
  applyCoupon: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;

  // Addresses
  addresses: Address[];
  selectedAddress: Address | null;
  selectAddress: (id: string) => void;
  addAddress: (addr: Omit<Address, 'id'>) => Address;
  updateAddress: (addr: Address) => void;
  deleteAddress: (id: string) => void;

  // Orders
  orders: OrderModel[];
  placeOrder: (input: PlaceOrderInput) => OrderModel;
  cancelOrder: (orderId: string) => void;
  reorder: (order: OrderModel) => void;

  // Favorites & Searches
  favorites: string[];
  toggleFavorite: (productId: string) => void;
  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;

  // UI
  toastMessage: string | null;
  showToast: (message: string) => void;
  addressModalOpen: boolean;
  setAddressModalOpen: (open: boolean) => void;
  authModalOpen: boolean;
  authModalTab: 'login' | 'register';
  openAuthModal: (tab?: 'login' | 'register') => void;
  closeAuthModal: () => void;
}

const DEFAULT_USER: UserProfile = {
  id: 'usr-guest',
  name: 'IQQA Shopper',
  email: 'shopper@iqqa.app',
  phone: '+91 98765 43210',
  isGuest: true,
};

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(() => readJson(STORAGE_KEYS.user, DEFAULT_USER));
  const [cart, setCart] = useState<CartItem[]>(() => readJson(STORAGE_KEYS.cart, []));
  const [addresses, setAddresses] = useState<Address[]>(() =>
    readJson(STORAGE_KEYS.addresses, DEFAULT_ADDRESSES),
  );
  const [selectedAddressId, setSelectedAddressId] = useState<string>(() =>
    readJson(STORAGE_KEYS.selectedAddress, DEFAULT_ADDRESSES[0].id),
  );
  const [orders, setOrders] = useState<OrderModel[]>(() =>
    readJson(STORAGE_KEYS.orders, DEFAULT_ORDERS),
  );
  const [favorites, setFavorites] = useState<string[]>(() =>
    readJson(STORAGE_KEYS.favorites, []),
  );
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readJson(STORAGE_KEYS.recentSearches, []),
  );
  const [couponCode, setCouponCode] = useState<string | null>(() =>
    readJson(STORAGE_KEYS.coupon, null),
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');
  const [accounts, setAccounts] = useState<StoredAccount[]>(() =>
    readJson(STORAGE_KEYS.accounts, []),
  );

  useEffect(() => localStorage.setItem(STORAGE_KEYS.accounts, JSON.stringify(accounts)), [accounts]);

  useEffect(() => localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user)), [user]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.addresses, JSON.stringify(addresses)), [addresses]);
  useEffect(
    () => localStorage.setItem(STORAGE_KEYS.selectedAddress, JSON.stringify(selectedAddressId)),
    [selectedAddressId],
  );
  useEffect(() => localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders)), [orders]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites)), [favorites]);
  useEffect(
    () => localStorage.setItem(STORAGE_KEYS.recentSearches, JSON.stringify(recentSearches)),
    [recentSearches],
  );
  useEffect(() => localStorage.setItem(STORAGE_KEYS.coupon, JSON.stringify(couponCode)), [couponCode]);

  const showToast = (message: string) => {
    setToastMessage(message);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const selectedAddress = useMemo(() => {
    return (
      addresses.find((a) => a.id === selectedAddressId) ??
      addresses.find((a) => a.isDefault) ??
      addresses[0] ??
      null
    );
  }, [addresses, selectedAddressId]);

  const totalItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart],
  );

  const mrpTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.mrp * item.quantity, 0),
    [cart],
  );

  const productDiscount = Math.max(0, mrpTotal - subtotal);

  const appliedCoupon = useMemo(() => {
    if (!couponCode) return null;
    const found = COUPONS.find((c) => c.code === couponCode);
    if (!found || subtotal < found.minOrder) return null;
    return found;
  }, [couponCode, subtotal]);

  const couponDiscount = useMemo(() => {
    if (!appliedCoupon) return 0;
    if (appliedCoupon.discountType === 'flat') {
      return Math.min(appliedCoupon.discountValue, subtotal);
    }
    const pct = Math.round((subtotal * appliedCoupon.discountValue) / 100);
    return appliedCoupon.maxDiscount ? Math.min(pct, appliedCoupon.maxDiscount) : pct;
  }, [appliedCoupon, subtotal]);

  const freeDeliveryUnlocked =
    FREE_DELIVERY_CONFIG.enabled && subtotal >= FREE_DELIVERY_CONFIG.minOrderAmount;

  const freeDeliveryRemaining = Math.max(
    0,
    FREE_DELIVERY_CONFIG.minOrderAmount - subtotal,
  );

  const deliveryFee =
    cart.length === 0 ? 0 : freeDeliveryUnlocked ? 0 : FREE_DELIVERY_CONFIG.deliveryFee;

  const finalTotal = Math.max(0, subtotal - couponDiscount + deliveryFee);

  const addToCart = (product: Product, variant?: ProductVariant) => {
    const v = variant ?? product.variants[0];
    if (!product.inStock || !v.inStock) {
      showToast('This item is currently out of stock');
      return;
    }
    const existing = cart.find(
      (item) => item.productId === product.id && item.variantId === v.id,
    );
    if (existing && existing.quantity >= v.quantity) {
      showToast(`Only ${v.quantity} available in stock`);
      return;
    }
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.variantId === v.id,
      );
      if (idx >= 0) {
        if (prev[idx].quantity >= v.quantity) return prev;
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          storeId: product.storeId,
          storeName: product.storeName,
          variantId: v.id,
          variantLabel: v.label,
          name: product.name,
          image: product.image,
          price: v.price,
          mrp: v.mrp,
          quantity: 1,
          maxStock: v.quantity,
        },
      ];
    });
  };

  const incrementItem = (productId: string, variantId: string) => {
    const existing = cart.find(
      (item) => item.productId === productId && item.variantId === variantId,
    );
    if (existing && existing.quantity >= existing.maxStock) {
      showToast(`Only ${existing.maxStock} available in stock`);
      return;
    }
    setCart((prev) =>
      prev.map((item) => {
        if (item.productId !== productId || item.variantId !== variantId) return item;
        if (item.quantity >= item.maxStock) return item;
        return { ...item, quantity: item.quantity + 1 };
      }),
    );
  };

  const decrementItem = (productId: string, variantId?: string) => {
    setCart((prev) => {
      const idx = variantId
        ? prev.findIndex((i) => i.productId === productId && i.variantId === variantId)
        : prev.findIndex((i) => i.productId === productId);
      if (idx < 0) return prev;
      const target = prev[idx];
      if (target.quantity <= 1) {
        return prev.filter((_, i) => i !== idx);
      }
      return prev.map((item, i) =>
        i === idx ? { ...item, quantity: item.quantity - 1 } : item,
      );
    });
  };

  const removeItem = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId)),
    );
  };

  const clearCart = () => {
    setCart([]);
    setCouponCode(null);
  };

  const getProductQuantity = (productId: string, variantId?: string) => {
    return cart
      .filter((i) => i.productId === productId && (!variantId || i.variantId === variantId))
      .reduce((sum, i) => sum + i.quantity, 0);
  };

  const applyCoupon = (code: string) => {
    const clean = code.trim().toUpperCase();
    const coupon = COUPONS.find((c) => c.code === clean);
    if (!coupon) {
      return { ok: false, message: 'Invalid coupon code. Try WELCOME20, FRESH50 or IQQA10.' };
    }
    if (subtotal < coupon.minOrder) {
      return { ok: false, message: `Add ₹${coupon.minOrder - subtotal} more to apply ${coupon.code}.` };
    }
    setCouponCode(coupon.code);
    showToast(`Coupon ${coupon.code} applied!`);
    return { ok: true, message: `${coupon.code} applied successfully!` };
  };

  const removeCoupon = () => {
    setCouponCode(null);
    showToast('Coupon removed');
  };

  const selectAddress = (id: string) => {
    setSelectedAddressId(id);
    showToast('Delivery location updated');
  };

  const addAddress = (addr: Omit<Address, 'id'>): Address => {
    const created: Address = {
      ...addr,
      id: `addr-${Date.now()}`,
    };
    setAddresses((prev) => {
      const updated = addr.isDefault ? prev.map((a) => ({ ...a, isDefault: false })) : prev;
      return [...updated, created];
    });
    setSelectedAddressId(created.id);
    showToast('Address saved');
    return created;
  };

  const updateAddress = (addr: Address) => {
    setAddresses((prev) =>
      prev.map((a) => {
        if (a.id === addr.id) return addr;
        return addr.isDefault ? { ...a, isDefault: false } : a;
      }),
    );
    showToast('Address updated');
  };

  const deleteAddress = (id: string) => {
    const next = addresses.filter((a) => a.id !== id);
    setAddresses(next);
    if (selectedAddressId === id) {
      setSelectedAddressId(next[0]?.id ?? '');
    }
    showToast('Address removed');
  };

  const placeOrder = ({
    address,
    paymentMethod,
    paymentStatus,
    paymentId,
  }: PlaceOrderInput): OrderModel => {
    const orderNumber = `IQ${Math.floor(1000 + Math.random() * 9000)}`;
    const deliveryCode = `${Math.floor(1000 + Math.random() * 9000)}`;
    const order: OrderModel = {
      id: `ord-${Date.now()}`,
      orderNumber,
      createdAt: new Date().toISOString(),
      items: cart.map((item) => ({
        productId: item.productId,
        storeId: item.storeId,
        variantId: item.variantId,
        variantLabel: item.variantLabel,
        name: item.name,
        image: item.image,
        price: item.price,
        mrp: item.mrp,
        quantity: item.quantity,
      })),
      subtotal,
      productDiscount,
      couponDiscount,
      deliveryCharge: deliveryFee,
      finalTotal,
      paymentMethod,
      paymentStatus,
      paymentId,
      couponCode: appliedCoupon?.code,
      deliveryAddress: address,
      status: 'placed',
      deliveryCode,
    };
    setOrders((prev) => [order, ...prev]);
    clearCart();
    return order;
  };

  const cancelOrder = (orderId: string) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o)),
    );
    showToast('Order cancelled');
  };

  const reorder = (order: OrderModel) => {
    const nextCart = [...cart];
    let added = 0;

    for (const item of order.items) {
      const product = PRODUCTS.find((p) => p.id === item.productId);
      if (!product || !product.inStock) continue;
      const variant = product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
      if (!variant.inStock || variant.quantity <= 0) continue;

      const idx = nextCart.findIndex(
        (c) => c.productId === product.id && c.variantId === variant.id,
      );
      if (idx >= 0) {
        const space = Math.max(0, variant.quantity - nextCart[idx].quantity);
        const qtyToAdd = Math.min(space, item.quantity);
        if (qtyToAdd > 0) {
          nextCart[idx] = { ...nextCart[idx], quantity: nextCart[idx].quantity + qtyToAdd };
          added += qtyToAdd;
        }
      } else {
        const qtyToAdd = Math.min(variant.quantity, item.quantity);
        nextCart.push({
          productId: product.id,
          storeId: product.storeId,
          storeName: product.storeName,
          variantId: variant.id,
          variantLabel: variant.label,
          name: product.name,
          image: product.image,
          price: variant.price,
          mrp: variant.mrp,
          quantity: qtyToAdd,
          maxStock: variant.quantity,
        });
        added += qtyToAdd;
      }
    }

    if (added > 0) {
      setCart(nextCart);
      showToast(`Added ${added} item(s) to cart`);
    } else {
      showToast('No additional items available to reorder');
    }
  };

  const toggleFavorite = (productId: string) => {
    const exists = favorites.includes(productId);
    setFavorites((prev) =>
      exists ? prev.filter((id) => id !== productId) : [...prev, productId],
    );
    showToast(exists ? 'Removed from favorites' : 'Saved to favorites');
  };

  const addRecentSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(0, 8),
    );
  };

  const clearRecentSearches = () => setRecentSearches([]);

  const updateUser = (updates: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updates }));
    showToast('Profile updated');
  };

  const loginDemo = (identifier: string, name?: string) => {
    const isEmail = identifier.includes('@');
    setUser({
      id: `usr-${Date.now()}`,
      name: name?.trim() || (isEmail ? identifier.split('@')[0] : 'IQQA Member'),
      email: isEmail ? identifier.trim() : user.email,
      phone: isEmail ? user.phone : identifier.trim(),
      isGuest: false,
    });
    showToast('Signed in successfully');
  };

  const loginWithPassword = (identifier: string, password: string) => {
    const cleanId = identifier.trim().toLowerCase();
    const cleanPhone = identifier.replace(/\D/g, '');
    if (!cleanId || !password) {
      return { ok: false, message: 'Please enter your email/phone and password.' };
    }
    const found = accounts.find(
      (a) =>
        a.email.toLowerCase() === cleanId ||
        (cleanPhone.length >= 7 && a.phone.replace(/\D/g, '').endsWith(cleanPhone)),
    );
    if (!found) {
      return {
        ok: false,
        message: 'No account found with that email or phone. Switch to Register to create one.',
      };
    }
    if (found.password !== password) {
      return { ok: false, message: 'Incorrect password. Please try again.' };
    }
    setUser({
      id: found.id,
      name: found.name,
      email: found.email,
      phone: found.phone,
      isGuest: false,
    });
    showToast(`Welcome back, ${found.name.split(' ')[0]}!`);
    return { ok: true, message: 'Signed in successfully.' };
  };

  const registerAccount = (input: RegisterInput) => {
    const name = input.name.trim();
    const email = input.email.trim().toLowerCase();
    const phone = input.phone.trim();
    const password = input.password;

    if (name.length < 2) {
      return { ok: false, message: 'Please enter your full name.' };
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 10) {
      return { ok: false, message: 'Please enter a valid 10-digit phone number.' };
    }
    if (password.length < 6) {
      return { ok: false, message: 'Password must be at least 6 characters.' };
    }
    const exists = accounts.some(
      (a) => a.email.toLowerCase() === email || a.phone.replace(/\D/g, '') === phoneDigits,
    );
    if (exists) {
      return {
        ok: false,
        message: 'An account with this email or phone already exists. Please login.',
      };
    }

    const created: StoredAccount = {
      id: `usr-${Date.now()}`,
      name,
      email,
      phone,
      password,
    };
    setAccounts((prev) => [...prev, created]);
    setUser({
      id: created.id,
      name: created.name,
      email: created.email,
      phone: created.phone,
      isGuest: false,
    });
    showToast(`Account created! Welcome, ${created.name.split(' ')[0]}.`);
    return { ok: true, message: 'Account created successfully.' };
  };

  const logoutDemo = () => {
    setUser(DEFAULT_USER);
    showToast('Signed out');
  };

  const openAuthModal = (tab: 'login' | 'register' = 'login') => {
    setAuthModalTab(tab);
    setAuthModalOpen(true);
  };

  const closeAuthModal = () => setAuthModalOpen(false);

  return (
    <AppContext.Provider
      value={{
        user,
        updateUser,
        loginDemo,
        loginWithPassword,
        registerAccount,
        logoutDemo,
        cart,
        totalItemCount,
        subtotal,
        mrpTotal,
        productDiscount,
        appliedCoupon,
        couponDiscount,
        deliveryFee,
        finalTotal,
        freeDeliveryRemaining,
        freeDeliveryUnlocked,
        addToCart,
        incrementItem,
        decrementItem,
        removeItem,
        clearCart,
        getProductQuantity,
        applyCoupon,
        removeCoupon,
        addresses,
        selectedAddress,
        selectAddress,
        addAddress,
        updateAddress,
        deleteAddress,
        orders,
        placeOrder,
        cancelOrder,
        reorder,
        favorites,
        toggleFavorite,
        recentSearches,
        addRecentSearch,
        clearRecentSearches,
        toastMessage,
        showToast,
        addressModalOpen,
        setAddressModalOpen,
        authModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
