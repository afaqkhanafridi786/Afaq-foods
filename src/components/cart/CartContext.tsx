"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

const STORAGE_KEY = "afaq_foods_cart_v1";
const CART_CHANGE_EVENT = "afaq-cart-change";

export interface CartAddOnItem {
  id: string;
  name: string;
  pricePaisa: number;
}

export interface CartItem {
  lineKey: string;
  productId: string;
  addOnIds: string[];
  quantity: number;
  cachedName: string;
  cachedSlug: string;
  cachedImageUrl: string;
  cachedUnitPricePaisa: number;
  cachedAddOns: CartAddOnItem[];
}

export function buildCartLineKey(productId: string, addOnIds: string[]): string {
  const sorted = [...addOnIds].sort();
  return `${productId}::${sorted.join(",")}`;
}

const EMPTY_CART: CartItem[] = [];
let cachedRaw: string | null = null;
let cachedSnapshot: CartItem[] = EMPTY_CART;

function getCartSnapshot(): CartItem[] {
  if (typeof window === "undefined") return EMPTY_CART;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) {
      return cachedSnapshot;
    }
    cachedRaw = raw;
    if (!raw) {
      cachedSnapshot = EMPTY_CART;
      return cachedSnapshot;
    }
    const parsed = JSON.parse(raw);
    cachedSnapshot = Array.isArray(parsed) ? parsed : EMPTY_CART;
    return cachedSnapshot;
  } catch {
    return EMPTY_CART;
  }
}

function getServerSnapshot(): CartItem[] {
  return EMPTY_CART;
}

function subscribeCart(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handler = () => callback();
  window.addEventListener("storage", handler);
  window.addEventListener(CART_CHANGE_EVENT, handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener(CART_CHANGE_EVENT, handler);
  };
}

function writeCartStorage(nextItems: CartItem[]) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(nextItems);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedSnapshot = nextItems;
    window.dispatchEvent(new Event(CART_CHANGE_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

interface CartContextValue {
  items: CartItem[];
  totalQuantity: number;
  subtotalPaisa: number;
  isHydrated: boolean;
  addItem: (item: Omit<CartItem, "lineKey">) => void;
  updateQuantity: (lineKey: string, quantity: number) => void;
  removeItem: (lineKey: string) => void;
  clearCart: () => void;
  syncItems: (items: CartItem[]) => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribeCart, getCartSnapshot, getServerSnapshot);
  const isHydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  const addItem = useCallback((incoming: Omit<CartItem, "lineKey">) => {
    const current = getCartSnapshot();
    const sortedAddOnIds = [...incoming.addOnIds].sort();
    const lineKey = buildCartLineKey(incoming.productId, sortedAddOnIds);
    const qtyToAdd = Math.max(1, Math.min(50, Math.round(incoming.quantity)));

    const existingIndex = current.findIndex((item) => item.lineKey === lineKey);
    if (existingIndex === -1) {
      writeCartStorage([
        ...current,
        {
          ...incoming,
          addOnIds: sortedAddOnIds,
          lineKey,
          quantity: qtyToAdd,
        },
      ]);
      return;
    }

    writeCartStorage(
      current.map((item, idx) =>
        idx === existingIndex
          ? {
              ...item,
              quantity: Math.min(50, item.quantity + qtyToAdd),
              cachedName: incoming.cachedName,
              cachedImageUrl: incoming.cachedImageUrl,
              cachedUnitPricePaisa: incoming.cachedUnitPricePaisa,
              cachedAddOns: incoming.cachedAddOns,
            }
          : item
      )
    );
  }, []);

  const updateQuantity = useCallback((lineKey: string, quantity: number) => {
    const current = getCartSnapshot();
    const clamped = Math.round(quantity);
    if (clamped <= 0) {
      writeCartStorage(current.filter((item) => item.lineKey !== lineKey));
      return;
    }
    writeCartStorage(
      current.map((item) =>
        item.lineKey === lineKey ? { ...item, quantity: Math.min(50, clamped) } : item
      )
    );
  }, []);

  const removeItem = useCallback((lineKey: string) => {
    const current = getCartSnapshot();
    writeCartStorage(current.filter((item) => item.lineKey !== lineKey));
  }, []);

  const clearCart = useCallback(() => {
    writeCartStorage([]);
  }, []);

  const syncItems = useCallback((nextItems: CartItem[]) => {
    writeCartStorage(nextItems);
  }, []);

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotalPaisa = useMemo(
    () =>
      items.reduce((sum, item) => {
        const addOnsSum = item.cachedAddOns.reduce((aSum, a) => aSum + a.pricePaisa, 0);
        return sum + item.quantity * (item.cachedUnitPricePaisa + addOnsSum);
      }, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalQuantity,
      subtotalPaisa,
      isHydrated,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      syncItems,
    }),
    [items, totalQuantity, subtotalPaisa, isHydrated, addItem, updateQuantity, removeItem, clearCart, syncItems]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
