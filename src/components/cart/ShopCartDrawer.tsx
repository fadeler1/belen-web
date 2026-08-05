"use client";

import { useCart } from "@/context/CartContext";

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
            Cerrar X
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
                  <button
                    className="shopcartRemoveproduct"
                    type="button"
                    aria-label={`Quitar ${line.name}`}
                    onClick={() => void removeItem(line.productId)}
                  ></button>
                  <div className="shopcartProductImage">
                    <div className="productFilter"></div>
                    <img
                      src={line.imageUrl || "/static/catalog/lirex.jpg"}
                      alt={line.name}
                    />
                  </div>
                  <div className="shopcartProductInfo">
                    <div className="shopcartPriceCont">
                      <div className="shopcartPriceInfo">
                        <p className="shopcartProductLaboratory">
                          {line.sku ? `SKU ${line.sku}` : "Belén"}
                        </p>
                        <p className="shopcartProductTitle">{line.name}</p>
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
                        <p className="shopcartProductPrice">{line.lineTotalLabel}</p>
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
                  <p className="sctdtextSub">Items</p>
                  <p className="sctdnumSub">{itemCount}</p>
                </div>
                <div className="sctdSubtotal">
                  <p className="sctdtextSub">Subtotal</p>
                  <p className="sctdnumSub">{totalLabel}</p>
                </div>
              </div>
              <div className="shopcartTicketPrice">
                <p className="sctdtextSub">Total</p>
                <p className="sctdtextTotal">{totalLabel}</p>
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
    </div>
  );
}
