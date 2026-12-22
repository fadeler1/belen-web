import type { SyntheticEvent } from "react";

export const PRODUCT_IMAGE_PLACEHOLDER = "/static/images/imagen-proximamente.png";

export function resolveProductImageUrl(url?: string | null): string {
  return url?.trim() || PRODUCT_IMAGE_PLACEHOLDER;
}

/** Cambia a la imagen por defecto si la URL del producto no carga. */
export function handleProductImageError(
  event: SyntheticEvent<HTMLImageElement>
): void {
  const img = event.currentTarget;
  if (img.src.endsWith(PRODUCT_IMAGE_PLACEHOLDER)) return;
  img.src = PRODUCT_IMAGE_PLACEHOLDER;
}
