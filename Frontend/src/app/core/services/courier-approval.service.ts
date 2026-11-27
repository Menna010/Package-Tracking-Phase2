
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface PendingCourier {
  user_id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  approval_status: string;
}

interface PendingCouriersResponse {
  message: string;
  count: number;
  couriers: PendingCourier[];
}

interface CourierApprovalResponse {
  message: string;
  user: PendingCourier;
}

@Injectable({
  providedIn: 'root'
})
export class CourierApprovalService {
  private readonly http = inject(HttpClient);

  private readonly apiUrl = `${environment.apiBaseUrl}/auth/admin/couriers`;

  // Retrieve all courier accounts waiting for admin approval.
  getPendingCouriers(): Observable<PendingCouriersResponse> {
    return this.http.get<PendingCouriersResponse>(
      `${this.apiUrl}/pending`
    );
  }

  // Approve a pending courier.
  approveCourier(userId: string): Observable<CourierApprovalResponse> {
    return this.http.patch<CourierApprovalResponse>(
      `${this.apiUrl}/${userId}/approval`,
      { status: 'APPROVED' }
    );
  }

  // Reject a pending courier.
  rejectCourier(userId: string): Observable<CourierApprovalResponse> {
    return this.http.patch<CourierApprovalResponse>(
      `${this.apiUrl}/${userId}/approval`,
      { status: 'REJECTED' }
    );
  }
}
