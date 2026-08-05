import { CART_BROWSER_API_PREFIX, getCartApiUrl } from "../config";
import { CartApiError, parseCartErrorMessage } from "../errors";
import type { ICartApi } from "../ports/ICartApi";
import type {
  AddCartItemInput,
  CartResponse,
  UpdateCartItemInput,
} from "../types";

function resolveBaseUrl(): string {
  // En browser usamos proxy same-origin para evitar CORS.
  if (typeof window !== "undefined") {
    return CART_BROWSER_API_PREFIX;
  }
  return getCartApiUrl();
}

export class HttpCartApi implements ICartApi {
  constructor(private readonly baseUrl: string = resolveBaseUrl()) {}

  getCart(accessToken: string): Promise<CartResponse> {
    return this.request<CartResponse>("/cart", accessToken, { method: "GET" });
  }

  getCartById(accessToken: string, cartId: string): Promise<CartResponse> {
    return this.request<CartResponse>(
      `/cart/${encodeURIComponent(cartId)}`,
      accessToken,
      { method: "GET" }
    );
  }

  addItem(
    accessToken: string,
    cartId: string,
    item: AddCartItemInput
  ): Promise<CartResponse> {
    return this.request<CartResponse>(
      `/cart/${encodeURIComponent(cartId)}/items`,
      accessToken,
      {
        method: "POST",
        body: JSON.stringify({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
          name: item.name,
        }),
      }
    );
  }

  updateItem(
    accessToken: string,
    cartId: string,
    item: UpdateCartItemInput
  ): Promise<CartResponse> {
    return this.request<CartResponse>(
      `/cart/${encodeURIComponent(cartId)}/items`,
      accessToken,
      {
        method: "PUT",
        body: JSON.stringify({
          productId: item.productId,
          quantity: item.quantity,
        }),
      }
    );
  }

  removeItem(
    accessToken: string,
    cartId: string,
    productId: string
  ): Promise<CartResponse> {
    return this.request<CartResponse>(
      `/cart/${encodeURIComponent(cartId)}/items/${encodeURIComponent(productId)}`,
      accessToken,
      { method: "DELETE" }
    );
  }

  mergeGuestCart(
    accessToken: string,
    guestSessionId: string
  ): Promise<CartResponse> {
    return this.request<CartResponse>("/cart/merge", accessToken, {
      method: "POST",
      body: JSON.stringify({ guestSessionId }),
    });
  }

  completeCart(accessToken: string, cartId: string): Promise<CartResponse> {
    return this.request<CartResponse>(
      `/cart/${encodeURIComponent(cartId)}/complete`,
      accessToken,
      { method: "POST" }
    );
  }

  private async request<T>(
    path: string,
    accessToken: string,
    init: RequestInit
  ): Promise<T> {
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
        ...(init.headers ?? {}),
      },
      cache: "no-store",
    });

    const payload = await this.parseJson(response);

    if (!response.ok) {
      throw new CartApiError(
        parseCartErrorMessage(payload, response.status),
        response.status
      );
    }

    return payload as T;
  }

  private async parseJson(response: Response): Promise<unknown> {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
}
