export class CartApiError extends Error {
  readonly statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = "CartApiError";
    this.statusCode = statusCode;
  }
}

export function parseCartErrorMessage(payload: unknown, statusCode?: number): string {
  const fallback = statusCode
    ? `Error en el servicio de carrito (${statusCode}).`
    : "Error en el servicio de carrito.";

  if (!payload || typeof payload !== "object") {
    return fallback;
  }

  const data = payload as {
    message?: string | string[];
    error?: string | { message?: string; code?: string };
    protection?: { vercel_auth_enabled?: boolean };
  };

  // No exponer mensajes técnicos de Deployment Protection de Vercel.
  if (
    data.protection?.vercel_auth_enabled ||
    data.error === "Protected deployment" ||
    (typeof data.error === "object" &&
      data.error?.message === "Protected deployment")
  ) {
    return fallback;
  }

  if (Array.isArray(data.message)) {
    return data.message.join(" ") || fallback;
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
  return fallback;
}
