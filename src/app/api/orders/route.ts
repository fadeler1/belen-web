import { NextRequest, NextResponse } from "next/server";
import { createOmsOrderFromDraft } from "@/lib/orders/createOmsOrder";
import type { OrderDraft } from "@/lib/orders/types";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { draft?: OrderDraft };
    const draft = body?.draft;
    if (!draft?.items?.length) {
      return NextResponse.json(
        { message: "El borrador del pedido no tiene productos" },
        { status: 400 }
      );
    }

    const order = await createOmsOrderFromDraft(draft);
    return NextResponse.json(order);
  } catch (error) {
    console.error("[api/orders]", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "No se pudo registrar el pedido",
      },
      { status: 502 }
    );
  }
}
