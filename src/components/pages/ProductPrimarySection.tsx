"use client";

import { useId, useRef, useState } from "react";
import type { CatalogProduct } from "@/lib/catalog";
import {
  formatClp,
  handleProductImageError,
  PRODUCT_IMAGE_PLACEHOLDER,
  resolveActiveSubstance,
  parseProductDescription,
  resolveProductDescription,
  resolveProductPresentation,
  resolveProductPrices,
} from "@/lib/catalog";
import { useCart } from "@/context/CartContext";

interface ProductPrimarySectionProps {
  product: CatalogProduct;
}

export default function ProductPrimarySection({
  product,
}: ProductPrimarySectionProps) {
  const { addItem, openDrawer } = useCart();
  const [adding, setAdding] = useState(false);
  const qtyRef = useRef<HTMLInputElement>(null);

  const validImages = (product.images ?? []).filter((image) => image.url?.trim());
  const images =
    validImages.length > 0
      ? validImages
      : [{ url: PRODUCT_IMAGE_PLACEHOLDER, alt: product.name }];

  const prices = resolveProductPrices(product);
  const currentPrice = formatClp(prices.current);
  const previousPrice = formatClp(prices.previous);
  const presentation = resolveProductPresentation(product);
  const activeSubstance = resolveActiveSubstance(product);
  const concentration = product.concentration?.trim() || "—";
  const description = resolveProductDescription(product);
  const descriptionBlocks = parseProductDescription(description);
  const isLongDescription = description.length > 320;
  const descriptionToggleId = useId();
  const laboratory = product.laboratoryName?.trim() || "Farmacia Belén";
  const unitPrice = prices.current ?? 0;
  const productId = product._id || product.sku;

  const handleAdd = async () => {
    if (!productId || !unitPrice || adding) return;
    const quantity = Math.max(
      1,
      Number.parseInt(qtyRef.current?.value || "1", 10) || 1
    );
    setAdding(true);
    try {
      await addItem({
        productId,
        quantity,
        price: unitPrice,
        name: product.name,
        imageUrl: images[0]?.url,
        sku: product.sku,
        slug: product.slug,
      });
      openDrawer();
    } catch {
      // El error queda en CartContext; no mostrar alert bloqueante.
    } finally {
      setAdding(false);
    }
  };

  return (
    <>
      <div className="snapModule productPrimary">
        <div className="contentWrapper productWrapper">
          <div className="productGallery">
            <div className="productFilter"></div>
            <div className="prodImageContainer">
              <div className="gallerySliderTrack">
                {images.map((image, index) => (
                  <div className="gallerySliderSlide" key={image._id ?? image.url}>
                    <img
                      className="productHeroImage"
                      src={image.url}
                      alt={image.alt || product.name}
                      onError={handleProductImageError}
                    />
                  </div>
                ))}
              </div>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    className="gallerySliderBtn prevBtn"
                    aria-label="Anterior imagen"
                  >
                    <i className="bi bi-chevron-left"></i>
                  </button>
                  <button
                    type="button"
                    className="gallerySliderBtn nextBtn"
                    aria-label="Siguiente imagen"
                  >
                    <i className="bi bi-chevron-right"></i>
                  </button>
                  <div className="gallerySliderIndicators">
                    {images.map((image, index) => (
                      <span
                        key={image._id ?? `${image.url}-dot`}
                        className={`indicator${index === 0 ? " active" : ""}`}
                      ></span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="productDetailsMain">
            <div className="productinfoContain">
              <h1 className="prodTitle">{product.name}</h1>
              {prices.discountPercent != null && (
                <p className="prodDiscount">-{prices.discountPercent}%</p>
              )}
            </div>

            <p className="prodLaboratory">{laboratory}</p>

            <div className="productpriceContain">
              <p className="prodNewprice">
                {currentPrice ?? "Precio por confirmar"}
              </p>
              {previousPrice && <p className="prodOldprice">{previousPrice}</p>}
              <div className="spacer"></div>
              <div className="contProdCant">
                <div className="cantcontrolProduct">
                  <button type="button" className="btn-menos product">
                    −
                  </button>
                  <input
                    type="number"
                    className="cantidadinputProduct"
                    defaultValue={1}
                    min={1}
                    readOnly
                    ref={qtyRef}
                  />
                  <button type="button" className="btn-mas product">
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="contProductDetailmaster">
              <div className="contProductDetail">
                <p className="princActivo">Principio Activo</p>
                <p className="princActivoValue">{activeSubstance}</p>
              </div>

              <div className="contProductDetail">
                <p className="capsulas">Presentación</p>
                <p className="capsulasValue">{presentation}</p>
              </div>

              <div className="contProductDetail">
                <p className="miligramos">Concentración</p>
                <p className="miligramosValue">{concentration}</p>
              </div>
            </div>

            {product.requiresPrescription && (
              <p className="prodPrescriptionNotice">
                <i className="bi bi-file-earmark-medical" aria-hidden="true" />{" "}
                Requiere receta médica
              </p>
            )}

            <div className="servdeliveryCont">
              <div className="deliveryOption deliveryHighlight">
                <p className="deliveryAvailable">
                  <i className="bi bi-check-circle-fill"></i>Disponible
                </p>
                <div className="deliveryIcon belenPreferente"></div>
                <div className="deliveryServiceTitle">
                  <p className="titleDelivery">Belén Preferente</p>
                  <p className="leadDelivery">
                    Retira gratis en tu farmacia Belén sin hacer filas
                  </p>
                </div>
                <div className="deliveryServicePrice">
                  <p className="priceDelivery">$0 GRATIS</p>
                </div>
              </div>
              <div className="deliveryOption">
                <p className="deliveryAvailable">
                  <i className="bi bi-check-circle-fill"></i>Disponible - En tu
                  Comuna
                </p>
                <div className="deliveryIcon belenExpress"></div>
                <div className="deliveryServiceTitle">
                  <p className="titleDelivery">Belén Express</p>
                  <p className="leadDelivery">
                    Servicio entrega rapida en la puerta de tu casa
                  </p>
                </div>
                <div className="deliveryServicePrice">
                  <p className="priceDelivery">$1.320 Aprox.</p>
                </div>
              </div>
            </div>

            <div className="infoPrincipal">
              <button
                type="button"
                className="botonAddcart"
                onClick={() => void handleAdd()}
                disabled={adding || !unitPrice}
              >
                {adding ? "Agregando…" : "Añadir a tu Compra"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="snapModule productSecondary">
        <div className="contentWrapper">
          <div className="productoDescription">
            <div className="titleContDescription">
              <div className="iconDescription"></div>
              <h2 className="titleDescription">
                Te contamos <strong>para qué sirve</strong>
              </h2>
            </div>
            <div className="beneficiosTextContainer">
              {isLongDescription ? <input type="checkbox" id={descriptionToggleId} /> : null}
              <div
                className={`beneficiosText${
                  isLongDescription ? " beneficiosText--collapsible" : ""
                }`}
              >
                {descriptionBlocks.map((block, index) => {
                  if (block.type === "heading") {
                    return (
                      <h3 key={index} className="descriptionHeading">
                        {block.text}
                      </h3>
                    );
                  }
                  if (block.type === "list") {
                    return (
                      <ul key={index} className="descriptionList">
                        {block.items.map((item) => (
                          <li key={item.label}>
                            <strong>{item.label}:</strong> {item.text}
                          </li>
                        ))}
                      </ul>
                    );
                  }
                  return <p key={index}>{block.text}</p>;
                })}
              </div>
              {isLongDescription ? (
                <label htmlFor={descriptionToggleId} className="boton"></label>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
