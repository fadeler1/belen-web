import { ORDER_STORAGE_KEYS } from "./config";
import type { OrderDraft, OmsOrder } from "./types";

function writeDraftEverywhere(draft: OrderDraft): void {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(draft);
  try {
    sessionStorage.setItem(ORDER_STORAGE_KEYS.draft, raw);
    sessionStorage.setItem(`${ORDER_STORAGE_KEYS.draft}:${draft.buyOrder}`, raw);
  } catch {
    // ignore quota
  }
  try {
    localStorage.setItem(ORDER_STORAGE_KEYS.draft, raw);
    localStorage.setItem(`${ORDER_STORAGE_KEYS.draft}:${draft.buyOrder}`, raw);
  } catch {
    // ignore quota
  }
}

function parseDraft(raw: string | null): OrderDraft | null {
  if (!raw) return null;
  try {
    const draft = JSON.parse(raw) as OrderDraft;
    if (!draft?.items?.length) return null;
    return draft;
  } catch {
    return null;
  }
}

export function saveOrderDraft(draft: OrderDraft): void {
  writeDraftEverywhere(draft);
}

export function readOrderDraft(buyOrder?: string | null): OrderDraft | null {
  if (typeof window === "undefined") return null;

  const keys: string[] = [];
  if (buyOrder) {
    keys.push(`${ORDER_STORAGE_KEYS.draft}:${buyOrder}`);
  }
  keys.push(ORDER_STORAGE_KEYS.draft);

  for (const key of keys) {
    const fromSession = parseDraft(sessionStorage.getItem(key));
    if (fromSession) return fromSession;
    const fromLocal = parseDraft(localStorage.getItem(key));
    if (fromLocal) return fromLocal;
  }
  return null;
}

export function clearOrderDraft(buyOrder?: string | null): void {
  if (typeof window === "undefined") return;
  const keys: string[] = [ORDER_STORAGE_KEYS.draft];
  if (buyOrder) keys.push(`${ORDER_STORAGE_KEYS.draft}:${buyOrder}`);
  for (const key of keys) {
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
  }
}

export function saveCreatedOrder(order: OmsOrder): void {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(order);
  sessionStorage.setItem(ORDER_STORAGE_KEYS.created, raw);
  localStorage.setItem(ORDER_STORAGE_KEYS.created, raw);
  if (order.orderNumber) {
    localStorage.setItem(
      `${ORDER_STORAGE_KEYS.created}:${order.orderNumber}`,
      raw
    );
  }
}

export function readCreatedOrder(): OmsOrder | null {
  if (typeof window === "undefined") return null;
  try {
    const raw =
      sessionStorage.getItem(ORDER_STORAGE_KEYS.created) ||
      localStorage.getItem(ORDER_STORAGE_KEYS.created);
    if (!raw) return null;
    return JSON.parse(raw) as OmsOrder;
  } catch {
    return null;
  }
}

export async function submitOrderFromDraft(
  draft: OrderDraft
): Promise<OmsOrder> {
  const response = await fetch("/api/orders", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ draft }),
    cache: "no-store",
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      (payload as { message?: string | string[] })?.message ??
      "No se pudo registrar el pedido en OMS";
    throw new Error(Array.isArray(message) ? message.join(" ") : String(message));
  }

  return payload as OmsOrder;
}
