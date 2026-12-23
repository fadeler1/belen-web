import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import PhysicsLayout from "@/components/layout/PhysicsLayout";
import CategoryBrowseContent from "@/components/pages/CategoryBrowseContent";
import {
  buildCategoriasHref,
  CatalogApiError,
  findCategoryPath,
  getCatalogService,
  mapSearchHitToCardItem,
  type CategoryTreeNode,
  type ProductCollectionItem,
  type ProductSearchMeta,
} from "@/lib/catalog";

const PAGE_SIZE = 20;

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

type TreeResult = { ok: boolean; tree: CategoryTreeNode[] };

const loadTree = cache(async (): Promise<TreeResult> => {
  try {
    return { ok: true, tree: await getCatalogService().getCategoryTree() };
  } catch (error) {
    console.error("[categorias/slug] árbol", error);
    return { ok: false, tree: [] };
  }
});

function decodeSlug(raw: string): string {
  try {
    return decodeURIComponent(raw).trim().toLowerCase();
  } catch {
    return raw.trim().toLowerCase();
  }
}

function parsePage(raw: string | undefined): number {
  return Math.max(1, Number.parseInt(raw ?? "1", 10) || 1);
}

export async function generateMetadata({
  params,
  searchParams,
}: CategoryPageProps): Promise<Metadata> {
  const slug = decodeSlug((await params).slug);
  const page = parsePage((await searchParams).page);
  const { tree } = await loadTree();
  const path = findCategoryPath(tree, slug);
  const node = path?.[path.length - 1];
  if (!node) return { title: "Categoría" };

  const parentName = path.length > 1 ? path[path.length - 2].name : null;
  const canonical = buildCategoriasHref(node.slug);

  return {
    title: page > 1 ? `${node.name} - Página ${page}` : node.name,
    description: `Compra ${node.name}${
      parentName ? ` (${parentName})` : ""
    } en Farmacia Belén: ${node.productCount} producto${
      node.productCount === 1 ? "" : "s"
    } con despacho rápido y retiro gratis en farmacia.`,
    alternates: {
      canonical: page > 1 ? `${canonical}?page=${page}` : canonical,
    },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: CategoryPageProps) {
  const slug = decodeSlug((await params).slug);
  const page = parsePage((await searchParams).page);
  const treeResult = await loadTree();
  const path = findCategoryPath(treeResult.tree, slug);

  if (treeResult.ok && !path) notFound();

  let items: ProductCollectionItem[] = [];
  let meta: ProductSearchMeta = {
    total: 0,
    page,
    limit: PAGE_SIZE,
    totalPages: 0,
    q: "",
    expandedTerms: [],
    searchMode: "browse",
    antonymsApplied: [],
  };
  let errorMessage: string | null = treeResult.ok
    ? null
    : "No pudimos cargar esta categoría. Intenta nuevamente.";

  if (!errorMessage) {
    try {
      const result = await getCatalogService().searchProducts({
        categorySlug: slug,
        page,
        limit: PAGE_SIZE,
      });
      items = (result.data ?? []).map(mapSearchHitToCardItem);
      meta = result.meta ?? meta;
    } catch (error) {
      errorMessage =
        error instanceof CatalogApiError
          ? error.message
          : "No pudimos cargar los productos de esta categoría.";
      console.error("[categorias/slug] productos", error);
    }
  }

  return (
    <PhysicsLayout homeHref="/" cartMode="inner">
      <CategoryBrowseContent
        path={path ?? []}
        slug={slug}
        items={items}
        meta={meta}
        errorMessage={errorMessage}
      />
    </PhysicsLayout>
  );
}
