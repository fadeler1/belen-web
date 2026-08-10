export interface OrderDraftItem {
  productId: string;
  sku?: string;
  name: string;
  quantity: number;
  unitPrice: number;
  imageUrl?: string;
}

export interface OrderDraft {
  buyOrder: string;
  cartId?: string;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingMethod: "express" | "preferente" | string;
  addressText: string;
  paymentMethod?: string;
  items: OrderDraftItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  createdAt: string;
}

export interface CreateOmsOrderPayload {
  channel: "ecommerce" | "web";
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress?: {
    address?: string;
    street?: string;
    city?: string;
    region?: string;
    fullAddress?: string;
  };
  items: Array<{
    productId: string;
    quantity: number;
    unitPrice?: number;
  }>;
  discount?: number;
  shippingCost?: number;
  tax?: number;
  notes?: string;
  metadata?: { source?: "manual" | "ecommerce" | "api" };
}

export interface OmsOrderLine {
  productId?: string;
  sku?: string;
  productName?: string;
  name?: string;
  quantity: number;
  unitPrice: number;
  lineTotal?: number;
}

export interface OmsOrder {
  id?: string;
  _id?: string;
  orderNumber: string;
  status?: string;
  channel?: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  shippingAddress?: {
    address?: string;
    street?: string;
    city?: string;
    region?: string;
    fullAddress?: string;
  };
  items?: OmsOrderLine[];
  subtotal?: number;
  discount?: number;
  shippingCost?: number;
  tax?: number;
  total?: number;
  currency?: string;
  notes?: string;
  createdAt?: string;
}
