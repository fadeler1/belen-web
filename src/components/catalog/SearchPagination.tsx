"use client";

import Link from "next/link";

interface SearchPaginationProps {
  page: number;
  totalPages: number;
  q: string;
  total: number;
  /** Si se omite, usa /search?q=&page= */
  buildPageHref?: (page: number) => string;
}

function defaultHref(q: string, page: number): string {
  const sp = new URLSearchParams();
  if (q) sp.set("q", q);
  if (page > 1) sp.set("page", String(page));
  const query = sp.toString();
  return query ? `/search?${query}` : "/search";
}

export default function SearchPagination({
  page,
  totalPages,
  q,
  total,
  buildPageHref,
}: SearchPaginationProps) {
  if (totalPages <= 1) return null;

  const hrefFor = (n: number) =>
    buildPageHref ? buildPageHref(n) : defaultHref(q, n);

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).slice(
    Math.max(0, page - 3),
    Math.min(totalPages, page + 2)
  );

  return (
    <nav className="searchPagination" aria-label="Paginación de resultados">
      <p className="searchPaginationMeta">
        Página {page} de {totalPages} · {total} producto{total === 1 ? "" : "s"}
      </p>
      <div className="searchPaginationControls">
        {page > 1 ? (
          <Link className="searchPageBtn" href={hrefFor(page - 1)}>
            Anterior
          </Link>
        ) : (
          <span className="searchPageBtn searchPageBtn--disabled">Anterior</span>
        )}

        {pages.map((n) => (
          <Link
            key={n}
            className={`searchPageBtn${n === page ? " searchPageBtn--active" : ""}`}
            href={hrefFor(n)}
            aria-current={n === page ? "page" : undefined}
          >
            {n}
          </Link>
        ))}

        {page < totalPages ? (
          <Link className="searchPageBtn" href={hrefFor(page + 1)}>
            Siguiente
          </Link>
        ) : (
          <span className="searchPageBtn searchPageBtn--disabled">Siguiente</span>
        )}
      </div>
    </nav>
  );
}
