export function buildProductPath(sku: string, slug?: string | null): string {
  const safeSku = encodeURIComponent(sku.trim());
  const safeSlug = (slug?.trim() || sku.trim())
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `/producto/${safeSku}/${encodeURIComponent(safeSlug || safeSku)}`;
}
