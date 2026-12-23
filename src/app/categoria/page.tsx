import type { Metadata } from "next";
import CategoriaPageView from "@/components/pages/CategoriaPageView";
import {
  CatalogApiError,
  getCatalogService,
  getFeaturedCategoryBySlug,
  mapSearchHitToCardItem,
  type ProductCollectionItem,
  type ProductSearchMeta,
} from "@/lib/catalog";

interface CategoriaPageProps {
  searchParams: Promise<{
    cat?: string;
    page?: string;
  }>;
}

const EMPTY_META: ProductSearchMeta = {
  total: 0,
  page: 1,
  limit: 20,
  totalPages: 0,
  q: "",
  expandedTerms: [],
  searchMode: "browse",
  antonymsApplied: [],
};

export async function generateMetadata({
  searchParams,
}: CategoriaPageProps): Promise<Metadata> {
  const { cat } = await searchParams;
  const category = getFeaturedCategoryBySlug(cat);
  return { title: category ? category.name : "Categoría" };
}

export default async function CategoriaPage({ searchParams }: CategoriaPageProps) {
  const params = await searchParams;
  const category =
    getFeaturedCategoryBySlug(params.cat) ??
    getFeaturedCategoryBySlug("bebes")!;
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  let items: ProductCollectionItem[] = [];
  let meta: ProductSearchMeta = {
    ...EMPTY_META,
    page,
    q: category.searchQuery,
  };
  let errorMessage: string | null = null;

  try {
    const result = await getCatalogService().searchProducts({
      q: category.searchQuery,
      bioequivalent: category.bioequivalent ? true : undefined,
      page,
      limit: 20,
    });
    items = (result.data ?? []).map(mapSearchHitToCardItem);
    meta = result.meta ?? meta;
  } catch (error) {
    if (error instanceof CatalogApiError) {
      errorMessage = error.message;
    } else {
      errorMessage = "No pudimos cargar los productos de esta categoría.";
    }
    console.error("[categoria]", error);
  }

  return (
    <CategoriaPageView
      category={category}
      items={items}
      meta={meta}
      errorMessage={errorMessage}
    />
  );
}
