"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  buildBrandFacets,
  filterPhraseSuggestions,
  formatClp,
  getCatalogService,
  handleProductImageError,
  highlightPhraseMatch,
  resolveProductImageUrl,
  mapSearchHitToCardItem,
  resolveCategoryBrowseHref,
  resolveProductPrices,
  type BrandFacet,
  type ProductSearchHit,
} from "@/lib/catalog";
import { buildProductPath } from "@/lib/catalog/buildProductPath";

const DEBOUNCE_MS = 280;
const SUGGEST_LIMIT = 8;

interface SuggestItem {
  key: string;
  name: string;
  href: string;
  brand?: string;
  imageUrl?: string;
  currentPrice: string | null;
  previousPrice: string | null;
  discountPercent: number | null;
}

function toSuggestItem(hit: ProductSearchHit): SuggestItem | null {
  const card = mapSearchHitToCardItem(hit);
  if (!card.sku && !card.href) return null;
  const prices = resolveProductPrices(hit);
  return {
    key: card.productId || card.sku || card.name,
    name: card.name,
    href: card.href || buildProductPath(card.sku, card.slug),
    brand: card.brand,
    imageUrl: card.imageUrl,
    currentPrice: formatClp(prices.current),
    previousPrice: formatClp(prices.previous),
    discountPercent: prices.discountPercent,
  };
}

export default function NavSearchBox() {
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const urlQuery = pathname === "/search" ? (searchParams.get("q") ?? "") : "";
  const [query, setQuery] = useState(urlQuery);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<SuggestItem[]>([]);
  const [rawHits, setRawHits] = useState<ProductSearchHit[]>([]);
  const [error, setError] = useState<string | null>(null);

  const trimmedQuery = query.trim();
  const phrases = useMemo(
    () => filterPhraseSuggestions(trimmedQuery),
    [trimmedQuery]
  );
  const brands: BrandFacet[] = useMemo(
    () => buildBrandFacets(rawHits),
    [rawHits]
  );

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const trimmed = query.trim();
    if (trimmed.length === 1) {
      setItems([]);
      setRawHits([]);
      setError("Escribe al menos 2 caracteres");
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const result = await getCatalogService().searchProducts({
          q: trimmed || undefined,
          page: 1,
          limit: SUGGEST_LIMIT,
        });
        if (controller.signal.aborted) return;
        const hits = result.data ?? [];
        setRawHits(hits);
        const mapped = hits
          .map(toSuggestItem)
          .filter((item): item is SuggestItem => Boolean(item));
        setItems(mapped);
        if (mapped.length === 0) {
          setError(trimmed ? "Sin resultados" : "Sin productos para mostrar");
        }
      } catch {
        if (controller.signal.aborted) return;
        setItems([]);
        setRawHits([]);
        setError("No se pudo cargar el listado");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query, open]);

  const close = () => setOpen(false);

  return (
    <div className="navSearchBox" ref={rootRef}>
      <form action="/search" className="searchForm" role="search">
        <input
          type="text"
          name="q"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Busca por nombre o compuesto del medicamento"
          className="searchInput"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
        />
        <div className="containerButtomSearch">
          <button type="submit" className="buttomSearch" aria-label="Buscar">
            <div className="buttomSearchIcon"></div>
          </button>
        </div>
      </form>

      {open ? (
        <div
          className="searchSuggestDropdown"
          id={listId}
          role="listbox"
          aria-label="Resultados de búsqueda"
        >
          <div className="searchSuggestHeader">
            <span>
              {trimmedQuery
                ? `Resultados para “${trimmedQuery}”`
                : "Búsquedas frecuentes"}
            </span>
            {loading ? (
              <span className="searchSuggestStatus">Buscando…</span>
            ) : null}
          </div>

          <div className="searchSuggestListContainer">
            <div className="searchCategoryList">
              {phrases.length > 0 ? (
                <div className="searchCategorySection">
                  <span className="searchCategorySecTitle">Sugerencias</span>
                  <ul className="searchCategoryListItems">
                    {phrases.map((item) => {
                      const highlight = highlightPhraseMatch(
                        item.phrase,
                        trimmedQuery
                      );
                      const phraseHref = `/search?q=${encodeURIComponent(item.phrase)}`;
                      return (
                        <li key={item.phrase}>
                          <Link
                            href={phraseHref}
                            className="searchSuggestPhrase"
                            onClick={close}
                          >
                            {highlight ? (
                              <>
                                {highlight.before}
                                {highlight.match}
                                <strong>{highlight.after}</strong>
                              </>
                            ) : (
                              item.phrase
                            )}
                          </Link>
                          {item.categories.map((cat) => (
                            <div className="searchSuggestCatLink" key={cat}>
                              en{" "}
                              <Link
                                href={resolveCategoryBrowseHref(cat, item.phrase)}
                                onClick={close}
                              >
                                {cat}
                              </Link>
                            </div>
                          ))}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null}

              {brands.length > 0 ? (
                <div className="searchCategorySection">
                  <span className="searchCategorySecTitle">
                    {trimmedQuery ? "Marcas" : "Marcas destacadas"}
                  </span>
                  <ul className="searchCategoryListItems">
                    {brands.map((brand) => (
                      <li key={brand.brand}>
                        <Link
                          href={brand.href}
                          className="searchBrandItem"
                          onClick={close}
                        >
                          + {brand.brand} ({brand.count})
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {trimmedQuery ? (
                <div className="searchCategorySection">
                  <Link
                    className="searchSuggestFooterLink"
                    href={`/search?q=${encodeURIComponent(trimmedQuery)}`}
                    onClick={close}
                  >
                    Ver todo en &quot;{trimmedQuery}&quot;
                  </Link>
                </div>
              ) : null}
            </div>

            {error && items.length === 0 ? (
              <p className="searchSuggestEmpty">{error}</p>
            ) : (
              <ul className="searchSuggestList">
                {items.map((item) => (
                  <li key={item.key} role="option">
                    <Link
                      href={item.href}
                      className="searchSuggestItem"
                      onClick={close}
                    >
                      <span className="searchSuggestThumb">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={resolveProductImageUrl(item.imageUrl)}
                          alt=""
                          onError={handleProductImageError}
                        />
                      </span>
                      <span className="searchSuggestText">
                        <span className="searchSuggestName">{item.name}</span>
                        {item.brand ? (
                          <span className="searchSuggestBrand">
                            {item.brand}
                          </span>
                        ) : null}
                      </span>
                      <span className="searchSuggestPricing">
                        {item.previousPrice ? (
                          <span className="searchSuggestOldPrice">
                            {item.previousPrice}
                          </span>
                        ) : null}
                        <span className="searchSuggestOfferRow">
                          {item.currentPrice ? (
                            <span className="searchSuggestPrice">
                              {item.currentPrice}
                            </span>
                          ) : (
                            <span className="searchSuggestPrice">
                              Por confirmar
                            </span>
                          )}
                          {item.discountPercent != null &&
                          item.discountPercent > 0 ? (
                            <span className="searchSuggestDiscount">
                              -{item.discountPercent}%
                            </span>
                          ) : null}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link
            href={
              trimmedQuery
                ? `/search?q=${encodeURIComponent(trimmedQuery)}`
                : "/search"
            }
            className="searchSuggestFooter"
            onClick={close}
          >
            {trimmedQuery
              ? `Ver todos los resultados de “${trimmedQuery}”`
              : "Ver todos los resultados"}
          </Link>
        </div>
      ) : null}
    </div>
  );
}
