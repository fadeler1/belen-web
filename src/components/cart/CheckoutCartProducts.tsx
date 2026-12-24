"use client";

import { useEffect } from "react";
import { useCart } from "@/context/CartContext";
import {
  formatClp,
  handleProductImageError,
  resolveProductImageUrl,
} from "@/lib/catalog";

/**
 * Lista de productos del checkout alimentada por cart-service.
 * Usa data-unit-price para que checkout.ts recalcule totales.
 */
export default function CheckoutCartProducts() {
  const { lines, updateQty, removeItem, isLoading } = useCart();

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("belen:checkout-recalc"));
  }, [lines]);

  if (isLoading && lines.length === 0) {
    return (
      <div className="checkoutProductsList" id="checkoutProductsContainer">
        <p className="checkoutEmptyCart">Cargando tu carrito…</p>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="checkoutProductsList" id="checkoutProductsContainer">
        <p className="checkoutEmptyCart">
          Tu carrito está vacío. Vuelve al catálogo para agregar productos.
        </p>
      </div>
    );
  }

  return (
    <div className="checkoutProductsList" id="checkoutProductsContainer">
      {lines.map((line) => {
        return (
          <div
            className="checkoutProductRow"
            data-prod-id={line.productId}
            data-unit-price={line.price}
            data-cart-managed="true"
            key={line.productId}
          >
            <img
              src={resolveProductImageUrl(line.imageUrl)}
              alt={line.name}
              className="checkoutProductImg"
              onError={handleProductImageError}
            />
            <div className="checkoutProductDetails">
              <div className="checkoutProductMain">
                <h4>{line.name}</h4>
                <p className="productPack">
                  {line.sku ? `SKU ${line.sku}` : "Producto Belén"}
                </p>
              </div>
              <div className="checkoutProductPriceRow">
                <div className="qtyControls">
                  <button
                    type="button"
                    className="btnQty btnQtyMinus"
                    data-target={line.productId}
                    disabled={line.quantity <= 1}
                    onClick={() => {
                      if (line.quantity <= 1) return;
                      void updateQty(line.productId, line.quantity - 1);
                    }}
                  >
                    −
                  </button>
                  <span className="qtyValue" id={`qty-${line.productId}`}>
                    {line.quantity}
                  </span>
                  <button
                    type="button"
                    className="btnQty btnQtyPlus"
                    data-target={line.productId}
                    onClick={() =>
                      void updateQty(line.productId, line.quantity + 1)
                    }
                  >
                    +
                  </button>
                </div>
                <div className="priceContainer">
                  <span className="priceSubtotal" id={`subtotal-${line.productId}`}>
                    {line.lineTotalLabel}
                  </span>
                  <span className="priceUnit">
                    ({formatClp(line.price) ?? "$0"} c/u)
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="btnDeleteProduct"
                data-delete={line.productId}
                onClick={() => void removeItem(line.productId)}
              >
                <i className="bi bi-trash3-fill"></i> Eliminar producto
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
