import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../../core/services/cart.service';
import { StorefrontService } from '../../../core/services/storefront.service';

@Component({
  selector: 'kk-cart-drawer',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    @if (cart.drawerOpen()) {
      <div class="kk-drawer-backdrop" (click)="cart.closeDrawer()"></div>
      <aside class="kk-drawer">
        <div class="kk-drawer-head">
          <h3 class="kk-serif">Shopping Bag ({{ cart.totalItems() }})</h3>
          <button class="kk-close" (click)="cart.closeDrawer()">✕</button>
        </div>

        <div class="kk-drawer-body">
          @if (!cart.cart() || cart.cart()!.items.length === 0) {
            <div class="kk-empty-bag">
              <p>Your shopping bag is currently empty.</p>
              <a routerLink="/shop" (click)="cart.closeDrawer()" class="kk-btn kk-btn-primary">
                Explore Collections
              </a>
            </div>
          } @else {
            @for (item of cart.cart()!.items; track item.id) {
              <div class="kk-bag-item">
                <img [src]="item.imageUrl || 'https://placehold.co/120x150/F3EEE8/1A1A1A?text=kenaKata'" [alt]="item.productName" />
                <div class="kk-bag-info">
                  <a [routerLink]="['/product', item.productSlug]" (click)="cart.closeDrawer()" class="kk-bag-name">
                    {{ item.productName }}
                  </a>
                  @if (item.variantLabel) {
                    <div class="kk-bag-variant">{{ item.variantLabel }}</div>
                  }
                  <div class="kk-bag-price">{{ store.currency() }}{{ item.unitPrice | number:'1.0-0' }}</div>
                  <div class="kk-qty-row">
                    <button (click)="cart.updateItem(item.id, item.quantity - 1).subscribe()">−</button>
                    <span>{{ item.quantity }}</span>
                    <button (click)="cart.updateItem(item.id, item.quantity + 1).subscribe()">+</button>
                    <button class="kk-remove" (click)="cart.updateItem(item.id, 0).subscribe()">Remove</button>
                  </div>
                </div>
              </div>
            }
          }
        </div>

        @if (cart.cart() && cart.cart()!.items.length > 0) {
          <div class="kk-drawer-foot">
            <div class="kk-coupon-row">
              <input type="text" [(ngModel)]="couponInput" placeholder="Coupon code (e.g. WELCOME10)" class="kk-input" />
              <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="applyCoupon()">Apply</button>
            </div>
            @if (couponError) { <div class="kk-err">{{ couponError }}</div> }
            <div class="kk-sum-row">
              <span>Subtotal</span>
              <strong>{{ store.currency() }}{{ cart.cart()!.subtotal | number:'1.0-0' }}</strong>
            </div>
            @if (cart.cart()!.discountAmount > 0) {
              <div class="kk-sum-row kk-disc">
                <span>Discount ({{ cart.cart()!.couponCode }})</span>
                <strong>−{{ store.currency() }}{{ cart.cart()!.discountAmount | number:'1.0-0' }}</strong>
              </div>
            }
            <div class="kk-sum-row kk-total">
              <span>Estimated Total</span>
              <strong>{{ store.currency() }}{{ cart.cart()!.estimatedTotal | number:'1.0-0' }}</strong>
            </div>
            <a routerLink="/checkout" (click)="cart.closeDrawer()" class="kk-btn kk-btn-primary kk-checkout-btn">
              Proceed to Checkout
            </a>
          </div>
        }
      </aside>
    }
  `,
  styles: [`
    .kk-drawer-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.45);
      z-index: 90;
    }
    .kk-drawer {
      position: fixed;
      top: 0;
      right: 0;
      bottom: 0;
      width: min(420px, 100vw);
      background: var(--kk-surface);
      z-index: 100;
      display: flex;
      flex-direction: column;
      box-shadow: -8px 0 32px rgba(0,0,0,0.15);
    }
    .kk-drawer-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 24px;
      border-bottom: 1px solid var(--kk-border);
      h3 { font-size: 24px; }
    }
    .kk-close { background: none; border: none; font-size: 20px; cursor: pointer; }
    .kk-drawer-body {
      flex: 1;
      overflow-y: auto;
      padding: 20px 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .kk-empty-bag {
      text-align: center;
      padding: 48px 16px;
      color: var(--kk-muted);
    }
    .kk-bag-item {
      display: flex;
      gap: 14px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--kk-border);
      img { width: 72px; height: 92px; object-fit: cover; border-radius: 4px; }
    }
    .kk-bag-info { flex: 1; }
    .kk-bag-name { font-weight: 600; font-size: 14px; display: block; }
    .kk-bag-variant { font-size: 12px; color: var(--kk-muted); margin-top: 2px; }
    .kk-bag-price { font-weight: 700; margin: 6px 0; }
    .kk-qty-row {
      display: flex;
      align-items: center;
      gap: 8px;
      button {
        border: 1px solid var(--kk-border);
        background: var(--kk-bg);
        width: 26px;
        height: 26px;
        border-radius: 4px;
        cursor: pointer;
      }
      .kk-remove {
        width: auto;
        border: none;
        background: none;
        color: var(--kk-muted);
        font-size: 12px;
        margin-left: auto;
        text-decoration: underline;
      }
    }
    .kk-drawer-foot {
      padding: 20px 24px;
      border-top: 1px solid var(--kk-border);
      background: var(--kk-bg);
    }
    .kk-coupon-row { display: flex; gap: 8px; margin-bottom: 10px; }
    .kk-err { color: #b91c1c; font-size: 12px; margin-bottom: 8px; }
    .kk-sum-row {
      display: flex;
      justify-content: space-between;
      font-size: 14px;
      margin-bottom: 6px;
    }
    .kk-disc { color: #15803d; }
    .kk-total { font-size: 17px; padding-top: 8px; border-top: 1px solid var(--kk-border); margin-bottom: 14px; }
    .kk-checkout-btn { width: 100%; }
  `]
})
export class CartDrawerComponent {
  cart = inject(CartService);
  store = inject(StorefrontService);
  couponInput = '';
  couponError = '';

  applyCoupon() {
    this.couponError = '';
    this.cart.applyCoupon(this.couponInput).subscribe({
      error: err => this.couponError = err?.error?.message || 'Invalid coupon'
    });
  }
}
