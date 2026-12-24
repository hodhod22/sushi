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
  surplusProductId: string;
  add: (productId: string, pieces?: number) => void;
  setQty: (productId: string, quantity: number, pieces?: number) => void;
  favorites: string[];
  toggleFavorite: (productId: string) => void;
  setSurplusProductId: (productId: string) => void;
  replace: (items: CartItem[]) => void;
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
  const [surplusProductId, setSurplusProductIdState] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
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
    setSurplusProductIdState(window.localStorage.getItem("koyo_surplus") || "");
    try {
      setFavorites(JSON.parse(window.localStorage.getItem("koyo_favorites") || "[]") as string[]);
    } catch {
      setFavorites([]);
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
    if (surplusProductId) window.localStorage.setItem("koyo_surplus", surplusProductId);
    else window.localStorage.removeItem("koyo_surplus");
    window.localStorage.setItem("koyo_favorites", JSON.stringify(favorites));
  }, [items, surplusProductId, favorites, ready]);

  const toggleLocale = useCallback(() => {
    setLocale((current) => (current === "sv" ? "en" : "sv"));
  }, []);

  const add = useCallback((productId: string, pieces?: number) => {
    setItems((current) => {
      const existing = current.find(
        (item) => item.productId === productId && (item.pieces || 0) === (pieces || 0),
      );
      if (existing) {
        return current.map((item) =>
          item.productId === productId && (item.pieces || 0) === (pieces || 0)
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }
      return [...current, pieces ? { productId, quantity: 1, pieces } : { productId, quantity: 1 }];
    });
  }, []);

  const setQty = useCallback((productId: string, quantity: number, pieces?: number) => {
    setItems((current) => {
      const match = (item: CartItem) =>
        item.productId === productId && (item.pieces || 0) === (pieces || 0);
      if (quantity <= 0) return current.filter((item) => !match(item));
      return current.map((item) => (match(item) ? { ...item, quantity } : item));
    });
  }, []);

  const toggleFavorite = useCallback((productId: string) => {
    setFavorites((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );
  }, []);

  const setSurplusProductId = useCallback((productId: string) => {
    setSurplusProductIdState(productId);
  }, []);
  const clear = useCallback(() => {
    setItems([]);
    setSurplusProductIdState("");
  }, []);
  const replace = useCallback((next: CartItem[]) => setItems(next), []);

  const localeValue = useMemo(
    () => ({ locale, dict: dictionaries[locale], toggleLocale }),
    [locale, toggleLocale],
  );

  const cartValue = useMemo(
    () => ({
      items,
      count: items.reduce((sum, item) => sum + item.quantity, 0),
      hydrated: ready,
      surplusProductId,
      add,
      setQty,
      setSurplusProductId,
      replace,
      clear,
      favorites,
      toggleFavorite,
    }),
    [items, surplusProductId, add, setQty, setSurplusProductId, replace, clear, favorites, toggleFavorite],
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
