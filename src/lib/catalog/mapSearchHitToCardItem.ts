import { buildProductPath } from "./buildProductPath";
import { resolveProductPrices } from "./formatProduct";
import type { ProductCollectionItem, ProductSearchHit } from "./types";

/** Adapta un hit de search al shape de card del storefront. */
export function mapSearchHitToCardItem(
  hit: ProductSearchHit
): ProductCollectionItem {
  const prices = resolveProductPrices(hit);
  const sku = (typeof hit.sku === "string" ? hit.sku : "").trim();
  const images = Array.isArray(hit.images) ? hit.images : [];
  const firstImage = images[0] as { url?: string } | undefined;

  return {
    productId: hit._id,
    sku,
    name: hit.name,
    order: 0,
    slug: typeof hit.slug === "string" ? hit.slug : undefined,
    imageUrl: firstImage?.url,
    brand:
      (typeof hit.laboratoryName === "string" && hit.laboratoryName) ||
      (typeof hit.brandName === "string" && hit.brandName) ||
      (typeof hit.brand === "string" && hit.brand) ||
      undefined,
    category: hit.bioequivalent
      ? "Bioequivalente"
      : typeof hit.categoryName === "string"
        ? hit.categoryName
        : undefined,
    categoryTone: hit.bioequivalent ? "bioequivalente" : "default",
    bioequivalent: Boolean(hit.bioequivalent),
    price: prices.current,
    listPrice: prices.previous ?? hit.listPrice ?? null,
    offerPrice: hit.offerPrice ?? null,
    discountPercent: prices.discountPercent,
    href: sku ? buildProductPath(sku, typeof hit.slug === "string" ? hit.slug : undefined) : undefined,
  };
}
