import Link from "next/link";
import type { CSSProperties } from "react";
import CategoryBreadcrumb from "@/components/catalog/CategoryBreadcrumb";
import {
  buildCategoriasHref,
  resolveCategoryTheme,
  type CategoryTreeNode,
} from "@/lib/catalog";

interface CategoriasIndexContentProps {
  tree: CategoryTreeNode[];
  errorMessage?: string | null;
}

function productLabel(count: number): string {
  return `${count} producto${count === 1 ? "" : "s"}`;
}

export default function CategoriasIndexContent({
  tree,
  errorMessage = null,
}: CategoriasIndexContentProps) {
  return (
    <div className="snapModule catIndex">
      <div className="contentWrapper catpadTop catIndexWrapper">
        <CategoryBreadcrumb path={[]} />

        <div className="catIndexHeader">
          <h1 className="catIndexTitle">
            Todas las <strong>categorías</strong>
          </h1>
          <p className="captionLead">
            Elige una categoría para ver sus productos.
          </p>
        </div>

        {errorMessage ? (
          <p className="captionLead" role="alert">
            {errorMessage}
          </p>
        ) : null}

        {!errorMessage && tree.length === 0 ? (
          <p className="captionLead">
            Aún no hay categorías con productos disponibles.
          </p>
        ) : null}

        {tree.length > 0 ? (
          <ul className="catIndexGrid">
            {tree.map((root) => {
              const theme = resolveCategoryTheme(root.segment);
              return (
                <li
                  key={root.uuid}
                  className="catIndexCard"
                  style={
                    { ["--cat-accent"]: theme.headerBgColor } as CSSProperties
                  }
                >
                  <Link
                    href={buildCategoriasHref(root.slug)}
                    className="catIndexCardHeader"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={theme.headerIcon} alt="" className="catIndexCardImage" />
                    <span className="catIndexCardText">
                      <span className="catIndexCardName">{root.name}</span>
                      <span className="catIndexCardCount">
                        {productLabel(root.productCount)}
                      </span>
                    </span>
                    <i className="bi bi-arrow-right-circle catIndexCardArrow" aria-hidden="true" />
                  </Link>

                  {root.children.length > 0 ? (
                    <ul
                      className="catIndexList"
                      aria-label={`Categorías de ${root.name}`}
                    >
                      {root.children.map((category) => (
                        <li key={category.uuid}>
                          <Link
                            href={buildCategoriasHref(category.slug)}
                            className="catIndexLink"
                          >
                            <span>{category.name}</span>
                            <span
                              className="catIndexLinkCount"
                              aria-label={productLabel(category.productCount)}
                            >
                              {category.productCount}
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
