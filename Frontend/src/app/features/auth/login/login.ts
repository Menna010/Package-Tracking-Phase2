
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, Validators, FormBuilder } from '@angular/forms';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models/auth.models';
import { backendErrorMessage } from '../auth-form.helpers';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly submitting = signal(false);
  readonly errorMessage = signal('');

  readonly successMessage = signal(
    this.route.snapshot.queryParamMap.get('registered') === 'true'
      ? this.route.snapshot.queryParamMap.get('role') === 'COURIER'
        ? 'Your courier account has been created and is awaiting admin approval. You can sign in after approval.'
        : 'Your account has been created. You can sign in now.'
      : ''
  );

  readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  submit(): void {
    if (this.submitting()) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage.set('');
    this.submitting.set(true);

    this.auth.login(this.form.getRawValue())
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => this.navigateAfterLogin(),
        error: (error: unknown) =>
          this.errorMessage.set(
            backendErrorMessage(error, 'Email or password is incorrect.')
          ),
      });
  }

  private navigateAfterLogin(): void {
  const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');

  if (returnUrl?.startsWith('/')) {
    void this.router.navigateByUrl(returnUrl);
    return;
  }

  const rolePaths: Record<UserRole, string> = {
    CUSTOMER: '/orders',
    COURIER: '/courier/assigned-orders',
    ADMIN: '/admin/orders',
  };

  const rolePath = rolePaths[this.auth.getUserRole() ?? 'CUSTOMER'];

  void this.router.navigateByUrl(rolePath);
}
}
