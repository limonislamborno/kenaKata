import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { StorefrontService } from '../../core/services/storefront.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { ProductDetail, ProductVariant } from '../../core/models/models';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'kk-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ProductCardComponent],
  template: `
    <div class="kk-container kk-pdp">
      @if (loading()) {
        <div class="kk-loading">Loading product...</div>
      } @else if (product(); as p) {
        <div class="kk-breadcrumb">
          <a routerLink="/">Home</a> /
          @if (p.categorySlug) { <a [routerLink]="['/shop', p.categorySlug]">{{ p.categoryName }}</a> / }
          <span>{{ p.name }}</span>
        </div>

        <div class="kk-pdp-grid">
          <div class="kk-gallery">
            <div class="kk-main-img">
              <img
                [src]="activeImage() || 'https://placehold.co/700x900/F3EEE8/1A1A1A?text=' + encodeName(p.name)"
                [alt]="p.name"
              />
            </div>
            @if (p.images.length > 1) {
              <div class="kk-thumbs">
                @for (img of p.images; track img.mediaId) {
                  <button (click)="activeImage.set(img.url || '')" [class.active]="activeImage() === img.url">
                    <img [src]="img.url" [alt]="img.altText || p.name" />
                  </button>
                }
              </div>
            }
          </div>

          <div class="kk-pdp-info">
            @if (p.brandName) { <div class="kk-pdp-brand">{{ p.brandName }}</div> }
            <h1 class="kk-serif">{{ p.name }}</h1>
            <div class="kk-pdp-sku">SKU: {{ selectedVariant()?.sku || p.sku }} · ★ {{ p.avgRating | number:'1.1-1' }} ({{ p.reviewCount }} reviews)</div>

            <div class="kk-pdp-price">
              <span class="kk-now">{{ store.currency() }}{{ currentPrice() | number:'1.0-0' }}</span>
              @if (p.compareAtPrice && p.compareAtPrice > currentPrice()) {
                <span class="kk-old">{{ store.currency() }}{{ p.compareAtPrice | number:'1.0-0' }}</span>
                <span class="kk-badge">-{{ p.discountPercent }}%</span>
              }
            </div>

            @if (p.shortDescription) {
              <p class="kk-short-desc">{{ p.shortDescription }}</p>
            }

            @if (p.variants.length > 0) {
              <div class="kk-variant-section">
                <div class="kk-var-label">
                  <span>Select Option / Size</span>
                  <a routerLink="/page/size-guide" class="kk-size-guide-link">Size Guide</a>
                </div>
                <div class="kk-var-grid">
                  @for (v of p.variants; track v.id) {
                    <button
                      class="kk-var-btn"
                      [class.active]="selectedVariant()?.id === v.id"
                      [disabled]="v.stockQty <= 0"
                      (click)="selectVariant(v)"
                    >
                      @if (v.colorHex && v.colorName) {
                        <span class="kk-dot" [style.background]="v.colorHex"></span>
                      }
                      <span>{{ v.sizeLabel || v.colorName || v.sku }}</span>
                    </button>
                  }
                </div>
                @if (selectedVariant(); as sv) {
                  <div class="kk-stock-note">
                    {{ sv.stockQty > 0 ? sv.stockQty + ' in stock' : 'Out of stock' }}
                  </div>
                }
              </div>
            }

            <div class="kk-add-row">
              <div class="kk-qty">
                <button (click)="qty = Math.max(1, qty - 1)">−</button>
                <span>{{ qty }}</span>
                <button (click)="qty = qty + 1">+</button>
              </div>
              <button class="kk-btn kk-btn-primary kk-add-btn" (click)="addToBag()" [disabled]="(selectedVariant()?.stockQty ?? 1) <= 0">
                Add to Shopping Bag
              </button>
              <button class="kk-btn kk-btn-outline" (click)="toggleWishlist()">♡</button>
            </div>

            <div class="kk-tabs">
              <div class="kk-tab-btns">
                <button [class.active]="tab() === 'desc'" (click)="tab.set('desc')">Description</button>
                @if (p.fabricCare) {
                  <button [class.active]="tab() === 'care'" (click)="tab.set('care')">Care &amp; Instructions</button>
                }
                <button [class.active]="tab() === 'reviews'" (click)="tab.set('reviews')">Reviews ({{ p.reviews.length }})</button>
              </div>
              <div class="kk-tab-panel">
                @if (tab() === 'desc') {
                  <div [innerHTML]="p.description || p.shortDescription"></div>
                  @if (p.attributes.length > 0) {
                    <table class="kk-attr-table">
                      @for (a of p.attributes; track a.attrName) {
                        <tr><th>{{ a.attrName }}</th><td>{{ a.attrValue }}</td></tr>
                      }
                    </table>
                  }
                } @else if (tab() === 'care') {
                  <p>{{ p.fabricCare || 'Handle with care. Dry clean or gentle cold wash.' }}</p>
                } @else {
                  @for (r of p.reviews; track r.id) {
                    <div class="kk-review">
                      <strong>{{ r.authorName }}</strong> · ★ {{ r.rating }}/5
                      @if (r.title) { <div class="kk-rev-title">{{ r.title }}</div> }
                      <p>{{ r.commentText }}</p>
                    </div>
                  }
                  @if (auth.isLoggedIn()) {
                    <form class="kk-rev-form" (ngSubmit)="submitReview(p.id)">
                      <h4>Write a Review</h4>
                      <select class="kk-select" [(ngModel)]="revRating" name="rating">
                        <option [ngValue]="5">5 Stars</option>
                        <option [ngValue]="4">4 Stars</option>
                        <option [ngValue]="3">3 Stars</option>
                        <option [ngValue]="2">2 Stars</option>
                        <option [ngValue]="1">1 Star</option>
                      </select>
                      <input type="text" class="kk-input" [(ngModel)]="revTitle" name="title" placeholder="Headline" />
                      <textarea class="kk-textarea" [(ngModel)]="revComment" name="comment" placeholder="Share your experience..."></textarea>
                      <button type="submit" class="kk-btn kk-btn-dark kk-btn-sm">Submit Review</button>
                    </form>
                  }
                }
              </div>
            </div>
          </div>
        </div>

        @if (p.relatedProducts.length > 0) {
          <section class="kk-related">
            <h2 class="kk-serif">You May Also Like</h2>
            <div class="kk-related-grid">
              @for (rp of p.relatedProducts; track rp.id) {
                <kk-product-card [product]="rp" />
              }
            </div>
          </section>
        }
      }
    </div>
  `,
  styles: [`
    .kk-pdp { padding-top: 28px; }
    .kk-loading { padding: 80px 0; text-align: center; }
    .kk-breadcrumb { font-size: 13px; color: var(--kk-muted); margin-bottom: 20px; }
    .kk-pdp-grid { display: grid; grid-template-columns: 1.05fr 1fr; gap: 48px; }
    .kk-main-img {
      aspect-ratio: 3 / 4;
      border-radius: var(--kk-radius);
      overflow: hidden;
      background: #F4EFE9;
      img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.4s ease; }
      &:hover img { transform: scale(1.18); cursor: zoom-in; }
    }
    .kk-thumbs {
      display: flex;
      gap: 10px;
      margin-top: 12px;
      button {
        width: 72px; height: 90px; padding: 0; border: 2px solid transparent; border-radius: 4px; overflow: hidden; cursor: pointer;
        &.active { border-color: var(--kk-primary); }
        img { width: 100%; height: 100%; object-fit: cover; }
      }
    }
    .kk-pdp-brand { font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--kk-primary); font-weight: 700; }
    .kk-pdp-info h1 { font-size: 38px; margin: 6px 0; }
    .kk-pdp-sku { font-size: 13px; color: var(--kk-muted); margin-bottom: 16px; }
    .kk-pdp-price { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; }
    .kk-now { font-size: 26px; font-weight: 700; }
    .kk-old { font-size: 18px; color: var(--kk-muted); text-decoration: line-through; }
    .kk-short-desc { color: var(--kk-muted); margin-bottom: 22px; }
    .kk-var-label { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; margin-bottom: 10px; }
    .kk-size-guide-link { color: var(--kk-primary); text-decoration: underline; }
    .kk-var-grid { display: flex; flex-wrap: wrap; gap: 10px; }
    .kk-var-btn {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 8px 16px; border: 1px solid var(--kk-border); background: var(--kk-surface);
      border-radius: var(--kk-radius); cursor: pointer; font-weight: 600; font-size: 13px;
      &.active { border-color: var(--kk-primary); background: #FDF4F0; color: var(--kk-primary); }
      &:disabled { opacity: 0.4; cursor: not-allowed; }
    }
    .kk-dot { width: 12px; height: 12px; border-radius: 50%; border: 1px solid rgba(0,0,0,0.2); }
    .kk-stock-note { font-size: 12px; color: #15803d; margin-top: 8px; }
    .kk-add-row { display: flex; gap: 12px; margin: 26px 0; }
    .kk-qty {
      display: flex; align-items: center; border: 1px solid var(--kk-border); border-radius: var(--kk-radius); background: var(--kk-surface);
      button { width: 38px; height: 44px; border: none; background: none; cursor: pointer; font-size: 18px; }
      span { min-width: 28px; text-align: center; font-weight: 600; }
    }
    .kk-add-btn { flex: 1; }
    .kk-tabs { border-top: 1px solid var(--kk-border); padding-top: 20px; }
    .kk-tab-btns {
      display: flex; gap: 20px; border-bottom: 1px solid var(--kk-border); margin-bottom: 16px;
      button {
        background: none; border: none; padding: 10px 0; font-weight: 600; cursor: pointer;
        border-bottom: 2px solid transparent; color: var(--kk-muted);
        &.active { color: var(--kk-primary); border-bottom-color: var(--kk-primary); }
      }
    }
    .kk-attr-table { width: 100%; border-collapse: collapse; margin-top: 14px; th, td { text-align: left; padding: 8px 0; border-bottom: 1px solid var(--kk-border); font-size: 14px; } th { color: var(--kk-muted); width: 40%; } }
    .kk-review { padding: 12px 0; border-bottom: 1px solid var(--kk-border); }
    .kk-rev-title { font-weight: 600; margin-top: 4px; }
    .kk-rev-form { margin-top: 18px; display: flex; flex-direction: column; gap: 10px; }
    .kk-related { margin-top: 64px; h2 { font-size: 32px; margin-bottom: 22px; } }
    .kk-related-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 22px; }
    @media (max-width: 900px) {
      .kk-pdp-grid { grid-template-columns: 1fr; }
      .kk-related-grid { grid-template-columns: repeat(2, 1fr); }
    }
  `]
})
export class ProductDetailComponent implements OnInit {
  store = inject(StorefrontService);
  private cart = inject(CartService);
  auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private http = inject(HttpClient);
  protected Math = Math;

