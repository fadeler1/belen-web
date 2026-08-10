const DEFAULT_OMS_API_URL =
  "https://product-catalog-service-ten.vercel.app/api/v1";

export function getOmsApiUrl(): string {
  const base =
    process.env.OMS_API_URL ??
    process.env.NEXT_PUBLIC_OMS_API_URL ??
    DEFAULT_OMS_API_URL;
  return base.replace(/\/$/, "");
}

export const ORDER_STORAGE_KEYS = {
  draft: "checkoutOrderDraft",
  created: "checkoutOrderCreated",
} as const;

export function isValidEmail(value: string | undefined | null): boolean {
  if (!value?.trim()) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
