import Link from "next/link";
import type { CSSProperties } from "react";
import CategoryBreadcrumb from "@/components/catalog/CategoryBreadcrumb";
import ProductMasterCard from "@/components/catalog/ProductMasterCard";
import SearchPagination from "@/components/catalog/SearchPagination";
import {
  buildCategoriasHref,
  resolveCategoryChips,
  resolveCategoryTheme,
  type CategoryTreeNode,
  type ProductCollectionItem,
  type ProductSearchMeta,
} from "@/lib/catalog";

interface CategoryBrowseContentProps {
  /** Raíz → … → nodo actual (vacío si el árbol no cargó) */
  path: CategoryTreeNode[];
  slug: string;
  items: ProductCollectionItem[];
  meta: ProductSearchMeta;
  errorMessage?: string | null;
}

const LEVEL_LABEL = ["Categoría", "Categoría", "Subcategoría"];

export default function CategoryBrowseContent({
  path,
  slug,
  items,
  meta,
  errorMessage = null,
}: CategoryBrowseContentProps) {
  const current = path[path.length - 1];
  const name = current?.name ?? slug;
  const theme = resolveCategoryTheme(path[0]?.segment);
  const { parent, chips } = resolveCategoryChips(path);
  const offerCount = items.filter((i) => (i.discountPercent ?? 0) > 0).length;
  const productCount = meta.total || current?.productCount || items.length;
  const hasResults = items.length > 0;

  return (
    <>
      <div className="snapModule categoryheader">
        <div className="contentWrapper catpadTop">
          <CategoryBreadcrumb path={path} />

          <div className="categoryHeaderContainer">
            <div className="categoryContainer">
              <div
                className="categoryDetailContainerContent"
                style={
                  { ["--category-header-bg"]: theme.headerBgColor } as CSSProperties
                }
              >
                <p className="detailCategoryTitle">
                  <i className="bi bi-plus-circle" aria-hidden="true" />{" "}
                  {LEVEL_LABEL[current?.level ?? 0] ?? "Categoría"}
                </p>
                <h1 className="detailCategoryName">{name}</h1>
                <div className="imagecategorybg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={theme.headerIcon} alt="" />
                </div>
              </div>

              <div className="categoryDetailContainerOffers">
                <p className="detailCategoryTitle">
                  <i className="bi bi-plus-circle" aria-hidden="true" /> Ofertas
                </p>
                <p className="detailCategoryNum">{offerCount}</p>
              </div>

              <div className="categoryDetailContainerNews">
                <p className="detailCategoryTitle">
                  <i className="bi bi-plus-circle" aria-hidden="true" />{" "}
                  {current?.children?.length ? "Subcategorías" : "Página"}
                </p>
                <p className="detailCategoryNum">
                  {current?.children?.length || meta.page}
                </p>
              </div>

              <div className="categoryDetailContainerProducts">
                <p className="detailCategoryTitle">
                  <i className="bi bi-plus-circle" aria-hidden="true" /> Productos
                </p>
                <p className="detailCategoryNum">{productCount}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {chips.length > 0 && parent ? (
        <div className="snapModule searchFilter">
          <nav
            className="contentWrapper filterWrapper catFilter"
            aria-label={`Subcategorías de ${parent.name}`}
          >
            <p className="filterTitle">Explora {parent.name}:</p>
            <ul className="catChips">
              <li>
                <Link
                  href={buildCategoriasHref(parent.slug)}
                  className={`filterButton${current === parent ? " active" : ""}`}
                  aria-current={current === parent ? "page" : undefined}
                >
                  Todo
                </Link>
              </li>
              {chips.map((chip) => {
                const isActive = chip.slug === current?.slug;
                return (
                  <li key={chip.uuid}>
                    <Link
                      href={buildCategoriasHref(chip.slug)}
                      className={`filterButton${isActive ? " active" : ""}`}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {chip.name}
                      <span className="catChipCount">{chip.productCount}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      ) : null}

      <div className="snapModule searchContent">
        <div className="contentWrapper">
          {errorMessage ? (
            <p className="captionLead" role="alert" style={{ padding: "1rem 0" }}>
              {errorMessage}
            </p>
          ) : null}

          {!errorMessage && !hasResults ? (
            <p className="captionLead" style={{ padding: "1rem 0" }}>
              No encontramos productos para <strong>{name}</strong>. Prueba otra
              categoría o busca en la barra superior.
            </p>
          ) : null}

          {hasResults ? (
            <div className="searchProducts">
              {items.map((item) => (
                <ProductMasterCard
                  key={item.productId || item.sku || item.name}
                  item={item}
                />
              ))}
            </div>
          ) : null}

          {meta.totalPages > 1 ? (
            <SearchPagination
              q=""
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              pathname={buildCategoriasHref(current?.slug ?? slug)}
            />
          ) : null}
        </div>
      </div>
    </>
  );
}
