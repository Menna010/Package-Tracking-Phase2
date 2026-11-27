import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { backendErrorMessage, matchingFieldsValidator, passwordRequirements } from '../auth-form.helpers';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css',
})
export class RegisterComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly submitting = signal(false);
  readonly errorMessage = signal('');
  readonly form = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(255)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
    phone: ['', [Validators.required, Validators.pattern(/^[0-9+()\-\s]{7,50}$/)]],
    password: ['', [Validators.required, Validators.pattern(passwordRequirements)]],
    confirmPassword: ['', Validators.required],
    role: ['CUSTOMER' as 'CUSTOMER' | 'COURIER'],
  }, { validators: matchingFieldsValidator('password', 'confirmPassword') });

  submit(): void {
    if (this.submitting()) return;
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { confirmPassword: _confirmPassword, ...rawRequest } = this.form.getRawValue();
    const request = {
      ...rawRequest,
      name: rawRequest.name.trim(),
      email: rawRequest.email.trim(),
      phone: rawRequest.phone.trim(),
    };
    this.errorMessage.set('');
    this.submitting.set(true);
    this.auth.register(request).pipe(finalize(() => this.submitting.set(false))).subscribe({
      next: () => this.router.navigate(['/login'], {
        queryParams: {
          registered: 'true',
          role: request.role,
        },
      }),
      error: (error: unknown) => this.errorMessage.set(backendErrorMessage(error, 'Registration failed. Please try again.')),
    });
  }
}
