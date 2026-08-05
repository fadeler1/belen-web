"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AUTH_EVENTS, AUTH_STORAGE_KEYS } from "@/lib/auth";
import {
  CART_EVENTS,
  getCartItemMeta,
  getCartService,
  type AddCartItemInput,
  type CartItem,
  type CartResponse,
} from "@/lib/cart";
import { formatClp } from "@/lib/catalog";

export interface CartLine extends CartItem {
  imageUrl?: string;
  sku?: string;
  slug?: string;
  lineTotal: number;
  priceLabel: string;
  lineTotalLabel: string;
}

interface CartContextValue {
  cart: CartResponse | null;
  lines: CartLine[];
  itemCount: number;
  totalLabel: string;
  isReady: boolean;
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  addItem: (input: AddCartItemInput) => Promise<CartResponse>;
  updateQty: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  completeAfterCheckout: () => Promise<void>;
  openDrawer: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function enrichLines(cart: CartResponse | null): CartLine[] {
  if (!cart) return [];
  return cart.items.map((item) => {
    const meta = getCartItemMeta(item.productId);
    const lineTotal = item.price * item.quantity;
    return {
      ...item,
      imageUrl: meta?.imageUrl,
      sku: meta?.sku,
      slug: meta?.slug,
      lineTotal,
      priceLabel: formatClp(item.price) ?? "$0",
      lineTotalLabel: formatClp(lineTotal) ?? "$0",
    };
  });
}

export function CartProvider({ children }: { children: ReactNode }) {
  const cartService = useMemo(() => getCartService(), []);
  const [cart, setCart] = useState<CartResponse | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const applyCart = useCallback((next: CartResponse | null) => {
    setCart(next);
  }, []);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const next = await cartService.getCart();
      applyCart(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar el carrito");
    } finally {
      setIsLoading(false);
      setIsReady(true);
    }
  }, [applyCart, cartService]);

  useEffect(() => {
    void refresh();

    const onAuthChanged = () => {
      void (async () => {
        setIsLoading(true);
        setError(null);
        try {
          const hasSession = Boolean(
            typeof window !== "undefined" &&
              localStorage.getItem(AUTH_STORAGE_KEYS.accessToken)
          );

          if (!hasSession) {
            // Logout: vaciar UI y empezar carrito guest limpio
            const next = await cartService.resetAfterLogout();
            applyCart(next);
            return;
          }

          // Login: recuperar carrito del usuario (merge guest si aplica)
          const next = await cartService.syncAfterLogin();
          applyCart(next);
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "No se pudo sincronizar el carrito"
          );
          if (!localStorage.getItem(AUTH_STORAGE_KEYS.accessToken)) {
            applyCart({ cartId: "", items: [], total: 0 });
          }
        } finally {
          setIsLoading(false);
          setIsReady(true);
        }
      })();
    };

    const onCartChanged = (event: Event) => {
      const detail = (event as CustomEvent<CartResponse>).detail;
      if (detail && typeof detail === "object" && "items" in detail) {
        applyCart(detail);
      }
    };

    window.addEventListener(AUTH_EVENTS.changed, onAuthChanged);
    window.addEventListener(CART_EVENTS.changed, onCartChanged);
    return () => {
      window.removeEventListener(AUTH_EVENTS.changed, onAuthChanged);
      window.removeEventListener(CART_EVENTS.changed, onCartChanged);
    };
  }, [applyCart, cartService, refresh]);

  const addItem = useCallback(
    async (input: AddCartItemInput) => {
      setIsLoading(true);
      setError(null);
      try {
        const next = await cartService.addItem(input);
        applyCart(next);
        return next;
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "No se pudo agregar el producto";
        setError(message);
        // No re-lanzar: la UI muestra el error sin romper Next overlay
        throw new Error(message);
      } finally {
        setIsLoading(false);
      }
    },
    [applyCart, cartService]
  );

  const updateQty = useCallback(
    async (productId: string, quantity: number) => {
      if (quantity < 1) {
        await cartService.removeItem(productId).then(applyCart);
        return;
      }
      const next = await cartService.updateItem({ productId, quantity });
      applyCart(next);
    },
    [applyCart, cartService]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      const next = await cartService.removeItem(productId);
      applyCart(next);
    },
    [applyCart, cartService]
  );

  const completeAfterCheckout = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const next = await cartService.completeAfterCheckout();
      applyCart(next);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo reiniciar el carrito tras el pago"
      );
      applyCart({ cartId: "", items: [], total: 0 });
    } finally {
      setIsLoading(false);
      setIsReady(true);
    }
  }, [applyCart, cartService]);

  const openDrawer = useCallback(() => {
    window.dispatchEvent(new CustomEvent(CART_EVENTS.open));
    const shopCart = document.querySelector(".shopCart");
    if (shopCart) {
      shopCart.classList.add("active");
      document.body.style.overflow = "hidden";
    }
  }, []);

  const lines = useMemo(() => enrichLines(cart), [cart]);
  const itemCount = useMemo(
    () => lines.reduce((sum, line) => sum + line.quantity, 0),
    [lines]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      cart,
      lines,
      itemCount,
      totalLabel: formatClp(cart?.total ?? 0) ?? "$0",
      isReady,
      isLoading,
      error,
      refresh,
      addItem,
      updateQty,
      removeItem,
      completeAfterCheckout,
      openDrawer,
    }),
    [
      addItem,
      cart,
      completeAfterCheckout,
      error,
      isLoading,
      isReady,
      itemCount,
      lines,
      openDrawer,
      refresh,
      removeItem,
      updateQty,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart debe usarse dentro de CartProvider");
  }
  return context;
}