  product = signal<ProductDetail | null>(null);
  loading = signal(true);
  activeImage = signal('');
  selectedVariant = signal<ProductVariant | null>(null);
  tab = signal<'desc' | 'care' | 'reviews'>('desc');
  qty = 1;
  revRating = 5;
  revTitle = '';
  revComment = '';

  ngOnInit() {
    this.route.params.subscribe(params => {
      const slug = params['slug'];
      if (slug) this.loadProduct(slug);
    });
  }

  loadProduct(slug: string) {
    this.loading.set(true);
    this.store.getProductDetail(slug).subscribe({
      next: res => {
        const p = res.data;
        this.product.set(p);
        this.activeImage.set(p.images?.[0]?.url || p.primaryImageUrl || '');
        this.selectedVariant.set(p.variants?.[0] || null);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
  }

  selectVariant(v: ProductVariant) {
    this.selectedVariant.set(v);
    if (v.imageUrl) this.activeImage.set(v.imageUrl);
  }

  currentPrice() {
    const sv = this.selectedVariant();
    return sv?.priceOverride ?? this.product()?.basePrice ?? 0;
  }

  encodeName(n: string) { return encodeURIComponent(n.slice(0, 18)); }

  addToBag() {
    const p = this.product();
    if (!p) return;
    this.cart.addItem(p.id, this.selectedVariant()?.id, this.qty, true).subscribe();
  }

  toggleWishlist() {
    const p = this.product();
    if (!p || !this.auth.isLoggedIn()) return;
    this.http.post(`/api/v1/account/wishlist/${p.id}`, {}).subscribe();
  }

  submitReview(productId: number) {
    this.http.post('/api/v1/account/reviews', {
      productId,
      rating: this.revRating,
      title: this.revTitle,
      commentText: this.revComment
    }).subscribe(() => {
      this.revTitle = '';
      this.revComment = '';
      if (this.product()) this.loadProduct(this.product()!.slug);
    });
  }
}
