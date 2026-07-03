"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import PhysicsLayout from "@/components/layout/PhysicsLayout";
import CheckoutMobileStickyBar from "@/components/layout/CheckoutMobileStickyBar";
import CheckoutContent from "@/components/pages/CheckoutContent";
import { initCheckout } from "@/lib/checkout";

export default function CheckoutPageView() {
  const router = useRouter();

  useEffect(() => {
    initCheckout({
      onSuccess: () => router.push("/exito"),
    });
  }, [router]);

  return (
    <>
      <PhysicsLayout homeHref="/" cartMode="inner" variant="checkout">
        <CheckoutContent />
      </PhysicsLayout>
      <CheckoutMobileStickyBar />
    </>
  );
}
