import { FEATURED_CATEGORIES } from "./featuredCategories";
import type { CategoryTreeNode } from "./types";

export const CATEGORIES_INDEX_PATH = "/categorias";

export function buildCategoriasHref(slug: string): string {
  return `${CATEGORIES_INDEX_PATH}/${encodeURIComponent(slug)}`;
}

/** Ruta raíz → … → nodo con ese slug, o null si no existe en el árbol. */
export function findCategoryPath(
  tree: CategoryTreeNode[],
  slug: string
): CategoryTreeNode[] | null {
  const target = slug.trim().toLowerCase();
  if (!target) return null;

  const walk = (
    nodes: CategoryTreeNode[],
    ancestors: CategoryTreeNode[]
  ): CategoryTreeNode[] | null => {
    for (const node of nodes) {
      const path = [...ancestors, node];
      if (node.slug === target) return path;
      const found = walk(node.children ?? [], path);
      if (found) return found;
    }
    return null;
  };

  return walk(tree, []);
}

/**
 * Chips de navegación: hijos del nodo actual o, si es hoja, sus hermanos.
 * `parent` es el nodo al que apunta el chip "Todo …".
 */
export function resolveCategoryChips(path: CategoryTreeNode[]): {
  parent: CategoryTreeNode | null;
  chips: CategoryTreeNode[];
} {
  const current = path[path.length - 1];
  if (!current) return { parent: null, chips: [] };
  if (current.children?.length) {
    return { parent: current, chips: current.children };
  }
  const parent = path[path.length - 2] ?? null;
  return { parent, chips: parent?.children ?? [] };
}

export interface CategoryTheme {
  headerBgColor: string;
  headerIcon: string;
}

const SEGMENT_TO_FEATURED: Record<string, string> = {
  generico: "bioequivalente",
  natural: "natural",
  belleza: "belleza",
  perfumeria: "perfumeria",
  veterinaria: "veterinaria",
};

/** Color e imagen del header reutilizando los de las categorías del home. */
export function resolveCategoryTheme(
  segment: string | null | undefined
): CategoryTheme {
  const featuredSlug = SEGMENT_TO_FEATURED[segment ?? ""] ?? "bioequivalente";
  const featured =
    FEATURED_CATEGORIES.find((cat) => cat.slug === featuredSlug) ??
    FEATURED_CATEGORIES[0];
  return {
    headerBgColor: featured.headerBgColor,
    headerIcon: featured.headerIcon,
  };
}
