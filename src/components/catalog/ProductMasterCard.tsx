"use client";

import { formatClp } from "@/lib/catalog/formatProduct";
import { buildProductPath } from "@/lib/catalog/buildProductPath";
import {
  handleProductImageError,
  resolveProductImageUrl,
} from "@/lib/catalog/productImage";
import type { ProductCollectionItem } from "@/lib/catalog/types";
import { useCart } from "@/context/CartContext";

function resolveCategoryClass(item: ProductCollectionItem): string {
  if (item.bioequivalent) return "bioequivalenteColor";

  const tone = (item.categoryTone ?? "").toLowerCase();
  const category = (item.category ?? "").toLowerCase();

  if (
    tone === "baby" ||
    tone === "bebes" ||
    category.includes("bebe") ||
    category.includes("bebés")
  ) {
    return "babyColor";
  }
  if (tone === "natural" || category.includes("natural")) {
    return "naturalColor";
  }
  if (
    tone === "beauty" ||
    tone === "belleza" ||
    category.includes("belleza")
  ) {
    return "bellezaColor";
  }
  if (
    tone === "bioequivalent" ||
    tone === "bioequivalente" ||
    category.includes("bioequivalente")
  ) {
    return "bioequivalenteColor";
  }

  return "";
}

interface ProductMasterCardProps {
  item: ProductCollectionItem;
  className?: string;
}

export default function ProductMasterCard({
  item,
  className = "cardproductMaster animationGrid",
}: ProductMasterCardProps) {
  const { addItem, openDrawer } = useCart();
  const href =
    item.href?.trim() || buildProductPath(item.sku, item.slug);
  const unitPrice = item.offerPrice ?? item.price ?? 0;
  const currentPrice = formatClp(item.offerPrice ?? item.price);
  const listPrice = formatClp(item.listPrice);
  const showOldPrice =
    item.listPrice != null &&
    item.price != null &&
    item.listPrice > (item.offerPrice ?? item.price);
  const discount =
    item.discountPercent != null && item.discountPercent > 0
      ? `-${Math.round(item.discountPercent)}%`
      : null;
  const categoryClass = resolveCategoryClass(item);
  const imageUrl = resolveProductImageUrl(item.imageUrl);
  const productId = item.productId || item.sku;

  const handleAdd = async (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    if (!productId || !unitPrice) return;
    try {
      await addItem({
        productId,
        quantity: 1,
        price: unitPrice,
        name: item.name,
        imageUrl,
        sku: item.sku,
        slug: item.slug,
      });
      openDrawer();
    } catch {
      // El error queda en CartContext; no mostrar alert bloqueante.
    }
  };

  return (
    <div className={className}>
      <button
        type="button"
        className="productButtom"
        aria-label={`Agregar ${item.name} al carrito`}
        onClick={handleAdd}
      >
        <div className="productbuttomIcon"></div>
      </button>
      <a
        href={href}
        style={{
          textDecoration: "none",
          color: "inherit",
          display: "block",
          height: "100%",
        }}
      >
        <div className="cardproductinfoMaster">
          <div className="productcardImage">
            <div className="productFilter"></div>
            <img
              className="imgcardMaster"
              src={imageUrl}
              alt={item.name}
              onError={handleProductImageError}
            />
          </div>

          <div className="cardproductInfo">
            <div className="cardproductInfogrid">
              {item.brand ? (
                <p className="productLaboratoryXl">{item.brand}</p>
              ) : null}
              {item.category ? (
                <p
                  className={`productCategoriesXl${categoryClass ? ` ${categoryClass}` : ""}`}
                >
                  {item.category}
                </p>
              ) : null}
              <div className="spacer"></div>
              <h3 className="productcardTitle">{item.name}</h3>
              {discount ? (
                <p className="productDiscountXl">{discount}</p>
              ) : null}
              {showOldPrice && listPrice ? (
                <p className="productOldpriceXl">{listPrice}</p>
              ) : null}
              {currentPrice ? (
                <p className="productNewpriceXl">{currentPrice}</p>
              ) : (
                <p className="productNewpriceXl">Precio por confirmar</p>
              )}
            </div>
          </div>
        </div>
      </a>
    </div>
  );
}
