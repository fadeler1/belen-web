"use client";

import { useCart } from "@/context/CartContext";

export default function CartBadge() {
  const { itemCount } = useCart();
  if (itemCount <= 0) return null;
  return <span className="cartBadge">{itemCount > 99 ? "99+" : itemCount}</span>;
}
