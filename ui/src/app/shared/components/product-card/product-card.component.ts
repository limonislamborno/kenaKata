import { Component, Input, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { ProductSummary } from '../../../core/models/models';
import { StorefrontService } from '../../../core/services/storefront.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'kk-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <article class="kk-card">
      <div class="kk-card-media">
        <a [routerLink]="['/product', product.slug]">
          <img
            class="kk-img-primary"
            [src]="product.primaryImageUrl || 'https://placehold.co/600x780/F3EEE8/1A1A1A?text=' + encodeName(product.name)"
            [alt]="product.name"
          />
          @if (product.secondaryImageUrl && product.secondaryImageUrl !== product.primaryImageUrl) {
            <img class="kk-img-secondary" [src]="product.secondaryImageUrl" [alt]="product.name" />
          }
        </a>

        <div class="kk-card-badges">
          @if (product.badgeText) {
            <span class="kk-badge">{{ product.badgeText }}</span>
          }
          @if (product.discountPercent && product.discountPercent > 0) {
            <span class="kk-badge kk-badge-sale">-{{ product.discountPercent }}%</span>
          }
        </div>

        <button class="kk-wish-btn" (click)="toggleWishlist()" title="Save to Wishlist">
          {{ wishlisted() ? '♥' : '♡' }}
        </button>

        <div class="kk-quick-actions">
          <button class="kk-quick-add" (click)="quickAdd()" [disabled]="product.totalStock <= 0">
            {{ product.totalStock > 0 ? 'Add to Bag' : 'Out of Stock' }}
          </button>
          <button class="kk-quick-view" (click)="quickViewOpen.set(true)">Quick View</button>
        </div>
      </div>

      <div class="kk-card-body">
        @if (product.brandName || product.categoryName) {
          <div class="kk-card-meta">{{ product.brandName || product.categoryName }}</div>
        }
        <a [routerLink]="['/product', product.slug]" class="kk-card-title">
          {{ product.name }}
        </a>
        <div class="kk-card-price">
          <span class="kk-price-now">{{ store.currency() }}{{ product.basePrice | number:'1.0-0' }}</span>
          @if (product.compareAtPrice && product.compareAtPrice > product.basePrice) {
            <span class="kk-price-old">{{ store.currency() }}{{ product.compareAtPrice | number:'1.0-0' }}</span>
          }
        </div>
        @if (product.availableColors.length > 0) {
          <div class="kk-swatches">
            @for (c of product.availableColors; track c.name) {
              <span class="kk-swatch" [style.background]="c.hex || '#ccc'" [title]="c.name"></span>
            }
          </div>
        }
      </div>
    </article>

    @if (quickViewOpen()) {
      <div class="kk-qv-backdrop" (click)="quickViewOpen.set(false)">
        <div class="kk-qv-modal" (click)="$event.stopPropagation()">
          <button class="kk-qv-close" (click)="quickViewOpen.set(false)">✕</button>
          <div class="kk-qv-grid">
            <img [src]="product.primaryImageUrl || 'https://placehold.co/480x600/F3EEE8/1A1A1A?text=' + encodeName(product.name)" [alt]="product.name" />
            <div class="kk-qv-info">
              @if (product.brandName || product.categoryName) {
                <div class="kk-card-meta">{{ product.brandName || product.categoryName }}</div>
              }
              <h3>{{ product.name }}</h3>
              <div class="kk-card-price" style="margin:10px 0">
                <span class="kk-price-now">{{ store.currency() }}{{ product.basePrice | number:'1.0-0' }}</span>
                @if (product.compareAtPrice && product.compareAtPrice > product.basePrice) {
                  <span class="kk-price-old">{{ store.currency() }}{{ product.compareAtPrice | number:'1.0-0' }}</span>
                }
              </div>
              @if (product.shortDescription) { <p style="font-size:13px;color:var(--kk-muted)">{{ product.shortDescription }}</p> }
              <div style="display:flex;gap:10px;margin-top:18px">
                <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="quickAdd(); quickViewOpen.set(false)" [disabled]="product.totalStock <= 0">Add to Bag</button>
                <a [routerLink]="['/product', product.slug]" (click)="quickViewOpen.set(false)" class="kk-btn kk-btn-outline kk-btn-sm">Full Details</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .kk-card {
      background: var(--kk-surface);
      border-radius: var(--kk-radius);
      overflow: hidden;
      transition: transform 0.25s ease, box-shadow 0.25s ease;
      &:hover {
        transform: translateY(-3px);
        box-shadow: var(--kk-shadow);
        .kk-quick-actions { opacity: 1; transform: translateY(0); }
        .kk-img-secondary { opacity: 1; }
      }
    }
    .kk-card-media {
      position: relative;
      aspect-ratio: 3 / 4;
      background: #F4EFE9;
      overflow: hidden;
      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        transition: opacity 0.35s ease;
      }
    }
    .kk-img-secondary {
      position: absolute;
      inset: 0;
      opacity: 0;
    }
    .kk-card-badges {
      position: absolute;
      top: 10px;
      left: 10px;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .kk-badge-sale {
      background: var(--kk-secondary);
    }
    .kk-wish-btn {
      position: absolute;
      top: 10px;
      right: 10px;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: none;
      background: rgba(255,255,255,0.92);
      cursor: pointer;
      font-size: 17px;
      color: var(--kk-primary);
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .kk-quick-actions {
      position: absolute;
      left: 10px;
      right: 10px;
      bottom: 10px;
      display: flex;
      gap: 6px;
      opacity: 0;
      transform: translateY(6px);
      transition: all 0.25s ease;
    }
    .kk-quick-add, .kk-quick-view {
      flex: 1;
      padding: 8px 6px;
      border: none;
      border-radius: var(--kk-radius);
      background: rgba(26, 26, 26, 0.9);
      color: #fff;
      font-size: 10px;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      cursor: pointer;
      &:hover { background: var(--kk-primary); }
    }
    .kk-quick-view { background: rgba(255,255,255,0.92); color: #111; &:hover { background: #111; color: #fff; } }
    .kk-qv-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.55); z-index: 120; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .kk-qv-modal { position: relative; background: #fff; width: min(680px, 100%); padding: 24px; box-shadow: var(--kk-shadow); }
    .kk-qv-close { position: absolute; top: 12px; right: 12px; border: none; background: none; font-size: 18px; cursor: pointer; }
    .kk-qv-grid { display: grid; grid-template-columns: 1fr 1.2fr; gap: 22px; img { width: 100%; aspect-ratio: 3/4; object-fit: cover; } }
    .kk-card-body {
      padding: 14px;
    }
    .kk-card-meta {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.07em;
      color: var(--kk-muted);
      margin-bottom: 4px;
    }
    .kk-card-title {
      display: block;
      font-weight: 600;
      font-size: 14px;
      color: var(--kk-text);
      margin-bottom: 6px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      &:hover { color: var(--kk-primary); }
    }
    .kk-card-price {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .kk-price-now { font-weight: 700; font-size: 15px; color: var(--kk-text); }
    .kk-price-old { font-size: 13px; color: var(--kk-muted); text-decoration: line-through; }
    .kk-swatches {
      display: flex;
      gap: 6px;
      margin-top: 8px;
    }
    .kk-swatch {
      width: 12px;
      height: 12px;
      border-radius: 50%;
      border: 1px solid rgba(0,0,0,0.2);
    }
  `]
})
export class ProductCardComponent {
  @Input({ required: true }) product!: ProductSummary;
  store = inject(StorefrontService);
  private cart = inject(CartService);
  private auth = inject(AuthService);
  private http = inject(HttpClient);
  wishlisted = signal(false);
  quickViewOpen = signal(false);

  encodeName(name: string) {
    return encodeURIComponent(name.slice(0, 18));
  }

  quickAdd() {
    this.cart.addItem(this.product.id, undefined, 1, true).subscribe();
  }

  toggleWishlist() {
    if (!this.auth.isLoggedIn()) return;
    this.http.post<{ data: { wishlisted: boolean } }>(`/api/v1/account/wishlist/${this.product.id}`, {})
      .subscribe(res => this.wishlisted.set(res.data?.wishlisted ?? false));
  }
}
