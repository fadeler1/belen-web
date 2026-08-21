"use client";

import PhysicsLayout from "@/components/layout/PhysicsLayout";
import ExitoContent from "@/components/pages/ExitoContent";

export default function ExitoPageView() {
  return (
    <PhysicsLayout
      homeHref="/"
      cartMode="inner"
      variant="checkout"
      noSnap
      trackClassName="navBarSimple"
    >
      <ExitoContent />
    </PhysicsLayout>
  );
}
