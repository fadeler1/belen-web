import { AUTH_STORAGE_KEYS } from "@/lib/auth/config";
import { CART_EVENTS, CART_STORAGE_KEYS } from "../config";
import type { ICartApi } from "../ports/ICartApi";
import type {
  AddCartItemInput,
  CartResponse,
  UpdateCartItemInput,
} from "../types";
import {
  clearGuestCartAuth,
  clearLocalCartIdentity,
  peekGuestSessionId,
  resolveCartAccessToken,
} from "../infrastructure/CartAuthTokenProvider";
import { saveCartItemMeta } from "../infrastructure/cartItemMetaStorage";

const EMPTY_CART: CartResponse = { cartId: "", items: [], total: 0 };

export class CartService {
  constructor(private readonly api: ICartApi) {}

  async getCart(): Promise<CartResponse> {
    const { token } = await resolveCartAccessToken();
    const cart = await this.api.getCart(token);
    localStorage.setItem(CART_STORAGE_KEYS.cartId, cart.cartId);
    this.emitChanged(cart);
    return cart;
  }

  async addItem(input: AddCartItemInput): Promise<CartResponse> {
    const { token } = await resolveCartAccessToken();
    const cartId = await this.ensureCartId(token);
    const cart = await this.api.addItem(token, cartId, input);

    saveCartItemMeta(input.productId, {
      imageUrl: input.imageUrl,
      sku: input.sku,
      slug: input.slug,
    });

    localStorage.setItem(CART_STORAGE_KEYS.cartId, cart.cartId);
    this.emitChanged(cart);
    return cart;
  }

  async updateItem(input: UpdateCartItemInput): Promise<CartResponse> {
    const { token } = await resolveCartAccessToken();
    const cartId = await this.ensureCartId(token);
    const cart = await this.api.updateItem(token, cartId, input);
    localStorage.setItem(CART_STORAGE_KEYS.cartId, cart.cartId);
    this.emitChanged(cart);
    return cart;
  }

  async removeItem(productId: string): Promise<CartResponse> {
    const { token } = await resolveCartAccessToken();
    const cartId = await this.ensureCartId(token);
    const cart = await this.api.removeItem(token, cartId, productId);
    localStorage.setItem(CART_STORAGE_KEYS.cartId, cart.cartId);
    this.emitChanged(cart);
    return cart;
  }

  /**
   * Logout: limpia UI/identidad local. El carrito del usuario permanece en el servidor.
   * Luego abre un carrito guest vacío.
   */
  async resetAfterLogout(): Promise<CartResponse> {
    clearLocalCartIdentity();
    this.emitChanged(EMPTY_CART);
    try {
      return await this.getCart();
    } catch {
      return EMPTY_CART;
    }
  }

  /**
   * Login: deja de usar el cartId guest, intenta merge y carga el carrito del usuario.
   */
  async syncAfterLogin(): Promise<CartResponse | null> {
    localStorage.removeItem(CART_STORAGE_KEYS.cartId);
    return this.mergeAfterLogin();
  }

  /**
   * Tras pago exitoso: marca el carrito como completed en el servidor
   * y obtiene/crea uno nuevo vacío para seguir comprando.
   */
  async completeAfterCheckout(cartId?: string | null): Promise<CartResponse> {
    const { token } = await resolveCartAccessToken();
    const id = cartId || localStorage.getItem(CART_STORAGE_KEYS.cartId);

    if (id) {
      try {
        const next = await this.api.completeCart(token, id);
        localStorage.setItem(CART_STORAGE_KEYS.cartId, next.cartId);
        localStorage.removeItem(CART_STORAGE_KEYS.itemMeta);
        this.emitChanged(next);
        return next;
      } catch {
        // Si falla (cart viejo / ya completed), rotar identidad local y pedir uno nuevo
      }
    }

    localStorage.removeItem(CART_STORAGE_KEYS.cartId);
    localStorage.removeItem(CART_STORAGE_KEYS.itemMeta);
    this.emitChanged(EMPTY_CART);
    return this.getCart();
  }

  /**
   * Tras login: fusiona carrito guest del cart-service con el del usuario.
   */
  async mergeAfterLogin(): Promise<CartResponse | null> {
    const guestSessionId = peekGuestSessionId();
    const accessToken = localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);
    if (!accessToken) {
      return null;
    }

    if (!guestSessionId) {
      return this.getCart().catch(() => null);
    }

    try {
      const merged = await this.api.mergeGuestCart(accessToken, guestSessionId);
      clearGuestCartAuth();
      localStorage.setItem(CART_STORAGE_KEYS.cartId, merged.cartId);
      this.emitChanged(merged);
      return merged;
    } catch {
      clearGuestCartAuth();
      return this.getCart().catch(() => null);
    }
  }

  private async ensureCartId(token: string): Promise<string> {
    const cached = localStorage.getItem(CART_STORAGE_KEYS.cartId);
    if (cached) return cached;
    const cart = await this.api.getCart(token);
    localStorage.setItem(CART_STORAGE_KEYS.cartId, cart.cartId);
    return cart.cartId;
  }

  private emitChanged(cart: CartResponse): void {
    if (typeof window === "undefined") return;
    window.dispatchEvent(
      new CustomEvent(CART_EVENTS.changed, { detail: cart })
    );
  }
}
