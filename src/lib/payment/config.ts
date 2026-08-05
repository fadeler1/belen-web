const DEFAULT_PAYMENT_API_URL =
  "https://payment-service-flame-kappa.vercel.app";

export function getPaymentApiUrl(): string {
  const baseUrl =
    process.env.NEXT_PUBLIC_PAYMENT_API_URL ?? DEFAULT_PAYMENT_API_URL;
  return baseUrl.replace(/\/$/, "");
}

/** Prefijo local para evitar CORS (proxy Next → payment-service) */
export const PAYMENT_BROWSER_API_PREFIX = "/api/payment";

export const PAYMENT_STORAGE_KEYS = {
  buyOrder: "paymentBuyOrder",
  token: "paymentToken",
  amount: "paymentAmount",
  cartRotatedForOrder: "paymentCartRotatedForOrder",
} as const;
