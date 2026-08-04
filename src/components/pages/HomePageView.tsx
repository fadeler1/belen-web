"use client";

import PhysicsLayout from "@/components/layout/PhysicsLayout";
import HomeContent from "@/components/pages/HomeContent";
import type { ProductCollectionItem } from "@/lib/catalog";

interface HomePageViewProps {
  popularesItems?: ProductCollectionItem[];
}

export default function HomePageView({
  popularesItems = [],
}: HomePageViewProps) {
  return (
    <PhysicsLayout homeHref="/">
      <HomeContent popularesItems={popularesItems} />
    </PhysicsLayout>
  );
}
