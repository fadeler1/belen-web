export class CatalogApiError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number
  ) {
    super(message);
    this.name = "CatalogApiError";
  }
}

export function parseCatalogErrorMessage(payload: unknown): string {
  if (!payload || typeof payload !== "object") {
    return "No se pudo cargar el producto. Intenta nuevamente.";
  }

  const body = payload as { message?: string | string[] };

  if (Array.isArray(body.message)) {
    return body.message.join(". ");
  }

  if (typeof body.message === "string" && body.message.trim()) {
    return body.message;
  }

  return "No se pudo cargar el producto. Intenta nuevamente.";
}
