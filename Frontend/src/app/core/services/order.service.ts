import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CreateOrderRequest,
  CreateOrderResponse,
  OrdersResponse
} from '../models/order.models';

export interface AdminOrder {
  order_id: string;
  customer_id: string;
  order_status: string;
  created_at: string;
  pickup_location: string;
  dropoff_location: string;
  receiver_name: string;
  receiver_phone: string;
  package_description: string | null;
  package_type: string;
  special_handling: boolean;
  delivery_date: string | null;
  delivery_time: string | null;
  pickup_time: string | null;
  assignment_id?: string | null;
  courier_id?: string | null;
  assignment_status?: string | null;
  assigned_at?: string | null;
  courier_name?: string | null;
  courier_phone?: string | null;
}

export interface AdminOrdersResponse {
  success: boolean;
  message: string;
  count: number;
  data: AdminOrder[];
}

export interface AdminOrderActionResponse {
  success: boolean;
  message: string;
  data?: AdminOrder;
}

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly ordersUrl = `${environment.apiBaseUrl}/orders`;

  constructor(private readonly http: HttpClient) {}

  createOrder(request: CreateOrderRequest): Observable<CreateOrderResponse> {
    return this.http.post<CreateOrderResponse>(this.ordersUrl, request);
  }

  getMyOrders(): Observable<OrdersResponse> {
    return this.http.get<OrdersResponse>(this.ordersUrl);
  }

  // Feature 9: Admin retrieves every order.
  getAllOrders(): Observable<AdminOrdersResponse> {
    return this.http.get<AdminOrdersResponse>(
      `${this.ordersUrl}/admin`
    );
  }

  // Feature 9: Admin changes an order's status.
  updateOrderStatus(
    orderId: string,
    status: string
  ): Observable<AdminOrderActionResponse> {
    return this.http.patch<AdminOrderActionResponse>(
      `${this.ordersUrl}/admin/${orderId}/status`,
      { status }
    );
  }

  // Feature 9: Admin deletes an order.
  deleteOrder(orderId: string): Observable<AdminOrderActionResponse> {
    return this.http.delete<AdminOrderActionResponse>(
      `${this.ordersUrl}/admin/${orderId}`
    );
  }
}