import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import {
  AdminOrder,
  OrderService
} from '../../../core/services/order.service';

@Component({
  selector: 'app-manage-orders',
  standalone: true,
  imports: [
  CommonModule,
  FormsModule,
  DatePipe,
  RouterLink,
  RouterLinkActive
],
  templateUrl: './manage-orders.html',
  styleUrl: './manage-orders.css'
})
export class ManageOrdersComponent implements OnInit {
  orders: AdminOrder[] = [];

  readonly statuses = [
    'PENDING',
    'PICKED_UP',
    'IN_TRANSIT',
    'DELIVERED',
    'CANCELLED'
  ];

  loading: boolean = false;
  errorMessage = '';
  successMessage = '';
  updatingOrderId = '';
  deletingOrderId = '';

  constructor(
    private readonly orderService: OrderService,
    private readonly cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.orderService.getAllOrders().subscribe({
      next: (response) => {
        console.log('Admin orders response:', response);

        this.orders = Array.isArray(response.data)
          ? response.data.map(order => ({ ...order }))
          : [];

        this.loading = false;

        this.cdr.markForCheck();
      },

      error: (error) => {
        console.error('Failed to load admin orders:', error);

        this.loading = false;
        this.orders = [];
        this.errorMessage =
          error.error?.message || 'Failed to load orders.';

        this.cdr.markForCheck();
      }
    });
  }

  updateStatus(order: AdminOrder): void {
    this.updatingOrderId = order.order_id;
    this.errorMessage = '';
    this.successMessage = '';

    this.orderService.updateOrderStatus(
      order.order_id,
      order.order_status
    ).subscribe({
      next: response => {
        this.updatingOrderId = '';
        this.successMessage = response.message;
        this.loadOrders();
      },
      error: error => {
        this.updatingOrderId = '';
        this.errorMessage =
          error.error?.message || 'Failed to update order status.';
      }
    });
  }

  deleteOrder(order: AdminOrder): void {
    const confirmed = window.confirm(
      `Are you sure you want to delete order ${order.order_id}? This action cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    this.deletingOrderId = order.order_id;
    this.errorMessage = '';
    this.successMessage = '';

    this.orderService.deleteOrder(order.order_id).subscribe({
      next: response => {
        this.deletingOrderId = '';
        this.successMessage = response.message;
        this.orders = this.orders.filter(
          item => item.order_id !== order.order_id
        );
      },
      error: error => {
        this.deletingOrderId = '';
        this.errorMessage =
          error.error?.message || 'Failed to delete order.';
      }
    });
  }
}