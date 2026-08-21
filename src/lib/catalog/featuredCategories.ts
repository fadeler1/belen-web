export interface FeaturedCategory {
  /** Slug en URL: /categoria?cat=bebes */
  slug: string;
  /** Nombre visible */
  name: string;
  /** Término de búsqueda en catalog-service */
  searchQuery: string;
  /** Imagen del tile en home */
  homeImage: string;
  /** Icono del header de categoría */
  headerIcon: string;
  /** Color de fondo del header (mismo tono del fondo de la foto) */
  headerBgColor: string;
  /** Filtrar solo bioequivalentes */
  bioequivalent?: boolean;
  /** Clase de tono para badges */
  tone?: string;
}

export const FEATURED_CATEGORIES: FeaturedCategory[] = [
  {
    slug: "bebes",
    name: "Bebés",
    searchQuery: "bebé",
    homeImage: "/static/images/CategoryImages_Baby.jpg",
    headerIcon: "/static/images/CategoryImages_Baby.jpg",
    headerBgColor: "#52cce7",
    tone: "baby",
  },
  {
    slug: "natural",
    name: "Natural",
    searchQuery: "natural",
    homeImage: "/static/images/CategoryImages_Natural.jpg",
    headerIcon: "/static/images/CategoryImages_Natural.jpg",
    headerBgColor: "#869c82",
    tone: "natural",
  },
  {
    slug: "bioequivalente",
    name: "Bioequivalente",
    searchQuery: "bioequivalente",
    homeImage: "/static/images/CategoryImages_Bioequivalente.jpg",
    headerIcon: "/static/images/CategoryImages_Bioequivalente.jpg",
    headerBgColor: "#f5d547",
    bioequivalent: true,
    tone: "bioequivalent",
  },
  {
    slug: "belleza",
    name: "Belleza",
    searchQuery: "belleza",
    homeImage: "/static/images/CategoryImages_Belleza.jpg",
    headerIcon: "/static/images/CategoryImages_Belleza.jpg",
    headerBgColor: "#ec5aa0",
    tone: "beauty",
  },
  {
    slug: "perfumeria",
    name: "Perfumeria",
    searchQuery: "perfume",
    homeImage: "/static/images/CategoryImages_Perfumeria.jpg",
    headerIcon: "/static/images/CategoryImages_Perfumeria.jpg",
    headerBgColor: "#e8a87c",
    tone: "beauty",
  },
  {
    slug: "veterinaria",
    name: "Veterinaria",
    searchQuery: "veterinaria",
    homeImage: "/static/images/CategoryImages_Veterinaria.jpg",
    headerIcon: "/static/images/CategoryImages_Veterinaria.jpg",
    headerBgColor: "#8f74b8",
  },
];

export function normalizeCategorySlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getFeaturedCategoryBySlug(
  slugOrName: string | null | undefined
): FeaturedCategory | null {
  if (!slugOrName?.trim()) return FEATURED_CATEGORIES[0] ?? null;
  const key = normalizeCategorySlug(slugOrName);

  return (
    FEATURED_CATEGORIES.find(
      (cat) =>
        cat.slug === key ||
        normalizeCategorySlug(cat.name) === key ||
        normalizeCategorySlug(cat.searchQuery) === key
    ) ?? null
  );
}

export function buildCategoryHref(slug: string): string {
  return `/categoria?cat=${encodeURIComponent(slug)}`;
}

/** Resuelve un nombre de categoría curada a href de /categoria o /search. */
export function resolveCategoryBrowseHref(
  categoryLabel: string,
  fallbackQuery: string
): string {
  const featured = getFeaturedCategoryBySlug(categoryLabel);
  if (featured) return buildCategoryHref(featured.slug);
  return `/search?q=${encodeURIComponent(fallbackQuery || categoryLabel)}`;
}
