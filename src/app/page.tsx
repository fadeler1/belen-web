import type { Metadata } from "next";
import HomePageView from "@/components/pages/HomePageView";
import {
  CatalogApiError,
  getCatalogService,
  HOME_POPULARES_COLLECTION_SLUG,
  type ProductCollectionItem,
} from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Belén Express - Bienvenidos",
};

async function loadPopularesItems(): Promise<ProductCollectionItem[]> {
  try {
    const collection = await getCatalogService().getProductCollectionBySlug(
      HOME_POPULARES_COLLECTION_SLUG
    );
    return collection.items ?? [];
  } catch (error) {
    if (error instanceof CatalogApiError) {
      console.error(
        `[home] colección ${HOME_POPULARES_COLLECTION_SLUG}:`,
        error.message
      );
    } else {
      console.error(`[home] colección ${HOME_POPULARES_COLLECTION_SLUG}:`, error);
    }
    return [];
  }
}

export default async function HomePage() {
  const popularesItems = await loadPopularesItems();

  return <HomePageView popularesItems={popularesItems} />;
}
