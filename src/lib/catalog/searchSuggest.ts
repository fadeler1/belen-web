import type { ProductSearchHit } from "./types";

export interface PhraseSuggestion {
  phrase: string;
  categories: string[];
}

export interface BrandFacet {
  brand: string;
  count: number;
  href: string;
}

/** Frases frecuentes (misma idea que legacy/motor.js). */
export const CURATED_PHRASE_SUGGESTIONS: PhraseSuggestion[] = [
  { phrase: "aspirador nasal", categories: ["Infantil y Mamá", "Marcas Exclusivas"] },
  { phrase: "aspirador", categories: ["Infantil y Mamá", "Marcas Exclusivas"] },
  { phrase: "aspirina", categories: ["Medicamentos", "Bioequivalentes"] },
  { phrase: "aspen", categories: ["Medicamentos"] },
  { phrase: "paracetamol", categories: ["Medicamentos", "Bioequivalentes"] },
  { phrase: "ibuprofeno", categories: ["Medicamentos", "Fiebre y Dolor"] },
  { phrase: "antigripal", categories: ["Medicamentos", "Invierno"] },
];

const DEFAULT_EMPTY_PHRASES: PhraseSuggestion[] = [
  { phrase: "Aspirina", categories: ["Medicamentos"] },
  { phrase: "Aspirador nasal", categories: ["Infantil y Mamá"] },
];

function resolveHitBrand(hit: ProductSearchHit): string | null {
  const brand =
    (typeof hit.laboratoryName === "string" && hit.laboratoryName.trim()) ||
    (typeof hit.brandName === "string" && hit.brandName.trim()) ||
    (typeof hit.brand === "string" && hit.brand.trim()) ||
    "";
  return brand || null;
}

/** Filtra sugerencias curadas por query; vacío → frecuentes por defecto. */
export function filterPhraseSuggestions(
  query: string,
  limit = 6
): PhraseSuggestion[] {
  const trimmed = query.trim();
  if (!trimmed) {
    return DEFAULT_EMPTY_PHRASES.slice(0, limit);
  }

  const q = trimmed.toLowerCase();
  return CURATED_PHRASE_SUGGESTIONS.filter((item) =>
    item.phrase.toLowerCase().includes(q)
  ).slice(0, limit);
}

/** Agrega marcas desde los hits del search. */
export function buildBrandFacets(
  hits: ProductSearchHit[],
  limit = 8
): BrandFacet[] {
  const counts = new Map<string, { brand: string; count: number }>();

  for (const hit of hits) {
    const brand = resolveHitBrand(hit);
    if (!brand) continue;
    const key = brand.toUpperCase();
    const prev = counts.get(key);
    if (prev) {
      prev.count += 1;
    } else {
      counts.set(key, { brand: key, count: 1 });
    }
  }

  return Array.from(counts.values())
    .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand))
    .slice(0, limit)
    .map((item) => ({
      brand: item.brand,
      count: item.count,
      href: `/search?q=${encodeURIComponent(item.brand)}`,
    }));
}

/** Resalta el match del query en la frase (sufijo en strong, estilo legacy). */
export function highlightPhraseMatch(
  phrase: string,
  query: string
): { before: string; match: string; after: string } | null {
  const trimmed = query.trim();
  if (!trimmed) return null;
  const lower = phrase.toLowerCase();
  const q = trimmed.toLowerCase();
  const index = lower.indexOf(q);
  if (index === -1) return null;
  return {
    before: phrase.slice(0, index),
    match: phrase.slice(index, index + trimmed.length),
    after: phrase.slice(index + trimmed.length),
  };
}
