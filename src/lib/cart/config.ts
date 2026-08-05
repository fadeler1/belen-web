const DEFAULT_CART_API_URL =
  "https://servicio-de-carrito-ms-rho.vercel.app";

export function getCartApiUrl(): string {
  const baseUrl =
    process.env.NEXT_PUBLIC_CART_API_URL ?? DEFAULT_CART_API_URL;
  return baseUrl.replace(/\/$/, "");
}

/** Prefijo local para evitar CORS (proxy Next → cart-service) */
export const CART_BROWSER_API_PREFIX = "/api/cart";

export const CART_STORAGE_KEYS = {
  guestJwt: "guestJwt",
  cartId: "cartId",
  itemMeta: "cartItemMeta",
} as const;

export const CART_EVENTS = {
  changed: "belen:cart-changed",
  open: "belen:open-cart",
} as const;
