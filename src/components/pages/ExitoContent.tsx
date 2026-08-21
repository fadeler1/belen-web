"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { formatClp } from "@/lib/catalog";
import {
  readCreatedOrder,
  readOrderDraft,
  saveCreatedOrder,
  saveOrderDraft,
  submitOrderFromDraft,
  type OmsOrder,
  type OrderDraft,
} from "@/lib/orders";
import { PAYMENT_STORAGE_KEYS } from "@/lib/payment";
import { getDisplayName } from "@/lib/user/getDisplayName";

function deliveryLabel(draft: OrderDraft | null): {
  type: string;
  address: string;
  time: string;
  pickup: boolean;
} {
  const isPickup = draft?.shippingMethod === "preferente";
  if (isPickup) {
    return {
      type: "Retiro en Farmacia Belén (Gratis)",
      address:
        draft?.addressText ||
        "Av. Libertador Bernardo O'Higgins 980 (Centro)",
      time: "Listo para retiro en 30 minutos (Hoy)",
      pickup: true,
    };
  }
  return {
    type: "Despacho Express a Domicilio",
    address: draft?.addressText || "Dirección confirmada en checkout",
    time: "Hoy en menos de 2 horas (antes de las 21:00 hrs)",
    pickup: false,
  };
}

function ExitoOrderSkeleton() {
  return (
    <>
      <div className="successOrderInfoBox" aria-busy="true" aria-live="polite">
        <p className="orderNumberLabel">Número de tu pedido:</p>
        <span className="exitoSkeletonBlock" style={{ width: "70%" }} />

        <div className="orderSummaryDetails">
          {[0, 1, 2].map((i) => (
            <div className="exitoSkeletonRow" key={i}>
              <span className="exitoSkeletonAvatar" />
              <div className="exitoSkeletonStack">
                <span
                  className="exitoSkeletonLine"
                  style={{ width: i === 0 ? "35%" : "45%" }}
                />
                <span
                  className="exitoSkeletonLine"
                  style={{ width: i === 1 ? "80%" : "60%" }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        className="successOrderInfoBox"
        style={{ marginTop: "1rem" }}
        aria-hidden="true"
      >
        <p className="orderNumberLabel">Productos del pedido</p>
        <div className="orderSummaryDetails">
          {[0, 1].map((i) => (
            <div className="exitoSkeletonRow" key={i}>
              <span className="exitoSkeletonAvatar" />
              <div className="exitoSkeletonStack">
                <span className="exitoSkeletonLine" style={{ width: "70%" }} />
                <span className="exitoSkeletonLine" style={{ width: "40%" }} />
              </div>
              <span
                className="exitoSkeletonLine"
                style={{ width: "3.5rem", marginTop: "0.55rem" }}
              />
            </div>
          ))}
        </div>
        <div
          className="orderSummaryDetails"
          style={{
            marginTop: "0.75rem",
            borderTop: "1px dashed #ddd",
            paddingTop: "0.75rem",
          }}
        >
          {[0, 1, 2].map((i) => (
            <div
              className="exitoSkeletonRow"
              key={i}
              style={{ alignItems: "center" }}
            >
              <span
                className="exitoSkeletonLine"
                style={{ width: i === 2 ? "40%" : "30%", flex: 1 }}
              />
              <span
                className="exitoSkeletonLine"
                style={{ width: "4rem" }}
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default function ExitoContent() {
  const { user } = useAuth();
  const { completeAfterCheckout } = useCart();
  const ranRef = useRef(false);
  const [draft, setDraft] = useState<OrderDraft | null>(null);
  const [order, setOrder] = useState<OmsOrder | null>(null);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(true);
  const [paymentBuyOrder, setPaymentBuyOrder] = useState<string | null>(null);
  const [storedUserName, setStoredUserName] = useState<string | null>(null);

  useEffect(() => {
    if (ranRef.current) return;
    ranRef.current = true;

    const params = new URLSearchParams(window.location.search);
    const paymentOrder =
      params.get("orden") ||
      sessionStorage.getItem(PAYMENT_STORAGE_KEYS.buyOrder) ||
      localStorage.getItem(PAYMENT_STORAGE_KEYS.buyOrder) ||
      "paid";
    const omsOrderNumber = params.get("oms");
    const omsErrorParam = params.get("omsError");

    setPaymentBuyOrder(paymentOrder === "paid" ? null : paymentOrder);
    setStoredUserName(localStorage.getItem("userName"));

    let existingDraft = readOrderDraft(
      paymentOrder === "paid" ? null : paymentOrder
    );
    setDraft(existingDraft);

    const rotatedKey = PAYMENT_STORAGE_KEYS.cartRotatedForOrder;
    const alreadyDone =
      sessionStorage.getItem(rotatedKey) === paymentOrder ||
      localStorage.getItem(rotatedKey) === paymentOrder;

    void (async () => {
      try {
        // Hidratar desde servidor si localStorage se perdió en Transbank
        let serverOms: OmsOrder | null = null;
        if (paymentOrder && paymentOrder !== "paid") {
          try {
            const res = await fetch(
              `/api/orders/draft?buyOrder=${encodeURIComponent(paymentOrder)}`,
              { headers: { Accept: "application/json" }, cache: "no-store" }
            );
            if (res.ok) {
              const payload = (await res.json()) as {
                draft?: OrderDraft | null;
                omsOrder?: OmsOrder | null;
              };
              if (payload.draft?.items?.length) {
                existingDraft = payload.draft;
                saveOrderDraft(payload.draft);
                setDraft(payload.draft);
              }
              if (payload.omsOrder?.orderNumber) {
                serverOms = payload.omsOrder;
              }
            }
          } catch {
            // ignore — seguimos con localStorage / params
          }
        }

        // Pedido ya creado en servidor (/pago/retorno)
        if (omsOrderNumber || serverOms) {
          const fromServer: OmsOrder = serverOms || {
            orderNumber: omsOrderNumber!,
            customerName: existingDraft?.customerName,
            customerEmail: existingDraft?.customerEmail,
            total: existingDraft?.total,
            subtotal: existingDraft?.subtotal,
            discount: existingDraft?.discount,
            shippingCost: existingDraft?.shippingCost,
            items: existingDraft?.items.map((item) => ({
              productId: item.productId,
              sku: item.sku,
              productName: item.name,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              lineTotal: item.unitPrice * item.quantity,
            })),
            shippingAddress: existingDraft?.addressText
              ? {
                  address: existingDraft.addressText,
                  fullAddress: existingDraft.addressText,
                }
              : undefined,
          };
          if (omsOrderNumber && !fromServer.orderNumber) {
            fromServer.orderNumber = omsOrderNumber;
          }
          saveCreatedOrder(fromServer);
          setOrder(fromServer);
        } else if (omsErrorParam) {
          setOrderError(decodeURIComponent(omsErrorParam));
          // Fallback cliente si aún hay draft
          if (existingDraft?.items?.length) {
            const created = await submitOrderFromDraft(existingDraft);
            saveCreatedOrder(created);
            setOrder(created);
            setOrderError(null);
          }
        } else if (existingDraft?.items?.length) {
          const created = await submitOrderFromDraft(existingDraft);
          saveCreatedOrder(created);
          setOrder(created);
        } else {
          const existingOrder = readCreatedOrder();
          if (existingOrder) {
            setOrder(existingOrder);
          } else {
            setOrderError(
              "No encontramos el detalle del pedido para registrarlo en OMS."
            );
          }
        }
      } catch (err) {
        setOrderError(
          err instanceof Error
            ? err.message
            : "No se pudo registrar el pedido en OMS"
        );
      } finally {
        setIsRegistering(false);
      }

      if (!alreadyDone) {
        sessionStorage.setItem(rotatedKey, paymentOrder);
        localStorage.setItem(rotatedKey, paymentOrder);
        await completeAfterCheckout().catch(() => undefined);
        sessionStorage.removeItem(PAYMENT_STORAGE_KEYS.token);
        sessionStorage.removeItem(PAYMENT_STORAGE_KEYS.amount);
      }
    })();
  }, [completeAfterCheckout]);

  useEffect(() => {
    const savedName =
      order?.customerName ||
      draft?.customerName ||
      user?.fullName ||
      storedUserName;
    const greetEl = document.getElementById("navGreetName");
    if (savedName && greetEl) {
      greetEl.textContent = getDisplayName(savedName);
    }
  }, [user, order, draft, storedUserName]);

  const delivery = deliveryLabel(draft);
  const customerName =
    order?.customerName ||
    draft?.customerName ||
    user?.fullName ||
    storedUserName ||
    "Cliente";
  const orderNumber =
    order?.orderNumber || paymentBuyOrder || "—";
  const items = order?.items?.length
    ? order.items.map((line) => ({
        name: line.productName || line.name || line.sku || "Producto",
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        lineTotal: line.lineTotal ?? line.unitPrice * line.quantity,
        imageUrl: draft?.items.find(
          (d) => d.sku === line.sku || d.productId === line.productId
        )?.imageUrl,
      }))
    : (draft?.items || []).map((line) => ({
        name: line.name,
        quantity: line.quantity,
        unitPrice: line.unitPrice,
        lineTotal: line.unitPrice * line.quantity,
        imageUrl: line.imageUrl,
      }));

  const total = order?.total ?? draft?.total ?? 0;
  const subtotal = order?.subtotal ?? draft?.subtotal ?? total;
  const discount = order?.discount ?? draft?.discount ?? 0;
  const shippingCost = order?.shippingCost ?? draft?.shippingCost ?? 0;

  return (
    <>
      <div className="snapModule successStepSection">
        <div className="successMainContainer">
          <div className="successCardContainer">
            <div className="successIconContainer">
              <i className="bi bi-check-circle-fill" aria-hidden="true" />
            </div>

            <h1 className="successMainTitle">¡Pago Realizado con Éxito!</h1>
            <p className="successMainSubtitle">
              Tu transacción ha sido procesada de manera segura.
              {isRegistering
                ? " Estamos cargando el detalle de tu pedido..."
                : null}
            </p>

            {isRegistering ? (
              <ExitoOrderSkeleton />
            ) : (
              <>
                <div className="successOrderInfoBox">
                  <div className="belenLogo"></div>

                  <p className="orderNumberLabel">Número de tu pedido:</p>
                  <p className="orderNumberValue" id="successOrderNumber">
                    #{orderNumber}
                  </p>

                  <div className="orderSummaryDetails">
                    <div className="infoDetailRow">
                      <i className="bi bi-person-fill" aria-hidden="true" />
                      <div>
                        <strong>Cliente:</strong>
                        <p id="successClient">{customerName}</p>
                        {(order?.customerEmail || draft?.customerEmail) && (
                          <p className="detailSubText">
                            {order?.customerEmail || draft?.customerEmail}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="infoDetailRow">
                      <i className="bi bi-geo-alt-fill" aria-hidden="true" />
                      <div>
                        <strong>Tipo de Entrega:</strong>
                        <p id="successDeliveryType">{delivery.type}</p>
                        <p
                          id="successDeliveryAddress"
                          className="detailSubText"
                        >
                          {order?.shippingAddress?.fullAddress ||
                            order?.shippingAddress?.address ||
                            delivery.address}
                        </p>
                      </div>
                    </div>

                    <div className="infoDetailRow">
                      <i className="bi bi-clock-fill" aria-hidden="true" />
                      <div>
                        <strong>Tiempo Estimado:</strong>
                        <p
                          id="successDeliveryTime"
                          className={`timeValueHighlight${delivery.pickup ? " pickup" : ""}`}
                        >
                          {delivery.time}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {items.length > 0 ? (
                  <div
                    className="successOrderInfoBox"
                    style={{ marginTop: "1rem" }}
                  >
                    <p className="orderNumberLabel">Productos del pedido</p>
                    <div className="orderSummaryDetails">
                      {items.map((item, index) => (
                        <div
                          className="infoDetailRow"
                          key={`${item.name}-${index}`}
                        >
                          {item.imageUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.imageUrl}
                              alt=""
                              width={40}
                              height={40}
                              style={{
                                borderRadius: 8,
                                objectFit: "cover",
                                flexShrink: 0,
                              }}
                            />
                          ) : (
                            <i
                              className="bi bi-capsule"
                              aria-hidden="true"
                            />
                          )}
                          <div style={{ flex: 1 }}>
                            <strong>{item.name}</strong>
                            <p className="detailSubText">
                              {item.quantity} ×{" "}
                              {formatClp(item.unitPrice) ?? "$0"}
                            </p>
                          </div>
                          <p style={{ fontWeight: 600 }}>
                            {formatClp(item.lineTotal) ?? "$0"}
                          </p>
                        </div>
                      ))}
                    </div>
                    <div
                      className="orderSummaryDetails"
                      style={{
                        marginTop: "0.75rem",
                        borderTop: "1px dashed #ddd",
                        paddingTop: "0.75rem",
                      }}
                    >
                      <div className="infoDetailRow">
                        <span>Subtotal</span>
                        <strong>{formatClp(subtotal) ?? "$0"}</strong>
                      </div>
                      {discount > 0 ? (
                        <div className="infoDetailRow">
                          <span>Descuentos</span>
                          <strong>-{formatClp(discount) ?? "$0"}</strong>
                        </div>
                      ) : null}
                      <div className="infoDetailRow">
                        <span>Despacho</span>
                        <strong>
                          {shippingCost > 0
                            ? formatClp(shippingCost)
                            : "Gratis"}
                        </strong>
                      </div>
                      <div className="infoDetailRow">
                        <strong>Total pagado</strong>
                        <strong>{formatClp(total) ?? "$0"}</strong>
                      </div>
                    </div>
                  </div>
                ) : null}

                {orderError ? (
                  <div
                    className="successNoticeBox"
                    style={{ background: "#fff4f4" }}
                  >
                    <i
                      className="bi bi-exclamation-triangle-fill"
                      aria-hidden="true"
                    />
                    <p>
                      El pago fue exitoso, pero el pedido aún no quedó en OMS:{" "}
                      {orderError}
                    </p>
                    {draft?.items?.length ? (
                      <button
                        type="button"
                        className="btnSuccessHome"
                        style={{ marginTop: "0.75rem" }}
                        onClick={() => {
                          setOrderError(null);
                          setIsRegistering(true);
                          void submitOrderFromDraft(draft)
                            .then((created) => {
                              saveCreatedOrder(created);
                              setOrder(created);
                            })
                            .catch((err) => {
                              setOrderError(
                                err instanceof Error
                                  ? err.message
                                  : "No se pudo registrar el pedido en OMS"
                              );
                            })
                            .finally(() => setIsRegistering(false));
                        }}
                      >
                        Reintentar registro en OMS
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </>
            )}

            <div className="successNoticeBox">
              <i className="bi bi-envelope-paper-fill" aria-hidden="true" />
              <p>
                Te hemos enviado tu boleta electrónica y el comprobante de pago
                detallado a tu correo electrónico registrado.
              </p>
            </div>

            <div className="successActions">
              <Link href="/" className="btnSuccessHome">
                <i className="bi bi-house-door-fill" aria-hidden="true" />
                <span>Volver al Inicio de la Pagina</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="snapModule successFooterSection">
        <footer className="footerMaster simplified">
          <div className="modFooter">
            <p className="footerLegaltext">
              Autorización expendido de Medicamentos ISP Res. Ex. 1796 del
              27.04.2026
            </p>
            <p className="footerCopyright">© 2026 Farmacias Belén</p>
          </div>
        </footer>
      </div>
    </>
  );
}
