import type { CartItem, Product } from "./types";

export function cartLineKey(item: CartItem) {
  return `${item.productId}:${item.pieces || ""}`;
}

export function unitPrice(product: Product, pieces?: number) {
  if (product.pieces && product.pieceOptions?.length && pieces) {
    return Math.round((product.price * pieces) / product.pieces);
  }
  return product.price;
}

export function cartLineTotal(product: Product, item: CartItem) {
  return unitPrice(product, item.pieces) * item.quantity;
}
