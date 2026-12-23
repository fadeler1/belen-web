export {
  getCatalogService,
  createCatalogService,
} from "./factories/createCatalogService";
export { CatalogService } from "./services/CatalogService";
export { CatalogApiError } from "./errors";
export {
  getCatalogApiUrl,
  CATALOG_API_PREFIX,
  SITE_URL,
  DEFAULT_PRODUCT_SKU,
  DEMO_PRODUCT_PATH,
  HOME_POPULARES_COLLECTION_SLUG,
  CATEGORY_TREE_REVALIDATE_SECONDS,
} from "./config";
export type {
  CatalogProduct,
  CatalogProductImage,
  CategorySegment,
  CategoryTreeNode,
  ProductCollection,
  ProductCollectionItem,
  ProductSearchHit,
  ProductSearchMeta,
  ProductSearchParams,
  ProductSearchResponse,
  RelatedProductsResponse,
  ProductSearchMode,
  ProductSearchMatchMode,
} from "./types";
export {
  formatClp,
  resolveProductPrices,
  resolveProductPresentation,
  resolveActiveSubstance,
  resolveProductDescription,
} from "./formatProduct";
export { buildProductPath } from "./buildProductPath";
export {
  parseProductDescription,
  toMetaDescription,
  type DescriptionBlock,
} from "./productDescription";
export {
  PRODUCT_IMAGE_PLACEHOLDER,
  resolveProductImageUrl,
  handleProductImageError,
} from "./productImage";
export { mapSearchHitToCardItem } from "./mapSearchHitToCardItem";
export {
  buildBrandFacets,
  filterPhraseSuggestions,
  highlightPhraseMatch,
  CURATED_PHRASE_SUGGESTIONS,
  type BrandFacet,
  type PhraseSuggestion,
} from "./searchSuggest";
export {
  FEATURED_CATEGORIES,
  getFeaturedCategoryBySlug,
  buildCategoryHref,
  normalizeCategorySlug,
  resolveCategoryBrowseHref,
  resolveFeaturedCategoryHref,
  type FeaturedCategory,
} from "./featuredCategories";
export {
  CATEGORIES_INDEX_PATH,
  buildCategoriasHref,
  findCategoryPath,
  resolveCategoryChips,
  resolveCategoryTheme,
  type CategoryTheme,
} from "./categoryTree";
