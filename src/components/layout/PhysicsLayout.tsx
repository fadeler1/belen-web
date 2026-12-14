"use client";

import { ReactNode } from "react";
import SiteChrome from "./SiteChrome";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { useBelenScripts } from "@/hooks/useBelenScripts";

interface PhysicsLayoutProps {
  children: ReactNode;
  homeHref?: string;
  withGallery?: boolean;
  cartMode?: "home" | "inner";
  variant?: "default" | "checkout";
  /** Desactiva el snap a módulos (checkout / éxito) */
  noSnap?: boolean;
  /** Desactiva el motor físico (scroll nativo). Por defecto: true */
  noMotor?: boolean;
  /** Clases extra en #physicsTrack (ej. navBarSimple en éxito) */
  trackClassName?: string;
}

export default function PhysicsLayout({
  children,
  homeHref = "/",
  withGallery = false,
  cartMode = "home",
  variant = "default",
  noSnap = false,
  noMotor = true,
  trackClassName = "",
}: PhysicsLayoutProps) {
  useBelenScripts({ withGallery });

  const trackClass = ["physicsTrack", trackClassName].filter(Boolean).join(" ");

  return (
    <AuthProvider>
      <CartProvider>
        <SiteChrome homeHref={homeHref} cartMode={cartMode} variant={variant} />
        <main
          id="physicsRoot"
          className="physicsRoot"
          {...(noSnap ? { "data-no-snap": "true" } : {})}
          {...(noMotor ? { "data-no-motor": "true" } : {})}
        >
          <div id="physicsTrack" className={trackClass}>
            {children}
          </div>
        </main>
      </CartProvider>
    </AuthProvider>
  );
}
