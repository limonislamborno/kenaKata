import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StorefrontService } from '../../../core/services/storefront.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { NavItem, ProductSummary } from '../../../core/models/models';

@Component({
  selector: 'kk-header',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    @if (settings()['announcement.enabled'] === 'true' && settings()['announcement.text']) {
      <div class="kk-announcement">
        <a [routerLink]="settings()['announcement.link'] || '/shop'">
          {{ settings()['announcement.text'] }}
        </a>
      </div>
    }

    <header class="kk-header" (mouseleave)="activeMenu.set(null)">
      <div class="kk-container kk-header-inner">
        <div class="kk-header-left">
          <button class="kk-mobile-toggle" (click)="mobileMenuOpen.set(!mobileMenuOpen())" aria-label="Menu">☰</button>
          <a routerLink="/" class="kk-logo">
            <img [src]="store.logoUrl()" [alt]="store.siteName()" />
          </a>

          <div class="kk-nav-stack">
            @if (settings()['header.show_subbrands'] === 'true' && store.brands().length > 0) {
              <div class="kk-subbrand-bar">
                @for (b of store.brands(); track b.id) {
                  <a [routerLink]="['/shop']" [queryParams]="{ brand: b.slug }">{{ b.name }}</a>
                }
              </div>
            }
            <nav class="kk-nav">
              @for (item of store.headerMenu(); track item.id) {
                <div class="kk-nav-item" (mouseenter)="activeMenu.set(item)">
                  <a [routerLink]="item.url" class="kk-nav-link">
                    {{ item.label }}
                    @if (item.badgeText) {
                      <span class="kk-nav-badge">{{ item.badgeText }}</span>
                    }
                  </a>

                  @if (item.children.length > 0 && activeMenu()?.id === item.id) {
                    <div class="kk-mega-menu">
                      <div class="kk-container kk-mega-grid">
                        <div class="kk-mega-links">
                          <h4>{{ item.label }}</h4>
                          @for (child of item.children; track child.id) {
                            <a [routerLink]="child.url" (click)="activeMenu.set(null)">{{ child.label }}</a>
                          }
                        </div>
                        @if (item.imageUrl) {
                          <div class="kk-mega-feature">
                            <img [src]="item.imageUrl" [alt]="item.label" />
                          </div>
                        }
                      </div>
                    </div>
                  }
                </div>
              }
            </nav>
          </div>
        </div>

        <div class="kk-header-actions">
          <div class="kk-search-wrap" (mouseleave)="searchResults.set([])">
            <form class="kk-search-box" (ngSubmit)="onSearch()">
              <button type="submit" aria-label="Search">🔍</button>
              <input
                type="text"
                [(ngModel)]="searchQuery"
                (ngModelChange)="onSearchInput($event)"
                name="q"
                autocomplete="off"
                [placeholder]="settings()['header.search_placeholder'] || 'Search products'"
              />
            </form>
            @if (searchResults().length > 0) {
              <div class="kk-search-dropdown">
                @for (p of searchResults(); track p.id) {
                  <a [routerLink]="['/product', p.slug]" (click)="searchResults.set([]); searchQuery = ''" class="kk-sd-item">
                    <img [src]="p.primaryImageUrl || 'https://placehold.co/60x75/F3EEE8/111111?text=kk'" [alt]="p.name" />
                    <div>
                      <div class="kk-sd-name">{{ p.name }}</div>
                      <div class="kk-sd-price">{{ store.currency() }}{{ p.basePrice | number:'1.0-0' }}</div>
                    </div>
                  </a>
                }
              </div>
            }
          </div>

          <a routerLink="/track-order" class="kk-country-pill" title="Track Order">
            {{ settings()['commerce.currency_code'] || 'BGD' }}
          </a>

          @if (auth.isAdmin()) {
            <a routerLink="/admin" class="kk-action-pill">Admin</a>
          }

          <a routerLink="/page/contact-us" class="kk-icon-btn" title="Stores & Contact">📍</a>
          <a [routerLink]="auth.isLoggedIn() ? '/account' : '/auth/login'" class="kk-icon-btn" title="Account">👤</a>
          <a routerLink="/account/wishlist" class="kk-icon-btn" title="Wishlist">♡</a>

          <button class="kk-icon-btn kk-bag-btn" (click)="cart.openDrawer()" title="Shopping Bag">
            🛍
            @if (cart.totalItems() > 0) {
              <span class="kk-bag-count">{{ cart.totalItems() }}</span>
            }
          </button>
        </div>
      </div>

      @if (mobileMenuOpen()) {
        <div class="kk-mobile-drawer">
          @for (item of store.headerMenu(); track item.id) {
            <a [routerLink]="item.url" (click)="mobileMenuOpen.set(false)" class="kk-mobile-link">
              {{ item.label }}
            </a>
          }
          <a routerLink="/track-order" (click)="mobileMenuOpen.set(false)" class="kk-mobile-link">Track Order</a>
        </div>
      }
    </header>
  `,
  styles: [`
    .kk-announcement {
      background: var(--kk-secondary);
      color: #fff;
      text-align: center;
      font-size: 11px;
      letter-spacing: 0.05em;
      padding: 6px 16px;
      a:hover { text-decoration: underline; }
    }
    .kk-header {
      position: sticky;
      top: 0;
      z-index: 50;
      background: #FFFFFF;
      border-bottom: 1px solid var(--kk-border);
    }
    .kk-header-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 74px;
      gap: 16px;
      padding-top: 6px;
      padding-bottom: 6px;
    }
    .kk-header-left {
      display: flex;
      align-items: center;
      gap: 20px;
    }
    .kk-mobile-toggle {
      display: none;
      background: none;
      border: none;
      font-size: 22px;
      cursor: pointer;
    }
    .kk-logo img {
      height: 50px;
      width: 50px;
      object-fit: contain;
    }
    .kk-nav-stack {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .kk-subbrand-bar {
      display: flex;
      align-items: center;
      gap: 18px;
      a {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--kk-secondary);
        transition: color 0.15s;
        &:hover { color: var(--kk-primary); }
      }
    }
    .kk-nav {
      display: flex;
      align-items: center;
      gap: 18px;
    }
    .kk-nav-link {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      padding: 6px 0;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: #333;
      border-bottom: 2px solid transparent;
      &:hover {
        color: var(--kk-primary);
        border-bottom-color: var(--kk-primary);
      }
    }
    .kk-nav-badge {
      background: var(--kk-primary);
      color: #fff;
      font-size: 9px;
      padding: 1px 4px;
      border-radius: 2px;
    }
    .kk-mega-menu {
      position: absolute;
      left: 0;
      right: 0;
      top: 100%;
      background: #FFFFFF;
      border-bottom: 1px solid var(--kk-border);
      box-shadow: var(--kk-shadow);
      padding: 28px 0;
      z-index: 60;
    }
    .kk-mega-grid { display: flex; justify-content: space-between; gap: 32px; }
    .kk-mega-links {
      display: flex;
      flex-direction: column;
      gap: 10px;
      min-width: 240px;
      h4 { font-size: 20px; margin-bottom: 6px; color: var(--kk-primary); }
      a { font-size: 13px; color: var(--kk-text); &:hover { color: var(--kk-primary); } }
    }
    .kk-mega-feature img { max-height: 200px; border-radius: var(--kk-radius); object-fit: cover; }
    .kk-header-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .kk-search-wrap { position: relative; }
    .kk-search-dropdown {
      position: absolute;
      top: 100%;
      right: 0;
      width: 290px;
      background: #fff;
      border: 1px solid var(--kk-border);
      box-shadow: var(--kk-shadow);
      z-index: 80;
      margin-top: 4px;
    }
    .kk-sd-item {
      display: flex;
      gap: 10px;
      padding: 8px 10px;
      border-bottom: 1px solid var(--kk-border);
      align-items: center;
      img { width: 40px; height: 50px; object-fit: cover; }
      &:hover { background: var(--kk-bg); }
    }
    .kk-sd-name { font-size: 12px; font-weight: 600; }
    .kk-sd-price { font-size: 12px; color: var(--kk-primary); font-weight: 700; }
    .kk-search-box {
      display: flex;
      align-items: center;
      gap: 6px;
      border: 1px solid #D8D3CC;
      border-radius: 4px;
      padding: 5px 10px;
      background: #FAFAFA;
      input {
        border: none;
        background: transparent;
        outline: none;
        font-size: 12px;
        width: 150px;
      }
      button { background: none; border: none; cursor: pointer; font-size: 12px; padding: 0; }
    }
    .kk-country-pill {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      padding: 4px 6px;
      color: var(--kk-secondary);
    }
    .kk-action-pill {
      background: var(--kk-primary);
      color: #fff;
      font-size: 10px;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 999px;
      text-transform: uppercase;
    }
    .kk-icon-btn {
      position: relative;
      background: none;
      border: none;
      font-size: 16px;
      cursor: pointer;
      padding: 4px;
      display: inline-flex;
      align-items: center;
    }
    .kk-bag-count {
      position: absolute;
      top: -2px;
      right: -4px;
      background: var(--kk-primary);
      color: #fff;
      font-size: 9px;
      font-weight: 700;
      min-width: 16px;
      height: 16px;
      border-radius: 999px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .kk-mobile-drawer {
      display: none;
      flex-direction: column;
      padding: 16px 24px;
      border-top: 1px solid var(--kk-border);
      background: #fff;
    }
    .kk-mobile-link { padding: 10px 0; border-bottom: 1px solid var(--kk-border); font-weight: 600; font-size: 13px; }
    @media (max-width: 1120px) {
      .kk-nav-stack, .kk-search-box { display: none; }
      .kk-mobile-toggle { display: inline-block; }
      .kk-mobile-drawer { display: flex; }
    }
  `]
})
export class HeaderComponent {
  store = inject(StorefrontService);
  cart = inject(CartService);
  auth = inject(AuthService);
  private router = inject(Router);

  settings = this.store.settings;
  activeMenu = signal<NavItem | null>(null);
  mobileMenuOpen = signal(false);
  searchResults = signal<ProductSummary[]>([]);
  searchQuery = '';
  private searchTimer?: ReturnType<typeof setTimeout>;

  onSearchInput(val: string) {
    if (this.searchTimer) clearTimeout(this.searchTimer);
    const q = val.trim();
    if (q.length < 2) {
      this.searchResults.set([]);
      return;
    }
    this.searchTimer = setTimeout(() => {
      this.store.searchProducts({ q, pageSize: 5 }).subscribe(res => {
        this.searchResults.set(res.data?.content || []);
      });
    }, 250);
  }

  onSearch() {
    this.searchResults.set([]);
    this.router.navigate(['/shop'], { queryParams: { q: this.searchQuery.trim() || undefined } });
  }
}
