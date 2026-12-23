import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { StorefrontService } from '../../core/services/storefront.service';
import { ApiResponse, Order, ProductSummary } from '../../core/models/models';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'kk-account',
  standalone: true,
  imports: [CommonModule, RouterLink, ProductCardComponent],
  template: `
    <div class="kk-container kk-account">
      <div class="kk-acc-head">
        <div>
          <h1 class="kk-serif">Welcome, {{ auth.user()?.fullName }}</h1>
          <p class="kk-muted">{{ auth.user()?.email }}</p>
        </div>
        <div class="kk-acc-actions">
          @if (auth.isAdmin()) {
            <a routerLink="/admin" class="kk-btn kk-btn-primary kk-btn-sm">Open Admin Panel</a>
          }
          <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="logout()">Sign Out</button>
        </div>
      </div>

      <div class="kk-acc-tabs">
        <button [class.active]="tab() === 'orders'" (click)="tab.set('orders')">My Orders ({{ orders().length }})</button>
        <button [class.active]="tab() === 'wishlist'" (click)="tab.set('wishlist')">Wishlist ({{ wishlist().length }})</button>
      </div>

      @if (tab() === 'orders') {
        @if (orders().length === 0) {
          <div class="kk-empty">You have not placed any orders yet.</div>
        } @else {
          @for (o of orders(); track o.id) {
            <div class="kk-order-card">
              <div class="kk-order-top">
                <div><strong>{{ o.orderNumber }}</strong> · {{ o.createdAt | date:'mediumDate' }}</div>
                <span class="kk-badge">{{ o.status }}</span>
              </div>
              <div class="kk-order-items">
                @for (item of o.items; track item.id) {
                  <div>{{ item.productName }} ({{ item.variantLabel || 'Std' }}) × {{ item.quantity }} — {{ store.currency() }}{{ item.lineTotal | number:'1.0-0' }}</div>
                }
              </div>
              <div class="kk-order-total">Total: <strong>{{ store.currency() }}{{ o.totalAmount | number:'1.0-0' }}</strong></div>
            </div>
          }
        }
      } @else {
        <div class="kk-wish-grid">
          @for (p of wishlist(); track p.id) {
            <kk-product-card [product]="p" />
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .kk-account { padding-top: 32px; }
    .kk-acc-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; h1 { font-size: 36px; } }
    .kk-muted { color: var(--kk-muted); margin: 2px 0 0; }
    .kk-acc-actions { display: flex; gap: 10px; }
    .kk-acc-tabs { display: flex; gap: 18px; border-bottom: 1px solid var(--kk-border); margin-bottom: 24px; button { background: none; border: none; padding: 10px 0; font-weight: 700; cursor: pointer; border-bottom: 2px solid transparent; color: var(--kk-muted); &.active { color: var(--kk-primary); border-bottom-color: var(--kk-primary); } } }
    .kk-order-card { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); padding: 18px; margin-bottom: 14px; }
    .kk-order-top { display: flex; justify-content: space-between; margin-bottom: 10px; }
    .kk-order-items { font-size: 14px; color: var(--kk-muted); display: flex; flex-direction: column; gap: 4px; }
    .kk-order-total { margin-top: 10px; text-align: right; font-size: 15px; }
    .kk-wish-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
    .kk-empty { padding: 48px; text-align: center; background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); }
    @media (max-width: 900px) { .kk-wish-grid { grid-template-columns: repeat(2, 1fr); } }
  `]
})
export class AccountComponent implements OnInit {
  auth = inject(AuthService);
  store = inject(StorefrontService);
  private http = inject(HttpClient);
  private router = inject(Router);

  tab = signal<'orders' | 'wishlist'>('orders');
  orders = signal<Order[]>([]);
  wishlist = signal<ProductSummary[]>([]);

  ngOnInit() {
    this.http.get<ApiResponse<Order[]>>('/api/v1/orders/my').subscribe(res => this.orders.set(res.data || []));
    this.http.get<ApiResponse<ProductSummary[]>>('/api/v1/account/wishlist').subscribe(res => this.wishlist.set(res.data || []));
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }
}
