export type PackageType =
  | 'DOCUMENT'
  | 'BOX'
  | 'ELECTRONICS'
  | 'CLOTHING'
  | 'OTHER';

export type OrderStatus =
  | 'PENDING'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CANCELLED';

export interface CreateOrderRequest {
  pickup_location: string;
  dropoff_location: string;
  receiver_name: string;
  receiver_phone: string;
  package_description?: string;
  package_type: PackageType;
  special_handling: boolean;
  delivery_date?: string;
  delivery_time?: string;
}

export interface Order {
  order_id: string;
  customer_id: string;
  order_status: OrderStatus;
  created_at: string;
  pickup_location: string;
  dropoff_location: string;
  receiver_name: string;
  receiver_phone: string;
  package_description: string | null;
  package_type: PackageType;
  special_handling: boolean;
  delivery_date: string | null;
  delivery_time: string | null;
  pickup_time: string | null;
}

export interface OrdersResponse {
  success: boolean;
  message: string;
  count: number;
  data: Order[];
}

export interface CreateOrderResponse {
  success: boolean;
  message: string;
  data: Order;
}