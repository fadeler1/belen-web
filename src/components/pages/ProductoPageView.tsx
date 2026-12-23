"use client";

import PhysicsLayout from "@/components/layout/PhysicsLayout";
import ProductoContent from "@/components/pages/ProductoContent";
import type {
  CatalogProduct,
  ProductCollectionItem,
  RelatedProductsResponse,
} from "@/lib/catalog";

interface ProductoPageViewProps {
  product: CatalogProduct;
  relatedItems?: ProductCollectionItem[];
  relatedBasis?: RelatedProductsResponse["basis"];
  relatedIngredient?: string | null;
}

export default function ProductoPageView({
  product,
  relatedItems,
  relatedBasis,
  relatedIngredient,
}: ProductoPageViewProps) {
  return (
    <PhysicsLayout homeHref="/" withGallery cartMode="inner">
      <ProductoContent
        product={product}
        relatedItems={relatedItems}
        relatedBasis={relatedBasis}
        relatedIngredient={relatedIngredient}
      />
    </PhysicsLayout>
  );
}
