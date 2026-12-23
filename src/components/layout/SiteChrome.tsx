import Link from "next/link";
import { Suspense } from "react";
import AccessClientButton from "./AccessClientButton";
import CategoriesMenu from "./CategoriesMenu";
import LoginModule from "./LoginModule";
import NavSearchBox from "./NavSearchBox";
import NavUserGreeting from "./NavUserGreeting";
import ShopCartDrawer from "@/components/cart/ShopCartDrawer";
import CartBadge from "@/components/cart/CartBadge";

interface SiteChromeProps {
  homeHref?: string;
  cartMode?: "home" | "inner";
  variant?: "default" | "checkout";
}

export default function SiteChrome({
  homeHref = "/",
  cartMode = "home",
  variant = "default",
}: SiteChromeProps) {
  const isCheckout = variant === "checkout";
  return (
    <>
      <nav className={`navBar${isCheckout ? " navbarCheckout" : ""}`}>
        <div className={`navContainer${isCheckout ? " navcontCheckout" : ""}`}>
          <Link href={homeHref} className="navLogo">
            <img src="/static/icons/logoFb.svg" alt="Farmacia Belén" />
          </Link>
          <NavUserGreeting />
          {!isCheckout && (
          <div className="navSearch">
            <Suspense fallback={
              <form action="/search" className="searchForm">
                <input
                  type="text"
                  name="q"
                  placeholder="Busca por nombre o compuesto del medicamento"
                  className="searchInput"
                />
                <div className="containerButtomSearch">
                  <button type="submit" className="buttomSearch" aria-label="Buscar">
                    <div className="buttomSearchIcon"></div>
                  </button>
                </div>
              </form>
            }>
              <NavSearchBox />
            </Suspense>
          </div>
          )}
          <div className="navActions">
            {!isCheckout && <CategoriesMenu />}
            <AccessClientButton />
            <button className="cartBottom" type="button">
              <div className="iconbottomCart">
                <CartBadge />
                <img src="/static/icons/cartIcon.svg" alt="carrito de compras" />
              </div>
              <p className="cartBottomtitle">Compras</p>
            </button>
          </div>
        </div>
      </nav>

      <div id="debugLimitLine"></div>

      <div className="newsToast">
        <div className="icontoastCont">
          <div className="iconToast"></div>
        </div>
        <div className="toastText">
          <span className="toastTag">Aviso de Utilidad Pública</span>
          <span className="toastText">Horario extendido hasta las 22:00 hrs</span>
        </div>
        <div className="toastcloseCont">
          <button className="toastClose" type="button"></button>
        </div>
      </div>

      <ShopCartDrawer />

      <LoginModule />
    </>
  );
}
