import { AUTH_STORAGE_KEYS, getAuthApiUrl } from "@/lib/auth/config";
import { CART_STORAGE_KEYS } from "../config";

interface GuestSessionResponse {
  sessionToken: string;
  guestJwt: string;
  cartId?: string;
}

function decodeJwtExp(token: string): number | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1] ?? ""));
    return typeof payload.exp === "number" ? payload.exp : null;
  } catch {
    return null;
  }
}

function decodeJwtSub(token: string): string | null {
  try {
    const payload = JSON.parse(atob(token.split(".")[1] ?? ""));
    return typeof payload.sub === "string" ? payload.sub : null;
  } catch {
    return null;
  }
}

function isJwtFresh(token: string, skewSeconds = 30): boolean {
  const exp = decodeJwtExp(token);
  if (!exp) return false;
  return exp * 1000 > Date.now() + skewSeconds * 1000;
}

/**
 * Token para cart-service:
 * - usuario logueado → accessToken de auth
 * - invitado → guestJwt (POST /guests/session)
 */
export async function resolveCartAccessToken(): Promise<{
  token: string;
  isGuest: boolean;
  guestSessionId: string | null;
}> {
  if (typeof window === "undefined") {
    throw new Error("resolveCartAccessToken solo funciona en el cliente");
  }

  const accessToken = localStorage.getItem(AUTH_STORAGE_KEYS.accessToken);
  if (accessToken && isJwtFresh(accessToken)) {
    return {
      token: accessToken,
      isGuest: false,
      guestSessionId: null,
    };
  }

  const existingGuestJwt = localStorage.getItem(CART_STORAGE_KEYS.guestJwt);
  if (existingGuestJwt && isJwtFresh(existingGuestJwt)) {
    return {
      token: existingGuestJwt,
      isGuest: true,
      guestSessionId: decodeJwtSub(existingGuestJwt),
    };
  }

  const sessionToken = localStorage.getItem(AUTH_STORAGE_KEYS.guestSessionToken);
  if (sessionToken) {
    try {
      const refreshed = await refreshGuestSession(sessionToken);
      localStorage.setItem(CART_STORAGE_KEYS.guestJwt, refreshed.guestJwt);
      return {
        token: refreshed.guestJwt,
        isGuest: true,
        guestSessionId: decodeJwtSub(refreshed.guestJwt),
      };
    } catch {
      // cae a crear sesión nueva
    }
  }

  const created = await createGuestSession();
  localStorage.setItem(AUTH_STORAGE_KEYS.guestSessionToken, created.sessionToken);
  localStorage.setItem(CART_STORAGE_KEYS.guestJwt, created.guestJwt);
  if (created.cartId) {
    localStorage.setItem(CART_STORAGE_KEYS.cartId, created.cartId);
  }

  return {
    token: created.guestJwt,
    isGuest: true,
    guestSessionId: decodeJwtSub(created.guestJwt),
  };
}

export function peekGuestSessionId(): string | null {
  if (typeof window === "undefined") return null;
  const guestJwt = localStorage.getItem(CART_STORAGE_KEYS.guestJwt);
  return guestJwt ? decodeJwtSub(guestJwt) : null;
}

export function clearGuestCartAuth(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CART_STORAGE_KEYS.guestJwt);
  localStorage.removeItem(AUTH_STORAGE_KEYS.guestSessionToken);
}

/** Limpia identidad local del carrito (no borra el carrito del usuario en el servidor). */
export function clearLocalCartIdentity(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(CART_STORAGE_KEYS.cartId);
  clearGuestCartAuth();
}

async function createGuestSession(): Promise<GuestSessionResponse> {
  const response = await fetch(`${getAuthApiUrl()}/guests/session`, {
    method: "POST",
    headers: { Accept: "application/json" },
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      (payload as { message?: string })?.message ||
        "No se pudo crear sesión de invitado"
    );
  }
  return payload as GuestSessionResponse;
}

async function refreshGuestSession(
  sessionToken: string
): Promise<GuestSessionResponse> {
  const response = await fetch(`${getAuthApiUrl()}/guests/refresh`, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ sessionToken }),
  });
  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      (payload as { message?: string })?.message ||
        "No se pudo refrescar sesión de invitado"
    );
  }
  return payload as GuestSessionResponse;
}
