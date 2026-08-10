"use client";

import PhysicsLayout from "@/components/layout/PhysicsLayout";
import CategoriaContent from "@/components/pages/CategoriaContent";
import type {
  FeaturedCategory,
  ProductCollectionItem,
  ProductSearchMeta,
} from "@/lib/catalog";

interface CategoriaPageViewProps {
  category: FeaturedCategory;
  items: ProductCollectionItem[];
  meta: ProductSearchMeta;
  errorMessage?: string | null;
}

export default function CategoriaPageView({
  category,
  items,
  meta,
  errorMessage = null,
}: CategoriaPageViewProps) {
  return (
    <PhysicsLayout homeHref="/" cartMode="inner">
      <CategoriaContent
        category={category}
        items={items}
        meta={meta}
        errorMessage={errorMessage}
      />
    </PhysicsLayout>
  );
}
