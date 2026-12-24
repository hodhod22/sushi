import { cartLineTotal } from "./cart";
import { cartDiet, filterByDiet, isDrinkProduct } from "./diet";
import type { CartItem, Product } from "./types";

export const SURPLUS_MIN_SUBTOTAL = 500;
export const SURPLUS_NOTICE_MIN_SUBTOTAL = 300;
export const SURPLUS_NOTICE_MIN_VALUE = 200;

export function cartSubtotal(items: CartItem[], products: Product[]) {
  return items.reduce((sum, item) => {
    const product = products.find((entry) => entry.id === item.productId);
    return sum + (product ? cartLineTotal(product, item) : 0);
  }, 0);
}

export function surplusGiftEligible(subtotal: number) {
  return subtotal > SURPLUS_MIN_SUBTOTAL;
}

export function surplusNoticeEligible(subtotal: number, offers: Product[]) {
  return (
    subtotal > SURPLUS_NOTICE_MIN_SUBTOTAL &&
    subtotal <= SURPLUS_MIN_SUBTOTAL &&
    offers.some((product) => product.price > SURPLUS_NOTICE_MIN_VALUE)
  );
}

export function surplusStockOf(product: Product) {
  return Math.max(0, Math.floor(product.surplusStock || 0));
}

export function isSurplusFood(product: Product) {
  return !isDrinkProduct(product);
}

export function availableSurplus(products: Product[], cartItems: CartItem[] = []) {
  const diet = cartDiet(cartItems, products);
  return filterByDiet(
    products.filter((product) => isSurplusFood(product) && surplusStockOf(product) > 0),
    diet,
  );
}

export function reserveSurplus(products: Product[], productId: string) {
  const product = products.find((entry) => entry.id === productId);
  if (!product || !isSurplusFood(product) || surplusStockOf(product) < 1) {
    return false;
  }
  product.surplusStock = surplusStockOf(product) - 1;
  return true;
}

export function restoreSurplus(products: Product[], productId: string | null | undefined) {
  if (!productId) return;
  const product = products.find((entry) => entry.id === productId);
  if (!product) return;
  product.surplusStock = surplusStockOf(product) + 1;
}
