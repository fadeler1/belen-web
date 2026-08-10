import { NextRequest, NextResponse } from "next/server";
import { getAuthApiUrl } from "@/lib/auth/config";
import { fetchMyOmsOrders } from "@/lib/orders/createOmsOrder";
import type { OmsOrder, OmsOrderLine } from "@/lib/orders/types";

interface AuthMeProfile {
  email?: string;
  _id?: string;
  fullName?: string;
}

function summarizeItems(items: OmsOrderLine[] | undefined): string {
  if (!items?.length) return "";
  const names = items
    .map((item) => item.productName || item.name || item.sku || item.productId)
    .filter(Boolean) as string[];
  if (!names.length) return `${items.length} producto(s)`;
  if (names.length === 1) return names[0];
  return `${names[0]} y ${names.length - 1} más`;
}

function mapOrderForUi(order: OmsOrder) {
  return {
    id: order.id ?? order._id ?? order.orderNumber,
    orderNumber: order.orderNumber,
    status: order.status ?? "new",
    total: Number(order.total) || 0,
    currency: order.currency ?? "CLP",
    createdAt: order.createdAt ?? null,
    itemsSummary: summarizeItems(order.items),
    itemCount: order.items?.length ?? 0,
  };
}

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")?.trim();
    if (!authHeader?.toLowerCase().startsWith("bearer ")) {
      return NextResponse.json(
        { message: "Sesión requerida" },
        { status: 401 }
      );
    }

    const accessToken = authHeader.slice(7).trim();
    if (!accessToken) {
      return NextResponse.json(
        { message: "Sesión requerida" },
        { status: 401 }
      );
    }

    const meResponse = await fetch(`${getAuthApiUrl()}/auth/me`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      cache: "no-store",
    });

    if (!meResponse.ok) {
      return NextResponse.json(
        { message: "Sesión inválida o expirada" },
        { status: 401 }
      );
    }

    const profile = (await meResponse.json()) as AuthMeProfile;
    const email = profile.email?.trim().toLowerCase();
    if (!email) {
      return NextResponse.json(
        { message: "No se pudo obtener el email del usuario" },
        { status: 400 }
      );
    }

    const orders = await fetchMyOmsOrders(email);
    return NextResponse.json({
      data: orders.map(mapOrderForUi),
    });
  } catch (error) {
    console.error("[api/orders/mine]", error);
    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "No se pudieron cargar tus compras",
      },
      { status: 502 }
    );
  }
}
