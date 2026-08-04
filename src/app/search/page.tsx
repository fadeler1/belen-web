import SearchPageView from "@/components/pages/SearchPageView";
import {
  CatalogApiError,
  getCatalogService,
  mapSearchHitToCardItem,
  type ProductCollectionItem,
  type ProductSearchMeta,
} from "@/lib/catalog";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    page?: string;
    sku?: string;
    exactName?: string;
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

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = (params.q ?? "").trim();
  const sku = (params.sku ?? "").trim();
  const exactName = (params.exactName ?? "").trim();
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  let items: ProductCollectionItem[] = [];
  let meta: ProductSearchMeta = { ...EMPTY_META, page, q: query };
  let errorMessage: string | null = null;

  if (query.length === 1 && !sku && !exactName) {
    errorMessage = "Escribe al menos 2 caracteres para buscar.";
  } else {
    try {
      const result = await getCatalogService().searchProducts({
        q: query || undefined,
        sku: sku || undefined,
        exactName: exactName || undefined,
        page,
        limit: 20,
      });

      items = (result.data ?? []).map(mapSearchHitToCardItem);
      meta = result.meta ?? meta;
    } catch (error) {
      if (error instanceof CatalogApiError) {
        errorMessage = error.message;
      } else {
        errorMessage = "No pudimos cargar los resultados. Intenta de nuevo.";
      }
      console.error("[search]", error);
    }
  }

  return (
    <SearchPageView
      query={query || sku || exactName}
      items={items}
      meta={meta}
      errorMessage={errorMessage}
    />
  );
}
