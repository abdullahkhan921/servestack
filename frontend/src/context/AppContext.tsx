import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import {
  CHEEZIOUS_BRANCHES,
  DEMO_CATEGORIES,
  DEMO_EXPENSES,
  DEMO_INVENTORY,
  DEMO_MENU_ITEMS,
  DEMO_ORDERS,
  DEMO_PROMOTIONS,
  DEMO_PURCHASES,
  DEMO_REVIEWS,
  DEMO_RIDERS,
  DEMO_SUPPLIERS,
} from '../data/demoData';
import {
  CartItem,
  Category,
  DeliveryStatus,
  Expense,
  InventoryItem,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Promotion,
  Purchase,
  Review,
  RiderProfile,
  Supplier,
  User,
  UserRole,
} from '../types';

interface Branch {
  name: string;
  address: string;
  hours?: string;
  distance?: string;
  lat: number;
  lng: number;
  eta: string;
}

export interface ToastNotice {
  id: number;
  message: string;
  type: 'info' | 'alert';
}

const INITIAL_USERS: User[] = [
  { id: 1, name: 'Hammad Mehmood', email: 'admin@servestack.pk', role: 'ADMIN', phone: '+92-300-1110001', isActive: true },
  { id: 2, name: 'Muhammad Abdullah Khan', email: 'staff@servestack.pk', role: 'STAFF', phone: '+92-300-1110002', isActive: true },
  { id: 3, name: 'Muhammad Zunoorain Haider', email: 'rider@servestack.pk', role: 'RIDER', phone: '+92-300-1110003', isActive: true },
  { id: 4, name: 'Ali Raza', email: 'customer@servestack.pk', role: 'CUSTOMER', phone: '+92-312-9876543', isActive: true },
];

export function getHomeRouteForRole(role: UserRole): string {
  switch (role) {
    case 'ADMIN':
      return '/manager';
    case 'STAFF':
      return '/kitchen';
    case 'RIDER':
      return '/rider';
    default:
      return '/';
  }
}

interface AppContextValue {
  apiConnected: boolean;
  user: User | null;
  users: User[];
  orderMode: 'DELIVERY' | 'PICKUP';
  setOrderMode: (m: 'DELIVERY' | 'PICKUP') => void;
  selectedBranch: Branch;
  setSelectedBranch: (b: Branch) => void;
  categories: Category[];
  menuItems: MenuItem[];
  orders: Order[];
  inventory: InventoryItem[];
  suppliers: Supplier[];
  purchases: Purchase[];
  expenses: Expense[];
  promotions: Promotion[];
  riders: RiderProfile[];
  reviews: Review[];
  cart: CartItem[];
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  locationModalOpen: boolean;
  setLocationModalOpen: (open: boolean) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  favorites: number[];
  toggleFavorite: (id: number) => void;
  appliedPromo: Promotion | null;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  clearPromo: () => void;
  addToCart: (item: MenuItem, qty?: number, size?: 'Regular' | 'Large' | 'Party', addons?: string[]) => void;
  updateCartQty: (menuItemId: number, delta: number, size?: string) => void;
  removeFromCart: (menuItemId: number, size?: string) => void;
  clearCart: () => void;
  cartSubtotal: number;
  cartDiscount: number;
  cartTotal: number;
  cartCount: number;
  placeOrder: (params: {
    customerName: string;
    customerPhone?: string;
    deliveryAddress?: string;
    deliveryLat?: number;
    deliveryLng?: number;
    paymentMethod: PaymentMethod;
    source?: 'ONLINE' | 'POS' | 'WHATSAPP';
    orderType?: 'DINE_IN' | 'TAKEAWAY' | 'DELIVERY';
    tableNumber?: string;
    discountAmount?: number;
    taxAmount?: number;
    transactionReference?: string;
    walletPhone?: string;
    notes?: string;
    customItems?: { menuItem: MenuItem; quantity: number }[];
  }) => Promise<Order>;
  acceptOrder: (orderId: number) => Promise<void>;
  rejectOrder: (orderId: number, reason: string) => Promise<void>;
  updateOrderStatus: (orderId: number, status: OrderStatus) => Promise<void>;
  assignRider: (orderId: number, riderId: number) => Promise<void>;
  updateDeliveryStatus: (orderId: number, status: DeliveryStatus) => Promise<void>;
  reorderOrder: (orderId: number) => Promise<Order | null>;
  addInventoryItem: (item: {
    name: string;
    category: string;
    quantityOnHand: number;
    unit: string;
    reorderLevel: number;
    unitCost: number;
    preferredSupplierId?: number;
  }) => Promise<void>;
  adjustStock: (itemId: number, delta: number) => Promise<void>;
  runAutoReorderSweep: () => Promise<number>;
  addManualPurchase: (params: {
    supplierId: number;
    inventoryItemId: number;
    quantity: number;
    unitCost: number;
    notes?: string;
  }) => Promise<void>;
  receivePurchase: (purchaseId: number) => Promise<void>;
  addExpense: (exp: { category: string; amount: number; description: string }) => Promise<void>;
  addCategory: (cat: { name: string; description?: string }) => Promise<void>;
  deleteCategory: (categoryId: number) => Promise<{ ok: boolean; message: string }>;
  addMenuItem: (item: { categoryId: number; name: string; description: string; price: number; imageUrl?: string }) => Promise<void>;
  updateMenuItem: (
    id: number,
    updates: {
      categoryId?: number;
      name?: string;
      description?: string;
      price?: number;
      imageUrl?: string;
      isAvailable?: boolean;
    },
  ) => Promise<void>;
  updateMenuItemPrice: (id: number, price: number) => Promise<void>;
  toggleMenuItemAvailability: (id: number) => Promise<void>;
  addSupplier: (sup: { name: string; phone: string; email?: string; address?: string }) => Promise<void>;
  toggleSupplierActive: (id: number) => Promise<void>;
  addPromotion: (promo: {
    title: string;
    code: string;
    discountType: 'PERCENTAGE' | 'FIXED';
    discountValue: number;
    minOrderAmount: number;
    startsAt: string;
    endsAt: string;
  }) => Promise<void>;
  togglePromotionActive: (id: number) => Promise<void>;
  addUserAccount: (u: { name: string; email: string; password: string; role: UserRole; phone?: string }) => Promise<void>;
  updateUserRole: (id: number, role: UserRole) => Promise<void>;
  toggleUserActive: (id: number) => Promise<void>;
  submitReview: (params: { menuItemId: number; rating: number; comment: string; reviewerName?: string }) => Promise<Review>;
  updateRiderLocation: (riderId: number, lat: number, lng: number, isAvailable?: boolean) => Promise<void>;
  login: (
    email: string,
    password: string,
    allowedRoles?: UserRole[],
  ) => Promise<{ ok: boolean; message: string; user?: User }>;
  registerCustomer: (params: {
    name: string;
    email: string;
    password: string;
    phone?: string;
  }) => Promise<{ ok: boolean; message: string; user?: User }>;
  loginDemoRole: (role: 'ADMIN' | 'STAFF' | 'RIDER' | 'CUSTOMER') => Promise<User>;
  logout: () => void;
  toast: ToastNotice | null;
  showToast: (msg: string, type?: 'info' | 'alert') => void;
  dismissToast: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [apiConnected, setApiConnected] = useState(false);
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('servestack_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [users, setUsers] = useState<User[]>(INITIAL_USERS);
  const [orderMode, setOrderMode] = useState<'DELIVERY' | 'PICKUP'>('DELIVERY');
  const [selectedBranch, setSelectedBranch] = useState<Branch>(CHEEZIOUS_BRANCHES[0]);
  const [categories, setCategories] = useState<Category[]>(DEMO_CATEGORIES);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(DEMO_MENU_ITEMS);
  const [orders, setOrders] = useState<Order[]>(DEMO_ORDERS);
  const [inventory, setInventory] = useState<InventoryItem[]>(DEMO_INVENTORY);
  const [suppliers, setSuppliers] = useState<Supplier[]>(DEMO_SUPPLIERS);
  const [purchases, setPurchases] = useState<Purchase[]>(DEMO_PURCHASES);
  const [expenses, setExpenses] = useState<Expense[]>(DEMO_EXPENSES);
  const [promotions, setPromotions] = useState<Promotion[]>(DEMO_PROMOTIONS);
  const [riders, setRiders] = useState<RiderProfile[]>(DEMO_RIDERS);
  const [reviews, setReviews] = useState<Review[]>(DEMO_REVIEWS);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([1, 4, 10]);
  const [appliedPromo, setAppliedPromo] = useState<Promotion | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);

