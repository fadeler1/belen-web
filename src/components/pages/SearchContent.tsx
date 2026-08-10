"use client";

import { useMemo, useState } from "react";
import ProductMasterCard from "@/components/catalog/ProductMasterCard";
import SearchPagination from "@/components/catalog/SearchPagination";
import type { ProductCollectionItem, ProductSearchMeta } from "@/lib/catalog";

type SortType = "all" | "discount" | "price" | "promo";

interface SearchContentProps {
  query: string;
  items: ProductCollectionItem[];
  meta: ProductSearchMeta;
  errorMessage?: string | null;
}

function sortItems(
  items: ProductCollectionItem[],
  sort: SortType
): ProductCollectionItem[] {
  const sorted = [...items];

  if (sort === "price") {
    sorted.sort((a, b) => (a.price ?? Number.POSITIVE_INFINITY) - (b.price ?? Number.POSITIVE_INFINITY));
  } else if (sort === "discount") {
    sorted.sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0));
  } else if (sort === "promo") {
    sorted.sort((a, b) => {
      const hasA = (a.discountPercent ?? 0) > 0 ? 1 : 0;
      const hasB = (b.discountPercent ?? 0) > 0 ? 1 : 0;
      return hasB - hasA;
    });
  }

  return sorted;
}

export default function SearchContent({
  query,
  items,
  meta,
  errorMessage = null,
}: SearchContentProps) {
  const [sort, setSort] = useState<SortType>("all");
  const sortedItems = useMemo(() => sortItems(items, sort), [items, sort]);
  const hasResults = sortedItems.length > 0;
  const titleLabel = query.trim()
    ? query.trim()
    : meta.searchMode === "browse"
      ? "todos los productos"
      : "tu búsqueda";

  return (
    <>
      <div className="snapModule catTitle">
        <div className="contentWrapper titleWrapper">
          <div className="captionsMaster">
            <div className="captionDisplay">
              <div className="captionsIcon iconSearch"></div>
              <p className="captionTitle">
                Resultados para
                <span className="break"> {titleLabel}</span>
              </p>
              <p className="captionLead">
                {errorMessage ? (
                  <>{errorMessage}</>
                ) : hasResults ? (
                  <>
                    Encontramos <strong>{meta.total}</strong> resultado
                    {meta.total === 1 ? "" : "s"}. ¿No está...? Vuelve a buscar
                    en la barra de Búsqueda.
                  </>
                ) : (
                  <>
                    No encontramos productos
                    {query.trim() ? (
                      <>
                        {" "}
                        para <strong>{query.trim()}</strong>
                      </>
                    ) : null}
                    . Prueba con otro término o revisa la ortografía.
                  </>
                )}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="snapModule searchFilter">
        <div className="contentWrapper filterWrapper">
          <p className="filterTitleProducts">
            <i className="bi bi-plus-circle-fill iconNumberSearch" aria-hidden="true" />
            Encontramos{" "}
            <span className="numberProductSearch">
              {meta.total} producto{meta.total === 1 ? "" : "s"}
            </span>{" "}
            relacionados con tu busqueda.
          </p>
          <div className="searchFilterMaster">
            <p className="filterTitle">
              Filtra tus productos por{" "}
              <i className="bi bi-arrow-down-circle-fill arrowSearch" aria-hidden="true" />
            </p>
            <div className="serachfilterCont">
              {(
                [
                  ["all", "Todos", "bi-capsule"],
                  ["discount", "Descuento", "bi-stopwatch"],
                  ["price", "Precio", "bi-wallet2"],
                  ["promo", "Promoción", "bi-star"],
                ] as const
              ).map(([value, label, icon]) => (
                <button
                  key={value}
                  type="button"
                  className={`filterButton${sort === value ? " active" : ""}`}
                  data-sort={value}
                  onClick={() => setSort(value)}
                >
                  <i className={`bi ${icon}`}></i> {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="snapModule searchContent">
        <div className="contentWrapper">
          <div className="searchProducts">
            {sortedItems.map((item) => (
              <ProductMasterCard
                key={item.productId || item.sku}
                item={item}
              />
            ))}
          </div>

          <SearchPagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            q={query}
          />
        </div>
      </div>

      <div className="snapModule promoAdTwo">
        <div className="contentWrapper">
          <div className="publicityBottomMaster">
            <div className="contnoProduct">
              <div className="bannerNoproduct">
                <div className="textContNoProduct">
                  <p className="noproductTitle">
                    Buscas un remedio y
                    <br /> ... no está!!
                  </p>
                  <p className="noproductLead">
                    No te preocupes si no apareció, un llamado telefónico y
                    nosotros te lo conseguimos con el mismo cariño y rapidez de
                    siempre.
                  </p>
                </div>
                <div className="imageContNoProduct">
                  <img
                    src="/static/images/Banner_sinProducto.png"
                    alt="No se encontraron tus productos"
                  />
                </div>
                <div className="benefitsContNoProduct">
                  <p className="noproductBenefits"> Te lo traemos ✓</p>
                  <p className="noproductBenefits"> Al mejor precio ✓</p>
                  <p className="noproductBenefits"> Cuidamos de ti ✓</p>
                </div>
              </div>
              <div className="infoNoproduct">
                <div className="contbuttonCall">
                  <div className="button-7">
                    <i className="bi bi-telephone-fill"></i>
                  </div>
                  <p className="noproductTel">
                    {" "}
                    <a href="tel:+56951051609">Conversa con nosotros</a>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="snapModule mainFooter">
        <div className="dataMinsal">
          <a href="tel:+566003607777">
            <p className="telefonoMinsal">
              <i className="bi bi-telephone-fill"></i>
              &nbsp; Minsal 600 360 7777
            </p>
          </a>
        </div>

        <div className="footerMaster">
          <div className="modFooter">
            <div className="infoFooter">
              <div className="footerLogo">
                <div className="footerIconlogo"></div>
              </div>
              <div className="footerLegal colOne">
                <p className="linkInfolegal">Despacho</p>
                <p className="linkInfolegal">Políticas de Privacidad</p>
                <p className="linkInfolegal">Términos y Condiciones</p>
              </div>
              <div className="footerLegal colTwo">
                <p className="linkInfolegal">Despacho</p>
                <p className="linkInfolegal">Políticas de Privacidad</p>
                <p className="linkInfolegal">Términos y Condiciones</p>
              </div>
            </div>
            <p className="footerLegaltext">
              Autorización expendido de Medicamentos ISP Res. Ex. 1796 del
              27.04.2026
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
