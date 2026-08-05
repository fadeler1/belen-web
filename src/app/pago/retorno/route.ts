import { NextRequest, NextResponse } from "next/server";
import { getPaymentApiUrl } from "@/lib/payment/config";

async function commitToken(token: string) {
  const response = await fetch(
    `${getPaymentApiUrl()}/webpay-plus/transactions/commit`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token }),
      cache: "no-store",
    }
  );

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const message =
      (payload as { message?: string | string[] })?.message ??
      "No se pudo confirmar el pago";
    throw new Error(Array.isArray(message) ? message.join(" ") : String(message));
  }

  return payload as {
    status?: string;
    response_code?: number;
    buy_order?: string;
    amount?: number;
  };
}

function redirectAfterCommit(
  request: NextRequest,
  result: { status?: string; response_code?: number; buy_order?: string }
) {
  const origin = request.nextUrl.origin;
  const approved =
    result.status === "AUTHORIZED" ||
    result.response_code === 0;

  if (approved) {
    const url = new URL("/exito", origin);
    if (result.buy_order) url.searchParams.set("orden", result.buy_order);
    return NextResponse.redirect(url);
  }

  const url = new URL("/checkout", origin);
  url.searchParams.set("pago", "rechazado");
  return NextResponse.redirect(url);
}

function redirectError(request: NextRequest, reason: string) {
  const url = new URL("/checkout", request.nextUrl.origin);
  url.searchParams.set("pago", reason);
  return NextResponse.redirect(url);
}

async function handleReturn(fields: Record<string, string>, request: NextRequest) {
  const token = fields.token_ws ?? fields.TBK_TOKEN;
  if (!token) {
    if (fields.TBK_ORDEN_COMPRA || fields.TBK_ID_SESION) {
      return redirectError(request, "cancelado");
    }
    return redirectError(request, "error");
  }

  try {
    const result = await commitToken(token);
    return redirectAfterCommit(request, result);
  } catch {
    return redirectError(request, "error");
  }
}

/** Transbank puede volver por GET (API 1.1+) con query. */
export async function GET(request: NextRequest) {
  const fields: Record<string, string> = {};
  request.nextUrl.searchParams.forEach((value, key) => {
    fields[key] = value;
  });
  return handleReturn(fields, request);
}

/** Transbank clásico: POST form con token_ws. */
export async function POST(request: NextRequest) {
  const fields: Record<string, string> = {};
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("application/x-www-form-urlencoded") || contentType.includes("multipart/form-data")) {
    const formData = await request.formData();
    formData.forEach((value, key) => {
      if (typeof value === "string") fields[key] = value;
    });
  } else {
    const text = await request.text();
    new URLSearchParams(text).forEach((value, key) => {
      fields[key] = value;
    });
  }

  return handleReturn(fields, request);
}
