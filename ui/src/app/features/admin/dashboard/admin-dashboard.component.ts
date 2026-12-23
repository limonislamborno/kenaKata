import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { ApiResponse } from '../../../core/models/models';
import { StorefrontService } from '../../../core/services/storefront.service';

interface DashboardSummary {
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalCustomers: number;
  lowStockVariants: number;
  totalRevenue: number;
}

interface AnalyticsData {
  salesSeries: { label: string; revenue: number }[];
  statusCounts: Record<string, number>;
}

@Component({
  selector: 'kk-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <h1 class="kk-serif kk-adm-title">Store Overview</h1>
    @if (kpi(); as k) {
      <div class="kk-kpi-grid">
        <div class="kk-kpi"><span>Total Revenue</span><strong>{{ store.currency() }}{{ k.totalRevenue | number:'1.0-0' }}</strong></div>
        <div class="kk-kpi"><span>Total Orders</span><strong>{{ k.totalOrders }}</strong></div>
        <div class="kk-kpi"><span>Pending Orders</span><strong>{{ k.pendingOrders }}</strong></div>
        <div class="kk-kpi"><span>Published Catalog</span><strong>{{ k.totalProducts }}</strong></div>
        <div class="kk-kpi"><span>Customers</span><strong>{{ k.totalCustomers }}</strong></div>
        <div class="kk-kpi"><span>Low Stock Variants</span><strong>{{ k.lowStockVariants }}</strong></div>
      </div>
    }

    @if (analytics(); as a) {
      <div class="kk-analytics-card">
        <h3>Daily Revenue Overview</h3>
        @if (a.salesSeries.length === 0) {
          <p class="kk-muted">No sales recorded yet. Orders placed on the storefront will chart here.</p>
        } @else {
          <div class="kk-bar-chart">
            @for (pt of a.salesSeries; track pt.label) {
              <div class="kk-bar-col">
                <div class="kk-bar-val">{{ store.currency() }}{{ pt.revenue | number:'1.0-0' }}</div>
                <div class="kk-bar" [style.height.%]="barHeight(pt.revenue)"></div>
                <div class="kk-bar-lbl">{{ pt.label }}</div>
              </div>
            }
          </div>
        }
      </div>
    }

    <div class="kk-quick-grid">
      <a routerLink="/admin/home-builder" class="kk-quick-card">
        <h3 class="kk-serif">Homepage Builder</h3>
        <p>Reorder, publish, or add hero sliders, banners, and product carousels.</p>
      </a>
      <a routerLink="/admin/theme" class="kk-quick-card">
        <h3 class="kk-serif">Theme &amp; Branding</h3>
        <p>Update brand logo, favicon, colors, fonts, currency, and announcement bar.</p>
      </a>
      <a routerLink="/admin/catalog" class="kk-quick-card">
        <h3 class="kk-serif">Catalog &amp; Variants</h3>
        <p>Manage categories, brands, products, sizes, colors, prices, and inventory.</p>
      </a>
      <a routerLink="/admin/media" class="kk-quick-card">
        <h3 class="kk-serif">Media Library</h3>
        <p>Upload, replace, and organize all storefront images centrally.</p>
      </a>
    </div>
  `,
  styles: [`
    .kk-adm-title { font-size: 32px; margin-bottom: 20px; }
    .kk-kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 24px; }
    .kk-kpi { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); padding: 20px; span { display: block; font-size: 12px; color: var(--kk-muted); text-transform: uppercase; letter-spacing: 0.06em; } strong { font-size: 28px; color: var(--kk-secondary); } }
    .kk-analytics-card { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); padding: 22px; margin-bottom: 24px; h3 { font-size: 20px; margin-bottom: 14px; } }
    .kk-muted { color: var(--kk-muted); font-size: 13px; margin: 0; }
    .kk-bar-chart { display: flex; align-items: flex-end; gap: 16px; height: 180px; padding-top: 24px; border-bottom: 1px solid var(--kk-border); }
    .kk-bar-col { flex: 1; display: flex; flex-direction: column; align-items: center; height: 100%; justify-content: flex-end; }
    .kk-bar { width: 100%; max-width: 44px; background: var(--kk-primary); min-height: 6px; transition: height 0.3s; }
    .kk-bar-val { font-size: 11px; font-weight: 600; margin-bottom: 4px; }
    .kk-bar-lbl { font-size: 11px; color: var(--kk-muted); margin-top: 6px; }
    .kk-quick-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
    .kk-quick-card { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); padding: 22px; transition: border-color 0.2s; h3 { font-size: 22px; color: var(--kk-primary); margin-bottom: 6px; } p { margin: 0; font-size: 14px; color: var(--kk-muted); } &:hover { border-color: var(--kk-primary); } }
  `]
})
export class AdminDashboardComponent implements OnInit {
  private http = inject(HttpClient);
  store = inject(StorefrontService);
  kpi = signal<DashboardSummary | null>(null);
  analytics = signal<AnalyticsData | null>(null);

  ngOnInit() {
    this.http.get<ApiResponse<DashboardSummary>>('/api/v1/admin/dashboard').subscribe(res => this.kpi.set(res.data));
    this.http.get<ApiResponse<AnalyticsData>>('/api/v1/admin/analytics').subscribe(res => this.analytics.set(res.data));
  }

  barHeight(val: number) {
    const series = this.analytics()?.salesSeries || [];
    const max = Math.max(...series.map(s => Number(s.revenue) || 0), 1);
    return Math.max(8, Math.round((Number(val) / max) * 100));
  }
}
