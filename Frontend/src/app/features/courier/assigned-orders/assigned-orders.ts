
import {
  Component,
  inject,
  OnInit,
  ChangeDetectorRef
} from '@angular/core';

import { Router } from '@angular/router';

import {
  Assignment,
  AssignmentService
} from '../../../core/services/assignment';

import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-assigned-orders',
  imports: [],
  templateUrl: './assigned-orders.html',
  styleUrl: './assigned-orders.css',
})
export class AssignedOrders implements OnInit {
  private assignmentService = inject(AssignmentService);
  private cdr = inject(ChangeDetectorRef);
  private auth = inject(AuthService);
  private router = inject(Router);

  assignments: Assignment[] = [];

  loading = true;
  errorMessage = '';
  respondingAssignmentId: string | null = null;

  ngOnInit(): void {
    this.loadAssignments();
  }

  // Return to login after clearing the courier session.
  backToLogin(): void {
    this.auth.logout();
    void this.router.navigate(['/login']);
  }

  // Feature 7A: Load assignments for the logged-in courier.
  loadAssignments(): void {
    this.loading = true;
    this.errorMessage = '';

    this.assignmentService.getAssignmentsByCourier().subscribe({
      next: (response) => {
        this.assignments = response.assignments;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Failed to load assignments:', error);

        this.errorMessage =
          error.error?.message ||
          'Could not load assigned orders. Please try again.';

        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Feature 7B: Accept or decline an assignment.
  respondToAssignment(
    assignmentId: string,
    response: 'Accepted' | 'Declined'
  ): void {
    if (this.respondingAssignmentId !== null) {
      return;
    }

    this.respondingAssignmentId = assignmentId;
    this.errorMessage = '';

    this.assignmentService
      .respondToAssignment(assignmentId, response)
      .subscribe({
        next: () => {
          this.respondingAssignmentId = null;
          this.loadAssignments();
        },
        error: (error) => {
          console.error('Failed to respond to assignment:', error);

          this.errorMessage =
            error.error?.message || 'Could not update assignment.';

          this.respondingAssignmentId = null;
          this.cdr.detectChanges();
        }
      });
  }

  // Feature 8: Update the delivery status.
  updateOrderStatus(
    assignmentId: string,
    status: 'Picked Up' | 'In Transit' | 'Delivered'
  ): void {
    if (this.respondingAssignmentId !== null) {
      return;
    }

    this.respondingAssignmentId = assignmentId;
    this.errorMessage = '';

    this.assignmentService
      .updateOrderStatus(assignmentId, status)
      .subscribe({
        next: () => {
          this.respondingAssignmentId = null;
          this.loadAssignments();
        },
        error: (error) => {
          console.error('Failed to update order status:', error);

          this.errorMessage =
            error.error?.message || 'Could not update order status.';

          this.respondingAssignmentId = null;
          this.cdr.detectChanges();
        }
      });
  }
}
