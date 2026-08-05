export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  name: string;
}

export interface CartResponse {
  cartId: string;
  items: CartItem[];
  total: number;
}

export interface AddCartItemInput {
  productId: string;
  quantity: number;
  price: number;
  name: string;
  /** Metadatos locales para UI (el API no los guarda) */
  imageUrl?: string;
  sku?: string;
  slug?: string;
}

export interface UpdateCartItemInput {
  productId: string;
  quantity: number;
}

export interface CartItemMeta {
  imageUrl?: string;
  sku?: string;
  slug?: string;
}

export type CartItemMetaMap = Record<string, CartItemMeta>;
