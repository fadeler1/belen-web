import type {
  AddCartItemInput,
  CartResponse,
  UpdateCartItemInput,
} from "../types";

export interface ICartApi {
  getCart(accessToken: string): Promise<CartResponse>;
  getCartById(accessToken: string, cartId: string): Promise<CartResponse>;
  addItem(
    accessToken: string,
    cartId: string,
    item: AddCartItemInput
  ): Promise<CartResponse>;
  updateItem(
    accessToken: string,
    cartId: string,
    item: UpdateCartItemInput
  ): Promise<CartResponse>;
  removeItem(
    accessToken: string,
    cartId: string,
    productId: string
  ): Promise<CartResponse>;
  mergeGuestCart(
    accessToken: string,
    guestSessionId: string
  ): Promise<CartResponse>;
  completeCart(accessToken: string, cartId: string): Promise<CartResponse>;
}
