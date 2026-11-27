export type UserRole = 'CUSTOMER' | 'COURIER' | 'ADMIN';

export type RegistrationRole = 'CUSTOMER' | 'COURIER';

export type CourierApprovalStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED';

export interface User {
  user_id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  approval_status?: CourierApprovalStatus | null;
}

export interface RegisterRequest {
  name: string;
  email: string;
  phone: string;
  password: string;
  role?: RegistrationRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  token: string;
  user: User;
}

export interface RegisterResponse {
  message: string;
  user: User;
}
