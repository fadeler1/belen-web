"use client";

import { useCart } from "@/context/CartContext";
import {
  handleProductImageError,
  resolveProductImageUrl,
} from "@/lib/catalog/productImage";

export default function ShopCartDrawer() {
  const { lines, itemCount, totalLabel, updateQty, removeItem, isLoading, error } =
    useCart();

  return (
    <div className="shopCart">
      <div className="shopcartContainer">
        <div className="captionDisplay shopcartPadding">
          <div className="captionsIcon iconShopcart"></div>
          <p className="captionTitle shopcartTitlemaster">
            Tus Compras<span className="break"> en Belén</span>
          </p>
          <button className="shopcartClose" type="button">
            Cerrar <i className="bi bi-x-circle shopcartCloseIcon" aria-hidden="true" />
          </button>
          <p className="captionLead shopcartLeadmaster">
            Tienes{" "}
            <strong>
              {itemCount} producto{itemCount === 1 ? "" : "s"} en tu carrito
            </strong>{" "}
            verifica si esta correcta tu compra antes de continuar.
          </p>
        </div>

        <div className="shopcartInfoCont">
          <div className="shopcartProduct">
            <div className="shopcartProductList">
              {error ? (
                <p className="shopcartEmptyState">{error}</p>
              ) : null}

              {!isLoading && lines.length === 0 && !error ? (
                <p className="shopcartEmptyState">
                  Tu carrito está vacío. Agrega productos para continuar.
                </p>
              ) : null}

              {lines.map((line) => (
                <div className="cardShopcart" key={line.productId}>
                  <div className="shopcartProductImage">
                    <div className="productFilter"></div>
                    <img
                      src={resolveProductImageUrl(line.imageUrl)}
                      alt={line.name}
                      onError={handleProductImageError}
                    />
                  </div>
                  <div className="shopcartProductInfo">
                    <div className="shopcartPriceCont">
                      <div className="shopcartPriceInfo">
                        <button
                          className="shopcartRemoveproduct"
                          type="button"
                          aria-label={`Quitar ${line.name}`}
                          onClick={() => void removeItem(line.productId)}
                        ></button>
                        <p className="shopcartProductLaboratory">
                          {line.sku ? `SKU ${line.sku}` : "Belén"}
                        </p>
                        <p className="shopcartProductTitle">{line.name}</p>
                        {/* Descuento por línea: oculto hasta que el backend lo exponga */}
                        <p className="shopcartDiscount" hidden>
                          <i className="bi bi-check-circle-fill" aria-hidden="true" />{" "}
                          Descuento <strong>$0</strong>
                        </p>
                      </div>
                      <div className="shopcartData">
                        <div className="cantcontrolShopcart">
                          <button
                            type="button"
                            className="btn-menos shopcart"
                            onClick={() =>
                              void updateQty(line.productId, line.quantity - 1)
                            }
                          >
                            −
                          </button>
                          <input
                            type="number"
                            className="cantidadinputshopcart"
                            value={line.quantity}
                            min={1}
                            readOnly
                          />
                          <button
                            type="button"
                            className="btn-mas shopcart"
                            onClick={() =>
                              void updateQty(line.productId, line.quantity + 1)
                            }
                          >
                            +
                          </button>
                        </div>
                        <div className="shopcartContainerproducPrice">
                          <p className="shopcartProductPrice">{line.lineTotalLabel}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="shopcartTicket">
            <div className="shopcartTicketList">
              <div className="shopcartTicketTitle">
                <h3 className="shopcartTitle">Resumen de tu Compra</h3>
              </div>
              <div className="shopcartTicketDiscount">
                <div className="sctdProduct">
                  <p className="sctdnumSub">{itemCount}</p>
                  <p className="sctdtextSub">Items</p>
                </div>
                <div className="sctdSubtotal">
                  <p className="sctdnumSub">{totalLabel}</p>
                  <p className="sctdtextSub">Subtotal</p>
                </div>
              </div>
              <div className="shopcartTicketPrice">
                <p className="sctdtextSubtotal">
                  <strong>Total</strong>
                </p>
                <p className="sctdtextSubNote">(Valor sin beneficios y cargos)</p>
                <p className="sctdtextTotal">{totalLabel}</p>
              </div>
            </div>
            <div className="shopcartCheckoutContainer">
              <button
                className="shopcartCheckout"
                type="button"
                disabled={lines.length === 0}
              >
                <p className="shopcartCheckoutText">ir al Sistema de Pago</p>
                <i className="bi bi-arrow-right-circle"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
