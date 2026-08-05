import { CART_STORAGE_KEYS } from "../config";
import type { CartItemMeta, CartItemMetaMap } from "../types";

export function readCartItemMetaMap(): CartItemMetaMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEYS.itemMeta);
    if (!raw) return {};
    return JSON.parse(raw) as CartItemMetaMap;
  } catch {
    return {};
  }
}

export function saveCartItemMeta(
  productId: string,
  meta: CartItemMeta
): void {
  if (typeof window === "undefined") return;
  const map = readCartItemMetaMap();
  map[productId] = { ...map[productId], ...meta };
  localStorage.setItem(CART_STORAGE_KEYS.itemMeta, JSON.stringify(map));
}

export function getCartItemMeta(productId: string): CartItemMeta | undefined {
  return readCartItemMetaMap()[productId];
}
