const DEFAULT_CATALOG_API_URL =
  "https://catalog-service-weld.vercel.app";

export function getCatalogApiUrl(): string {
  const baseUrl =
    process.env.NEXT_PUBLIC_CATALOG_API_URL ?? DEFAULT_CATALOG_API_URL;
  return baseUrl.replace(/\/$/, "");
}

export const CATALOG_API_PREFIX = "/api/v1";

/** Dominio canónico del storefront (metadataBase, JSON-LD). */
export const SITE_URL = "https://belenexpress.cl";

/** SKU de ejemplo para desarrollo / fallback de la PDP */
export const DEFAULT_PRODUCT_SKU = "800355";

/** Path demo de PDP mientras el listado no trae SKU real */
export const DEMO_PRODUCT_PATH = "/producto/800355/kaph-1-ung-oft-5g-800355";

/** ISR del árbol de categorías (header, /categorias) */
export const CATEGORY_TREE_REVALIDATE_SECONDS = 300;

/** Colección curada del home: Populares de Belén */
export const HOME_POPULARES_COLLECTION_SLUG = "productos-belen";
