import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { StorefrontService } from '../../core/services/storefront.service';

@Component({
  selector: 'kk-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="kk-admin-shell">
      <aside class="kk-admin-sidebar">
        <div class="kk-admin-brand">
          <img [src]="store.logoUrl()" alt="logo" />
          <div>
            <strong class="kk-serif">{{ store.siteName() }}</strong>
            <span>Admin Studio</span>
          </div>
        </div>

        <nav class="kk-admin-nav">
          <a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Dashboard</a>
          <div class="kk-nav-sec">Storefront CMS</div>
          <a routerLink="/admin/home-builder" routerLinkActive="active">Homepage Builder</a>
          <a routerLink="/admin/menus" routerLinkActive="active">Menus &amp; Navigation</a>
          <a routerLink="/admin/theme" routerLinkActive="active">Theme &amp; Site Settings</a>
          <a routerLink="/admin/pages" routerLinkActive="active">CMS Pages &amp; Filters</a>
          <a routerLink="/admin/media" routerLinkActive="active">Media Library</a>
          <div class="kk-nav-sec">Catalog &amp; Sales</div>
          <a routerLink="/admin/catalog" routerLinkActive="active">Products &amp; Categories</a>
          <a routerLink="/admin/orders" routerLinkActive="active">Orders &amp; Promotions</a>
          <a routerLink="/admin/reports" routerLinkActive="active">Reports &amp; Export</a>
          <div class="kk-nav-sec">Access</div>
          <a routerLink="/admin/users" routerLinkActive="active">Users &amp; Roles</a>
        </nav>

        <div class="kk-admin-foot">
          <a routerLink="/" class="kk-btn kk-btn-outline kk-btn-sm" style="width:100%;color:#fff;border-color:rgba(255,255,255,0.3)">
            ← View Storefront
          </a>
        </div>
      </aside>

      <main class="kk-admin-main">
        <header class="kk-admin-topbar">
          <span>Signed in as <strong>{{ auth.user()?.fullName }}</strong></span>
          <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="auth.logout()" routerLink="/">Sign Out</button>
        </header>
        <div class="kk-admin-content">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
  styles: [`
    .kk-admin-shell { display: flex; min-height: 100vh; background: var(--kk-bg); }
    .kk-admin-sidebar {
      width: 250px; background: var(--kk-secondary); color: #E7E2DC;
      display: flex; flex-direction: column; padding: 20px 14px; position: sticky; top: 0; height: 100vh;
    }
    .kk-admin-brand {
      display: flex; align-items: center; gap: 10px; padding: 4px 8px 18px; border-bottom: 1px solid rgba(255,255,255,0.12);
      img { width: 34px; height: 34px; background: #fff; border-radius: 6px; padding: 2px; object-fit: contain; }
      strong { display: block; font-size: 20px; color: #fff; line-height: 1.1; }
      span { font-size: 11px; color: var(--kk-accent); text-transform: uppercase; letter-spacing: 0.08em; }
    }
    .kk-admin-nav {
      flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 3px; margin-top: 14px;
      a {
        padding: 9px 12px; border-radius: 6px; font-size: 13px; color: #D4CEC6; transition: background 0.15s;
        &:hover { background: rgba(255,255,255,0.08); color: #fff; }
        &.active { background: var(--kk-primary); color: #fff; font-weight: 600; }
      }
    }
    .kk-nav-sec { font-size: 10px; text-transform: uppercase; letter-spacing: 0.1em; color: #8C857D; padding: 14px 12px 4px; }
    .kk-admin-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .kk-admin-topbar {
      height: 60px; background: var(--kk-surface); border-bottom: 1px solid var(--kk-border);
      display: flex; justify-content: space-between; align-items: center; padding: 0 28px; font-size: 13px;
    }
    .kk-admin-content { padding: 28px; flex: 1; }
  `]
})
export class AdminLayoutComponent {
  auth = inject(AuthService);
  store = inject(StorefrontService);
}
