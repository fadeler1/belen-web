import { NextRequest, NextResponse } from "next/server";
import { createOmsOrderFromDraft } from "@/lib/orders/createOmsOrder";
import {
  decodeDraftCookie,
  ORDER_DRAFT_COOKIE,
} from "@/lib/orders/draftCookie";
import { loadServerDraft, saveServerOmsResult } from "@/lib/orders/draftStore";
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

function clearDraftCookie(response: NextResponse) {
  response.cookies.set({
    name: ORDER_DRAFT_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
}

async function redirectAfterCommit(
  request: NextRequest,
  result: { status?: string; response_code?: number; buy_order?: string }
) {
  const origin = request.nextUrl.origin;
  const approved =
    result.status === "AUTHORIZED" || result.response_code === 0;

  if (!approved) {
    const url = new URL("/checkout", origin);
    url.searchParams.set("pago", "rechazado");
    const res = NextResponse.redirect(url);
    clearDraftCookie(res);
    return res;
  }

  const buyOrder = result.buy_order || "";
  const url = new URL("/exito", origin);
  if (buyOrder) url.searchParams.set("orden", buyOrder);

  // Cookie primero; si no vuelve de Transbank, store por buyOrder
  const cookieValue = request.cookies.get(ORDER_DRAFT_COOKIE)?.value;
  let draft = decodeDraftCookie(cookieValue);
  const draftSource = draft ? "cookie" : null;

  if (!draft?.items?.length && buyOrder) {
    draft = loadServerDraft(buyOrder);
  }

  if (draft && buyOrder) {
    draft = { ...draft, buyOrder };
  }

  if (draft?.items?.length) {
    try {
      const omsOrder = await createOmsOrderFromDraft(draft);
      saveServerOmsResult(buyOrder || draft.buyOrder, {
        ...omsOrder,
        customerName: omsOrder.customerName || draft.customerName,
        customerEmail: omsOrder.customerEmail || draft.customerEmail,
        subtotal: omsOrder.subtotal ?? draft.subtotal,
        discount: omsOrder.discount ?? draft.discount,
        shippingCost: omsOrder.shippingCost ?? draft.shippingCost,
        total: omsOrder.total ?? draft.total,
        items:
          omsOrder.items?.length
            ? omsOrder.items
            : draft.items.map((item) => ({
                productId: item.productId,
                sku: item.sku,
                productName: item.name,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                lineTotal: item.unitPrice * item.quantity,
              })),
        shippingAddress: omsOrder.shippingAddress || {
          address: draft.addressText,
          fullAddress: draft.addressText,
        },
      });

      if (omsOrder.orderNumber) {
        url.searchParams.set("oms", omsOrder.orderNumber);
      }
      // Mantener draft en store un rato para hidratar /exito; el result ya tiene el snapshot
      console.info("[pago/retorno] OMS order created", {
        buyOrder,
        orderNumber: omsOrder.orderNumber,
        draftSource: draftSource || "server",
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "error_oms";
      console.error("[pago/retorno] OMS create failed", message);
      url.searchParams.set("omsError", message.slice(0, 180));
      // Conservar draft en servidor para reintento desde /exito
    }
  } else {
    console.error("[pago/retorno] No draft for buyOrder", {
      buyOrder,
      hasCookie: Boolean(cookieValue),
    });
    url.searchParams.set("omsError", "sin_borrador");
  }

  const res = NextResponse.redirect(url);
  clearDraftCookie(res);
  return res;
}

function redirectError(request: NextRequest, reason: string) {
  const url = new URL("/checkout", request.nextUrl.origin);
  url.searchParams.set("pago", reason);
  const res = NextResponse.redirect(url);
  clearDraftCookie(res);
  return res;
}

async function handleReturn(
  fields: Record<string, string>,
  request: NextRequest
) {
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
  } catch (err) {
    console.error("[pago/retorno] commit failed", err);
    return redirectError(request, "error");
  }
}

export async function GET(request: NextRequest) {
  const fields: Record<string, string> = {};
  request.nextUrl.searchParams.forEach((value, key) => {
    fields[key] = value;
  });
  return handleReturn(fields, request);
}

export async function POST(request: NextRequest) {
  const fields: Record<string, string> = {};
  const contentType = request.headers.get("content-type") || "";

  if (
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data")
  ) {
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
