export function formatClp(value: number | null | undefined): string | null {
  if (value == null || Number.isNaN(value)) return null;

  return `$${Math.round(value).toLocaleString("es-CL")}`;
}

export function resolveProductPrices(product: {
  listPrice?: number | null;
  price?: number | null;
  offerPrice?: number | null;
}): {
  current: number | null;
  previous: number | null;
  discountPercent: number | null;
} {
  const list = product.listPrice ?? null;
  const price = product.price ?? null;
  const offer = product.offerPrice ?? null;

  const current = offer ?? price ?? list;
  const previous =
    offer != null && (price ?? list) != null && (price ?? list)! > offer
      ? (price ?? list)
      : price != null && list != null && list > price
        ? list
        : null;

  let discountPercent: number | null = null;
  if (current != null && previous != null && previous > current) {
    discountPercent = Math.round(((previous - current) / previous) * 100);
  }

  return { current, previous, discountPercent };
}

export function resolveActiveSubstance(product: {
  pharmaceuticalForm?: string;
  activeSubstances?: string[];
  genericName?: string;
}): string {
  if (product.pharmaceuticalForm?.trim()) {
    return product.pharmaceuticalForm.trim();
  }
  if (product.activeSubstances?.length) {
    return product.activeSubstances.join(", ");
  }
  if (product.genericName?.trim()) return product.genericName.trim();
  return "—";
}

export function resolveProductPresentation(product: {
  presentation?: string;
  contentAmount?: number | null;
  contentUnit?: string;
}): string {
  if (product.presentation?.trim()) return product.presentation.trim();

  const amount = product.contentAmount;
  const unit = product.contentUnit?.trim();

  if (amount != null && unit) return `${amount} ${unit}`;
  if (amount != null) return String(amount);
  return "—";
}

export function resolveProductDescription(product: {
  longDescription?: string;
  shortDescription?: string;
  name?: string;
}): string {
  if (product.longDescription?.trim()) return product.longDescription.trim();
  if (product.shortDescription?.trim()) return product.shortDescription.trim();
  return "Pronto agregaremos más información sobre este producto.";
}
