"use client";

import Link from "next/link";

interface SearchPaginationProps {
  page: number;
  totalPages: number;
  q: string;
  total: number;
  /** Si se omite, usa /search?q=&page= */
  buildPageHref?: (page: number) => string;
  /** Alternativa serializable a buildPageHref (server components): pathname?page= */
  pathname?: string;
}

function pathnameHref(pathname: string, page: number): string {
  return page > 1 ? `${pathname}?page=${page}` : pathname;
}

function defaultHref(q: string, page: number): string {
  const sp = new URLSearchParams();
  if (q) sp.set("q", q);
  if (page > 1) sp.set("page", String(page));
  const query = sp.toString();
  return query ? `/search?${query}` : "/search";
}

/** Páginas visibles: primera, última y vecinas de la actual, con "…" en los saltos. */
function buildPageItems(page: number, totalPages: number): (number | "gap")[] {
  const visible = new Set<number>([1, totalPages]);
  for (let n = page - 1; n <= page + 1; n++) {
    if (n >= 1 && n <= totalPages) visible.add(n);
  }
  if (page <= 3) [2, 3, 4].forEach((n) => n <= totalPages && visible.add(n));
  if (page >= totalPages - 2) {
    [totalPages - 3, totalPages - 2, totalPages - 1].forEach(
      (n) => n >= 1 && visible.add(n)
    );
  }

  const sorted = [...visible].sort((a, b) => a - b);
  const items: (number | "gap")[] = [];
  sorted.forEach((n, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && n - prev > 1) {
      if (n - prev === 2) items.push(prev + 1);
      else items.push("gap");
    }
    items.push(n);
  });
  return items;
}

export default function SearchPagination({
  page,
  totalPages,
  q,
  total,
  buildPageHref,
  pathname,
}: SearchPaginationProps) {
  if (totalPages <= 1) return null;

  const hrefFor = (n: number) =>
    buildPageHref
      ? buildPageHref(n)
      : pathname
        ? pathnameHref(pathname, n)
        : defaultHref(q, n);

  const items = buildPageItems(page, totalPages);

  return (
    <nav className="searchPagination" aria-label="Paginación de resultados">
      <p className="searchPaginationMeta">
        Página <strong>{page}</strong> de <strong>{totalPages}</strong>
        <span className="searchPaginationDot" aria-hidden="true">
          ·
        </span>
        {total} producto{total === 1 ? "" : "s"}
      </p>
      <div className="searchPaginationControls">
        {page > 1 ? (
          <Link
            className="searchPageBtn searchPageBtn--nav"
            href={hrefFor(page - 1)}
            aria-label="Página anterior"
          >
            <i className="bi bi-chevron-left" aria-hidden="true" />
            <span className="searchPageNavLabel">Anterior</span>
          </Link>
        ) : (
          <span
            className="searchPageBtn searchPageBtn--nav searchPageBtn--disabled"
            aria-disabled="true"
          >
            <i className="bi bi-chevron-left" aria-hidden="true" />
            <span className="searchPageNavLabel">Anterior</span>
          </span>
        )}

        <div className="searchPageNumbers">
          {items.map((item, i) =>
            item === "gap" ? (
              <span key={`gap-${i}`} className="searchPageGap" aria-hidden="true">
                …
              </span>
            ) : (
              <Link
                key={item}
                className={`searchPageBtn${item === page ? " searchPageBtn--active" : ""}`}
                href={hrefFor(item)}
                aria-label={`Página ${item}`}
                aria-current={item === page ? "page" : undefined}
              >
                {item}
              </Link>
            )
          )}
        </div>

        {page < totalPages ? (
          <Link
            className="searchPageBtn searchPageBtn--nav"
            href={hrefFor(page + 1)}
            aria-label="Página siguiente"
          >
            <span className="searchPageNavLabel">Siguiente</span>
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </Link>
        ) : (
          <span
            className="searchPageBtn searchPageBtn--nav searchPageBtn--disabled"
            aria-disabled="true"
          >
            <span className="searchPageNavLabel">Siguiente</span>
            <i className="bi bi-chevron-right" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}
