import { getOmsApiUrl, isValidEmail } from "./config";
import type { CreateOmsOrderPayload, OmsOrder, OrderDraft } from "./types";

export function draftToOmsPayload(draft: OrderDraft): CreateOmsOrderPayload {
  const isPickup = draft.shippingMethod === "preferente";
  const address = draft.addressText?.trim() || undefined;
  const email = isValidEmail(draft.customerEmail)
    ? draft.customerEmail!.trim()
    : undefined;

  const items = draft.items
    .map((item) => {
      const sku = item.sku?.trim();
      const productId = item.productId?.trim();
      const id = sku || productId;
      if (!id) return null;
      return {
        productId: id,
        quantity: Math.max(1, Number(item.quantity) || 1),
        unitPrice: Math.max(0, Number(item.unitPrice) || 0),
      };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  return {
    channel: "ecommerce",
    customerName: draft.customerName?.trim() || "Cliente web",
    customerEmail: email,
    customerPhone: draft.customerPhone?.trim() || undefined,
    shippingAddress: address
      ? {
          address,
          street: address,
          fullAddress: isPickup ? `Retiro en tienda: ${address}` : address,
        }
      : undefined,
    items,
    discount: Math.max(0, Math.round(draft.discount || 0)),
    shippingCost: Math.max(0, Math.round(draft.shippingCost || 0)),
    tax: 0,
    notes: [
      `Webpay buyOrder=${draft.buyOrder}`,
      draft.cartId ? `cartId=${draft.cartId}` : null,
      draft.paymentMethod ? `pago=${draft.paymentMethod}` : null,
      isPickup ? "retiro_tienda" : "despacho",
      `skus=${draft.items.map((i) => i.sku || i.productId).join(",")}`,
    ]
      .filter(Boolean)
      .join("; "),
    metadata: { source: "ecommerce" },
  };
}

export async function createOmsOrderFromDraft(
  draft: OrderDraft
): Promise<OmsOrder> {
  const payload = draftToOmsPayload(draft);
  if (!payload.items.length) {
    throw new Error(
      "Ningún ítem del carrito tiene productId/SKU válido para OMS"
    );
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
    "Content-Type": "application/json",
    "X-Actor-Email": isValidEmail(draft.customerEmail)
      ? draft.customerEmail!.trim()
      : "ecommerce@farma.cl",
    "X-Actor-Name": "Ecommerce Belén Express",
  };

  const apiKey = process.env.ECOMMERCE_ORDERS_API_KEY?.trim();
  if (apiKey) {
    headers["x-ecommerce-api-key"] = apiKey;
  }

  const targetUrl = `${getOmsApiUrl()}/orders/ecommerce`;
  const response = await fetch(targetUrl, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
    cache: "no-store",
  });

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      (result as { message?: string | string[] })?.message ??
      `Error OMS (${response.status}) al crear pedido`;
    console.error("[createOmsOrderFromDraft]", {
      status: response.status,
      targetUrl,
      items: payload.items,
      result,
    });
    throw new Error(Array.isArray(message) ? message.join(" ") : String(message));
  }

  return result as OmsOrder;
}

export async function fetchMyOmsOrders(email: string): Promise<OmsOrder[]> {
  const normalized = email.trim().toLowerCase();
  if (!isValidEmail(normalized)) {
    throw new Error("Email de cliente inválido");
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  const apiKey = process.env.ECOMMERCE_ORDERS_API_KEY?.trim();
  if (apiKey) {
    headers["x-ecommerce-api-key"] = apiKey;
  }

  const targetUrl = `${getOmsApiUrl()}/orders/ecommerce/mine?email=${encodeURIComponent(normalized)}`;
  const response = await fetch(targetUrl, {
    method: "GET",
    headers,
    cache: "no-store",
  });

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      (result as { message?: string | string[] })?.message ??
      `Error OMS (${response.status}) al listar pedidos`;
    console.error("[fetchMyOmsOrders]", {
      status: response.status,
      targetUrl,
      result,
    });
    throw new Error(Array.isArray(message) ? message.join(" ") : String(message));
  }

  if (Array.isArray(result)) {
    return result as OmsOrder[];
  }

  const nested = (result as { data?: OmsOrder[] })?.data;
  return Array.isArray(nested) ? nested : [];
}
