import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AssignedOrder {
  id: string;
  status: string;
  pickupLocation: string;
  dropoffLocation: string;
  receiverName: string;
  receiverPhone: string;
  packageDescription: string | null;
  packageType: string | null;
  specialHandling: boolean;
  deliveryDate: string;
  deliveryTime: string;
}

export interface Assignment {
  assignmentId: string;
  courierId: string;
  assignmentStatus: string;
  assignedAt: string;
  order: AssignedOrder;
}

export interface AssignmentsResponse {
  success: boolean;
  message: string;
  count: number;
  assignments: Assignment[];
}

interface ApiOrder {
  order_id: string;
  customer_id: string;
  order_status: string;
  created_at: string;
  pickup_location: string;
  dropoff_location: string;
  receiver_name: string;
  receiver_phone: string;
  package_description: string | null;
  package_type: string | null;
  special_handling: boolean;
  delivery_date: string;
  delivery_time: string;
  pickup_time: string | null;
}

interface ApiAssignment {
  assignment_id: string;
  order_id: string;
  courier_id: string;
  assignment_status: string;
  assigned_at: string;
  order: ApiOrder;
}

interface ApiAssignmentsResponse {
  success: boolean;
  message: string;
  count: number;
  assignments: ApiAssignment[];
}

interface ActionResponse {
  success: boolean;
  message: string;
}

// Admin models
export interface AdminAssignmentOrder {
  order_id: string;
  order_status: string;
  created_at: string;
  pickup_location: string;
  dropoff_location: string;
  receiver_name: string;
  receiver_phone: string;
  package_type: string;

  assignment_id: string | null;
  courier_id: string | null;
  assignment_status: string | null;
  assigned_at: string | null;

  courier_name: string | null;
  courier_email: string | null;
  courier_phone: string | null;
}

export interface AdminAssignmentsResponse {
  success: boolean;
  message: string;
  count: number;
  assignments: AdminAssignmentOrder[];
}

export interface ApprovedCourier {
  user_id: string;
  name: string;
  email: string;
  phone: string;
}

export interface CouriersResponse {
  success: boolean;
  message: string;
  count: number;
  couriers: ApprovedCourier[];
}

function displayStatus(status: string): string {
  return status
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function mapAssignment(api: ApiAssignment): Assignment {
  return {
    assignmentId: api.assignment_id,
    courierId: api.courier_id,
    assignmentStatus: displayStatus(api.assignment_status),
    assignedAt: api.assigned_at,
    order: {
      id: api.order.order_id,
      status: displayStatus(api.order.order_status),
      pickupLocation: api.order.pickup_location,
      dropoffLocation: api.order.dropoff_location,
      receiverName: api.order.receiver_name,
      receiverPhone: api.order.receiver_phone,
      packageDescription: api.order.package_description,
      packageType: api.order.package_type,
      specialHandling: api.order.special_handling,
      deliveryDate: api.order.delivery_date,
      deliveryTime: api.order.delivery_time
    }
  };
}

@Injectable({ providedIn: 'root' })
export class AssignmentService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiBaseUrl}/assignments`;

  // Existing courier functionality
  getAssignmentsByCourier(): Observable<AssignmentsResponse> {
    return this.http
      .get<ApiAssignmentsResponse>(`${this.apiUrl}/courier`)
      .pipe(
        map(response => ({
          success: response.success,
          message: response.message,
          count: response.count,
          assignments: response.assignments.map(mapAssignment)
        }))
      );
  }

  respondToAssignment(
    assignmentId: string,
    response: 'Accepted' | 'Declined'
  ): Observable<ActionResponse> {
    return this.http.patch<ActionResponse>(
      `${this.apiUrl}/${assignmentId}/respond`,
      { response: response.toUpperCase() }
    );
  }

  updateOrderStatus(
    assignmentId: string,
    status: 'Picked Up' | 'In Transit' | 'Delivered'
  ): Observable<ActionResponse> {
    return this.http.patch<ActionResponse>(
      `${this.apiUrl}/${assignmentId}/status`,
      {
        status: status.toUpperCase().replace(/ /g, '_')
      }
    );
  }

  // Feature 10: Admin retrieves all orders and their current assignments.
  getAllAssignments(): Observable<AdminAssignmentsResponse> {
    return this.http.get<AdminAssignmentsResponse>(
      `${this.apiUrl}/admin`
    );
  }

  // Feature 10: Admin retrieves approved couriers.
  getApprovedCouriers(): Observable<CouriersResponse> {
    return this.http.get<CouriersResponse>(
      `${this.apiUrl}/admin/couriers`
    );
  }

  // Feature 10: Assign or reassign an order.
  assignOrder(
    orderId: string,
    courierId: string
  ): Observable<ActionResponse> {
    return this.http.post<ActionResponse>(
      `${this.apiUrl}/admin`,
      { orderId, courierId }
    );
  }
}