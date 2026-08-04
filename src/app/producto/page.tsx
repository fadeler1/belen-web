import { redirect } from "next/navigation";
import {
  buildProductPath,
  DEFAULT_PRODUCT_SKU,
  getCatalogService,
} from "@/lib/catalog";

interface ProductoIndexPageProps {
  searchParams: Promise<{ sku?: string }>;
}

export default async function ProductoIndexPage({
  searchParams,
}: ProductoIndexPageProps) {
  const params = await searchParams;
  const sku = params.sku?.trim() || DEFAULT_PRODUCT_SKU;

  try {
    const product = await getCatalogService().getProductBySku(sku);
    redirect(buildProductPath(product.sku, product.slug));
  } catch {
    redirect(buildProductPath(sku, sku));
  }
}
