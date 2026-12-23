"use client";

import PhysicsLayout from "@/components/layout/PhysicsLayout";
import HomeContent from "@/components/pages/HomeContent";
import type { ProductCollectionItem } from "@/lib/catalog";

interface HomePageViewProps {
  popularesItems?: ProductCollectionItem[];
  naturalItems?: ProductCollectionItem[];
  beautyItems?: ProductCollectionItem[];
}

export default function HomePageView({
  popularesItems = [],
  naturalItems = [],
  beautyItems = [],
}: HomePageViewProps) {
  return (
    <PhysicsLayout homeHref="/">
      <HomeContent
        popularesItems={popularesItems}
        naturalItems={naturalItems}
        beautyItems={beautyItems}
      />
    </PhysicsLayout>
  );
}
