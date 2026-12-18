"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import type { CartItem, Product } from "@/lib/schemas";

const STORAGE_KEY = "zinnorraa_cart_v1";
const CART_EVENT = "zinnorraa-cart-updated";
const MAX_ITEM_QTY = 20;

interface CartContextValue {
  items: CartItem[];
  isHydrated: boolean;
  itemCount: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (product: Product, quantity?: number) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  removeItem: (productId: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function parseCartJson(raw: string): CartItem[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (item): item is CartItem =>
        Boolean(item) &&
        typeof item.productId === "string" &&
        typeof item.slug === "string" &&
        typeof item.name === "string" &&
        typeof item.price === "number" &&
        typeof item.image === "string" &&
        typeof item.quantity === "number" &&
        item.quantity > 0
    );
  } catch {
    return [];
  }
}

function readCartSnapshot(): string {
  if (typeof window === "undefined") {
    return "[]";
  }
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function writeCartSnapshot(items: CartItem[]): void {
  if (typeof window === "undefined") {
    return;
  }
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(CART_EVENT));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function subscribeToCart(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CART_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CART_EVENT, callback);
  };
}

function subscribeHydration(): () => void {
  return () => {};
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );

  const rawSnapshot = useSyncExternalStore(
    subscribeToCart,
    readCartSnapshot,
    () => "[]"
  );

  const items = useMemo(() => parseCartJson(rawSnapshot), [rawSnapshot]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback((product: Product, quantity = 1) => {
    if (!product.inStock || !product.isPublished) {
      return;
    }
    const safeQty = Math.max(1, Math.min(MAX_ITEM_QTY, Math.floor(quantity)));
    const current = parseCartJson(readCartSnapshot());
    const existingIndex = current.findIndex(
      (item) => item.productId === product.id
    );

    const next =
      existingIndex >= 0
        ? current.map((item, idx) =>
            idx === existingIndex
              ? {
                  ...item,
                  name: product.name,
                  price: product.price,
                  image: product.images[0] ?? item.image,
                  quantity: Math.min(MAX_ITEM_QTY, item.quantity + safeQty),
                }
              : item
          )
        : [
            ...current,
            {
              productId: product.id,
              slug: product.slug,
              name: product.name,
              price: product.price,
              image: product.images[0] ?? "",
              category: product.category,
              quantity: safeQty,
            },
          ];

    writeCartSnapshot(next);
    setIsDrawerOpen(true);
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    const current = parseCartJson(readCartSnapshot());
    if (quantity <= 0) {
      writeCartSnapshot(
        current.filter((item) => item.productId !== productId)
      );
      return;
    }
    const safeQty = Math.min(MAX_ITEM_QTY, Math.floor(quantity));
    writeCartSnapshot(
      current.map((item) =>
        item.productId === productId ? { ...item, quantity: safeQty } : item
      )
    );
  }, []);

  const removeItem = useCallback((productId: string) => {
    const current = parseCartJson(readCartSnapshot());
    writeCartSnapshot(current.filter((item) => item.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    writeCartSnapshot([]);
  }, []);

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      isHydrated,
      itemCount,
      subtotal,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      isHydrated,
      itemCount,
      subtotal,
      isDrawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
