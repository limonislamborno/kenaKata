import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { StorefrontService } from '../../core/services/storefront.service';
import { AuthService } from '../../core/services/auth.service';
import { ApiResponse, Order } from '../../core/models/models';

@Component({
  selector: 'kk-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="kk-container kk-checkout">
      @if (placedOrder(); as ord) {
        <div class="kk-confirmation">
          <span class="kk-badge">ORDER CONFIRMED</span>
          <h1 class="kk-serif">Thank you, {{ ord.shippingName }}</h1>
          <p>Your order <strong>{{ ord.orderNumber }}</strong> has been placed and is being prepared.</p>
          <div class="kk-conf-summary">
            <div><span>Status:</span> <strong>{{ ord.status }}</strong></div>
            <div><span>Payment:</span> <strong>{{ ord.paymentMethodCode }} ({{ ord.paymentStatus }})</strong></div>
            <div><span>Total Paid:</span> <strong>{{ store.currency() }}{{ ord.totalAmount | number:'1.0-0' }}</strong></div>
          </div>
          @if (ord.paymentMethodCode !== 'COD' && ord.paymentStatus !== 'PAID') {
            <button class="kk-btn kk-btn-dark" style="margin-bottom:14px" (click)="confirmGateway(ord)">
              Complete {{ ord.paymentMethodCode }} Gateway Payment
            </button>
          }
          <a routerLink="/shop" class="kk-btn kk-btn-primary">Continue Shopping</a>
        </div>
      } @else {
        <h1 class="kk-serif kk-page-title">Checkout</h1>
        <div class="kk-checkout-grid">
          <form class="kk-checkout-form" (ngSubmit)="placeOrder()">
            <section class="kk-box">
              <h3>1. Delivery Details</h3>
              <div class="kk-form-grid">
                <div>
                  <label>Full Name *</label>
                  <input type="text" class="kk-input" [(ngModel)]="form.shippingName" name="shippingName" required />
                </div>
                <div>
                  <label>Phone Number *</label>
                  <input type="text" class="kk-input" [(ngModel)]="form.shippingPhone" name="shippingPhone" required />
                </div>
                @if (!auth.isLoggedIn()) {
                  <div class="kk-full">
                    <label>Email Address (for order updates)</label>
                    <input type="email" class="kk-input" [(ngModel)]="form.guestEmail" name="guestEmail" />
                  </div>
                }
                <div class="kk-full">
                  <label>Street Address *</label>
                  <input type="text" class="kk-input" [(ngModel)]="form.shippingAddress" name="shippingAddress" required />
                </div>
                <div>
                  <label>City *</label>
                  <input type="text" class="kk-input" [(ngModel)]="form.shippingCity" name="shippingCity" required />
                </div>
                <div>
                  <label>Postal Code</label>
                  <input type="text" class="kk-input" [(ngModel)]="form.shippingPostalCode" name="shippingPostalCode" />
                </div>
              </div>
            </section>

            <section class="kk-box">
              <h3>2. Shipping Method</h3>
              @for (sm of store.shippingMethods(); track sm.code) {
                <label class="kk-radio-card">
                  <input type="radio" name="shippingMethodCode" [value]="sm.code" [(ngModel)]="form.shippingMethodCode" />
                  <div>
                    <strong>{{ sm.name }}</strong>
                    <div class="kk-muted">{{ sm.description }} · {{ sm.estimatedDays }}</div>
                  </div>
                  <span class="kk-rate">{{ store.currency() }}{{ sm.baseRate | number:'1.0-0' }}</span>
                </label>
              }
              <label class="kk-gift-check">
                <input type="checkbox" [(ngModel)]="form.giftWrap" name="giftWrap" />
                <span>Add signature kenaKata gift wrapping (+{{ store.currency() }}{{ store.settings()['commerce.gift_wrap_fee'] || 120 }})</span>
              </label>
              @if (form.giftWrap) {
                <input type="text" class="kk-input" [(ngModel)]="form.giftMessage" name="giftMessage" placeholder="Optional gift message..." style="margin-top:8px" />
              }
            </section>

            <section class="kk-box">
              <h3>3. Payment Method</h3>
              @for (pm of store.paymentMethods(); track pm.code) {
                <label class="kk-radio-card">
                  <input type="radio" name="paymentMethodCode" [value]="pm.code" [(ngModel)]="form.paymentMethodCode" />
                  <div>
                    <strong>{{ pm.name }}</strong>
                    <div class="kk-muted">{{ pm.description }}</div>
                  </div>
                </label>
              }
            </section>

            @if (error()) { <div class="kk-err">{{ error() }}</div> }

            <button type="submit" class="kk-btn kk-btn-primary kk-place-btn" [disabled]="submitting()">
              {{ submitting() ? 'Placing Order...' : 'Place Order' }}
            </button>
          </form>

          <aside class="kk-box kk-summary-box">
            <h3>Order Summary</h3>
            @if (cart.cart(); as c) {
              @for (item of c.items; track item.id) {
                <div class="kk-sum-item">
                  <span>{{ item.productName }} × {{ item.quantity }}</span>
                  <span>{{ store.currency() }}{{ item.lineTotal | number:'1.0-0' }}</span>
                </div>
              }
              <hr />
              <div class="kk-sum-item"><span>Subtotal</span><span>{{ store.currency() }}{{ c.subtotal | number:'1.0-0' }}</span></div>
              @if (c.discountAmount > 0) {
                <div class="kk-sum-item kk-disc"><span>Discount</span><span>−{{ store.currency() }}{{ c.discountAmount | number:'1.0-0' }}</span></div>
              }
              <div class="kk-sum-item kk-grand"><span>Estimated Total</span><strong>{{ store.currency() }}{{ c.estimatedTotal | number:'1.0-0' }}</strong></div>
            }
          </aside>
        </div>
      }
    </div>
  `,
  styles: [`
    .kk-checkout { padding-top: 32px; }
    .kk-page-title { font-size: 38px; margin-bottom: 24px; }
    .kk-checkout-grid { display: grid; grid-template-columns: 1.4fr 0.9fr; gap: 32px; align-items: start; }
    .kk-box { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); padding: 24px; margin-bottom: 20px; h3 { font-size: 22px; margin-bottom: 16px; } }
    .kk-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 5px; } .kk-full { grid-column: 1 / -1; } }
    .kk-radio-card {
      display: flex; align-items: center; gap: 12px; padding: 12px; border: 1px solid var(--kk-border);
      border-radius: var(--kk-radius); margin-bottom: 10px; cursor: pointer;
      .kk-muted { font-size: 12px; color: var(--kk-muted); }
      .kk-rate { margin-left: auto; font-weight: 700; }
    }
    .kk-gift-check { display: flex; align-items: center; gap: 8px; margin-top: 12px; font-size: 14px; cursor: pointer; }
    .kk-place-btn { width: 100%; padding: 14px; font-size: 14px; }
    .kk-err { color: #b91c1c; margin-bottom: 12px; font-weight: 600; }
    .kk-sum-item { display: flex; justify-content: space-between; font-size: 14px; margin-bottom: 8px; }
    .kk-disc { color: #15803d; }
    .kk-grand { font-size: 18px; margin-top: 10px; }
    .kk-confirmation { max-width: 600px; margin: 48px auto; text-align: center; background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); padding: 48px 32px; h1 { font-size: 40px; margin: 12px 0; } }
    .kk-conf-summary { margin: 24px 0; text-align: left; background: var(--kk-bg); padding: 16px; border-radius: var(--kk-radius); display: flex; flex-direction: column; gap: 8px; div { display: flex; justify-content: space-between; } }
    @media (max-width: 900px) { .kk-checkout-grid { grid-template-columns: 1fr; } .kk-form-grid { grid-template-columns: 1fr; } }
  `]
})
export class CheckoutComponent {
  cart = inject(CartService);
  store = inject(StorefrontService);
  auth = inject(AuthService);
  private http = inject(HttpClient);

  submitting = signal(false);
  error = signal('');
  placedOrder = signal<Order | null>(null);

  form = {
    shippingName: this.auth.user()?.fullName || '',
    shippingPhone: this.auth.user()?.phone || '',
    guestEmail: '',
    shippingAddress: '',
    shippingCity: 'Dhaka',
    shippingPostalCode: '',
    shippingCountry: 'Bangladesh',
    shippingMethodCode: 'DHAKA_STD',
    paymentMethodCode: 'COD',
    giftWrap: false,
    giftMessage: ''
  };

  placeOrder() {
    this.error.set('');
    if (!this.form.shippingName.trim() || !this.form.shippingPhone.trim() || !this.form.shippingAddress.trim() || !this.form.shippingCity.trim()) {
      this.error.set('Please fill in Name, Phone Number, Street Address, and City in Delivery Details.');
      return;
    }
    if (!this.form.shippingMethodCode && this.store.shippingMethods().length > 0) {
      this.form.shippingMethodCode = this.store.shippingMethods()[0].code;
    }
    if (!this.form.paymentMethodCode && this.store.paymentMethods().length > 0) {
      this.form.paymentMethodCode = this.store.paymentMethods()[0].code;
    }
    this.submitting.set(true);
    this.cart.checkout(this.form).subscribe({
      next: res => {
        if (res.data && res.data.paymentMethodCode !== 'COD') {
          this.http.post<ApiResponse<Order>>(`/api/v1/orders/${res.data.orderNumber}/payment-callback`, {
            gateway: res.data.paymentMethodCode,
            transactionId: 'TXN-' + Date.now()
          }).subscribe({
            next: cb => { this.placedOrder.set(cb.data); this.submitting.set(false); },
            error: () => { this.placedOrder.set(res.data); this.submitting.set(false); }
          });
        } else {
          this.placedOrder.set(res.data);
          this.submitting.set(false);
        }
      },
      error: err => {
        const fieldErrors = err?.error?.data;
        if (fieldErrors && typeof fieldErrors === 'object') {
          this.error.set(Object.entries(fieldErrors).map(([k, v]) => `${k}: ${v}`).join(', '));
        } else {
          this.error.set(err?.error?.message || 'Unable to place order');
        }
        this.submitting.set(false);
      }
    });
  }

  confirmGateway(ord: Order) {
    this.http.post<ApiResponse<Order>>(`/api/v1/orders/${ord.orderNumber}/payment-callback`, {
      gateway: ord.paymentMethodCode,
      transactionId: 'TXN-' + Date.now()
    }).subscribe(res => {
      if (res.data) this.placedOrder.set(res.data);
    });
  }
}
