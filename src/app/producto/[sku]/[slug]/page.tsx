import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import ProductoPageView from "@/components/pages/ProductoPageView";
import {
  buildProductPath,
  CatalogApiError,
  getCatalogService,
  toMetaDescription,
} from "@/lib/catalog";

interface ProductoDetailPageProps {
  params: Promise<{ sku: string; slug: string }>;
}

export async function generateMetadata({
  params,
}: ProductoDetailPageProps): Promise<Metadata> {
  const { sku } = await params;

  try {
    const product = await getCatalogService().getProductBySku(sku);
    return {
      title: product.seoTitle || `${product.name} - Belén Express`,
      description: toMetaDescription(
        product.seoDescription || product.shortDescription || product.longDescription
      ),
      alternates: {
        canonical: buildProductPath(product.sku, product.slug),
      },
    };
  } catch {
    return {
      title: "Belén Express - Detalle de Producto",
    };
  }
}

export default async function ProductoDetailPage({
  params,
}: ProductoDetailPageProps) {
  const { sku, slug } = await params;

  try {
    const product = await getCatalogService().getProductBySku(sku);
    const canonicalPath = buildProductPath(product.sku, product.slug);

    if (product.slug && decodeURIComponent(slug) !== product.slug) {
      redirect(canonicalPath);
    }

    return <ProductoPageView product={product} />;
  } catch (error) {
    if (error instanceof CatalogApiError && error.statusCode === 404) {
      notFound();
    }
    throw error;
  }
}
