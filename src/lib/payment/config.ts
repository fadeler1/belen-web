const DEFAULT_PAYMENT_API_URL =
  "https://payment-service-flame-kappa.vercel.app";

export function getPaymentApiUrl(): string {
  const baseUrl =
    process.env.NEXT_PUBLIC_PAYMENT_API_URL ?? DEFAULT_PAYMENT_API_URL;
  return baseUrl.replace(/\/$/, "");
}

/** Interruptor del pago online; mientras sea `false` el checkout muestra "pronto disponible". */
export const PAYMENTS_ENABLED =
  process.env.NEXT_PUBLIC_PAYMENTS_ENABLED === "true";

/** Prefijo local para evitar CORS (proxy Next → payment-service) */
export const PAYMENT_BROWSER_API_PREFIX = "/api/payment";

export const PAYMENT_STORAGE_KEYS = {
  buyOrder: "paymentBuyOrder",
  token: "paymentToken",
  amount: "paymentAmount",
  cartRotatedForOrder: "paymentCartRotatedForOrder",
} as const;
