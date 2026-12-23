import type { Metadata } from "next";
import PhysicsLayout from "@/components/layout/PhysicsLayout";
import CategoriasIndexContent from "@/components/pages/CategoriasIndexContent";
import {
  CATEGORIES_INDEX_PATH,
  getCatalogService,
  type CategoryTreeNode,
} from "@/lib/catalog";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Categorías",
  description:
    "Explora todas las categorías de Farmacia Belén: genéricos, naturales, belleza, perfumería y veterinaria.",
  alternates: { canonical: CATEGORIES_INDEX_PATH },
};

export default async function CategoriasPage() {
  let tree: CategoryTreeNode[] = [];
  let errorMessage: string | null = null;

  try {
    tree = await getCatalogService().getCategoryTree();
  } catch (error) {
    console.error("[categorias]", error);
    errorMessage = "No pudimos cargar las categorías. Intenta nuevamente.";
  }

  return (
    <PhysicsLayout homeHref="/" cartMode="inner">
      <CategoriasIndexContent tree={tree} errorMessage={errorMessage} />
    </PhysicsLayout>
  );
}
