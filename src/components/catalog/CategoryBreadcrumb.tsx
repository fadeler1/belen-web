import Link from "next/link";
import {
  CATEGORIES_INDEX_PATH,
  SITE_URL,
  buildCategoriasHref,
  type CategoryTreeNode,
} from "@/lib/catalog";

interface CategoryBreadcrumbProps {
  /** Raíz → … → nodo actual. Vacío = índice de categorías. */
  path: CategoryTreeNode[];
}

/** Inicio > Categorías > Raíz > Categoría > Subcategoría, con JSON-LD BreadcrumbList. */
export default function CategoryBreadcrumb({ path }: CategoryBreadcrumbProps) {
  const crumbs = [
    { name: "Inicio", href: "/" },
    { name: "Categorías", href: CATEGORIES_INDEX_PATH },
    ...path.map((node) => ({
      name: node.name,
      href: buildCategoriasHref(node.slug),
    })),
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: new URL(crumb.href, SITE_URL).toString(),
    })),
  };

  return (
    <nav className="catBreadcrumb" aria-label="Ruta de navegación">
      <ol>
        {crumbs.map((crumb, index) => {
          const isCurrent = index === crumbs.length - 1;
          return (
            <li key={crumb.href}>
              {isCurrent ? (
                <span aria-current="page">{crumb.name}</span>
              ) : (
                <Link href={crumb.href}>{crumb.name}</Link>
              )}
            </li>
          );
        })}
      </ol>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </nav>
  );
}
