import type { Metadata } from "next";
import HomePageView from "@/components/pages/HomePageView";
import {
  CatalogApiError,
  getCatalogService,
  mapSearchHitToCardItem,
  type ProductCollectionItem,
} from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Belén Express - Bienvenidos",
};

const HOME_OFFERS_LIMIT = 6;
const HOME_POPULARES_CATEGORY_SLUG = "vitaminas-y-suplementos";
/** Candidatos por categoría para elegir los de mayor descuento (máx. del API: 50). */
const HOME_OFFERS_POOL = 50;

function logCatalogError(scope: string, error: unknown) {
  console.error(
    `[home] ${scope}:`,
    error instanceof CatalogApiError ? error.message : error
  );
}

/** Productos de la categoría, priorizando los de mayor descuento. */
async function loadCategoryOffers(
  categorySlug: string
): Promise<ProductCollectionItem[]> {
  try {
    const result = await getCatalogService().searchProducts({
      categorySlug,
      limit: HOME_OFFERS_POOL,
    });
    const seenNames = new Set<string>();
    return (result.data ?? [])
      .map(mapSearchHitToCardItem)
      .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0))
      .filter((item) => {
        const key = item.name.trim().toLowerCase();
        if (seenNames.has(key)) return false;
        seenNames.add(key);
        return true;
      })
      .slice(0, HOME_OFFERS_LIMIT);
  } catch (error) {
    logCatalogError(`ofertas ${categorySlug}`, error);
    return [];
  }
}

export default async function HomePage() {
  const [popularesItems, naturalItems, beautyItems] = await Promise.all([
    loadCategoryOffers(HOME_POPULARES_CATEGORY_SLUG),
    loadCategoryOffers("naturales"),
    loadCategoryOffers("belleza"),
  ]);

  return (
    <HomePageView
      popularesItems={popularesItems}
      naturalItems={naturalItems}
      beautyItems={beautyItems}
    />
  );
}
