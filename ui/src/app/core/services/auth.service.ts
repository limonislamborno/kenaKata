import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { ApiResponse, AuthUser } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private userSig = signal<AuthUser | null>(this.loadStored());

  readonly user = this.userSig.asReadonly();
  readonly isLoggedIn = computed(() => !!this.userSig());
  readonly isAdmin = computed(() => {
    const roles = this.userSig()?.roles ?? [];
    return roles.some(r => ['ROLE_SUPER_ADMIN', 'ROLE_ADMIN', 'ROLE_MANAGER'].includes(r));
  });

  login(email: string, password: string) {
    return this.http.post<ApiResponse<AuthUser>>('/api/v1/auth/login', { email, password }).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.persist(res.data);
        }
      })
    );
  }

  register(payload: { fullName: string; email: string; password: string; phone?: string }) {
    return this.http.post<ApiResponse<AuthUser>>('/api/v1/auth/register', payload).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.persist(res.data);
        }
      })
    );
  }

  googleLogin(idToken: string) {
    return this.http.post<ApiResponse<AuthUser>>('/api/v1/auth/google', { idToken }).pipe(
      tap(res => {
        if (res.success && res.data) {
          this.persist(res.data);
        }
      })
    );
  }

  logout() {
    localStorage.removeItem('kk_token');
    localStorage.removeItem('kk_user');
    this.userSig.set(null);
  }

  private persist(user: AuthUser) {
    localStorage.setItem('kk_token', user.token);
    localStorage.setItem('kk_user', JSON.stringify(user));
    this.userSig.set(user);
  }

  private loadStored(): AuthUser | null {
    try {
      const raw = localStorage.getItem('kk_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }
}
