import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { OrderService } from '../../../core/services/order.service';
import { PackageType } from '../../../core/models/order.models';

@Component({
  selector: 'app-create-order',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './create-order.html',
  styleUrl: './create-order.css'
})
export class CreateOrderComponent {
  private readonly fb = inject(FormBuilder);
  private readonly orderService = inject(OrderService);

  submitting = signal(false);
  successMessage = signal('');
  errorMessage = signal('');

  readonly packageTypes: { value: PackageType; label: string }[] = [
    { value: 'DOCUMENT', label: 'Document' },
    { value: 'BOX', label: 'Box' },
    { value: 'ELECTRONICS', label: 'Electronics' },
    { value: 'CLOTHING', label: 'Clothing' },
    { value: 'OTHER', label: 'Other' }
  ];

  form = this.fb.nonNullable.group({
    pickup_location: ['', [Validators.required, Validators.maxLength(500)]],
    dropoff_location: ['', [Validators.required, Validators.maxLength(500)]],
    receiver_name: ['', [Validators.required, Validators.maxLength(255)]],
    receiver_phone: ['', [Validators.required, Validators.maxLength(50)]],
    package_type: ['BOX' as PackageType, Validators.required],
    package_description: [''],
    special_handling: [false],
    delivery_date: [''],
    delivery_time: ['']
  });

  submit(): void {
    this.successMessage.set('');
    this.errorMessage.set('');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const values = this.form.getRawValue();

    const request = {
      ...values,
      package_description: values.package_description.trim() || undefined,
      delivery_date: values.delivery_date || undefined,
      delivery_time: values.delivery_time || undefined
    };

    this.submitting.set(true);

    this.orderService.createOrder(request)
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: (response) => {
          this.successMessage.set(response.message || 'Order created successfully.');
          this.form.reset({
            pickup_location: '',
            dropoff_location: '',
            receiver_name: '',
            receiver_phone: '',
            package_type: 'BOX',
            package_description: '',
            special_handling: false,
            delivery_date: '',
            delivery_time: ''
          });
        },
        error: (error) => {
          const validationErrors = error.error?.errors;

          this.errorMessage.set(
            Array.isArray(validationErrors)
              ? validationErrors.join(' ')
              : error.error?.message || 'Could not create your order. Please try again.'
          );
        }
      });
  }
}