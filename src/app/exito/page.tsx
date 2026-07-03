import type { Metadata } from "next";
import ExitoPageView from "@/components/pages/ExitoPageView";

export const metadata: Metadata = {
  title: "¡Compra Exitosa! - Farmacia Belén",
};

export default function ExitoPage() {
  return <ExitoPageView />;
}
