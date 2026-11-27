
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';

import {
  CourierApprovalService,
  PendingCourier
} from '../../../core/services/courier-approval.service';

@Component({
  selector: 'app-manage-couriers',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './manage-couriers.html',
  styleUrl: './manage-couriers.css'
})
export class ManageCouriersComponent implements OnInit {
  couriers: PendingCourier[] = [];

  loading = false;
  processingCourierId = '';

  errorMessage = '';
  successMessage = '';

  constructor(
    private readonly courierApprovalService: CourierApprovalService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCouriers();
  }

  // Retrieve couriers waiting for approval.
  loadCouriers(): void {
    this.loading = true;
    this.errorMessage = '';

    this.cdr.markForCheck();

    this.courierApprovalService.getPendingCouriers().subscribe({
      next: response => {
        this.couriers = response.couriers;
        this.loading = false;

        this.cdr.markForCheck();
      },
      error: error => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Failed to load pending couriers.';

        this.cdr.markForCheck();
      }
    });
  }

  // Approve a courier account.
  approveCourier(courier: PendingCourier): void {
    const confirmed = window.confirm(
      `Are you sure you want to approve ${courier.name}?`
    );

    if (!confirmed) {
      return;
    }

    this.updateApproval(courier, 'APPROVED');
  }

  // Reject a courier account.
  rejectCourier(courier: PendingCourier): void {
    const confirmed = window.confirm(
      `Are you sure you want to reject ${courier.name}?`
    );

    if (!confirmed) {
      return;
    }

    this.updateApproval(courier, 'REJECTED');
  }

  // Send the approval decision to the backend.
  private updateApproval(
    courier: PendingCourier,
    status: 'APPROVED' | 'REJECTED'
  ): void {
    this.processingCourierId = courier.user_id;
    this.errorMessage = '';
    this.successMessage = '';

    this.cdr.markForCheck();

    const request = status === 'APPROVED'
      ? this.courierApprovalService.approveCourier(courier.user_id)
      : this.courierApprovalService.rejectCourier(courier.user_id);

    request.subscribe({
      next: response => {
        this.successMessage = response.message;
        this.processingCourierId = '';

        this.cdr.markForCheck();

        // Refresh the list after the decision.
        this.loadCouriers();
      },
      error: error => {
        this.processingCourierId = '';
        this.errorMessage =
          error.error?.message || 'Failed to update courier approval.';

        this.cdr.markForCheck();
      }
    });
  }
}
