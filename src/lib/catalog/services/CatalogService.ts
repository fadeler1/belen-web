import type { ICatalogApi } from "../ports/ICatalogApi";
import type {
  CatalogProduct,
  CategoryTreeNode,
  ProductCollection,
  ProductSearchParams,
  ProductSearchResponse,
  RelatedProductsResponse,
} from "../types";
import { CatalogApiError } from "../errors";

export class CatalogService {
  constructor(private readonly api: ICatalogApi) {}

  async getProductBySku(sku: string): Promise<CatalogProduct> {
    const normalizedSku = sku.trim();
    if (!normalizedSku) {
      throw new CatalogApiError("Debes indicar un SKU de producto.", 400);
    }

    return this.api.getProductBySku(normalizedSku);
  }

  async getProductCollectionBySlug(slug: string): Promise<ProductCollection> {
    const normalizedSlug = slug.trim();
    if (!normalizedSlug) {
      throw new CatalogApiError("Debes indicar el slug de la colección.", 400);
    }

    const collection = await this.api.getProductCollectionBySlug(normalizedSlug);
    const items = [...(collection.items ?? [])].sort(
      (a, b) => (a.order ?? 0) - (b.order ?? 0)
    );

    return { ...collection, items };
  }

  async getCategoryTree(): Promise<CategoryTreeNode[]> {
    const tree = await this.api.getCategoryTree();
    return Array.isArray(tree) ? tree : [];
  }

  async getRelatedProducts(sku: string): Promise<RelatedProductsResponse> {
    const normalizedSku = sku.trim();
    if (!normalizedSku) {
      throw new CatalogApiError("Debes indicar un SKU de producto.", 400);
    }
    const related = await this.api.getRelatedProducts(normalizedSku);
    return { ...related, data: Array.isArray(related.data) ? related.data : [] };
  }

  async searchProducts(
    params: ProductSearchParams = {}
  ): Promise<ProductSearchResponse> {
    const q = params.q?.trim() ?? "";
    if (q.length === 1) {
      throw new CatalogApiError(
        "Escribe al menos 2 caracteres para buscar.",
        400
      );
    }

    return this.api.searchProducts({
      ...params,
      q: q || undefined,
      page: Math.max(1, params.page ?? 1),
      limit: Math.min(50, Math.max(1, params.limit ?? 20)),
    });
  }
}
