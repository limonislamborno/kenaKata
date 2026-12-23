import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ApiResponse, Order, PageResult, PaymentMethod, ShippingMethod } from '../../../core/models/models';
import { StorefrontService } from '../../../core/services/storefront.service';
import { AlertService } from '../../../core/services/alert.service';

@Component({
  selector: 'kk-admin-orders',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="kk-head-row">
      <h1 class="kk-serif">Orders &amp; Promotions</h1>
      <div class="kk-tabs-inline">
        <button [class.active]="tab() === 'orders'" (click)="tab.set('orders')">Orders</button>
        <button [class.active]="tab() === 'coupons'" (click)="tab.set('coupons')">Coupons</button>
        <button [class.active]="tab() === 'shipping'" (click)="tab.set('shipping')">Shipping</button>
        <button [class.active]="tab() === 'payments'" (click)="tab.set('payments')">Payments</button>
      </div>
    </div>

    @if (tab() === 'orders') {
      <div class="kk-table-card">
        <table>
          <thead><tr><th>Order #</th><th>Customer</th><th>City</th><th>Total</th><th>Status</th><th>Payment</th><th>Tracking #</th><th>Invoice</th></tr></thead>
          <tbody>
            @for (o of orders(); track o.id) {
              <tr>
                <td><strong>{{ o.orderNumber }}</strong></td>
                <td>{{ o.shippingName }}<div class="kk-muted">{{ o.shippingPhone }}</div></td>
                <td>{{ o.shippingCity }}</td>
                <td>{{ store.currency() }}{{ o.totalAmount | number:'1.0-0' }}</td>
                <td>
                  <select class="kk-select" [(ngModel)]="o.status" (ngModelChange)="updateOrder(o)">
                    <option value="PENDING">PENDING</option>
                    <option value="CONFIRMED">CONFIRMED</option>
                    <option value="PROCESSING">PROCESSING</option>
                    <option value="SHIPPED">SHIPPED</option>
                    <option value="DELIVERED">DELIVERED</option>
                    <option value="CANCELLED">CANCELLED</option>
                  </select>
                </td>
                <td>
                  <select class="kk-select" [(ngModel)]="o.paymentStatus" (ngModelChange)="updateOrder(o)">
                    <option value="UNPAID">UNPAID</option>
                    <option value="PAID">PAID</option>
                    <option value="REFUNDED">REFUNDED</option>
                  </select>
                </td>
                <td>
                  <input class="kk-input" [(ngModel)]="o.trackingNumber" placeholder="Tracking #" (blur)="updateOrder(o)" />
                </td>
                <td>
                  <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="printInvoice(o)">Print</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else if (tab() === 'coupons') {
      <div class="kk-inline-form">
        <input class="kk-input" [(ngModel)]="newCoupon.code" placeholder="Code (e.g. FESTIVE15)" />
        <select class="kk-select" [(ngModel)]="newCoupon.discountType">
          <option value="PERCENTAGE">PERCENTAGE</option>
          <option value="FIXED">FIXED</option>
        </select>
        <input type="number" class="kk-input" [(ngModel)]="newCoupon.discountValue" placeholder="Value" />
        <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="saveCoupon()">+ Add Coupon</button>
      </div>
      <div class="kk-table-card">
        <table>
          <thead><tr><th>Code</th><th>Type</th><th>Value</th><th>Used</th><th>Actions</th></tr></thead>
          <tbody>
            @for (c of coupons(); track c.id) {
              <tr>
                <td><strong>{{ c.code }}</strong></td><td>{{ c.discountType }}</td><td>{{ c.discountValue }}</td><td>{{ c.usedCount }}</td>
                <td><button class="kk-btn kk-btn-outline kk-btn-sm" (click)="deleteCoupon(c.id)">Delete</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else if (tab() === 'shipping') {
      <div class="kk-inline-form">
        <input class="kk-input" [(ngModel)]="newShipping.name" placeholder="Method Name (e.g. Express)" />
        <input class="kk-input" [(ngModel)]="newShipping.code" placeholder="Code (e.g. EXPRESS)" style="max-width:160px" />
        <input type="number" class="kk-input" [(ngModel)]="newShipping.baseRate" placeholder="Rate" style="max-width:110px" />
        <input type="number" class="kk-input" [(ngModel)]="newShipping.freeAboveAmount" placeholder="Free Above" style="max-width:120px" />
        <input class="kk-input" [(ngModel)]="newShipping.estimatedDays" placeholder="Est. Days" style="max-width:150px" />
        <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="addShipping()">+ Add Shipping</button>
      </div>
      <div class="kk-table-card">
        <table>
          <thead><tr><th>Name</th><th>Code</th><th>Rate</th><th>Free Above</th><th>Est. Days</th><th>Active</th><th>Actions</th></tr></thead>
          <tbody>
            @for (s of shipping(); track s.id) {
              <tr>
                <td><input class="kk-input" [(ngModel)]="s.name" /></td>
                <td><input class="kk-input" [(ngModel)]="s.code" /></td>
                <td><input type="number" class="kk-input" [(ngModel)]="s.baseRate" style="max-width:95px" /></td>
                <td><input type="number" class="kk-input" [(ngModel)]="s.freeAboveAmount" style="max-width:105px" /></td>
                <td><input class="kk-input" [(ngModel)]="s.estimatedDays" /></td>
                <td><input type="checkbox" [(ngModel)]="s.isActive" /></td>
                <td class="kk-td-actions">
                  <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="saveShipping(s)">Save</button>
                  <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="deleteShipping(s.id)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <div class="kk-inline-form">
        <input class="kk-input" [(ngModel)]="newPayment.name" placeholder="Payment Name (e.g. bKash)" />
        <input class="kk-input" [(ngModel)]="newPayment.code" placeholder="Code (e.g. BKASH)" style="max-width:160px" />
        <input class="kk-input" [(ngModel)]="newPayment.description" placeholder="Short description" />
        <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="addPayment()">+ Add Payment</button>
      </div>
      <div class="kk-table-card">
        <table>
          <thead><tr><th>Name</th><th>Code</th><th>Description</th><th>Active</th><th>Actions</th></tr></thead>
          <tbody>
            @for (p of payments(); track p.id) {
              <tr>
                <td><input class="kk-input" [(ngModel)]="p.name" /></td>
                <td><input class="kk-input" [(ngModel)]="p.code" /></td>
                <td><input class="kk-input" [(ngModel)]="p.description" /></td>
                <td><input type="checkbox" [(ngModel)]="p.isActive" /></td>
                <td class="kk-td-actions">
                  <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="savePayment(p)">Save</button>
                  <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="deletePayment(p.id)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    .kk-head-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; h1 { font-size: 32px; } }
    .kk-tabs-inline { display: flex; gap: 8px; button { padding: 8px 16px; border: 1px solid var(--kk-border); background: var(--kk-surface); border-radius: 6px; cursor: pointer; font-weight: 600; &.active { background: var(--kk-primary); color: #fff; border-color: var(--kk-primary); } } }
    .kk-inline-form { display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
    .kk-table-card { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); overflow-x: auto; table { width: 100%; border-collapse: collapse; th, td { padding: 10px 12px; text-align: left; border-bottom: 1px solid var(--kk-border); font-size: 13px; } th { background: var(--kk-bg); font-size: 11px; text-transform: uppercase; } } }
    .kk-td-actions { display: flex; gap: 6px; }
    .kk-muted { font-size: 12px; color: var(--kk-muted); }
  `]
})
export class AdminOrdersCommerceComponent implements OnInit {
  private http = inject(HttpClient);
  store = inject(StorefrontService);
  private alert = inject(AlertService);

  tab = signal<'orders' | 'coupons' | 'shipping' | 'payments'>('orders');
  orders = signal<Order[]>([]);
  coupons = signal<any[]>([]);
  shipping = signal<ShippingMethod[]>([]);
  payments = signal<PaymentMethod[]>([]);

  newCoupon = { code: '', discountType: 'PERCENTAGE', discountValue: 10, isActive: true };
  newShipping: Partial<ShippingMethod> = { name: '', code: '', baseRate: 80, freeAboveAmount: 3000, estimatedDays: '2-3 Days', isActive: true, sortOrder: 1 };
  newPayment: Partial<PaymentMethod> = { name: '', code: '', description: '', isActive: true, sortOrder: 1 };

  ngOnInit() { this.load(); }

  load() {
    this.http.get<ApiResponse<PageResult<Order>>>('/api/v1/admin/orders').subscribe(r => this.orders.set(r.data?.content || []));
    this.http.get<ApiResponse<any[]>>('/api/v1/admin/coupons').subscribe(r => this.coupons.set(r.data || []));
    this.http.get<ApiResponse<ShippingMethod[]>>('/api/v1/admin/shipping-methods').subscribe(r => this.shipping.set(r.data || []));
    this.http.get<ApiResponse<PaymentMethod[]>>('/api/v1/admin/payment-methods').subscribe(r => this.payments.set(r.data || []));
  }

  updateOrder(o: Order) {
    this.http.patch(`/api/v1/admin/orders/${o.id}`, { status: o.status, paymentStatus: o.paymentStatus, trackingNumber: o.trackingNumber })
      .subscribe(() => this.alert.success('Order Updated'));
  }

  printInvoice(o: Order) {
    const cur = this.store.currency();
    const rows = (o.items || []).map(i =>
      `<tr><td>${i.productName} (${i.variantLabel || 'Std'})</td><td>${i.sku}</td><td>${i.quantity}</td><td>${cur}${i.unitPrice}</td><td>${cur}${i.lineTotal}</td></tr>`
    ).join('');
    const html = `<html><head><title>Invoice ${o.orderNumber}</title><style>body{font-family:sans-serif;padding:32px;color:#111}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border-bottom:1px solid #ddd;padding:8px;text-align:left}h1{margin:0 0 6px}</style></head><body><h1>${this.store.siteName()} — Invoice</h1><p><strong>Order:</strong> ${o.orderNumber} | <strong>Date:</strong> ${new Date(o.createdAt).toLocaleDateString()}<br><strong>Customer:</strong> ${o.shippingName} (${o.shippingPhone})<br><strong>Address:</strong> ${o.shippingAddress}, ${o.shippingCity}</p><table><thead><tr><th>Item</th><th>SKU</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table><p style="text-align:right;font-size:16px;margin-top:18px"><strong>Grand Total: ${cur}${o.totalAmount}</strong> (${o.paymentMethodCode} - ${o.paymentStatus})</p><script>window.print();</script></body></html>`;
    const win = window.open('', '_blank', 'width=820,height=680');
    if (win) {
      win.document.write(html);
      win.document.close();
    }
  }

  saveCoupon() {
    if (!this.newCoupon.code.trim()) return;
    this.http.post('/api/v1/admin/coupons', this.newCoupon).subscribe(() => {
      this.newCoupon.code = '';
      this.load();
      this.alert.success('Coupon Saved');
    });
  }

  deleteCoupon(id: number) { this.http.delete(`/api/v1/admin/coupons/${id}`).subscribe(() => this.load()); }

  addShipping() {
    if (!this.newShipping.name?.trim() || !this.newShipping.code?.trim()) return;
    this.http.post('/api/v1/admin/shipping-methods', this.newShipping).subscribe(() => {
      this.newShipping = { name: '', code: '', baseRate: 80, freeAboveAmount: 3000, estimatedDays: '2-3 Days', isActive: true, sortOrder: 1 };
      this.load();
      this.store.loadBootstrap().subscribe();
      this.alert.success('Shipping Method Added');
    });
  }

  saveShipping(s: ShippingMethod) {
    this.http.post('/api/v1/admin/shipping-methods', s).subscribe(() => {
      this.store.loadBootstrap().subscribe();
      this.alert.success('Shipping Updated');
    });
  }

  deleteShipping(id: number) {
    this.http.delete(`/api/v1/admin/shipping-methods/${id}`).subscribe(() => {
      this.load();
      this.store.loadBootstrap().subscribe();
    });
  }

  addPayment() {
    if (!this.newPayment.name?.trim() || !this.newPayment.code?.trim()) return;
    this.http.post('/api/v1/admin/payment-methods', this.newPayment).subscribe(() => {
      this.newPayment = { name: '', code: '', description: '', isActive: true, sortOrder: 1 };
      this.load();
      this.store.loadBootstrap().subscribe();
      this.alert.success('Payment Method Added');
    });
  }

  savePayment(p: PaymentMethod) {
    this.http.post('/api/v1/admin/payment-methods', p).subscribe(() => {
      this.store.loadBootstrap().subscribe();
      this.alert.success('Payment Updated');
    });
  }

  deletePayment(id: number) {
    this.http.delete(`/api/v1/admin/payment-methods/${id}`).subscribe(() => {
      this.load();
      this.store.loadBootstrap().subscribe();
    });
  }
}
