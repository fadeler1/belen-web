import { HttpCartApi } from "../infrastructure/HttpCartApi";
import { CartService } from "../services/CartService";

let cartServiceInstance: CartService | null = null;

export function createCartService(): CartService {
  return new CartService(new HttpCartApi());
}

export function getCartService(): CartService {
  if (!cartServiceInstance) {
    cartServiceInstance = createCartService();
  }
  return cartServiceInstance;
}
