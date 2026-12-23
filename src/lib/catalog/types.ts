export interface CatalogProductImage {
  url: string;
  alt?: string;
  _id?: string;
}

export interface CatalogProduct {
  _id: string;
  kind: string;
  sku: string;
  name: string;
  genericName?: string;
  shortDescription?: string;
  longDescription?: string;
  laboratoryId?: string;
  laboratoryName?: string;
  activeSubstances?: string[];
  concentration?: string;
  brand?: string;
  brandId?: string | null;
  brandName?: string | null;
  pharmaceuticalForm?: string;
  presentation?: string;
  contentAmount?: number | null;
  contentUnit?: string;
  saleCondition?: string;
  requiresPrescription?: boolean;
  requiresRetention?: boolean;
  bioequivalent?: boolean;
  ispRegistration?: string;
  categoryId?: string;
  categoryName?: string;
  subcategoryId?: string;
  subcategoryName?: string;
  tags?: string[];
  keywords?: string[];
  images: CatalogProductImage[];
  slug?: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  isVisibleInEcommerce?: boolean;
  status?: string;
  listPrice?: number | null;
  price?: number | null;
  offerPrice?: number | null;
  createdAt?: string;
  updatedAt?: string;
}

/** Item de colección storefront (home / listados curados) */
export interface ProductCollectionItem {
  productId: string;
  sku: string;
  name: string;
  order: number;
  slug?: string;
  imageUrl?: string;
  brand?: string;
  category?: string;
  categoryTone?: string;
  bioequivalent?: boolean;
  price?: number | null;
  listPrice?: number | null;
  offerPrice?: number | null;
  discountPercent?: number | null;
  href?: string;
}

export interface ProductCollection {
  _id: string;
  slug: string;
  name: string;
  description?: string;
  isActive?: boolean;
  sortOrder?: number;
  publishedAt?: string;
  sourceId?: string;
  createdAt?: string;
  updatedAt?: string;
  items: ProductCollectionItem[];
}

export type ProductSearchMatchMode = "auto" | "sku" | "name";

export type ProductSearchMode =
  | "browse"
  | "isp-registration"
  | "sku"
  | "exact-name"
  | "fuzzy"
  | "strict";

export interface ProductSearchParams {
  q?: string;
  sku?: string;
  exactName?: string;
  match?: ProductSearchMatchMode;
  fuzzy?: boolean;
  synonyms?: boolean;
  antonyms?: boolean;
  excludeAntonyms?: boolean;
  bioequivalent?: boolean;
  saleCondition?: string;
  /** uuid de categoría; si es una raíz incluye todas sus categorías hijas */
  categoryId?: string;
  subcategoryId?: string;
  /** slug de raíz, categoría o subcategoría */
  categorySlug?: string;
  page?: number;
  limit?: number;
}

export type CategorySegment =
  | "generico"
  | "natural"
  | "belleza"
  | "perfumeria"
  | "veterinaria";

/** Nodo de GET /categories/storefront-tree (solo nodos con productos). */
export interface CategoryTreeNode {
  uuid: string;
  name: string;
  slug: string;
  /** 0 raíz, 1 categoría, 2 subcategoría */
  level: number;
  segment: CategorySegment | string | null;
  productCount: number;
  children: CategoryTreeNode[];
}

export interface ProductSearchHit {
  _id: string;
  sku?: string;
  name: string;
  slug?: string;
  price?: number | null;
  listPrice?: number | null;
  offerPrice?: number | null;
  images?: CatalogProductImage[];
  laboratoryName?: string;
  categoryName?: string;
  bioequivalent?: boolean;
  brand?: string;
  brandName?: string;
  matchScore: number;
  matchReasons: string[];
  [key: string]: unknown;
}

export interface ProductSearchMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  q: string;
  expandedTerms: string[];
  searchMode: ProductSearchMode;
  antonymsApplied: string[];
}

export interface ProductSearchResponse {
  data: ProductSearchHit[];
  meta: ProductSearchMeta;
}

/** Relacionados de un producto: por principio activo o, si no hay, por categoría. */
export interface RelatedProductsResponse {
  basis: "activeIngredient" | "category" | "none";
  activeIngredient: string | null;
  data: ProductSearchHit[];
}
