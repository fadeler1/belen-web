import type { Metadata } from "next";
import CheckoutPageView from "@/components/pages/CheckoutPageView";

export const metadata: Metadata = {
  title: "Checkout Seguro - Farmacia Belén",
};

export default function CheckoutPage() {
  return <CheckoutPageView />;
}
