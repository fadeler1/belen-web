"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { destroyMotor, initMotor } from "@/lib/motor";
import { initProductSliders } from "@/lib/sliderProduct";
import { initProductGallerySlider } from "@/lib/productGallerySlider";
import { initToastSystem } from "@/lib/toastSystem";

interface UseBelenScriptsOptions {
  withGallery?: boolean;
}

export function useBelenScripts({ withGallery = false }: UseBelenScriptsOptions = {}) {
  const pathname = usePathname();

  useEffect(() => {
    // Re-init en cada ruta (hero, sliders, física) para navegación SPA.
    initMotor();
    initProductSliders();
    initToastSystem();

    if (withGallery) {
      initProductGallerySlider();
    }

    return () => {
      destroyMotor();
    };
  }, [withGallery, pathname]);
}
