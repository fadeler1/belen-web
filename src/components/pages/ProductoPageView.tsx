"use client";

import PhysicsLayout from "@/components/layout/PhysicsLayout";
import ProductoContent from "@/components/pages/ProductoContent";
import type { CatalogProduct } from "@/lib/catalog";

interface ProductoPageViewProps {
  product: CatalogProduct;
}

export default function ProductoPageView({ product }: ProductoPageViewProps) {
  return (
    <PhysicsLayout homeHref="/" withGallery cartMode="inner">
      <ProductoContent product={product} />
    </PhysicsLayout>
  );
}
