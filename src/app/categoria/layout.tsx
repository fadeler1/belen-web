import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Belén Express - Categoría",
};

export default function CategoriaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
