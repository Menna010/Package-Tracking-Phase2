import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserRole } from '../models/auth.models';
import { AuthService } from '../services/auth.service';

/** Apply with `data: { roles: ['CUSTOMER'] }` on a protected route. */
export const roleGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const allowedRoles = route.data?.['roles'] as UserRole[] | undefined;
  if (!auth.isAuthenticated()) return inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  if (!allowedRoles?.length || allowedRoles.includes(auth.getUserRole() as UserRole)) return true;
  return inject(Router).createUrlTree(['/']);
};
