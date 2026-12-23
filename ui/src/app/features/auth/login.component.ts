import { AfterViewInit, Component, NgZone, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { StorefrontService } from '../../core/services/storefront.service';
import { AlertService } from '../../core/services/alert.service';
import { ApiResponse } from '../../core/models/models';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: Record<string, unknown>) => void;
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void;
          prompt: () => void;
        };
      };
    };
  }
}

@Component({
  selector: 'kk-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="kk-auth-wrap">
      <div class="kk-auth-card">
        <div class="kk-auth-tabs">
          <button [class.active]="mode() === 'login'" (click)="mode.set('login')">Sign In</button>
          <button [class.active]="mode() === 'register'" (click)="mode.set('register')">Create Account</button>
        </div>

        @if (mode() === 'login') {
          <form (ngSubmit)="onLogin()">
            <label>Email</label>
            <input type="email" class="kk-input" [(ngModel)]="email" name="email" required />
            <label>Password</label>
            <input type="password" class="kk-input" [(ngModel)]="password" name="password" required />
            <div style="text-align:right">
              <button type="button" class="kk-forgot-btn" (click)="mode.set('forgot')">Forgot Password?</button>
            </div>
            @if (error()) { <div class="kk-err">{{ error() }}</div> }
            <button type="submit" class="kk-btn kk-btn-primary kk-full-btn">Sign In</button>
          </form>
        } @else if (mode() === 'register') {
          <form (ngSubmit)="onRegister()">
            <label>Full Name</label>
            <input type="text" class="kk-input" [(ngModel)]="fullName" name="fullName" required />
            <label>Email</label>
            <input type="email" class="kk-input" [(ngModel)]="email" name="email" required />
            <label>Phone</label>
            <input type="text" class="kk-input" [(ngModel)]="phone" name="phone" />
            <label>Password</label>
            <input type="password" class="kk-input" [(ngModel)]="password" name="password" required minlength="6" />
            @if (error()) { <div class="kk-err">{{ error() }}</div> }
            <button type="submit" class="kk-btn kk-btn-primary kk-full-btn">Create Account</button>
          </form>
        } @else {
          <form (ngSubmit)="resetStep() === 'request' ? requestReset() : confirmReset()">
            @if (resetStep() === 'request') {
              <label>Account Email</label>
              <input type="email" class="kk-input" [(ngModel)]="email" name="remail" required />
              <button type="submit" class="kk-btn kk-btn-primary kk-full-btn">Send Reset Code</button>
            } @else {
              <label>Reset Code</label>
              <input type="text" class="kk-input" [(ngModel)]="resetCode" name="rcode" required />
              <label>New Password</label>
              <input type="password" class="kk-input" [(ngModel)]="newPassword" name="rpass" required minlength="6" />
              <button type="submit" class="kk-btn kk-btn-primary kk-full-btn">Update Password</button>
            }
            @if (error()) { <div class="kk-err">{{ error() }}</div> }
            <button type="button" class="kk-forgot-btn" (click)="mode.set('login')">← Back to Sign In</button>
          </form>
        }

        <div class="kk-divider"><span>OR</span></div>

        <div id="kk-google-btn" class="kk-google-slot"></div>
        @if (!googleLoaded()) {
          <button type="button" class="kk-btn kk-btn-outline kk-full-btn kk-google-fallback" (click)="onGoogleClick()">
            <span>G</span> Continue with Google
          </button>
        }
      </div>
    </div>
  `,
  styles: [`
    .kk-auth-wrap { display: flex; justify-content: center; padding: 64px 20px; }
    .kk-auth-card { width: min(440px, 100%); background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); padding: 32px; box-shadow: var(--kk-shadow); }
    .kk-auth-tabs { display: flex; border-bottom: 1px solid var(--kk-border); margin-bottom: 22px; button { flex: 1; padding: 12px; border: none; background: none; font-weight: 700; cursor: pointer; border-bottom: 2px solid transparent; color: var(--kk-muted); &.active { color: var(--kk-primary); border-bottom-color: var(--kk-primary); } } }
    form { display: flex; flex-direction: column; gap: 12px; label { font-size: 12px; font-weight: 600; } }
    .kk-full-btn { width: 100%; margin-top: 8px; }
    .kk-err { color: #b91c1c; font-size: 13px; }
    .kk-divider { display: flex; align-items: center; gap: 12px; margin: 20px 0 14px; color: var(--kk-muted); font-size: 12px; &::before, &::after { content: ''; flex: 1; height: 1px; background: var(--kk-border); } }
    .kk-google-slot { display: flex; justify-content: center; }
    .kk-google-fallback { display: flex; align-items: center; justify-content: center; gap: 10px; text-transform: none; letter-spacing: 0.01em; font-size: 14px; }
    .kk-forgot-btn { background: none; border: none; color: var(--kk-primary); font-size: 12px; font-weight: 600; cursor: pointer; text-decoration: underline; padding: 0; }
  `]
})
export class LoginComponent implements AfterViewInit {
  private auth = inject(AuthService);
  private store = inject(StorefrontService);
  private alert = inject(AlertService);
  private http = inject(HttpClient);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private zone = inject(NgZone);

  mode = signal<'login' | 'register' | 'forgot'>('login');
  resetStep = signal<'request' | 'confirm'>('request');
  googleLoaded = signal(false);
  email = '';
  password = '';
  fullName = '';
  phone = '';
  resetCode = '';
  newPassword = '';
  error = signal('');

  ngAfterViewInit() {
    const clientId = this.store.settings()['google.client_id'];
    if (clientId && clientId.trim()) {
      this.loadGoogleSdk(clientId.trim());
    }
  }

  onGoogleClick() {
    const clientId = this.store.settings()['google.client_id'];
    if (!clientId || !clientId.trim()) {
      this.alert.warning(
        'Google Sign-In Not Configured',
        'Add setting key "google.client_id" with your Google OAuth Client ID in Admin -> Theme & Site Settings.'
      );
      return;
    }
    this.loadGoogleSdk(clientId.trim(), true);
  }

  private loadGoogleSdk(clientId: string, promptNow = false) {
    const init = () => {
      if (!window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (resp: { credential?: string }) => {
          if (!resp.credential) return;
          this.zone.run(() => {
            this.auth.googleLogin(resp.credential!).subscribe({
              next: () => this.navigateAfterAuth(),
              error: err => this.error.set(err?.error?.message || 'Google sign-in failed')
            });
          });
        }
      });
      const el = document.getElementById('kk-google-btn');
      if (el) {
        window.google.accounts.id.renderButton(el, { theme: 'outline', size: 'large', width: 374 });
        this.googleLoaded.set(true);
      }
      if (promptNow) window.google.accounts.id.prompt();
    };

    if (window.google?.accounts?.id) {
      init();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = init;
    document.head.appendChild(script);
  }

  onLogin() {
    this.error.set('');
    this.auth.login(this.email, this.password).subscribe({
      next: () => this.navigateAfterAuth(),
      error: err => this.error.set(err?.error?.message || 'Invalid credentials')
    });
  }

  onRegister() {
    this.error.set('');
    this.auth.register({ fullName: this.fullName, email: this.email, password: this.password, phone: this.phone }).subscribe({
      next: () => this.router.navigateByUrl('/account'),
      error: err => this.error.set(err?.error?.message || 'Registration failed')
    });
  }

  requestReset() {
    this.error.set('');
    this.http.post<ApiResponse<{ resetCode: string }>>('/api/v1/auth/forgot-password', { email: this.email }).subscribe({
      next: res => {
        this.resetStep.set('confirm');
        this.alert.success('Reset Code Sent', `Use code: ${res.data?.resetCode}`);
      },
      error: err => this.error.set(err?.error?.message || 'Unable to generate reset code')
    });
  }

  confirmReset() {
    this.error.set('');
    this.http.post('/api/v1/auth/reset-password', { code: this.resetCode, newPassword: this.newPassword }).subscribe({
      next: () => {
        this.mode.set('login');
        this.resetStep.set('request');
        this.alert.success('Password Updated', 'You can now sign in with your new password.');
      },
      error: err => this.error.set(err?.error?.message || 'Invalid reset code')
    });
  }

  private navigateAfterAuth() {
    const redirect = this.route.snapshot.queryParams['redirect'] || (this.auth.isAdmin() ? '/admin' : '/account');
    this.router.navigateByUrl(redirect);
  }
}
