export class CartApiError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = "CartApiError";
    this.statusCode = statusCode;
  }
}

export function parseCartErrorMessage(payload: unknown, statusCode?: number): string {
  if (isVercelProtectionPayload(payload) || statusCode === 401) {
    if (isVercelProtectionPayload(payload) || looksLikeVercelProtection(payload)) {
      return (
        "El cart-service en Vercel está protegido (Deployment Protection / SSO). " +
        "Desactívalo en el proyecto del cart o usa el servicio en local " +
        "(NEXT_PUBLIC_CART_API_URL=http://localhost:3001)."
      );
    }
  }

  if (!payload || typeof payload !== "object") {
    return statusCode
      ? `Error en el servicio de carrito (${statusCode}).`
      : "Error en el servicio de carrito.";
  }

  const data = payload as {
    message?: string | string[];
    error?: string | { message?: string; code?: string };
  };

  if (Array.isArray(data.message)) {
    return data.message.join(" ");
  }
  if (typeof data.message === "string" && data.message.trim()) {
    return data.message;
  }
  if (typeof data.error === "string" && data.error.trim()) {
    return data.error;
  }
  if (
    data.error &&
    typeof data.error === "object" &&
    typeof data.error.message === "string" &&
    data.error.message.trim()
  ) {
    return data.error.message;
  }
  return statusCode
    ? `Error en el servicio de carrito (${statusCode}).`
    : "Error en el servicio de carrito.";
}

function isVercelProtectionPayload(payload: unknown): boolean {
  if (!payload || typeof payload !== "object") return false;
  const data = payload as {
    protection?: { vercel_auth_enabled?: boolean };
    error?: { message?: string; code?: string };
  };
  return Boolean(
    data.protection?.vercel_auth_enabled ||
      data.error?.message === "Protected deployment"
  );
}

function looksLikeVercelProtection(payload: unknown): boolean {
  return isVercelProtectionPayload(payload);
}
