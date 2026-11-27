
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

// Model used by the Angular components
export interface Order {
    id: string;
    status: string;
    createdAt: string;
    pickupLocation: string;
    receiverName: string;
    receiverPhone: string;
    dropoffLocation: string;
    packageDescription: string;
    packageType: string;
    specialHandling: boolean;
    deliveryDate: string;
    deliveryTime: string;
    courierName: string | null;
    courierPhone: string | null;
}

// Actual order structure returned by PostgreSQL backend
interface BackendOrder {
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

    courier?: {
        user_id: string;
        name: string;
        phone: string;
    } | null;

    assignment?: {
        assignment_id: string;
        assignment_status: string;
        assigned_at: string;
    } | null;
}

// Actual backend response structure
interface BackendOrderResponse {
    success: boolean;
    message: string;
    data: BackendOrder;
}

// Structure expected by the existing Angular component
export interface OrderResponse {
    message: string;
    order: Order;
}

@Injectable({
    providedIn: 'root'
})
export class OrderService {

    private http = inject(HttpClient);

    // Use Angular proxy instead of calling localhost:3002 directly
    private readonly apiUrl = `${environment.apiBaseUrl}/orders`;

    // Convert backend database fields into Angular model fields
    private mapOrder(backendOrder: BackendOrder): Order {
        return {
            id: backendOrder.order_id,
            status: backendOrder.order_status,
            createdAt: backendOrder.created_at,

            pickupLocation: backendOrder.pickup_location,
            dropoffLocation: backendOrder.dropoff_location,

            receiverName: backendOrder.receiver_name,
            receiverPhone: backendOrder.receiver_phone,

            packageDescription:
                backendOrder.package_description ?? '',

            packageType: backendOrder.package_type,
            specialHandling: backendOrder.special_handling,

            deliveryDate: backendOrder.delivery_date ?? '',
            deliveryTime: backendOrder.delivery_time ?? '',

            courierName: backendOrder.courier?.name ?? null,
            courierPhone: backendOrder.courier?.phone ?? null
        };
    }

    // Feature 6A: Retrieve order details
    getOrderById(orderId: string): Observable<OrderResponse> {
        return this.http.get<BackendOrderResponse>(
            `${this.apiUrl}/${orderId}`,
            {
                headers: {
                    'Cache-Control': 'no-cache'
                }
            }
        ).pipe(
            map(response => ({
                message: response.message,
                order: this.mapOrder(response.data)
            }))
        );
    }

    // Feature 6B: Cancel an order
    cancelOrder(orderId: string): Observable<OrderResponse> {
        return this.http.patch<BackendOrderResponse>(
            `${this.apiUrl}/${orderId}/cancel`,
            {}
        ).pipe(
            map(response => ({
                message: response.message,
                order: this.mapOrder(response.data)
            }))
        );
    }
}
