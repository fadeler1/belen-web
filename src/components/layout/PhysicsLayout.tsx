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
}

export default function PhysicsLayout({
  children,
  homeHref = "/",
  withGallery = false,
  cartMode = "home",
  variant = "default",
}: PhysicsLayoutProps) {
  useBelenScripts({ withGallery });

  return (
    <AuthProvider>
      <CartProvider>
        <SiteChrome homeHref={homeHref} cartMode={cartMode} variant={variant} />
        <main id="physicsRoot" className="physicsRoot">
          <div id="physicsTrack" className="physicsTrack">
            {children}
          </div>
        </main>
      </CartProvider>
    </AuthProvider>
  );
}
