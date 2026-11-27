import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

const publicAuthPaths = ['/auth/login', '/auth/register'];

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const isBackendRequest = request.url.startsWith(environment.apiBaseUrl);
  const isPublicAuthRequest = publicAuthPaths.some((path) => request.url.includes(path));
  const token = auth.getToken();
  const authenticatedRequest = !isBackendRequest || isPublicAuthRequest || !token
    ? request
    : request.clone({ setHeaders: { Authorization: `Bearer ${token}` } });

  return next(authenticatedRequest).pipe(
    catchError((error: { status?: number }) => {
      if (isBackendRequest && !isPublicAuthRequest && error.status === 401) {
        auth.logout();
        if (!router.url.startsWith('/login')) void router.navigate(['/login']);
      }
      return throwError(() => error);
    }),
  );
};