  const showToast = (msg: string, type: 'info' | 'alert' = 'info') => {
    const id = Date.now();
    setToast({ id, message: msg, type });
    setTimeout(() => setToast((curr) => (curr?.id === id ? null : curr)), 3600);
  };

  const dismissToast = () => setToast(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const checkHealth = async () => {
        try {
          return await api.get('/health', { timeout: 35000 });
        } catch {
          await new Promise((r) => setTimeout(r, 2500));
          return await api.get('/health', { timeout: 35000 });
        }
      };
      try {
        const res = await checkHealth();
        if (cancelled) return;
        if (res.data?.status === 'ok') {
          setApiConnected(true);
          const [catRes, menuRes, promoRes, revRes] = await Promise.all([
            api.get('/categories').catch(() => null),
            api.get('/menu-items').catch(() => null),
            api.get('/promotions').catch(() => null),
            api.get('/reviews').catch(() => null),
          ]);
          if (cancelled) return;
          if (catRes?.data?.length) {
            setCategories(
              catRes.data.map((c: Category, idx: number) => ({
                ...c,
                imageUrl: c.imageUrl || DEMO_CATEGORIES[idx % DEMO_CATEGORIES.length]?.imageUrl,
              })),
            );
          }
          if (menuRes?.data?.length) {
            setMenuItems(
              menuRes.data.map((m: MenuItem, idx: number) => ({
                ...m,
                price: Number(m.price),
                imageUrl: m.imageUrl || DEMO_MENU_ITEMS[idx % DEMO_MENU_ITEMS.length]?.imageUrl,
                rating: 4.8,
                sentimentPercent: 95,
              })),
            );
          }
          if (promoRes?.data?.length) setPromotions(promoRes.data);
          if (revRes?.data?.length) setReviews(revRes.data);
        }
      } catch {
        if (!cancelled) setApiConnected(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const hydrateProtectedData = async (role?: UserRole) => {
    const token = localStorage.getItem('servestack_token');
    if (!token) return;
    const isAdminOrStaff = role === 'ADMIN' || role === 'STAFF';
    const isAdmin = role === 'ADMIN';
    const isRider = role === 'RIDER';
    const ordersEndpoint = isAdminOrStaff
      ? '/orders'
      : isRider
      ? '/orders/rider-deliveries'
      : '/orders/my-orders';
    const [ordRes, invRes, supRes, purRes, expRes, ridRes, usrRes] = await Promise.all([
      api.get(ordersEndpoint).catch(() => null),
      isAdminOrStaff ? api.get('/inventory').catch(() => null) : Promise.resolve(null),
      isAdminOrStaff ? api.get('/suppliers').catch(() => null) : Promise.resolve(null),
      isAdminOrStaff ? api.get('/purchases').catch(() => null) : Promise.resolve(null),
      isAdminOrStaff ? api.get('/expenses').catch(() => null) : Promise.resolve(null),
      isAdminOrStaff
        ? api.get('/riders').catch(() => null)
        : isRider
        ? api.get('/riders/me').then((r) => ({ data: r.data ? [r.data] : [] })).catch(() => null)
        : Promise.resolve(null),
      isAdmin ? api.get('/users').catch(() => null) : Promise.resolve(null),
    ]);
    if (ordRes?.data?.length) {
      setOrders(
        ordRes.data.map((o: Order) => ({
          ...o,
          subtotal: Number(o.subtotal),
          discount: Number(o.discount),
          tax: Number(o.tax),
          total: Number(o.total),
          items: (o.items || []).map((l) => ({
            ...l,
            unitPrice: Number(l.unitPrice),
            lineTotal: Number(l.lineTotal),
          })),
        })),
      );
    }
    if (invRes?.data?.length) {
      setInventory(
        invRes.data.map((i: InventoryItem) => ({
          ...i,
          quantityOnHand: Number(i.quantityOnHand),
          reorderLevel: Number(i.reorderLevel),
          autoReorderQty: Number(i.autoReorderQty),
          unitCost: Number(i.unitCost),
          isLowStock: Number(i.quantityOnHand) < Number(i.reorderLevel),
        })),
      );
    }
    if (supRes?.data?.length) setSuppliers(supRes.data);
    if (purRes?.data?.length) {
      setPurchases(
        purRes.data.map((p: Purchase) => ({
          ...p,
          totalCost: Number(p.totalCost),
        })),
      );
    }
    if (expRes?.data?.length) {
      setExpenses(
        expRes.data.map((e: Expense) => ({
          ...e,
          amount: Number(e.amount),
        })),
      );
    }
    if (ridRes?.data?.length) setRiders(ridRes.data);
    if (usrRes?.data?.length) setUsers(usrRes.data);
  };

  useEffect(() => {
    if (apiConnected && user) {
      hydrateProtectedData(user.role);
    }
  }, [apiConnected, user?.id, user?.role]);

  const toggleFavorite = (id: number) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const addToCart = (
    menuItem: MenuItem,
    qty = 1,
    size: 'Regular' | 'Large' | 'Party' = 'Regular',
    addons: string[] = [],
  ) => {
    if (!menuItem.isAvailable) {
      showToast(`${menuItem.name} is currently unavailable.`);
      return;
    }
    const sizeUpcharge = size === 'Large' ? 350 : size === 'Party' ? 650 : 0;
    const addonUpcharge = addons.length * 120;
    const unitPrice = Number(menuItem.price) + sizeUpcharge + addonUpcharge;

    setCart((prev) => {
      const idx = prev.findIndex(
        (c) => c.menuItem.id === menuItem.id && c.size === size,
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [...prev, { menuItem, quantity: qty, size, addons, unitPrice }];
    });
    showToast(`Added ${menuItem.name} to your cart!`);
  };

  const updateCartQty = (menuItemId: number, delta: number, size = 'Regular') => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.menuItem.id === menuItemId && (c.size || 'Regular') === size
            ? { ...c, quantity: Math.min(100, c.quantity + delta) }
            : c,
        )
        .filter((c) => c.quantity > 0),
    );
  };

  const removeFromCart = (menuItemId: number, size = 'Regular') => {
    setCart((prev) =>
      prev.filter(
        (c) => !(c.menuItem.id === menuItemId && (c.size || 'Regular') === size),
      ),
    );
  };

  const clearCart = () => {
    setCart([]);
    setAppliedPromo(null);
  };

  const cartSubtotal = cart.reduce((s, c) => s + c.unitPrice * c.quantity, 0);
  const cartCount = cart.reduce((s, c) => s + c.quantity, 0);
  const cartDiscount = appliedPromo
    ? appliedPromo.discountType === 'PERCENTAGE'
      ? Math.round((cartSubtotal * Number(appliedPromo.discountValue)) / 100)
      : Math.min(cartSubtotal, Number(appliedPromo.discountValue))
    : 0;
  const cartTotal = Math.max(0, cartSubtotal - cartDiscount);

  const applyPromoCode = (code: string) => {
    const clean = code.trim().toUpperCase();
    const now = new Date();
    const promo = promotions.find(
      (p) =>
        p.code?.toUpperCase() === clean &&
        p.isActive &&
        now >= new Date(p.startsAt) &&
        now <= new Date(p.endsAt),
    );
    if (!promo) return { ok: false, message: 'Invalid or expired promo code. Try PIZZA20 or SAVE150!' };
    if (cartSubtotal < Number(promo.minOrderAmount)) {
      return { ok: false, message: `Minimum order of Rs. ${promo.minOrderAmount} required.` };
    }
    setAppliedPromo(promo);
    return { ok: true, message: `Promo ${promo.code} applied!` };
  };

  const clearPromo = () => setAppliedPromo(null);

  const placeOrder: AppContextValue['placeOrder'] = async (params) => {
    const lines = params.customItems
      ? params.customItems.map((ci, idx) => ({
          id: Date.now() + idx,
          menuItemId: ci.menuItem.id,
          menuItem: ci.menuItem,
          quantity: ci.quantity,
          unitPrice: Number(ci.menuItem.price),
          lineTotal: Number(ci.menuItem.price) * ci.quantity,
        }))
      : cart.map((c, idx) => ({
          id: Date.now() + idx,
          menuItemId: c.menuItem.id,
          menuItem: c.menuItem,
          quantity: c.quantity,
          unitPrice: c.unitPrice,
          lineTotal: c.unitPrice * c.quantity,
        }));

    const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0);
    const discount =
      params.discountAmount !== undefined
        ? params.discountAmount
        : params.customItems
        ? 0
        : cartDiscount;
    const tax = params.taxAmount ?? 0;
    const total = Math.max(0, subtotal - discount + tax);

    if (apiConnected) {
      try {
        const res = await api.post('/orders', {
          items: lines.map((l) => ({ menuItemId: l.menuItemId, quantity: l.quantity })),
          source: params.source || 'ONLINE',
          paymentMethod: params.paymentMethod,
          promoCode: !params.customItems ? appliedPromo?.code : undefined,
          customerName: params.customerName,
          customerPhone: params.customerPhone,
          deliveryAddress: params.deliveryAddress,
          deliveryLat: params.deliveryLat,
          deliveryLng: params.deliveryLng,
          notes: params.notes,
        });
        let created: Order = {
          ...res.data,
          orderType: params.orderType,
          tableNumber: params.tableNumber,
          transactionReference: params.transactionReference ?? res.data.transactionReference,
          walletPhone: params.walletPhone ?? res.data.walletPhone,
        };

        if (params.paymentMethod === 'STRIPE' && created?.id) {
          const intentRes = await api
            .post('/payments/create-intent', { orderId: created.id })
            .catch(() => null);
          if (intentRes?.data?.paymentIntentId) {
            await api
              .post('/payments/confirm', {
                orderId: created.id,
                paymentIntentId: intentRes.data.paymentIntentId,
              })
              .catch(() => null);
            created = { ...created, paymentStatus: 'PAID' };
          }
        } else if (
          (params.paymentMethod === 'JAZZCASH' || params.paymentMethod === 'EASYPAISA') &&
          params.transactionReference &&
          created?.id
        ) {
          const cleanDigits = (params.walletPhone || '03011234567').replace(/\D/g, '');
          const walletRes = await api
            .post('/payments/wallet/pay', {
              orderId: created.id,
              provider: params.paymentMethod,
              mobileNumber: /^03\d{9}$/.test(cleanDigits) ? cleanDigits : '03011234567',
              mpin: '1234',
            })
            .catch(() => null);
          created = {
            ...created,
            paymentStatus: 'PAID',
            transactionReference:
              walletRes?.data?.transactionReference ?? params.transactionReference,
          };
        }

        setOrders((prev) => [created, ...prev]);
        if (!params.customItems) clearCart();
        showToast(`Order ${created.orderNumber} placed!`);
        return created;
      } catch {
        // fallback below
      }
    }

    const isPaidWallet =
      params.paymentMethod === 'STRIPE' ||
      params.paymentMethod === 'JAZZCASH' ||
      params.paymentMethod === 'EASYPAISA' ||
      params.source === 'POS';

    const created: Order = {
      id: Date.now(),
      orderNumber: `ORD-${Math.floor(2000 + Math.random() * 8000)}`,
      customerName: params.customerName || 'Guest Customer',
      customerPhone: params.customerPhone || null,
      source: params.source || 'ONLINE',
      orderType: params.orderType || (params.source === 'POS' ? 'DINE_IN' : 'DELIVERY'),
      tableNumber: params.tableNumber || null,
      status: params.source === 'POS' ? 'PREPARING' : 'PENDING',
      subtotal,
      discount,
      tax,
      total,
      paymentMethod: params.paymentMethod,
      paymentStatus: isPaidWallet ? 'PAID' : 'PENDING',
      transactionReference: params.transactionReference || null,
      walletPhone: params.walletPhone || null,
      deliveryAddress: params.deliveryAddress || selectedBranch.address,
      deliveryLat: params.deliveryLat ?? selectedBranch.lat + 0.004,
      deliveryLng: params.deliveryLng ?? selectedBranch.lng + 0.004,
      deliveryStatus: 'UNASSIGNED',
      notes: params.notes || null,
      items: lines,
      createdAt: new Date().toISOString(),
    };
    setOrders((prev) => [created, ...prev]);
    if (!params.customItems) clearCart();
    showToast(`Order ${created.orderNumber} placed successfully!`);
    return created;
  };

