import { Routes } from '@angular/router';

import { LoginComponent } from './features/auth/login/login';
import { RegisterComponent } from './features/auth/register/register';

import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

import { CreateOrderComponent } from './features/orders/create-order/create-order';
import { MyOrdersComponent } from './features/orders/my-orders/my-orders';
import { OrderDetails } from './features/orders/order-details/order-details';

import { AssignedOrders } from './features/courier/assigned-orders/assigned-orders';

import { ManageOrdersComponent } from './features/admin/manage-orders/manage-orders';
import { CourierAssignmentsComponent } from './features/admin/courier-assignments/courier-assignments';
import { ManageCouriersComponent } from './features/admin/manage-couriers/manage-couriers';

export const routes: Routes = [
  // Authentication
  {
    path: 'login',
    component: LoginComponent,
    title: 'Sign in | Package Tracking'
  },
  {
    path: 'register',
    component: RegisterComponent,
    title: 'Create account | Package Tracking'
  },

  // Customer features
  {
    path: 'orders/create',
    component: CreateOrderComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['CUSTOMER'] },
    title: 'Create Order | Package Tracking'
  },
  {
    path: 'orders',
    component: MyOrdersComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['CUSTOMER'] },
    title: 'My Orders | Package Tracking'
  },
  {
    path: 'orders/:id',
    component: OrderDetails,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['CUSTOMER'] },
    title: 'Order Details | Package Tracking'
  },

  // Courier features
  {
    path: 'courier/assigned-orders',
    component: AssignedOrders,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['COURIER'] },
    title: 'Assigned Orders | Package Tracking'
  },

  // Admin features
  {
    path: 'admin/orders',
    component: ManageOrdersComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] },
    title: 'Manage Orders | Package Tracking'
  },
  {
    path: 'admin/assignments',
    component: CourierAssignmentsComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] },
    title: 'Courier Assignments | Package Tracking'
  },

  {
    path: 'admin/couriers',
    component: ManageCouriersComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['ADMIN'] },
    title: 'Manage Couriers | Package Tracking'
  },

  // Default and unknown routes
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' }
];