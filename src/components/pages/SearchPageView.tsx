"use client";

import PhysicsLayout from "@/components/layout/PhysicsLayout";
import SearchContent from "@/components/pages/SearchContent";
import type { ProductCollectionItem, ProductSearchMeta } from "@/lib/catalog";

interface SearchPageViewProps {
  query: string;
  items: ProductCollectionItem[];
  meta: ProductSearchMeta;
  errorMessage?: string | null;
}

export default function SearchPageView({
  query,
  items,
  meta,
  errorMessage = null,
}: SearchPageViewProps) {
  return (
    <PhysicsLayout homeHref="/" cartMode="inner">
      <SearchContent
        query={query}
        items={items}
        meta={meta}
        errorMessage={errorMessage}
      />
    </PhysicsLayout>
  );
}
