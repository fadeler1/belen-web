import { NextResponse } from "next/server";
import {
  CATEGORY_TREE_REVALIDATE_SECONDS,
  getCatalogService,
} from "@/lib/catalog";

export const revalidate = 300;

/** Árbol de categorías para el menú del header (componente cliente). */
export async function GET() {
  try {
    const tree = await getCatalogService().getCategoryTree();
    return NextResponse.json(tree, {
      headers: {
        "Cache-Control": `public, s-maxage=${CATEGORY_TREE_REVALIDATE_SECONDS}, stale-while-revalidate=${CATEGORY_TREE_REVALIDATE_SECONDS}`,
      },
    });
  } catch (error) {
    console.error("[api/categories/tree]", error);
    return NextResponse.json([], { status: 502 });
  }
}
