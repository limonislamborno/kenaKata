import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StorefrontService } from '../../core/services/storefront.service';
import { ProductSummary } from '../../core/models/models';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'kk-shop',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ProductCardComponent],
  template: `
    <div class="kk-container kk-shop-page">
      <div class="kk-shop-header">
        <div>
          <div class="kk-breadcrumb"><a routerLink="/">Home</a> / <span>Shop</span></div>
          <h1 class="kk-serif">{{ activeCategory() || (searchQuery() ? 'Search: ' + searchQuery() : 'All Collections') }}</h1>
        </div>
        <div class="kk-sort-bar">
          <span>{{ totalElements() }} items</span>
          <select class="kk-select" [(ngModel)]="sort" (ngModelChange)="applyFilters()">
            <option value="newest">Newest Arrivals</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      </div>

      <div class="kk-shop-layout">
        <aside class="kk-filters">
          <div class="kk-filter-group">
            <h4>Department</h4>
            <a [class.active]="!category()" (click)="selectCategory('')">All Departments</a>
            @for (cat of store.categories(); track cat.id) {
              <a [class.active]="category() === cat.slug" (click)="selectCategory(cat.slug)">
                {{ cat.name }}
              </a>
              @for (sub of cat.children; track sub.id) {
                <a class="kk-sub-link" [class.active]="category() === sub.slug" (click)="selectCategory(sub.slug)">
                  — {{ sub.name }}
                </a>
              }
            }
          </div>

          <div class="kk-filter-group">
            <h4>Brand</h4>
            <select class="kk-select" [(ngModel)]="selectedBrand" (ngModelChange)="applyFilters()">
              <option value="">All Brands</option>
              @for (b of store.brands(); track b.id) {
                <option [value]="b.slug">{{ b.name }}</option>
              }
            </select>
          </div>

          <div class="kk-filter-group">
            <h4>Price Range ({{ store.currency() }})</h4>
            <div class="kk-price-inputs">
              <input type="number" class="kk-input" [(ngModel)]="minPrice" placeholder="Min" />
              <input type="number" class="kk-input" [(ngModel)]="maxPrice" placeholder="Max" />
            </div>
            <button class="kk-btn kk-btn-outline kk-btn-sm" style="margin-top:8px;width:100%" (click)="applyFilters()">
              Apply Price
            </button>
          </div>

          <div class="kk-filter-group">
            <h4>{{ sizeFilterLabel() }}</h4>
            <div class="kk-size-chips">
              @for (sz of sizeOptions(); track sz) {
                <button
                  class="kk-chip"
                  [class.active]="selectedSize === sz"
                  (click)="selectedSize = selectedSize === sz ? '' : sz; applyFilters()"
                >
                  {{ sz }}
                </button>
              }
            </div>
          </div>

          <button class="kk-btn kk-btn-dark kk-btn-sm" style="width:100%" (click)="clearFilters()">
            Reset All Filters
          </button>
        </aside>

        <main>
          @if (loading()) {
            <div class="kk-empty">Loading products...</div>
          } @else if (products().length === 0) {
            <div class="kk-empty">
              <h3 class="kk-serif">No products matched your filters</h3>
              <p>Try clearing some filters or exploring another department.</p>
              <button class="kk-btn kk-btn-primary" (click)="clearFilters()">View All Products</button>
            </div>
          } @else {
            <div class="kk-shop-grid">
              @for (p of products(); track p.id) {
                <kk-product-card [product]="p" />
              }
            </div>

            @if (totalPages() > 1) {
              <div class="kk-pagination">
                <button class="kk-btn kk-btn-outline kk-btn-sm" [disabled]="page() === 0" (click)="goPage(page() - 1)">
                  Previous
                </button>
                <span>Page {{ page() + 1 }} of {{ totalPages() }}</span>
                <button class="kk-btn kk-btn-outline kk-btn-sm" [disabled]="page() + 1 >= totalPages()" (click)="goPage(page() + 1)">
                  Next
                </button>
              </div>
            }
          }
        </main>
      </div>
    </div>
  `,
  styles: [`
    .kk-shop-page { padding-top: 32px; }
    .kk-shop-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      padding-bottom: 20px;
      border-bottom: 1px solid var(--kk-border);
      margin-bottom: 28px;
      gap: 16px;
      h1 { font-size: 38px; text-transform: capitalize; }
    }
    .kk-breadcrumb { font-size: 13px; color: var(--kk-muted); margin-bottom: 6px; }
    .kk-sort-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      white-space: nowrap;
      font-size: 13px;
      color: var(--kk-muted);
      select { width: 190px; }
    }
    .kk-shop-layout {
      display: grid;
      grid-template-columns: 260px 1fr;
      gap: 32px;
    }
    .kk-filters {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .kk-filter-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
      h4 { font-size: 16px; margin-bottom: 4px; }
      a {
        font-size: 14px;
        color: var(--kk-muted);
        cursor: pointer;
        &.active { color: var(--kk-primary); font-weight: 700; }
        &:hover { color: var(--kk-text); }
      }
      .kk-sub-link { padding-left: 10px; font-size: 13px; }
    }
    .kk-price-inputs { display: flex; gap: 8px; }
    .kk-size-chips { display: flex; flex-wrap: wrap; gap: 6px; }
    .kk-chip {
      padding: 5px 10px;
      border: 1px solid var(--kk-border);
      background: var(--kk-surface);
      border-radius: 4px;
      font-size: 12px;
      cursor: pointer;
      &.active { background: var(--kk-secondary); color: #fff; border-color: var(--kk-secondary); }
    }
    .kk-shop-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 22px;
    }
    .kk-empty {
      text-align: center;
      padding: 64px 20px;
      background: var(--kk-surface);
      border: 1px solid var(--kk-border);
      border-radius: var(--kk-radius);
    }
    .kk-pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 16px;
      margin-top: 36px;
    }
    @media (max-width: 960px) {
      .kk-shop-layout { grid-template-columns: 1fr; }
      .kk-shop-grid { grid-template-columns: repeat(2, 1fr); }
    }
    @media (max-width: 540px) {
      .kk-shop-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class ShopComponent implements OnInit {
  store = inject(StorefrontService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  products = signal<ProductSummary[]>([]);
  loading = signal(true);
  totalElements = signal(0);
  totalPages = signal(0);
  page = signal(0);

  category = signal('');
  searchQuery = signal('');
  selectedBrand = '';
  selectedSize = '';
  minPrice?: number;
  maxPrice?: number;
  flag = '';
  sort = 'newest';

  activeCategory() {
    return this.category().replace(/-/g, ' ');
  }

  sizeFilterLabel() {
    return this.store.searchFilters().find(f => f.filterType === 'SIZE')?.label || 'Size / Option';
  }

  sizeOptions(): string[] {
    const cfg = this.store.searchFilters().find(f => f.filterType === 'SIZE')?.configJson;
    if (cfg) {
      try {
        const parsed = JSON.parse(cfg);
        if (Array.isArray(parsed.options)) return parsed.options;
      } catch {}
    }
    return ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'];
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.category.set(params['category'] || '');
      this.load();
    });
    this.route.queryParams.subscribe(qp => {
      this.searchQuery.set(qp['q'] || '');
      this.selectedBrand = qp['brand'] || '';
      this.flag = qp['filter'] || '';
      this.load();
    });
  }

  selectCategory(slug: string) {
    this.page.set(0);
    if (slug) {
      this.router.navigate(['/shop', slug], { queryParamsHandling: 'preserve' });
    } else {
      this.router.navigate(['/shop'], { queryParamsHandling: 'preserve' });
    }
  }

  applyFilters() {
    this.page.set(0);
    this.load();
  }

  clearFilters() {
    this.selectedBrand = '';
    this.selectedSize = '';
    this.minPrice = undefined;
    this.maxPrice = undefined;
    this.flag = '';
    this.sort = 'newest';
    this.router.navigate(['/shop']);
  }

  goPage(p: number) {
    this.page.set(p);
    this.load();
  }

  load() {
    this.loading.set(true);
    this.store.searchProducts({
      q: this.searchQuery() || undefined,
      category: this.category() || undefined,
      brand: this.selectedBrand || undefined,
      minPrice: this.minPrice,
      maxPrice: this.maxPrice,
      size: this.selectedSize || undefined,
      flag: this.flag || undefined,
      sort: this.sort,
      page: this.page(),
      pageSize: 12
    }).subscribe({
      next: res => {
        this.products.set(res.data?.content ?? []);
        this.totalElements.set(res.data?.totalElements ?? 0);
        this.totalPages.set(res.data?.totalPages ?? 0);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }
}
