import {
  CATALOG_API_PREFIX,
  CATEGORY_TREE_REVALIDATE_SECONDS,
  getCatalogApiUrl,
} from "../config";
import { CatalogApiError, parseCatalogErrorMessage } from "../errors";
import type { ICatalogApi } from "../ports/ICatalogApi";
import type {
  CatalogProduct,
  CategoryTreeNode,
  ProductCollection,
  ProductSearchParams,
  ProductSearchResponse,
  RelatedProductsResponse,
} from "../types";

export class HttpCatalogApi implements ICatalogApi {
  constructor(private readonly baseUrl: string = getCatalogApiUrl()) {}

  async getProductBySku(sku: string): Promise<CatalogProduct> {
    const encodedSku = encodeURIComponent(sku.trim());
    return this.request<CatalogProduct>(
      `${CATALOG_API_PREFIX}/products/by-sku/${encodedSku}`,
      { method: "GET" }
    );
  }

  async getProductCollectionBySlug(slug: string): Promise<ProductCollection> {
    const encodedSlug = encodeURIComponent(slug.trim());
    return this.request<ProductCollection>(
      `${CATALOG_API_PREFIX}/product-collections/by-slug/${encodedSlug}`,
      { method: "GET" }
    );
  }

  async getCategoryTree(): Promise<CategoryTreeNode[]> {
    return this.request<CategoryTreeNode[]>(
      `${CATALOG_API_PREFIX}/categories/storefront-tree`,
      { method: "GET", next: { revalidate: CATEGORY_TREE_REVALIDATE_SECONDS } }
    );
  }

  async getRelatedProducts(sku: string): Promise<RelatedProductsResponse> {
    const encodedSku = encodeURIComponent(sku.trim());
    return this.request<RelatedProductsResponse>(
      `${CATALOG_API_PREFIX}/products/by-sku/${encodedSku}/related`,
      { method: "GET", next: { revalidate: CATEGORY_TREE_REVALIDATE_SECONDS } }
    );
  }

  async searchProducts(
    params: ProductSearchParams = {}
  ): Promise<ProductSearchResponse> {
    const sp = new URLSearchParams();

    if (params.q != null && params.q.trim() !== "") {
      sp.set("q", params.q.trim());
    }
    if (params.sku?.trim()) sp.set("sku", params.sku.trim());
    if (params.exactName?.trim()) sp.set("exactName", params.exactName.trim());
    if (params.match) sp.set("match", params.match);
    if (params.fuzzy != null) sp.set("fuzzy", String(params.fuzzy));
    if (params.synonyms != null) sp.set("synonyms", String(params.synonyms));
    if (params.antonyms != null) sp.set("antonyms", String(params.antonyms));
    if (params.excludeAntonyms != null) {
      sp.set("excludeAntonyms", String(params.excludeAntonyms));
    }
    if (params.bioequivalent != null) {
      sp.set("bioequivalent", String(params.bioequivalent));
    }
    if (params.saleCondition?.trim()) {
      sp.set("saleCondition", params.saleCondition.trim());
    }
    if (params.categoryId?.trim()) {
      sp.set("categoryId", params.categoryId.trim());
    }
    if (params.subcategoryId?.trim()) {
      sp.set("subcategoryId", params.subcategoryId.trim());
    }
    if (params.categorySlug?.trim()) {
      sp.set("categorySlug", params.categorySlug.trim());
    }

    sp.set("page", String(Math.max(1, params.page ?? 1)));
    sp.set(
      "limit",
      String(Math.min(50, Math.max(1, params.limit ?? 20)))
    );

    const query = sp.toString();
    return this.request<ProductSearchResponse>(
      `${CATALOG_API_PREFIX}/products/search?${query}`,
      { method: "GET", cache: "no-store" }
    );
  }

  private async request<T>(
    path: string,
    init: RequestInit & { next?: { revalidate?: number } } = {}
  ): Promise<T> {
    const { next, cache, ...rest } = init;
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...rest,
      cache,
      headers: {
        Accept: "application/json",
        ...(rest.headers ?? {}),
      },
      ...(next ? { next } : cache ? {} : { next: { revalidate: 60 } }),
    });

    const payload = await this.parseJson(response);

    if (!response.ok) {
      throw new CatalogApiError(
        parseCatalogErrorMessage(payload),
        response.status
      );
    }

    return payload as T;
  }

  private async parseJson(response: Response): Promise<unknown> {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }
}
