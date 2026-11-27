import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest, RegisterResponse, User, UserRole } from '../models/auth.models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenKey = 'package-tracking.auth-token';
  private readonly userKey = 'package-tracking.current-user';
  private readonly authUrl = `${environment.apiBaseUrl}/auth`;

  constructor(private readonly http: HttpClient) {}

  register(request: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.authUrl}/register`, request);
  }

  login(request: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.authUrl}/login`, request).pipe(tap((response) => this.storeSession(response)));
  }

  logout(): void { this.storage?.removeItem(this.tokenKey); this.storage?.removeItem(this.userKey); }
  getToken(): string | null { return this.storage?.getItem(this.tokenKey) ?? null; }
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token || this.isExpired(token)) {
      if (token) this.logout();
      return false;
    }
    return true;
  }
  getUserRole(): UserRole | null { return this.getCurrentUser()?.role ?? null; }

  getCurrentUser(): User | null {
    const serializedUser = this.storage?.getItem(this.userKey);
    if (!serializedUser) return null;
    try { return JSON.parse(serializedUser) as User; }
    catch { this.storage?.removeItem(this.userKey); return null; }
  }

  private storeSession(response: AuthResponse): void {
    this.storage?.setItem(this.tokenKey, response.token);
    this.storage?.setItem(this.userKey, JSON.stringify(response.user));
  }

  private isExpired(token: string): boolean {
    try {
      const encodedPayload = token.split('.')[1];
      if (!encodedPayload) return true;
      const base64Payload = encodedPayload.replace(/-/g, '+').replace(/_/g, '/');
      const paddedPayload = base64Payload.padEnd(base64Payload.length + ((4 - base64Payload.length % 4) % 4), '=');
      const payload = JSON.parse(atob(paddedPayload)) as { exp?: number };
      return typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
    } catch {
      return true;
    }
  }

  private get storage(): Storage | null { return typeof sessionStorage === 'undefined' ? null : sessionStorage; }
}
