"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import PhysicsLayout from "@/components/layout/PhysicsLayout";
import CheckoutMobileStickyBar from "@/components/layout/CheckoutMobileStickyBar";
import CheckoutContent from "@/components/pages/CheckoutContent";
import { destroyCheckout, initCheckout } from "@/lib/checkout";

export default function CheckoutPageView() {
  const router = useRouter();

  useEffect(() => {
    initCheckout({
      onSuccess: () => router.push("/exito"),
    });
    return () => {
      destroyCheckout();
    };
  }, [router]);

  return (
    <>
      <PhysicsLayout homeHref="/" cartMode="inner" variant="checkout" noSnap>
        <CheckoutContent />
      </PhysicsLayout>
      <CheckoutMobileStickyBar />
    </>
  );
}
