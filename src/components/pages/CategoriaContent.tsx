"use client";

import { useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import ProductMasterCard from "@/components/catalog/ProductMasterCard";
import SearchPagination from "@/components/catalog/SearchPagination";
import type {
  FeaturedCategory,
  ProductCollectionItem,
  ProductSearchMeta,
} from "@/lib/catalog";
import {
  formatClp,
  handleProductImageError,
  resolveProductImageUrl,
} from "@/lib/catalog";

type SortType = "all" | "discount" | "price" | "promo";

interface CategoryPromoSlide {
  title: string;
  lead: string;
  priceLabel: string;
  imageUrl: string;
  href?: string;
  dateLabel?: string;
}

interface CategoriaContentProps {
  category: FeaturedCategory;
  items: ProductCollectionItem[];
  meta: ProductSearchMeta;
  errorMessage?: string | null;
  promoSlides?: CategoryPromoSlide[];
}

function sortItems(
  items: ProductCollectionItem[],
  sort: SortType
): ProductCollectionItem[] {
  const sorted = [...items];

  if (sort === "price") {
    sorted.sort(
      (a, b) =>
        (a.price ?? Number.POSITIVE_INFINITY) -
        (b.price ?? Number.POSITIVE_INFINITY)
    );
  } else if (sort === "discount") {
    sorted.sort(
      (a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0)
    );
  } else if (sort === "promo") {
    sorted.sort((a, b) => {
      const hasA = (a.discountPercent ?? 0) > 0 ? 1 : 0;
      const hasB = (b.discountPercent ?? 0) > 0 ? 1 : 0;
      return hasB - hasA;
    });
  }

  return sorted;
}

const DEFAULT_BEBES_PROMOS: CategoryPromoSlide[] = [
  {
    title: "$19.990",
    lead: "Fórmula Infantil Sin Lactosa 400 gr.",
    priceLabel: "$19.990",
    imageUrl: "/static/promoProducts/nan.png",
    dateLabel: "Hasta el 15 de Agosto",
  },
  {
    title: "$35.990",
    lead: "Pañal Premium Care Tamaño XXXG (+19 kg) 112 Un",
    priceLabel: "$35.990",
    imageUrl: "/static/promoProducts/pampers.png",
    dateLabel: "Hasta el 30 de Agosto",
  },
  {
    title: "$6.990",
    lead: "Mamadera Anticólicos 260ml Traslucida SCY103/01",
    priceLabel: "$6.990",
    imageUrl: "/static/promoProducts/avent.png",
    dateLabel: "Hasta el 30 de Agosto",
  },
  {
    title: "$4.990",
    lead: "Jabon Liquido 400 ml Rich Moisture",
    priceLabel: "$4.990",
    imageUrl: "/static/promoProducts/babydove.png",
    dateLabel: "Hasta el 30 de Agosto",
  },
];

function buildPromoSlides(
  category: FeaturedCategory,
  items: ProductCollectionItem[],
  custom?: CategoryPromoSlide[]
): CategoryPromoSlide[] {
  if (custom?.length) return custom;
  if (category.slug === "bebes") return DEFAULT_BEBES_PROMOS;

  return items.slice(0, 4).map((item) => ({
    title: formatClp(item.offerPrice ?? item.price) ?? "Ver producto",
    lead: item.name,
    priceLabel: formatClp(item.offerPrice ?? item.price) ?? "",
    imageUrl: resolveProductImageUrl(item.imageUrl),
    href: item.href,
    dateLabel: "Oferta Belén Express",
  }));
}

export default function CategoriaContent({
  category,
  items,
  meta,
  errorMessage = null,
  promoSlides,
}: CategoriaContentProps) {
  const [sort, setSort] = useState<SortType>("all");
  const sortedItems = useMemo(() => sortItems(items, sort), [items, sort]);
  const hasResults = sortedItems.length > 0;
  const favorites = useMemo(
    () =>
      [...items]
        .sort((a, b) => (b.discountPercent ?? 0) - (a.discountPercent ?? 0))
        .slice(0, 6),
    [items]
  );
  const slides = useMemo(
    () => buildPromoSlides(category, items, promoSlides),
    [category, items, promoSlides]
  );

  const offerCount = items.filter((i) => (i.discountPercent ?? 0) > 0).length;
  const productCount = meta.total || items.length;

  return (
    <>
      <div className="snapModule categoryheader">
        <div className="contentWrapper catpadTop">
          <div className="categoryHeaderContainer">
            <div className="categoryContainer">
              <div
                className="categoryDetailContainerContent"
                style={
                  {
                    ["--category-header-bg"]: category.headerBgColor,
                  } as CSSProperties
                }
              >
                <p className="detailCategoryTitle">
                  <i className="bi bi-plus-circle" aria-hidden="true" /> Categoría
                </p>
                <p className="detailCategoryName">{category.name}</p>
                <div className="imagecategorybg">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={category.headerIcon} alt="" />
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
                  <i className="bi bi-plus-circle" aria-hidden="true" /> Nuevos
                </p>
                <p className="detailCategoryNum">
                  {Math.min(items.length, 12)}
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

      {slides.length > 0 ? (
        <div className="snapModule categorySlider">
          <div className="contentWrapper">
            <div className="modHero sliderCategoryproduct">
              {slides.map((slide, index) => {
                const cardClass = [
                  "modHeroCard",
                  "colorSlideCategory",
                  index === 0 ? "modHeroCard--active" : "",
                  index === 1 ? "modHeroCard--next" : "",
                ]
                  .filter(Boolean)
                  .join(" ");

                const body = (
                  <>
                    <div
                      className={`categoryheroInfo${
                        index === 0
                          ? " cardOne"
                          : index === 2
                            ? " cardFour"
                            : index === 3
                              ? " cardThree"
                              : ""
                      }`}
                    >
                      <p className="categoryDate">
                        {slide.dateLabel || "Oferta Belén Express"}
                      </p>
                      <p className="categoryLead">{slide.lead}</p>
                      <h2 className="categoryTitle">{slide.priceLabel}</h2>
                      <div className="contbuttomSlideCategory">
                        <div className="buttomSlideCategory">
                          <p className="heroButtomtext">Ver Producto</p>
                        </div>
                      </div>
                    </div>
                    <div className="bginfoHero bgCategory catLayer" />
                    <div className="categoryHeroImage">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slide.imageUrl}
                        alt={slide.lead}
                        className="heroImageMove"
                        onError={handleProductImageError}
                      />
                    </div>
                    <div className="heroGradientProtector" />
                  </>
                );

                return (
                  <div className={cardClass} key={`${slide.lead}-${index}`}>
                    {slide.href ? (
                      <Link
                        href={slide.href}
                        style={{
                          textDecoration: "none",
                          color: "inherit",
                          display: "contents",
                        }}
                      >
                        {body}
                      </Link>
                    ) : (
                      body
                    )}
                  </div>
                );
              })}

              <div className="heroPreviews herocategory">
                {slides.map((slide, index) => (
                  <div
                    key={`preview-${slide.lead}-${index}`}
                    className={`heroPreview previewColorCategory herocategory${
                      index === 0 ? " heroPreview--active" : ""
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slide.imageUrl}
                      alt=""
                      onError={handleProductImageError}
                    />
                  </div>
                ))}
              </div>

              <div className="heroProgress">
                <div className="heroProgressBar" />
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {favorites.length > 0 ? (
        <>
          <div className="snapModule babyfferTitle">
            <div className="contentWrapper titleWrapper">
              <div className="captionsMaster">
                <div className="captionDisplaySmall">
                  <i
                    className="bi bi-star-fill topSeallerIcon"
                    aria-hidden="true"
                  />
                  <p className="captionTitleSmall">
                    Favoritos de<span className="break"> esta categoría</span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="snapModule babyfferContent">
            <div className="contentWrapper">
              <div className="offerBabyMaster">
                <div
                  className="sliderProduct slidebgTransparent"
                  id="slider-bebes"
                  data-item-width-mobile="66"
                  data-item-width-tablet="50"
                  data-item-width-pc="25"
                  data-show-items-pc="3"
                >
                  <button
                    className="sliderBtn sliderPrev babiePrev"
                    type="button"
                    aria-label="Anterior slide"
                  >
                    <i className="bi bi-chevron-left" aria-hidden="true" />
                  </button>
                  <button
                    className="sliderBtn sliderNext babieNext"
                    type="button"
                    aria-label="Siguiente slide"
                  >
                    <i className="bi bi-chevron-right" aria-hidden="true" />
                  </button>

                  <div className="sliderTrack">
                    {favorites.map((item, index) => (
                      <div className="sliderItem" key={item.productId || item.sku || index}>
                        <div style={{ position: "relative" }}>
                          <div className="toprankIcon">
                            <p className="textnumberRank">#{index + 1}</p>
                          </div>
                          <ProductMasterCard
                            item={item}
                            className="cardproductMaster heightSlider"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      ) : null}

      <div className="snapModule babyfferTitle">
        <div className="contentWrapper titleWrapper">
          <div className="captionsMaster">
            <div className="captionDisplaySmall">
              <i
                className="bi bi-suit-heart-fill topSeallerIcon"
                aria-hidden="true"
              />
              <p className="captionTitleSmall">
                Todos los <span className="break"> imprescindibles</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="snapModule searchFilter">
        <div className="contentWrapper filterWrapper">
          <p className="filterTitle">Ordena tus productos por:</p>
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
                <i className={`bi ${icon}`} aria-hidden="true" /> {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="snapModule searchContent">
        <div className="contentWrapper">
          {errorMessage ? (
            <p className="captionLead" style={{ padding: "1rem 0" }}>
              {errorMessage}
            </p>
          ) : null}

          {!errorMessage && !hasResults ? (
            <p className="captionLead" style={{ padding: "1rem 0" }}>
              No encontramos productos para <strong>{category.name}</strong>.
              Prueba otra categoría o busca en la barra superior.
            </p>
          ) : null}

          {hasResults ? (
            <div className="searchProducts">
              {sortedItems.map((item) => (
                <ProductMasterCard
                  key={item.productId || item.sku || item.name}
                  item={item}
                />
              ))}
            </div>
          ) : null}

          {meta.totalPages > 1 ? (
            <SearchPagination
              q={category.searchQuery}
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              buildPageHref={(pageNum) => {
                const sp = new URLSearchParams();
                sp.set("cat", category.slug);
                if (pageNum > 1) sp.set("page", String(pageNum));
                return `/categoria?${sp.toString()}`;
              }}
            />
          ) : null}
        </div>
      </div>

      <div className="snapModule promoAdTwo">
        <div className="contentWrapper">
          <div className="promoAdTwoMaster">
            <div className="promoAdTwoInfo">
              <p className="promoAdTwoTitle">
                ¿Buscas un remedio y no está?
              </p>
              <p className="promoAdTwoLead">
                Escríbenos y te ayudamos a encontrarlo o te sugerimos una
                alternativa.
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
