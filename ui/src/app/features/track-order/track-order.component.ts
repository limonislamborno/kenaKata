import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ApiResponse, Order } from '../../core/models/models';
import { StorefrontService } from '../../core/services/storefront.service';

@Component({
  selector: 'kk-track-order',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="kk-container kk-track-wrap">
      <h1 class="kk-serif">Track Your Order</h1>
      <p class="kk-muted">Enter your kenaKata order number (e.g. KK-20261222-0001) to view real-time status.</p>

      <form class="kk-track-form" (ngSubmit)="track()">
        <input class="kk-input" [(ngModel)]="orderNumber" name="orderNumber" placeholder="Order Number" required />
        <button type="submit" class="kk-btn kk-btn-primary">Track Order</button>
      </form>

      @if (error()) { <div class="kk-err">{{ error() }}</div> }

      @if (order(); as o) {
        <div class="kk-track-card">
          <div class="kk-track-top">
            <div>
              <strong style="font-size:18px">{{ o.orderNumber }}</strong>
              <div class="kk-muted">Placed on {{ o.createdAt | date:'medium' }}</div>
            </div>
            <span class="kk-badge">{{ o.status }}</span>
          </div>

          <div class="kk-steps">
            @for (st of steps; track st) {
              <div class="kk-step" [class.done]="isStepDone(o.status, st)">
                <div class="kk-step-dot"></div>
                <span>{{ st }}</span>
              </div>
            }
          </div>

          @if (o.trackingNumber) {
            <div class="kk-track-num">Courier Tracking: <strong>{{ o.trackingNumber }}</strong></div>
          }

          <div class="kk-track-items">
            @for (item of o.items; track item.id) {
              <div class="kk-ti-row">
                <span>{{ item.productName }} ({{ item.variantLabel || 'Std' }}) × {{ item.quantity }}</span>
                <strong>{{ store.currency() }}{{ item.lineTotal | number:'1.0-0' }}</strong>
              </div>
            }
            <div class="kk-ti-row kk-ti-total">
              <span>Total</span>
              <strong>{{ store.currency() }}{{ o.totalAmount | number:'1.0-0' }}</strong>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .kk-track-wrap { max-width: 720px; padding-top: 48px; h1 { font-size: 40px; margin-bottom: 6px; } }
    .kk-muted { color: var(--kk-muted); font-size: 14px; }
    .kk-track-form { display: flex; gap: 10px; margin: 22px 0; }
    .kk-err { color: #b91c1c; font-weight: 600; margin-bottom: 16px; }
    .kk-track-card { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); padding: 28px; }
    .kk-track-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
    .kk-steps { display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 24px; }
    .kk-step { text-align: center; font-size: 11px; font-weight: 600; color: var(--kk-muted); .kk-step-dot { width: 14px; height: 14px; border-radius: 50%; background: var(--kk-border); margin: 0 auto 6px; } &.done { color: var(--kk-primary); .kk-step-dot { background: var(--kk-primary); } } }
    .kk-track-num { background: var(--kk-bg); padding: 10px 14px; border-radius: 6px; margin-bottom: 16px; font-size: 13px; }
    .kk-track-items { border-top: 1px solid var(--kk-border); padding-top: 14px; display: flex; flex-direction: column; gap: 8px; }
    .kk-ti-row { display: flex; justify-content: space-between; font-size: 14px; }
    .kk-ti-total { border-top: 1px solid var(--kk-border); padding-top: 10px; font-size: 16px; }
  `]
})
export class TrackOrderComponent {
  private http = inject(HttpClient);
  store = inject(StorefrontService);
  orderNumber = '';
  order = signal<Order | null>(null);
  error = signal('');
  steps = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

  track() {
    this.error.set('');
    this.order.set(null);
    this.http.get<ApiResponse<Order>>(`/api/v1/orders/track/${this.orderNumber.trim()}`).subscribe({
      next: res => this.order.set(res.data),
      error: err => this.error.set(err?.error?.message || 'Order not found')
    });
  }

  isStepDone(current: string, step: string) {
    const ci = this.steps.indexOf(current);
    const si = this.steps.indexOf(step);
    return ci >= 0 && si <= ci;
  }
}