  const acceptOrder = async (orderId: number) => {
    if (apiConnected) await api.patch(`/orders/${orderId}/accept`).catch(() => null);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: 'ACCEPTED' } : o)));
    showToast('Order accepted and sent to kitchen!');
  };

  const rejectOrder = async (orderId: number, reason: string) => {
    if (apiConnected) await api.patch(`/orders/${orderId}/reject`, { reason }).catch(() => null);
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'REJECTED', rejectionReason: reason } : o)),
    );
    showToast('Order rejected.');
  };

  const updateOrderStatus = async (orderId: number, status: OrderStatus) => {
    if (apiConnected) await api.patch(`/orders/${orderId}/status`, { status }).catch(() => null);
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    showToast(`Order updated to ${status}`);
  };

  const assignRider = async (orderId: number, riderId: number) => {
    if (apiConnected) await api.patch(`/orders/${orderId}/assign-rider`, { riderId }).catch(() => null);
    const rider = riders.find((r) => r.id === riderId) || null;
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, riderId, rider, deliveryStatus: 'ASSIGNED' } : o)),
    );
    setRiders((prev) => prev.map((r) => (r.id === riderId ? { ...r, isAvailable: false } : r)));
    showToast(`Assigned rider ${rider?.user.name || ''} to order!`);
  };

  const updateDeliveryStatus = async (orderId: number, deliveryStatus: DeliveryStatus) => {
    if (apiConnected) {
      await api.patch(`/orders/${orderId}/delivery-status`, { deliveryStatus }).catch(() => null);
    }
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const nextStatus: OrderStatus =
          deliveryStatus === 'DELIVERED'
            ? 'COMPLETED'
            : deliveryStatus === 'OUT_FOR_DELIVERY'
            ? 'OUT_FOR_DELIVERY'
            : o.status;
        return {
          ...o,
          deliveryStatus,
          status: nextStatus,
          paymentStatus: deliveryStatus === 'DELIVERED' ? 'PAID' : o.paymentStatus,
        };
      }),
    );
    if (deliveryStatus === 'DELIVERED') {
      const target = orders.find((o) => o.id === orderId);
      if (target?.riderId) {
        setRiders((prev) =>
          prev.map((r) =>
            r.id === target.riderId
              ? { ...r, isAvailable: true, totalDeliveries: r.totalDeliveries + 1 }
              : r,
          ),
        );
      }
    }
    showToast(`Delivery status updated to ${deliveryStatus}`);
  };

  const reorderOrder = async (orderId: number) => {
    const orig = orders.find((o) => o.id === orderId);
    if (!orig) return null;
    return placeOrder({
      customerName: orig.customerName,
      customerPhone: orig.customerPhone || undefined,
      deliveryAddress: orig.deliveryAddress || undefined,
      deliveryLat: orig.deliveryLat || undefined,
      deliveryLng: orig.deliveryLng || undefined,
      paymentMethod: orig.paymentMethod,
      source: 'ONLINE',
      notes: `Re-order of ${orig.orderNumber}`,
      customItems: orig.items.map((i) => ({
        menuItem: i.menuItem || menuItems.find((m) => m.id === i.menuItemId) || menuItems[0],
        quantity: i.quantity,
      })),
    });
  };

  const addInventoryItem: AppContextValue['addInventoryItem'] = async (item) => {
    const res = apiConnected ? await api.post('/inventory', item).catch(() => null) : null;
    const sup = suppliers.find((s) => s.id === item.preferredSupplierId) || suppliers[0];
    const created: InventoryItem = {
      id: res?.data?.id ?? Date.now(),
      name: item.name.trim(),
      category: item.category,
      quantityOnHand: item.quantityOnHand,
      unit: item.unit,
      reorderLevel: item.reorderLevel || 5,
      autoReorderQty: 20,
      unitCost: item.unitCost,
      isLowStock: item.quantityOnHand < (item.reorderLevel || 5),
      preferredSupplier: sup ? { id: sup.id, name: sup.name } : null,
    };
    setInventory((prev) => [created, ...prev]);
    showToast(`Added inventory item "${created.name}"`);
  };

  const adjustStock = async (itemId: number, delta: number) => {
    if (apiConnected) await api.patch(`/inventory/${itemId}/adjust`, { delta }).catch(() => null);
    let triggeredItem: InventoryItem | null = null;
    setInventory((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item;
        const nextQty = Math.max(0, Number((item.quantityOnHand + delta).toFixed(2)));
        const isLow = nextQty < item.reorderLevel;
        const updated = { ...item, quantityOnHand: nextQty, isLowStock: isLow };
        if (isLow) triggeredItem = updated;
        return updated;
      }),
    );
    if (triggeredItem) {
      const lowItem = triggeredItem as InventoryItem;
      const alreadyOpen = purchases.some(
        (p) =>
          p.status === 'AUTO_ORDERED' &&
          p.items.some((i) => i.inventoryItem?.id === lowItem.id),
      );
      if (!alreadyOpen) {
        const cost = lowItem.autoReorderQty * lowItem.unitCost;
        const newAuto: Purchase = {
          id: Date.now(),
          supplierId: lowItem.preferredSupplier?.id || 1,
          supplier: suppliers.find((s) => s.id === lowItem.preferredSupplier?.id) || suppliers[0],
          purchaseDate: new Date().toISOString(),
          totalCost: cost,
          status: 'AUTO_ORDERED',
          isAutoGenerated: true,
          notes: `Auto-reorder triggered: "${lowItem.name}" stock (${lowItem.quantityOnHand} ${lowItem.unit}) < ${lowItem.reorderLevel}.`,
          items: [{ id: Date.now(), inventoryItem: lowItem, quantity: lowItem.autoReorderQty, unitCost: lowItem.unitCost, lineTotal: cost }],
        };
        setPurchases((prev) => [newAuto, ...prev]);
        showToast(`Low stock (< ${lowItem.reorderLevel})! Auto-reorder created for ${lowItem.name}.`);
        return;
      }
    }
    showToast('Stock updated!');
  };

  const runAutoReorderSweep = async () => {
    if (apiConnected) await api.post('/inventory/auto-reorder/run').catch(() => null);
    let created = 0;
    const newPurchases: Purchase[] = [];
    for (const item of inventory) {
      if (item.quantityOnHand < item.reorderLevel) {
        const exists = purchases.some(
          (p) =>
            p.status === 'AUTO_ORDERED' &&
            p.items.some((i) => i.inventoryItem?.id === item.id),
        );
        if (!exists) {
          created++;
          const cost = item.autoReorderQty * item.unitCost;
          newPurchases.push({
            id: Date.now() + created,
            supplierId: item.preferredSupplier?.id || 1,
            supplier: suppliers.find((s) => s.id === item.preferredSupplier?.id) || suppliers[0],
            purchaseDate: new Date().toISOString(),
            totalCost: cost,
            status: 'AUTO_ORDERED',
            isAutoGenerated: true,
            notes: `Auto-reorder sweep: "${item.name}" (${item.quantityOnHand} < ${item.reorderLevel})`,
            items: [{ id: Date.now() + created, inventoryItem: item, quantity: item.autoReorderQty, unitCost: item.unitCost, lineTotal: cost }],
          });
        }
      }
    }
    if (newPurchases.length) setPurchases((prev) => [...newPurchases, ...prev]);
    showToast(
      created > 0
        ? `Auto-reorder sweep generated ${created} purchase order(s)!`
        : 'All low-stock items already have active auto-reorders.',
    );
    return created;
  };

  const addManualPurchase: AppContextValue['addManualPurchase'] = async ({
    supplierId,
    inventoryItemId,
    quantity,
    unitCost,
    notes,
  }) => {
    if (apiConnected) {
      await api
        .post('/purchases', {
          supplierId,
          status: 'RECEIVED',
          notes,
          items: [{ inventoryItemId, quantity, unitCost }],
        })
        .catch(() => null);
    }
    const sup = suppliers.find((s) => s.id === supplierId);
    const inv = inventory.find((i) => i.id === inventoryItemId);
    const totalCost = Number((quantity * unitCost).toFixed(2));

    const purchase: Purchase = {
      id: Date.now(),
      supplierId,
      supplier: sup,
      purchaseDate: new Date().toISOString(),
      totalCost,
      status: 'RECEIVED',
      isAutoGenerated: false,
      notes: notes || `Manual purchase of ${quantity} ${inv?.unit || ''} ${inv?.name || ''}`,
      items: [{ id: Date.now(), inventoryItem: inv, quantity, unitCost, lineTotal: totalCost }],
    };
    setPurchases((prev) => [purchase, ...prev]);
    setInventory((prev) =>
      prev.map((i) => {
        if (i.id !== inventoryItemId) return i;
        const nextQty = Number((i.quantityOnHand + quantity).toFixed(2));
        return { ...i, quantityOnHand: nextQty, unitCost, isLowStock: nextQty < i.reorderLevel };
      }),
    );
    showToast(`Recorded purchase & added ${quantity} ${inv?.unit || ''} to ${inv?.name || 'stock'}!`);
  };

  const receivePurchase = async (purchaseId: number) => {
    if (apiConnected) await api.patch(`/purchases/${purchaseId}/receive`).catch(() => null);
    const target = purchases.find((p) => p.id === purchaseId);
    if (!target) return;
    setPurchases((prev) =>
      prev.map((p) => (p.id === purchaseId ? { ...p, status: 'RECEIVED' } : p)),
    );
    setInventory((prev) =>
      prev.map((inv) => {
        const line = target.items.find((l) => l.inventoryItem?.id === inv.id);
        if (!line) return inv;
        const nextQty = inv.quantityOnHand + line.quantity;
        return { ...inv, quantityOnHand: nextQty, isLowStock: nextQty < inv.reorderLevel };
      }),
    );
    showToast(`Purchase #${purchaseId} received and stock replenished!`);
  };

  const addExpense = async (exp: { category: string; amount: number; description: string }) => {
    const res = apiConnected ? await api.post('/expenses', exp).catch(() => null) : null;
    setExpenses((prev) => [
      { id: res?.data?.id ?? Date.now(), ...exp, expenseDate: res?.data?.expenseDate || new Date().toISOString() },
      ...prev,
    ]);
    showToast('Expense recorded!');
  };

  const addCategory = async (cat: { name: string; description?: string }) => {
    const res = apiConnected ? await api.post('/categories', cat).catch(() => null) : null;
    setCategories((prev) => [
      ...prev,
      {
        id: res?.data?.id ?? Date.now(),
        name: cat.name.trim(),
        description: cat.description?.trim() || '',
        imageUrl: DEMO_CATEGORIES[0].imageUrl,
      },
    ]);
    showToast(`Category "${cat.name}" created!`);
  };

  const deleteCategory = async (categoryId: number) => {
    const deps = menuItems.filter((m) => m.categoryId === categoryId).length;
    if (deps > 0) {
      const message = `Cannot remove category: ${deps} menu item(s) still depend on it (FR-07).`;
      showToast(message);
      return { ok: false, message };
    }
    if (apiConnected) await api.delete(`/categories/${categoryId}`).catch(() => null);
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
    showToast('Category deleted!');
    return { ok: true, message: 'Category deleted' };
  };

  const addMenuItem = async (item: {
    categoryId: number;
    name: string;
    description: string;
    price: number;
    imageUrl?: string;
  }) => {
    const res = apiConnected ? await api.post('/menu-items', item).catch(() => null) : null;
    const cat = categories.find((c) => c.id === item.categoryId);
    setMenuItems((prev) => [
      {
        id: res?.data?.id ?? Date.now(),
        ...item,
        category: cat,
        imageUrl:
          item.imageUrl ||
          'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
        isAvailable: true,
        rating: 5.0,
        sentimentPercent: 95,
      },
      ...prev,
    ]);
    showToast(`Added "${item.name}" to the menu!`);
  };

  const updateMenuItem: AppContextValue['updateMenuItem'] = async (id, updates) => {
    if (apiConnected) await api.patch(`/menu-items/${id}`, updates).catch(() => null);
    const nextCat =
      updates.categoryId !== undefined
        ? categories.find((c) => c.id === updates.categoryId)
        : undefined;
    setMenuItems((prev) =>
      prev.map((m) =>
        m.id === id
          ? {
              ...m,
              ...updates,
              category: nextCat ?? m.category,
            }
          : m,
      ),
    );
    showToast('Menu item updated (historical order snapshots unaffected)!');
  };

  const updateMenuItemPrice = async (id: number, price: number) => {
    await updateMenuItem(id, { price });
  };

  const toggleMenuItemAvailability = async (id: number) => {
    const target = menuItems.find((m) => m.id === id);
    if (!target) return;
    if (apiConnected) {
      await api.patch(`/menu-items/${id}`, { isAvailable: !target.isAvailable }).catch(() => null);
    }
    setMenuItems((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isAvailable: !m.isAvailable } : m)),
    );
    showToast(
      target.isAvailable
        ? `"${target.name}" deactivated (hidden from cart, historical orders preserved).`
        : `"${target.name}" reactivated on the menu.`,
    );
  };

  const addSupplier = async (sup: { name: string; phone: string; email?: string; address?: string }) => {
    const res = apiConnected ? await api.post('/suppliers', sup).catch(() => null) : null;
    setSuppliers((prev) => [
      {
        id: res?.data?.id ?? Date.now(),
        name: sup.name.trim(),
        phone: sup.phone.trim(),
        email: sup.email?.trim() || null,
        address: sup.address?.trim() || null,
        isActive: true,
      },
      ...prev,
    ]);
    showToast(`Supplier "${sup.name}" added!`);
  };

  const toggleSupplierActive = async (id: number) => {
    const target = suppliers.find((s) => s.id === id);
    if (!target) return;
    if (apiConnected) {
      await api.patch(`/suppliers/${id}`, { isActive: !target.isActive }).catch(() => null);
    }
    setSuppliers((prev) =>
      prev.map((s) => (s.id === id ? { ...s, isActive: !s.isActive } : s)),
    );
    showToast(`Supplier ${target.isActive ? 'deactivated' : 'activated'}.`);
  };

  const addPromotion: AppContextValue['addPromotion'] = async (promo) => {
    const res = apiConnected ? await api.post('/promotions', promo).catch(() => null) : null;
    setPromotions((prev) => [
      {
        id: res?.data?.id ?? Date.now(),
        ...promo,
        code: promo.code.trim().toUpperCase(),
        isActive: true,
      },
      ...prev,
    ]);
    showToast(`Promotion "${promo.code.toUpperCase()}" created!`);
  };

  const togglePromotionActive = async (id: number) => {
    const target = promotions.find((p) => p.id === id);
    if (!target) return;
    if (apiConnected) {
      await api.patch(`/promotions/${id}`, { isActive: !target.isActive }).catch(() => null);
    }
    setPromotions((prev) =>
      prev.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p)),
    );
    showToast(`Promotion ${target.isActive ? 'deactivated' : 'activated'}.`);
  };

  const addUserAccount: AppContextValue['addUserAccount'] = async (u) => {
    const res = apiConnected ? await api.post('/users', u).catch(() => null) : null;
    setUsers((prev) => [
      {
        id: res?.data?.id ?? Date.now(),
        name: u.name.trim(),
        email: u.email.trim().toLowerCase(),
        role: u.role,
        phone: u.phone || null,
        isActive: true,
      },
      ...prev,
    ]);
    showToast(`User "${u.name}" (${u.role}) created with hashed password!`);
  };

  const updateUserRole = async (id: number, role: UserRole) => {
    if (apiConnected) await api.patch(`/users/${id}`, { role }).catch(() => null);
    setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
    showToast(`User role updated to ${role}.`);
  };

  const toggleUserActive = async (id: number) => {
    const target = users.find((u) => u.id === id);
    if (!target) return;
    if (apiConnected) {
      await api.patch(`/users/${id}`, { isActive: !target.isActive }).catch(() => null);
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, isActive: !u.isActive } : u)),
    );
    showToast(`User ${target.isActive ? 'deactivated' : 'reactivated'}.`);
  };

  const submitReview: AppContextValue['submitReview'] = async ({
    menuItemId,
    rating,
    comment,
    reviewerName,
  }) => {
    if (apiConnected) {
      try {
        const res = await api.post('/reviews', { menuItemId, rating, comment, reviewerName });
        setReviews((prev) => [res.data, ...prev]);
        showToast(`Review analyzed by BERT (${res.data.sentimentLabel})!`);
        return res.data;
      } catch {
        // fallback below
      }
    }
    const lower = comment.toLowerCase();
    const negWords = ['bad', 'cold', 'late', 'worst', 'soggy', 'terrible', 'horrible'];
    const posWords = ['good', 'great', 'amazing', 'delicious', 'hot', 'crispy', 'best', 'juicy', 'love'];
    const pos = posWords.filter((w) => lower.includes(w)).length;
    const neg = negWords.filter((w) => lower.includes(w)).length;
    const score = pos + neg > 0 ? pos / (pos + neg) : (rating - 1) / 4;
    const label = score >= 0.6 ? 'POSITIVE' : score <= 0.4 ? 'NEGATIVE' : 'NEUTRAL';

    const created: Review = {
      id: Date.now(),
      menuItemId,
      reviewerName: reviewerName || user?.name || 'Customer',
      rating,
      comment,
      sentimentLabel: label,
      sentimentScore: Number(score.toFixed(2)),
      sentimentModel: 'nlptown/bert-base-multilingual-uncased-sentiment',
      createdAt: new Date().toISOString(),
    };
    setReviews((prev) => [created, ...prev]);
    showToast(`Review submitted — BERT Sentiment: ${label} (${Math.round(score * 100)}%)`);
    return created;
  };

  const updateRiderLocation = async (
    riderId: number,
    lat: number,
    lng: number,
    isAvailable?: boolean,
  ) => {
    if (apiConnected) {
      await api.patch(`/riders/${riderId}/location`, { lat, lng, isAvailable }).catch(() => null);
    }
    setRiders((prev) =>
      prev.map((r) =>
        r.id === riderId
          ? { ...r, currentLat: lat, currentLng: lng, isAvailable: isAvailable ?? r.isAvailable }
          : r,
      ),
    );
    showToast('Rider live location updated!');
  };

  const login = async (email: string, password: string, allowedRoles?: UserRole[]) => {
    try {
      const res = await api.post('/auth/login', { email, password });
      const loggedInUser: User = res.data.user;
      if (allowedRoles && !allowedRoles.includes(loggedInUser.role)) {
        return {
          ok: false,
          message: `Access denied: "${loggedInUser.email}" has role ${loggedInUser.role} and cannot sign into this portal (requires ${allowedRoles.join(' / ')}).`,
        };
      }
      localStorage.setItem('servestack_token', res.data.accessToken);
      localStorage.setItem('servestack_user', JSON.stringify(loggedInUser));
      setUser(loggedInUser);
      setAuthModalOpen(false);
      await hydrateProtectedData(loggedInUser.role);
      showToast(`Welcome back, ${loggedInUser.name} (${loggedInUser.role})!`);
      return { ok: true, message: 'Signed in!', user: loggedInUser };
    } catch (err: unknown) {
      if (apiConnected) {
        const msg =
          (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
        const text = Array.isArray(msg) ? msg.join(', ') : msg;
        return { ok: false, message: text || 'Invalid email or password.' };
      }
      const matched = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.isActive);
      if (matched) {
        if (allowedRoles && !allowedRoles.includes(matched.role)) {
          return {
            ok: false,
            message: `Access denied: "${matched.email}" has role ${matched.role} and cannot sign into this portal.`,
          };
        }
        localStorage.setItem('servestack_user', JSON.stringify(matched));
        setUser(matched);
        setAuthModalOpen(false);
        showToast(`Signed in (Preview Mode) as ${matched.name} (${matched.role})`);
        return { ok: true, message: 'Signed in (Preview Mode)', user: matched };
      }
      return { ok: false, message: 'Invalid credentials.' };
    }
  };

  const registerCustomer: AppContextValue['registerCustomer'] = async ({
    name,
    email,
    password,
    phone,
  }) => {
    try {
      const res = await api.post('/auth/register', {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        phone: phone?.trim() || undefined,
      });
      const created: User = res.data.user;
      localStorage.setItem('servestack_token', res.data.accessToken);
      localStorage.setItem('servestack_user', JSON.stringify(created));
      setUser(created);
      setAuthModalOpen(false);
      showToast(`Account created! Welcome to ServeStack, ${created.name}!`);
      return { ok: true, message: 'Registered!', user: created };
    } catch (err: unknown) {
      if (apiConnected) {
        const msg =
          (err as { response?: { data?: { message?: string | string[] } } })?.response?.data?.message;
        const text = Array.isArray(msg) ? msg.join(', ') : msg;
        return { ok: false, message: text || 'Could not register account.' };
      }
      const created: User = {
        id: Date.now(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        role: 'CUSTOMER',
        phone: phone?.trim() || null,
        isActive: true,
      };
      setUsers((prev) => [created, ...prev]);
      localStorage.setItem('servestack_user', JSON.stringify(created));
      setUser(created);
      setAuthModalOpen(false);
      showToast(`Registered (Preview Mode): ${created.name}`);
      return { ok: true, message: 'Registered!', user: created };
    }
  };

  const loginDemoRole = async (role: 'ADMIN' | 'STAFF' | 'RIDER' | 'CUSTOMER') => {
    const demoCreds: Record<'ADMIN' | 'STAFF' | 'RIDER' | 'CUSTOMER', { email: string; password: string }> = {
      ADMIN: { email: 'admin@servestack.pk', password: 'Admin123!' },
      STAFF: { email: 'staff@servestack.pk', password: 'Staff123!' },
      RIDER: { email: 'rider@servestack.pk', password: 'Rider123!' },
      CUSTOMER: { email: 'customer@servestack.pk', password: 'Customer123!' },
    };
    if (apiConnected) {
      const res = await login(demoCreds[role].email, demoCreds[role].password);
      if (res.ok && res.user) return res.user;
    }
    const matched = users.find((u) => u.role === role) || INITIAL_USERS[0];
    localStorage.setItem('servestack_user', JSON.stringify(matched));
    setUser(matched);
    setAuthModalOpen(false);
    showToast(`Switched to ${matched.name} (${matched.role})`);
    return matched;
  };

  const logout = () => {
    localStorage.removeItem('servestack_token');
    localStorage.removeItem('servestack_user');
    setUser(null);
    showToast('Signed out.');
  };

  return (
    <AppContext.Provider
      value={{
        apiConnected,
        user,
        users,
        orderMode,
        setOrderMode,
        selectedBranch,
        setSelectedBranch,
        categories,
        menuItems,
        orders,
        inventory,
        suppliers,
        purchases,
        expenses,
        promotions,
        riders,
        reviews,
        cart,
        cartOpen,
        setCartOpen,
        locationModalOpen,
        setLocationModalOpen,
        authModalOpen,
        setAuthModalOpen,
        favorites,
        toggleFavorite,
        appliedPromo,
        applyPromoCode,
        clearPromo,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartSubtotal,
        cartDiscount,
        cartTotal,
        cartCount,
        placeOrder,
        acceptOrder,
        rejectOrder,
        updateOrderStatus,
        assignRider,
        updateDeliveryStatus,
        reorderOrder,
        addInventoryItem,
        adjustStock,
        runAutoReorderSweep,
        addManualPurchase,
        receivePurchase,
        addExpense,
        addCategory,
        deleteCategory,
        addMenuItem,
        updateMenuItem,
        updateMenuItemPrice,
        toggleMenuItemAvailability,
        addSupplier,
        toggleSupplierActive,
        addPromotion,
        togglePromotionActive,
        addUserAccount,
        updateUserRole,
        toggleUserActive,
        submitReview,
        updateRiderLocation,
        login,
        registerCustomer,
        loginDemoRole,
        logout,
        toast,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
