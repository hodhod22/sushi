"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { dictionaries, type Dictionary } from "@/lib/i18n";
import type { CartItem, Locale } from "@/lib/types";

type LocaleContextValue = {
  locale: Locale;
  dict: Dictionary;
  toggleLocale: () => void;
};

type CartContextValue = {
  items: CartItem[];
  count: number;
  hydrated: boolean;
  add: (productId: string) => void;
  setQty: (productId: string, quantity: number) => void;
  clear: () => void;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);
const CartContext = createContext<CartContextValue | null>(null);

export function Providers({
  children,
  initialLocale = "sv",
}: {
  children: React.ReactNode;
  initialLocale?: Locale;
}) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const storedCart = window.localStorage.getItem("koyo_cart");
    if (storedCart) {
      try {
        setItems(JSON.parse(storedCart) as CartItem[]);
      } catch {
        setItems([]);
      }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem("koyo_locale", locale);
    document.cookie = `koyo_locale=${locale}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = locale;
  }, [locale, ready]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem("koyo_cart", JSON.stringify(items));
  }, [items, ready]);

  const toggleLocale = useCallback(() => {
    setLocale((current) => (current === "sv" ? "en" : "sv"));
  }, []);

  const add = useCallback((productId: string) => {
    setItems((current) => {
      const existing = current.find((item) => item.productId === productId);
      if (existing) {
        return current.map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...current, { productId, quantity: 1 }];
    });
  }, []);

  const setQty = useCallback((productId: string, quantity: number) => {
    setItems((current) => {
      if (quantity <= 0) return current.filter((item) => item.productId !== productId);
      return current.map((item) =>
        item.productId === productId ? { ...item, quantity } : item,
      );
    });
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const localeValue = useMemo(
    () => ({ locale, dict: dictionaries[locale], toggleLocale }),
    [locale, toggleLocale],
  );

  const cartValue = useMemo(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      hydrated: ready,
      add,
      setQty,
      clear,
    }),
    [items, add, setQty, clear],
  );

  return (
    <LocaleContext.Provider value={localeValue}>
      <CartContext.Provider value={cartValue}>{children}</CartContext.Provider>
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const value = useContext(LocaleContext);
  if (!value) throw new Error("Locale missing");
  return value;
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("Cart missing");
  return value;
}
