import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  CATEGORIES as DEMO_CATEGORIES,
  CATEGORY_SECTIONS as DEMO_CATEGORY_SECTIONS,
  COUPONS,
  DEFAULT_ADDRESSES,
  DEFAULT_ORDERS,
  FREE_DELIVERY_CONFIG,
  PRODUCTS as DEMO_PRODUCTS,
} from '../data/catalog';
import {
  Address,
  CartItem,
  CategoryModel,
  CategorySectionModel,
  Coupon,
  OrderModel,
  Product,
  ProductVariant,
  UserProfile,
} from '../types';
import {
  ApiError,
  DEFAULT_COORDS,
  iqqaApi,
  isUuid,
  mapBackendOrder,
  mapListingToProduct,
  mapTaxonomy,
  setAccessToken,
} from '../services/api';

const STORAGE_KEYS = {
  cart: 'iqqa_web_cart',
  addresses: 'iqqa_web_addresses',
  selectedAddress: 'iqqa_web_selected_address',
  orders: 'iqqa_web_orders',
  favorites: 'iqqa_web_favorites',
  recentSearches: 'iqqa_web_recent_searches',
  user: 'iqqa_web_user',
  coupon: 'iqqa_web_coupon',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface RegisterInput {
  name: string;
  email?: string;
  phone?: string;
  password: string;
}

interface PlaceOrderInput {
  address: Address;
  paymentMethod: string;
  paymentStatus: OrderModel['paymentStatus'];
  paymentId?: string;
}

interface AppContextValue {
  // Backend / Auth state
  isBackendAuth: boolean;
  authReady: boolean;
  catalogSource: 'live' | 'demo';
  catalogLoading: boolean;
  catalogServiceable: boolean | null;
  categories: CategoryModel[];
  categorySections: CategorySectionModel[];
  products: Product[];
  refreshCatalog: () => Promise<void>;
  refreshOrders: () => Promise<void>;

  // User
  user: UserProfile;
  updateUser: (updates: Partial<UserProfile>) => Promise<{ ok: boolean; message: string }>;
  loginDemo: (identifier: string, name?: string) => void;
  loginWithPassword: (
    identifier: string,
    password: string,
  ) => Promise<{ ok: boolean; message: string }>;
  registerAccount: (input: RegisterInput) => Promise<{ ok: boolean; message: string }>;
  logoutDemo: () => Promise<void>;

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
  ordersLoading: boolean;
  placeOrder: (input: PlaceOrderInput) => OrderModel;
  upsertBackendOrder: (order: OrderModel) => void;
  cancelOrder: (orderId: string) => void;
  reorder: (order: OrderModel) => void;
  generateDeliveryCode: (
    orderId: string,
  ) => Promise<{ ok: boolean; code?: string; expiresAt?: string; message?: string }>;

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
  email: '',
  phone: '',
  isGuest: true,
};

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile>(() => readJson(STORAGE_KEYS.user, DEFAULT_USER));
  const [isBackendAuth, setIsBackendAuth] = useState(false);
  const [authReady, setAuthReady] = useState(false);

  const [catalogSource, setCatalogSource] = useState<'live' | 'demo'>('demo');
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [catalogServiceable, setCatalogServiceable] = useState<boolean | null>(null);
  const [categories, setCategories] = useState<CategoryModel[]>(DEMO_CATEGORIES);
  const [categorySections, setCategorySections] =
    useState<CategorySectionModel[]>(DEMO_CATEGORY_SECTIONS);
  const [products, setProducts] = useState<Product[]>(DEMO_PRODUCTS);

  const [cart, setCart] = useState<CartItem[]>(() => readJson(STORAGE_KEYS.cart, []));
  const [addresses, setAddresses] = useState<Address[]>(() =>
    readJson(STORAGE_KEYS.addresses, DEFAULT_ADDRESSES),
  );
  const [selectedAddressId, setSelectedAddressId] = useState<string>(() =>
    readJson(STORAGE_KEYS.selectedAddress, DEFAULT_ADDRESSES[0].id),
  );
  const [demoOrders, setDemoOrders] = useState<OrderModel[]>(() =>
    readJson(STORAGE_KEYS.orders, DEFAULT_ORDERS),
  );
  const [backendOrders, setBackendOrders] = useState<OrderModel[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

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

  useEffect(() => localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user)), [user]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.addresses, JSON.stringify(addresses)), [addresses]);
  useEffect(
    () => localStorage.setItem(STORAGE_KEYS.selectedAddress, JSON.stringify(selectedAddressId)),
    [selectedAddressId],
  );
  useEffect(() => localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(demoOrders)), [demoOrders]);
  useEffect(() => localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites)), [favorites]);
  useEffect(
    () => localStorage.setItem(STORAGE_KEYS.recentSearches, JSON.stringify(recentSearches)),
    [recentSearches],
  );
  useEffect(() => localStorage.setItem(STORAGE_KEYS.coupon, JSON.stringify(couponCode)), [couponCode]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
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

  const activeCoords = useMemo(() => {
    return {
      latitude: selectedAddress?.latitude ?? DEFAULT_COORDS.latitude,
      longitude: selectedAddress?.longitude ?? DEFAULT_COORDS.longitude,
    };
  }, [selectedAddress?.latitude, selectedAddress?.longitude]);

  const orders = useMemo(() => {
    return isBackendAuth ? backendOrders : demoOrders;
  }, [isBackendAuth, backendOrders, demoOrders]);

  const loadLiveCatalog = useCallback(
    async (coords?: { latitude: number; longitude: number }) => {
      const loc = coords ?? activeCoords;
      setCatalogLoading(true);
      try {
        const [taxRes, firstPage] = await Promise.all([
          iqqaApi.getTaxonomy(),
          iqqaApi.discover({
            latitude: loc.latitude,
            longitude: loc.longitude,
            page: 1,
            stock: 'all',
          }),
        ]);
        const mappedTax = mapTaxonomy(taxRes.data);
        const listings = [...firstPage.data];

        // Fetch up to 2 more pages so Home shelves have a rich live catalog
        const totalPages = Math.min(3, Math.ceil(firstPage.meta.total / firstPage.meta.pageSize));
        if (totalPages > 1) {
          const extra = await Promise.all(
            Array.from({ length: totalPages - 1 }, (_, i) =>
              iqqaApi.discover({
                latitude: loc.latitude,
                longitude: loc.longitude,
                page: i + 2,
                stock: 'all',
              }),
            ),
          );
          for (const pageRes of extra) {
            listings.push(...pageRes.data);
          }
        }

        const mappedProducts = listings.map(mapListingToProduct);
        setCategorySections(mappedTax.sections.length > 0 ? mappedTax.sections : DEMO_CATEGORY_SECTIONS);
        setCategories(mappedTax.categories.length > 0 ? mappedTax.categories : DEMO_CATEGORIES);
        setProducts(mappedProducts);
        setCatalogServiceable(firstPage.meta.serviceable);
        setCatalogSource('live');
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          setIsBackendAuth(false);
          setAccessToken(null);
          setCatalogSource('demo');
          setCategories(DEMO_CATEGORIES);
          setCategorySections(DEMO_CATEGORY_SECTIONS);
          setProducts(DEMO_PRODUCTS);
        }
      } finally {
        setCatalogLoading(false);
      }
    },
    [activeCoords],
  );

  const refreshOrders = useCallback(async () => {
    if (!isBackendAuth) return;
    setOrdersLoading(true);
    try {
      const res = await iqqaApi.getOrders();
      setBackendOrders(res.data.map((o) => mapBackendOrder(o)));
    } catch (err) {
      if (err instanceof ApiError && err.status !== 401) {
        showToast(err.message);
      }
    } finally {
      setOrdersLoading(false);
    }
  }, [isBackendAuth, showToast]);

  const bootstrapBackendData = useCallback(
    async (coords?: { latitude: number; longitude: number }) => {
      await loadLiveCatalog(coords);
      setOrdersLoading(true);
      try {
        const res = await iqqaApi.getOrders();
        setBackendOrders(res.data.map((o) => mapBackendOrder(o)));
      } catch {
        // Keep existing orders list on transient errors
      } finally {
        setOrdersLoading(false);
      }
    },
    [loadLiveCatalog],
  );

  // Restore web session via HttpOnly refresh cookie on initial load
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const refreshed = await iqqaApi.refresh();
        if (!refreshed || cancelled) {
          if (!cancelled) {
            setIsBackendAuth(false);
            setUser(DEFAULT_USER);
            setAuthReady(true);
          }
          return;
        }
        const profileRes = await iqqaApi.me();
        if (cancelled) return;
        const p = profileRes.data;
        setUser({
          id: p.id,
          name: p.name,
          email: p.email ?? '',
          phone: p.phone ?? '',
          isGuest: false,
        });
        setIsBackendAuth(true);
        await bootstrapBackendData();
      } catch {
        if (!cancelled) {
          setAccessToken(null);
          setIsBackendAuth(false);
          setUser(DEFAULT_USER);
        }
      } finally {
        if (!cancelled) setAuthReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // Run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-fetch live catalog whenever delivery coordinates change while signed in
  useEffect(() => {
    if (!isBackendAuth) return;
    void loadLiveCatalog(activeCoords);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCoords.latitude, activeCoords.longitude, isBackendAuth]);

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
    // Coupons are not supported on the live backend API
    if (isBackendAuth) return null;
    if (!couponCode) return null;
    const found = COUPONS.find((c) => c.code === couponCode);
    if (!found || subtotal < found.minOrder) return null;
    return found;
  }, [couponCode, subtotal, isBackendAuth]);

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
    if (isBackendAuth) {
      return {
        ok: false,
        message: 'Coupons are not yet enabled on the live IQQA backend.',
      };
    }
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
      latitude: addr.latitude ?? DEFAULT_COORDS.latitude,
      longitude: addr.longitude ?? DEFAULT_COORDS.longitude,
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
      isBackendOrder: false,
    };
    setDemoOrders((prev) => [order, ...prev]);
    clearCart();
    return order;
  };

  const upsertBackendOrder = (order: OrderModel) => {
    setBackendOrders((prev) => {
      const idx = prev.findIndex((o) => o.id === order.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], ...order };
        return next;
      }
      return [order, ...prev];
    });
  };

  const cancelOrder = (orderId: string) => {
    const target = orders.find((o) => o.id === orderId);
    if (target?.isBackendOrder) {
      showToast('Order cancellation is not available through the customer API.');
      return;
    }
    setDemoOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o)),
    );
    showToast('Order cancelled');
  };

  const reorder = (order: OrderModel) => {
    const nextCart = [...cart];
    let added = 0;

    for (const item of order.items) {
      const product = products.find((p) => p.id === item.productId);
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

  const generateDeliveryCode = async (orderId: string) => {
    try {
      const res = await iqqaApi.generateDeliveryCode(orderId);
      setBackendOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                deliveryCode: res.data.code,
                deliveryCodeExpiresAt: res.data.expiresAt,
              }
            : o,
        ),
      );
      showToast('Delivery OTP generated');
      return {
        ok: true,
        code: res.data.code,
        expiresAt: res.data.expiresAt,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to generate delivery OTP.';
      showToast(msg);
      return { ok: false, message: msg };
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

  const updateUser = async (updates: Partial<UserProfile>) => {
    if (!isBackendAuth) {
      setUser((prev) => ({ ...prev, ...updates }));
      showToast('Profile updated');
      return { ok: true, message: 'Profile updated.' };
    }
    try {
      const res = await iqqaApi.updateMe({
        name: updates.name,
        email: updates.email || undefined,
        phone: updates.phone || undefined,
      });
      const p = res.data;
      setUser({
        id: p.id,
        name: p.name,
        email: p.email ?? '',
        phone: p.phone ?? '',
        isGuest: false,
      });
      showToast('Profile updated');
      return { ok: true, message: 'Profile updated.' };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not update profile.';
      showToast(msg);
      return { ok: false, message: msg };
    }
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

  const pruneCartForMode = (mode: 'live' | 'demo') => {
    setCart((prev) => {
      const next = prev.filter((item) =>
        mode === 'live'
          ? isUuid(item.productId) && isUuid(item.storeId) && isUuid(item.variantId)
          : !isUuid(item.productId),
      );
      return next;
    });
    setFavorites((prev) =>
      prev.filter((id) => (mode === 'live' ? isUuid(id) : !isUuid(id))),
    );
  };

  const loginWithPassword = async (identifier: string, password: string) => {
    if (!identifier.trim() || !password) {
      return { ok: false, message: 'Please enter your email/phone and password.' };
    }
    try {
      const session = await iqqaApi.login(identifier, password);
      const u = session.user;
      const hadDemoCart = cart.some((item) => !isUuid(item.productId));
      setUser({
        id: u.id,
        name: u.name,
        email: u.email ?? '',
        phone: u.phone ?? '',
        isGuest: false,
      });
      setIsBackendAuth(true);
      pruneCartForMode('live');
      setCouponCode(null);
      await bootstrapBackendData();
      showToast(
        hadDemoCart
          ? `Welcome back, ${u.name.split(' ')[0]}! Preview items removed from cart.`
          : `Welcome back, ${u.name.split(' ')[0]}!`,
      );
      return { ok: true, message: 'Signed in successfully.' };
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Login failed. Please check your credentials and try again.';
      return { ok: false, message: msg };
    }
  };

  const registerAccount = async (input: RegisterInput) => {
    const name = input.name.trim();
    const email = input.email?.trim() || '';
    const phone = input.phone?.trim() || '';
    const password = input.password;

    if (name.length < 2) {
      return { ok: false, message: 'Please enter your full name.' };
    }
    if (!email && !phone) {
      return { ok: false, message: 'Please enter at least an email or phone number.' };
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { ok: false, message: 'Please enter a valid email address.' };
    }
    if (phone && phone.replace(/\D/g, '').length < 10) {
      return { ok: false, message: 'Please enter a valid 10-digit phone number.' };
    }
    if (password.length < 12) {
      return { ok: false, message: 'Password must be at least 12 characters.' };
    }
    if (new TextEncoder().encode(password).length > 72) {
      return { ok: false, message: 'Password must be 72 bytes or fewer.' };
    }

    try {
      const session = await iqqaApi.register({
        name,
        email: email || undefined,
        phone: phone || undefined,
        password,
      });
      const u = session.user;
      setUser({
        id: u.id,
        name: u.name,
        email: u.email ?? '',
        phone: u.phone ?? '',
        isGuest: false,
      });
      setIsBackendAuth(true);
      pruneCartForMode('live');
      setCouponCode(null);
      await bootstrapBackendData();
      showToast(`Account created! Welcome, ${u.name.split(' ')[0]}.`);
      return { ok: true, message: 'Account created successfully.' };
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : 'Registration failed. Please check your details and try again.';
      return { ok: false, message: msg };
    }
  };

  const logoutDemo = async () => {
    if (isBackendAuth) {
      try {
        await iqqaApi.logout();
      } catch {
        // Proceed with local sign-out even if server logout fails
      }
    }
    setAccessToken(null);
    setIsBackendAuth(false);
    setBackendOrders([]);
    pruneCartForMode('demo');
    setCouponCode(null);
    setCatalogSource('demo');
    setCatalogServiceable(null);
    setCategorySections(DEMO_CATEGORY_SECTIONS);
    setCategories(DEMO_CATEGORIES);
    setProducts(DEMO_PRODUCTS);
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
        isBackendAuth,
        authReady,
        catalogSource,
        catalogLoading,
        catalogServiceable,
        categories,
        categorySections,
        products,
        refreshCatalog: () => loadLiveCatalog(activeCoords),
        refreshOrders,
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
        ordersLoading,
        placeOrder,
        upsertBackendOrder,
        cancelOrder,
        reorder,
        generateDeliveryCode,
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
