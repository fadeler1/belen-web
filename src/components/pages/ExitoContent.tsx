"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { CHECKOUT_STORAGE_KEYS } from "@/lib/checkout/storageKeys";
import { PAYMENT_STORAGE_KEYS } from "@/lib/payment";
import { getDisplayName } from "@/lib/user/getDisplayName";

export default function ExitoContent() {
  const { user } = useAuth();
  const { completeAfterCheckout } = useCart();
  const cartRotatedRef = useRef(false);

  useEffect(() => {
    if (cartRotatedRef.current) return;

    const orderCode =
      new URLSearchParams(window.location.search).get("orden") ||
      sessionStorage.getItem(PAYMENT_STORAGE_KEYS.buyOrder) ||
      "paid";

    const rotatedKey = PAYMENT_STORAGE_KEYS.cartRotatedForOrder;
    if (sessionStorage.getItem(rotatedKey) === orderCode) {
      return;
    }

    cartRotatedRef.current = true;
    sessionStorage.setItem(rotatedKey, orderCode);

    void completeAfterCheckout().finally(() => {
      sessionStorage.removeItem(PAYMENT_STORAGE_KEYS.token);
      sessionStorage.removeItem(PAYMENT_STORAGE_KEYS.amount);
    });
  }, [completeAfterCheckout]);

  useEffect(() => {
    const savedName = user?.fullName ?? localStorage.getItem("userName");
    const clientEl = document.getElementById("successClient");
    if (savedName && clientEl) {
      clientEl.textContent = savedName;
    }

    const orderEl = document.getElementById("successOrderNumber");
    if (orderEl) {
      const fromQuery = new URLSearchParams(window.location.search).get("orden");
      const fromSession = sessionStorage.getItem(PAYMENT_STORAGE_KEYS.buyOrder);
      const orderCode = fromQuery || fromSession;
      if (orderCode) {
        orderEl.textContent = `#${orderCode}`;
      } else {
        const randOrder = Math.floor(100000 + Math.random() * 900000);
        orderEl.textContent = `#FB-${randOrder}`;
      }
    }

    const selectedDespacho = localStorage.getItem(CHECKOUT_STORAGE_KEYS.despachoType);
    const selectedAddress = localStorage.getItem(CHECKOUT_STORAGE_KEYS.addressText);

    const delTypeEl = document.getElementById("successDeliveryType");
    const delAddrEl = document.getElementById("successDeliveryAddress");
    const delTimeEl = document.getElementById("successDeliveryTime");

    if (selectedDespacho === "preferente" && delTypeEl && delAddrEl && delTimeEl) {
      delTypeEl.textContent = "Retiro en Farmacia Belén (Gratis)";
      delAddrEl.textContent =
        selectedAddress || "Av. Libertador Bernardo O'Higgins 980 (Centro)";
      delTimeEl.textContent = "Listo para retiro en 30 minutos (Hoy)";
      delTimeEl.className = "timeValueHighlight pickup";
    } else if (selectedAddress && delAddrEl) {
      delAddrEl.textContent = selectedAddress;
    }

    const greetEl = document.getElementById("navGreetName");
    if (savedName && greetEl) {
      greetEl.textContent = getDisplayName(savedName);
    }
  }, [user]);

  return (
    <>
      <div className="snapModule successStepSection">
        <div className="successMainContainer">
          <div className="successCardContainer">
            <div className="belenLogo"></div>

            <div className="successIconContainer">
              <i className="bi bi-check-circle-fill" aria-hidden="true" />
            </div>

            <h1 className="successMainTitle">¡Pago Realizado con Éxito!</h1>
            <p className="successMainSubtitle">
              Tu transacción ha sido procesada de manera segura.
            </p>

            <div className="successOrderInfoBox">
              <p className="orderNumberLabel">Número de tu pedido:</p>
              <p className="orderNumberValue" id="successOrderNumber">
                #FB-489025
              </p>

              <div className="orderSummaryDetails">
                <div className="infoDetailRow">
                  <i className="bi bi-person-fill" aria-hidden="true" />
                  <div>
                    <strong>Cliente:</strong>
                    <p id="successClient">Invitado</p>
                  </div>
                </div>

                <div className="infoDetailRow">
                  <i className="bi bi-geo-alt-fill" aria-hidden="true" />
                  <div>
                    <strong>Tipo de Entrega:</strong>
                    <p id="successDeliveryType">Despacho Express a Domicilio</p>
                    <p id="successDeliveryAddress" className="detailSubText">
                      Av. Providencia 1240, Depto 402
                    </p>
                  </div>
                </div>

                <div className="infoDetailRow">
                  <i className="bi bi-clock-fill" aria-hidden="true" />
                  <div>
                    <strong>Tiempo Estimado:</strong>
                    <p id="successDeliveryTime" className="timeValueHighlight">
                      Hoy en menos de 2 horas (antes de las 21:00 hrs)
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="successNoticeBox">
              <i className="bi bi-envelope-check-fill" aria-hidden="true" />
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
