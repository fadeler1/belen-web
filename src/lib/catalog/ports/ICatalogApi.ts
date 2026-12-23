import type {
  CatalogProduct,
  CategoryTreeNode,
  ProductCollection,
  ProductSearchParams,
  ProductSearchResponse,
  RelatedProductsResponse,
} from "../types";

export interface ICatalogApi {
  getProductBySku(sku: string): Promise<CatalogProduct>;
  getProductCollectionBySlug(slug: string): Promise<ProductCollection>;
  searchProducts(params?: ProductSearchParams): Promise<ProductSearchResponse>;
  getCategoryTree(): Promise<CategoryTreeNode[]>;
  getRelatedProducts(sku: string): Promise<RelatedProductsResponse>;
}
