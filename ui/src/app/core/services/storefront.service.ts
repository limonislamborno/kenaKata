import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { tap } from 'rxjs';
import {
  ApiResponse,
  BootstrapData,
  CmsPage,
  HomeSection,
  PageResult,
  ProductDetail,
  ProductSummary
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class StorefrontService {
  private http = inject(HttpClient);
  private bootstrapSig = signal<BootstrapData | null>(null);

  readonly bootstrapData = this.bootstrapSig.asReadonly();
  readonly settings = computed(() => this.bootstrapSig()?.settings ?? {});
  readonly headerMenu = computed(() => this.bootstrapSig()?.headerMenu ?? []);
  readonly footerMenus = computed(() => this.bootstrapSig()?.footerMenus ?? []);
  readonly categories = computed(() => this.bootstrapSig()?.categories ?? []);
  readonly brands = computed(() => this.bootstrapSig()?.brands ?? []);
  readonly searchFilters = computed(() => this.bootstrapSig()?.searchFilters ?? []);
  readonly shippingMethods = computed(() => this.bootstrapSig()?.shippingMethods ?? []);
  readonly paymentMethods = computed(() => this.bootstrapSig()?.paymentMethods ?? []);
  readonly currency = computed(() => this.settings()['commerce.currency_symbol'] || '৳');
  readonly siteName = computed(() => this.settings()['site.name'] || 'kenaKata');
  readonly logoUrl = computed(() => this.settings()['site.logo_url'] || '/assets/logo.webp');

  loadBootstrap() {
    return this.http.get<ApiResponse<BootstrapData>>('/api/v1/storefront/bootstrap').pipe(
      tap(res => {
        if (res.success && res.data) {
          this.bootstrapSig.set(res.data);
          this.applyTheme(res.data.settings);
        }
      })
    );
  }

  getHomeSections() {
    return this.http.get<ApiResponse<HomeSection[]>>('/api/v1/storefront/home');
  }

  searchProducts(filters: Record<string, string | number | undefined>) {
    let params = new HttpParams();
    for (const [k, v] of Object.entries(filters)) {
      if (v !== undefined && v !== null && v !== '') {
        params = params.set(k, String(v));
      }
    }
    return this.http.get<ApiResponse<PageResult<ProductSummary>>>('/api/v1/storefront/products', { params });
  }

  getProductDetail(slug: string) {
    return this.http.get<ApiResponse<ProductDetail>>(`/api/v1/storefront/products/${slug}`);
  }

  getCmsPage(slug: string) {
    return this.http.get<ApiResponse<CmsPage>>(`/api/v1/storefront/pages/${slug}`);
  }

  subscribeNewsletter(email: string) {
    return this.http.post<ApiResponse<void>>('/api/v1/storefront/newsletter', { email });
  }

  applyTheme(s: Record<string, string>) {
    const root = document.documentElement.style;
    if (s['theme.primary_color']) root.setProperty('--kk-primary', s['theme.primary_color']);
    if (s['theme.secondary_color']) root.setProperty('--kk-secondary', s['theme.secondary_color']);
    if (s['theme.accent_color']) root.setProperty('--kk-accent', s['theme.accent_color']);
    if (s['theme.background_color']) root.setProperty('--kk-bg', s['theme.background_color']);
    if (s['theme.surface_color']) root.setProperty('--kk-surface', s['theme.surface_color']);
    if (s['theme.text_color']) root.setProperty('--kk-text', s['theme.text_color']);
    if (s['theme.heading_font']) root.setProperty('--kk-font-heading', s['theme.heading_font']);
    if (s['theme.body_font']) root.setProperty('--kk-font-body', s['theme.body_font']);

    if (s['seo.default_title']) {
      document.title = s['seo.default_title'];
    } else if (s['site.name']) {
      document.title = s['site.name'];
    }
    const fav = document.getElementById('kk-favicon') as HTMLLinkElement | null;
    if (fav && s['site.favicon_url']) {
      fav.href = s['site.favicon_url'];
    }
  }
}
