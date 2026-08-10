import { NextRequest, NextResponse } from "next/server";
import { encodeDraftCookie, ORDER_DRAFT_COOKIE } from "@/lib/orders/draftCookie";
import { saveServerDraft } from "@/lib/orders/draftStore";
import type { OrderDraft } from "@/lib/orders/types";

/**
 * Guarda el borrador del pedido para que /pago/retorno pueda crear la orden OMS.
 * - Cookie httpOnly (preferida en producción)
 * - Store servidor por buyOrder (respaldo si la cookie no vuelve de Transbank)
 */
export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { draft?: OrderDraft };
    const draft = body?.draft;
    if (!draft?.buyOrder || !draft.items?.length) {
      return NextResponse.json(
        { message: "Draft inválido: falta buyOrder o items" },
        { status: 400 }
      );
    }

    saveServerDraft(draft);

    const encoded = encodeDraftCookie(draft);
    const cookieOk = encoded.length <= 3500;

    const response = NextResponse.json({
      ok: true,
      buyOrder: draft.buyOrder,
      size: encoded.length,
      cookieStored: cookieOk,
      serverStored: true,
    });

    if (cookieOk) {
      response.cookies.set({
        name: ORDER_DRAFT_COOKIE,
        value: encoded,
        httpOnly: true,
        // None+Secure: Transbank puede volver con POST cross-site
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60, // 1h
      });
    } else {
      console.warn(
        "[orders/prepare] draft too large for cookie; using server store only",
        { buyOrder: draft.buyOrder, size: encoded.length }
      );
    }

    console.info("[orders/prepare] draft saved", {
      buyOrder: draft.buyOrder,
      items: draft.items.length,
      cookieStored: cookieOk,
    });

    return response;
  } catch (error) {
    console.error("[orders/prepare]", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "No se pudo preparar el pedido",
      },
      { status: 500 }
    );
  }
}
