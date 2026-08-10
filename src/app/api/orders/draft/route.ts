import { NextRequest, NextResponse } from "next/server";
import {
  loadServerDraft,
  loadServerOmsResult,
} from "@/lib/orders/draftStore";

/**
 * Lee el borrador / resultado OMS guardado en servidor para hidratar /exito
 * cuando localStorage se perdió en el roundtrip de Transbank.
 */
export async function GET(request: NextRequest) {
  const buyOrder = request.nextUrl.searchParams.get("buyOrder")?.trim();
  if (!buyOrder) {
    return NextResponse.json(
      { message: "Falta buyOrder" },
      { status: 400 }
    );
  }

  const draft = loadServerDraft(buyOrder);
  const omsOrder = loadServerOmsResult(buyOrder);

  if (!draft && !omsOrder) {
    return NextResponse.json(
      { message: "No hay borrador para este buyOrder" },
      { status: 404 }
    );
  }

  return NextResponse.json({ draft, omsOrder });
}
