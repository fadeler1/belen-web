import { PAYMENT_BROWSER_API_PREFIX } from "./config";
import type {
  CreateWebpayTransactionInput,
  WebpayCommitResponse,
  WebpayCreateResponse,
} from "./types";

export async function createWebpayTransaction(
  input: CreateWebpayTransactionInput
): Promise<WebpayCreateResponse> {
  const response = await fetch(
    `${PAYMENT_BROWSER_API_PREFIX}/webpay-plus/transactions`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(input),
      cache: "no-store",
    }
  );

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      (payload as { message?: string | string[] })?.message ??
      "No se pudo iniciar el pago con Webpay";
    throw new Error(Array.isArray(message) ? message.join(" ") : String(message));
  }

  const data = payload as WebpayCreateResponse;
  if (!data?.token || !data?.url) {
    throw new Error("Respuesta inválida del servicio de pago");
  }
  return data;
}

export async function commitWebpayTransaction(
  token: string
): Promise<WebpayCommitResponse> {
  const response = await fetch(
    `${PAYMENT_BROWSER_API_PREFIX}/webpay-plus/transactions/commit`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token }),
      cache: "no-store",
    }
  );

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      (payload as { message?: string | string[] })?.message ??
      "No se pudo confirmar el pago con Webpay";
    throw new Error(Array.isArray(message) ? message.join(" ") : String(message));
  }

  return payload as WebpayCommitResponse;
}

/** Envía el navegador a Transbank (POST form con token_ws). */
export function redirectToWebpay(url: string, token: string): void {
  const form = document.createElement("form");
  form.method = "POST";
  form.action = url;
  form.style.display = "none";

  const input = document.createElement("input");
  input.type = "hidden";
  input.name = "token_ws";
  input.value = token;
  form.appendChild(input);

  document.body.appendChild(form);
  form.submit();
}

export function parseClpAmount(label: string | null | undefined): number {
  if (!label) return 0;
  const digits = label.replace(/[^\d]/g, "");
  return Number(digits) || 0;
}

/** buyOrder alfanumérico ≤ 26 (requisito Transbank). */
export function buildBuyOrder(prefix = "BE"): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `${prefix}${stamp}${rand}`.slice(0, 26);
}
