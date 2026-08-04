import { HttpCatalogApi } from "../infrastructure/HttpCatalogApi";
import { CatalogService } from "../services/CatalogService";

let catalogServiceInstance: CatalogService | null = null;

export function createCatalogService(): CatalogService {
  return new CatalogService(new HttpCatalogApi());
}

export function getCatalogService(): CatalogService {
  if (!catalogServiceInstance) {
    catalogServiceInstance = createCatalogService();
  }
  return catalogServiceInstance;
}
