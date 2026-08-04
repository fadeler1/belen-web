import type { CatalogProduct, ProductCollection, ProductSearchParams, ProductSearchResponse } from "../types";

export interface ICatalogApi {
  getProductBySku(sku: string): Promise<CatalogProduct>;
  getProductCollectionBySlug(slug: string): Promise<ProductCollection>;
  searchProducts(params?: ProductSearchParams): Promise<ProductSearchResponse>;
}
