import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ApiResponse, Order } from '../../../core/models/models';
import { StorefrontService } from '../../../core/services/storefront.service';

interface OrderReport {
  totalOrders: number;
  totalRevenue: number;
  paidRevenue: number;
  statusBreakdown: Record<string, number>;
  orders: Order[];
}

@Component({
  selector: 'kk-admin-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="kk-head-row">
      <h1 class="kk-serif">Sales &amp; Order Reports</h1>
      <div class="kk-rep-actions">
        <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="exportCsv()">Export CSV</button>
        <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="printReport()">Print Report</button>
      </div>
    </div>

    <div class="kk-filter-bar">
      <div>
        <label>From Date</label>
        <input type="date" class="kk-input" [(ngModel)]="fromDate" />
      </div>
      <div>
        <label>To Date</label>
        <input type="date" class="kk-input" [(ngModel)]="toDate" />
      </div>
      <div>
        <label>Order Status</label>
        <select class="kk-select" [(ngModel)]="status">
          <option value="ALL">All Statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="CONFIRMED">CONFIRMED</option>
          <option value="PROCESSING">PROCESSING</option>
          <option value="SHIPPED">SHIPPED</option>
          <option value="DELIVERED">DELIVERED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
      </div>
      <button class="kk-btn kk-btn-dark kk-btn-sm" (click)="load()">Apply Filter</button>
    </div>

    @if (report(); as r) {
      <div class="kk-kpi-grid">
        <div class="kk-kpi"><span>Orders in Range</span><strong>{{ r.totalOrders }}</strong></div>
        <div class="kk-kpi"><span>Total Revenue</span><strong>{{ store.currency() }}{{ r.totalRevenue | number:'1.0-0' }}</strong></div>
        <div class="kk-kpi"><span>Collected (Paid)</span><strong>{{ store.currency() }}{{ r.paidRevenue | number:'1.0-0' }}</strong></div>
      </div>

      @if (statusEntries(r.statusBreakdown).length > 0) {
        <div class="kk-status-strip">
          @for (st of statusEntries(r.statusBreakdown); track st[0]) {
            <span class="kk-st-pill">{{ st[0] }}: <strong>{{ st[1] }}</strong></span>
          }
        </div>
      }

      <div class="kk-table-card">
        <table>
          <thead><tr><th>Order #</th><th>Date</th><th>Customer</th><th>City</th><th>Status</th><th>Payment</th><th>Total</th></tr></thead>
          <tbody>
            @for (o of r.orders; track o.id) {
              <tr>
                <td><strong>{{ o.orderNumber }}</strong></td>
                <td>{{ o.createdAt | date:'mediumDate' }}</td>
                <td>{{ o.shippingName }}<div class="kk-muted">{{ o.shippingPhone }}</div></td>
                <td>{{ o.shippingCity }}</td>
                <td><span class="kk-badge">{{ o.status }}</span></td>
                <td>{{ o.paymentMethodCode }} ({{ o.paymentStatus }})</td>
                <td><strong>{{ store.currency() }}{{ o.totalAmount | number:'1.0-0' }}</strong></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    .kk-head-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; h1 { font-size: 32px; } }
    .kk-rep-actions { display: flex; gap: 8px; }
    .kk-filter-bar { display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap; background: var(--kk-surface); border: 1px solid var(--kk-border); padding: 16px; margin-bottom: 20px; label { display: block; font-size: 11px; font-weight: 700; margin-bottom: 4px; text-transform: uppercase; } }
    .kk-kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-bottom: 16px; }
    .kk-kpi { background: var(--kk-surface); border: 1px solid var(--kk-border); padding: 18px; span { display: block; font-size: 11px; color: var(--kk-muted); text-transform: uppercase; } strong { font-size: 26px; } }
    .kk-status-strip { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
    .kk-st-pill { background: var(--kk-surface); border: 1px solid var(--kk-border); padding: 6px 12px; font-size: 12px; }
    .kk-table-card { background: var(--kk-surface); border: 1px solid var(--kk-border); overflow-x: auto; table { width: 100%; border-collapse: collapse; th, td { padding: 11px 13px; text-align: left; border-bottom: 1px solid var(--kk-border); font-size: 13px; } th { background: var(--kk-bg); font-size: 11px; text-transform: uppercase; } } }
    .kk-muted { font-size: 11px; color: var(--kk-muted); }
  `]
})
export class AdminReportsComponent implements OnInit {
  private http = inject(HttpClient);
  store = inject(StorefrontService);

  fromDate = '';
  toDate = '';
  status = 'ALL';
  report = signal<OrderReport | null>(null);

  ngOnInit() {
    const today = new Date();
    const past = new Date();
    past.setDate(today.getDate() - 30);
    this.toDate = today.toISOString().slice(0, 10);
    this.fromDate = past.toISOString().slice(0, 10);
    this.load();
  }

  load() {
    let params = new HttpParams().set('status', this.status);
    if (this.fromDate) params = params.set('from', this.fromDate);
    if (this.toDate) params = params.set('to', this.toDate);
    this.http.get<ApiResponse<OrderReport>>('/api/v1/admin/reports/orders', { params })
      .subscribe(res => this.report.set(res.data));
  }

  statusEntries(map: Record<string, number>) {
    return Object.entries(map || {});
  }

  exportCsv() {
    const r = this.report();
    if (!r) return;
    const header = 'OrderNumber,Date,Customer,Phone,City,Status,PaymentMethod,PaymentStatus,Total\n';
    const rows = r.orders.map(o =>
      `"${o.orderNumber}","${o.createdAt}","${o.shippingName}","${o.shippingPhone}","${o.shippingCity}","${o.status}","${o.paymentMethodCode}","${o.paymentStatus}",${o.totalAmount}`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kenakata-orders-${this.fromDate || 'all'}-to-${this.toDate || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  printReport() {
    const r = this.report();
    if (!r) return;
    const cur = this.store.currency();
    const rows = r.orders.map(o =>
      `<tr><td>${o.orderNumber}</td><td>${new Date(o.createdAt).toLocaleDateString()}</td><td>${o.shippingName} (${o.shippingPhone})</td><td>${o.status}</td><td>${o.paymentMethodCode} (${o.paymentStatus})</td><td>${cur}${o.totalAmount}</td></tr>`
    ).join('');
    const html = `<html><head><title>Orders Report</title><style>body{font-family:sans-serif;padding:28px;color:#111}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border-bottom:1px solid #ddd;padding:8px;text-align:left;font-size:13px}h1{margin:0 0 4px}</style></head><body><h1>${this.store.siteName()} — Sales &amp; Orders Report</h1><p><strong>Period:</strong> ${this.fromDate || 'Start'} to ${this.toDate || 'Today'} | <strong>Status:</strong> ${this.status}<br><strong>Total Orders:</strong> ${r.totalOrders} | <strong>Total Revenue:</strong> ${cur}${r.totalRevenue} | <strong>Paid Revenue:</strong> ${cur}${r.paidRevenue}</p><table><thead><tr><th>Order #</th><th>Date</th><th>Customer</th><th>Status</th><th>Payment</th><th>Total</th></tr></thead><tbody>${rows}</tbody></table><script>window.print();</script></body></html>`;
    const win = window.open('', '_blank', 'width=900,height=700');
    if (win) {
      win.document.write(html);
      win.document.close();
    }
  }
}
