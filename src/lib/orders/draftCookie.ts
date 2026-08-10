import type { OrderDraft } from "./types";

export const ORDER_DRAFT_COOKIE = "oms_order_draft";

/** Payload mínimo para caber en cookie (~4KB). */
export type OrderDraftCookiePayload = {
  buyOrder: string;
  cartId?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingMethod: string;
  addressText: string;
  paymentMethod?: string;
  items: Array<{
    productId: string;
    sku?: string;
    name: string;
    quantity: number;
    unitPrice: number;
  }>;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
};

export function toCookiePayload(draft: OrderDraft): OrderDraftCookiePayload {
  return {
    buyOrder: draft.buyOrder,
    cartId: draft.cartId,
    customerName: draft.customerName,
    customerEmail: draft.customerEmail,
    customerPhone: draft.customerPhone,
    shippingMethod: draft.shippingMethod,
    addressText: draft.addressText,
    paymentMethod: draft.paymentMethod,
    items: draft.items.map((item) => ({
      productId: item.productId,
      sku: item.sku,
      name: item.name,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
    })),
    subtotal: draft.subtotal,
    discount: draft.discount,
    shippingCost: draft.shippingCost,
    total: draft.total,
  };
}

export function encodeDraftCookie(draft: OrderDraft): string {
  const json = JSON.stringify(toCookiePayload(draft));
  return Buffer.from(json, "utf8").toString("base64url");
}

export function decodeDraftCookie(value: string | undefined): OrderDraft | null {
  if (!value) return null;
  try {
    const json = Buffer.from(value, "base64url").toString("utf8");
    const data = JSON.parse(json) as OrderDraftCookiePayload;
    if (!data?.buyOrder || !data.items?.length) return null;
    return {
      ...data,
      createdAt: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}
