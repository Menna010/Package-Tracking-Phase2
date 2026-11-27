
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { ActivatedRoute, RouterLink } from '@angular/router';
import { Order, OrderService } from '../../../core/services/order';

@Component({
  selector: 'app-order-details',
  imports: [RouterLink],
  styleUrl: './order-details.css',
  templateUrl: './order-details.html',
})
export class OrderDetails implements OnInit {

  private route = inject(ActivatedRoute);
  private orderService = inject(OrderService);
  private cdr = inject(ChangeDetectorRef);

  order: Order | null = null;

  loading = true;
  errorMessage = '';

  cancelling = false;
  cancellationErrorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    const orderId = this.route.snapshot.paramMap.get('id');

    if (!orderId) {
      this.errorMessage = 'Order ID is missing.';
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.loadOrder(orderId);
  }

  // Feature 6A: Retrieve order details
  private loadOrder(orderId: string): void {

    this.loading = true;
    this.errorMessage = '';

    this.orderService.getOrderById(orderId).subscribe({

      next: (response) => {

        console.log('Mapped order response:', response);

        this.order = response.order;
        this.loading = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Order request failed:', error);

        this.errorMessage =
          error.status === 404
            ? 'Order not found.'
            : 'Something went wrong while loading the order.';

        this.loading = false;

        this.cdr.detectChanges();
      }

    });
  }

  // Feature 6B: Cancel a pending order
  cancelOrder(): void {

    if (
      !this.order ||
      this.order.status !== 'PENDING' ||
      this.cancelling
    ) {
      return;
    }

    this.cancelling = true;
    this.cancellationErrorMessage = '';
    this.successMessage = '';

    this.orderService.cancelOrder(this.order.id).subscribe({

      next: (response) => {

        this.order = response.order;
        this.cancelling = false;
        this.successMessage = response.message;

        this.cdr.detectChanges();

        console.log('Cancellation successful:', response);
      },

      error: (error) => {

        console.error('Cancellation failed:', error);

        this.cancelling = false;

        this.cancellationErrorMessage =
          error.error?.message || 'Could not cancel the order.';

        this.cdr.detectChanges();
      }

    });
  }
}
