
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';

import {
  AssignmentService,
  AdminAssignmentOrder,
  ApprovedCourier
} from '../../../core/services/assignment';

@Component({
  selector: 'app-courier-assignments',
  standalone: true,
  imports: [
  CommonModule,
  FormsModule,
  RouterLink,
  RouterLinkActive
],
  templateUrl: './courier-assignments.html',
  styleUrl: './courier-assignments.css'
})
export class CourierAssignmentsComponent implements OnInit {
  orders: AdminAssignmentOrder[] = [];
  couriers: ApprovedCourier[] = [];

  selectedCouriers: Record<string, string> = {};

  loading = false;
  savingOrderId = '';
  errorMessage = '';
  successMessage = '';

  constructor(
    private readonly assignmentService: AssignmentService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.errorMessage = '';

    this.cdr.markForCheck();

    this.assignmentService.getAllAssignments().subscribe({
      next: response => {
        this.orders = response.assignments;

        for (const order of this.orders) {
          this.selectedCouriers[order.order_id] =
            order.courier_id || '';
        }

        this.loading = false;
        this.cdr.markForCheck();
      },
      error: error => {
        this.loading = false;
        this.errorMessage =
          error.error?.message || 'Failed to load orders and assignments.';

        this.cdr.markForCheck();
      }
    });

    this.assignmentService.getApprovedCouriers().subscribe({
      next: response => {
        this.couriers = response.couriers;
        this.cdr.markForCheck();
      },
      error: error => {
        this.errorMessage =
          error.error?.message || 'Failed to load approved couriers.';

        this.cdr.markForCheck();
      }
    });
  }

  assignOrder(order: AdminAssignmentOrder): void {
    const courierId = this.selectedCouriers[order.order_id];

    if (!courierId) {
      this.errorMessage = 'Please select a courier first.';
      this.cdr.markForCheck();
      return;
    }

    if (order.courier_id && order.courier_id === courierId) {
      this.errorMessage =
        'This order is already assigned to the selected courier.';
      this.cdr.markForCheck();
      return;
    }

    const action = order.courier_id ? 'reassign' : 'assign';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this order to the selected courier?`
    );

    if (!confirmed) {
      return;
    }

    this.savingOrderId = order.order_id;
    this.errorMessage = '';
    this.successMessage = '';

    this.cdr.markForCheck();

    this.assignmentService.assignOrder(
      order.order_id,
      courierId
    ).subscribe({
      next: response => {
        this.savingOrderId = '';
        this.successMessage = response.message;

        this.cdr.markForCheck();
        this.loadData();
      },
      error: error => {
        this.savingOrderId = '';
        this.errorMessage =
          error.error?.message || 'Failed to assign the order.';

        this.cdr.markForCheck();
      }
    });
  }

  isOrderClosed(order: AdminAssignmentOrder): boolean {
    return ['CANCELLED', 'DELIVERED'].includes(order.order_status);
  }
}