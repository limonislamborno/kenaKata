import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { StorefrontService } from '../../core/services/storefront.service';
import { HomeSection } from '../../core/models/models';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';

@Component({
  selector: 'kk-home',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, ProductCardComponent],
  template: `
    <div class="kk-home">
      @if (loading()) {
        <div class="kk-container kk-loading">Loading kenaKata experience...</div>
      }

      @for (sec of sections(); track sec.id) {
        @switch (sec.sectionType) {
          @case ('HERO_SLIDER') {
            <section class="kk-hero" (mouseenter)="pauseHero()" (mouseleave)="resumeHero()">
              @if (sec.banners.length > 0) {
                <div
                  class="kk-hero-track"
                  [style.transform]="'translateX(-' + ((heroIndex() % sec.banners.length) * 100) + '%)'"
                >
                  @for (b of sec.banners; track b.id) {
                    <div
                      class="kk-hero-slide"
                      [style.background-image]="b.desktopImageUrl ? 'url(' + b.desktopImageUrl + ')' : 'linear-gradient(135deg, #2A1F1D 0%, #8E3B21 55%, #C45732 100%)'"
                    >
                      <div class="kk-hero-overlay" [style.opacity]="b.overlayOpacity ?? 0.35"></div>
                      <div class="kk-container kk-hero-content" [style.color]="b.textColor || '#FFFFFF'">
                        @if (b.badgeText) {
                          <span class="kk-hero-badge">{{ b.badgeText }}</span>
                        }
                        <h1 class="kk-serif">{{ b.title }}</h1>
                        @if (b.subtitle) {
                          <p>{{ b.subtitle }}</p>
                        }
                        @if (b.ctaText) {
                          <a [routerLink]="b.ctaUrl || '/shop'" class="kk-btn kk-btn-primary">
                            {{ b.ctaText }}
                          </a>
                        }
                      </div>
                    </div>
                  }
                </div>

                @if (sec.banners.length > 1) {
                  <button class="kk-hero-arrow kk-prev" (click)="prevHero(sec.banners.length)" aria-label="Previous">‹</button>
                  <button class="kk-hero-arrow kk-next" (click)="nextHero(sec.banners.length)" aria-label="Next">›</button>
                  <div class="kk-hero-dots">
                    @for (b of sec.banners; track b.id; let idx = $index) {
                      <button
                        [class.active]="(heroIndex() % sec.banners.length) === idx"
                        (click)="goHero(idx)"
                        aria-label="Slide"
                      ></button>
                    }
                  </div>
                }
              }
            </section>
          }

          @case ('CATEGORY_GRID') {
            <section class="kk-cat-strip">
              @if (sec.title || sec.subtitle) {
                <div class="kk-sec-head-center" style="padding: 20px 12px 12px">
                  @if (sec.title) { <h2>{{ sec.title }}</h2> }
                  @if (sec.subtitle) { <p style="color:var(--kk-muted);margin:4px 0 0">{{ sec.subtitle }}</p> }
                </div>
              }
              <div class="kk-cat-grid">
                @for (cat of sec.categories; track cat.id) {
                  <a [routerLink]="['/shop', cat.slug]" class="kk-cat-card">
                    <div class="kk-cat-img">
                      <img [src]="cat.imageUrl || 'https://placehold.co/480x560/EFEFEF/111111?text=' + cat.name" [alt]="cat.name" />
                    </div>
                    <div class="kk-cat-name">{{ cat.name }}</div>
                  </a>
                }
              </div>
            </section>
          }

          @case ('PRODUCT_CAROUSEL') {
            <section class="kk-section kk-container">
              <div class="kk-sec-head-center">
                <h2>{{ sec.title }}</h2>
              </div>
              <div class="kk-prod-grid">
                @for (p of sec.products; track p.id) {
                  <kk-product-card [product]="p" />
                }
              </div>
              <div class="kk-view-more-wrap">
                <a routerLink="/shop" class="kk-btn kk-btn-outline">View more</a>
              </div>
            </section>
          }

          @case ('SPLIT_STORY') {
            <section class="kk-section kk-container">
              <div class="kk-split-story">
                <div class="kk-split-media">
                  <img
                    [src]="sec.banners[0]?.desktopImageUrl || 'https://placehold.co/800x600/D9C8B8/1A1A1A?text=Artisan+Craft'"
                    [alt]="sec.title"
                  />
                </div>
                <div class="kk-split-body">
                  <span class="kk-badge">HERITAGE CRAFT</span>
                  <h2 class="kk-serif">{{ sec.title }}</h2>
                  <p>{{ sec.subtitle }}</p>
                  <a routerLink="/shop" class="kk-btn kk-btn-dark">Explore Heritage</a>
                </div>
              </div>
            </section>
          }

          @case ('EDITORIAL_BANNER') {
            @if (sec.banners[0]; as b) {
              <section class="kk-section kk-container">
                <div
                  class="kk-editorial-banner"
                  [style.background-image]="b.desktopImageUrl ? 'url(' + b.desktopImageUrl + ')' : 'linear-gradient(90deg, #1A1A1A, #5B2E1E)'"
                >
                  <div class="kk-editorial-inner">
                    @if (b.badgeText) { <span class="kk-badge">{{ b.badgeText }}</span> }
                    <h2 class="kk-serif">{{ b.title }}</h2>
                    <p>{{ b.subtitle }}</p>
                    @if (b.ctaText) {
                      <a [routerLink]="b.ctaUrl || '/shop'" class="kk-btn kk-btn-primary">{{ b.ctaText }}</a>
                    }
                  </div>
                </div>
              </section>
            }
          }

          @case ('BRAND_SPOTLIGHT') {
            <section class="kk-section kk-container">
              <div class="kk-sec-head">
                <div>
                  <h2 class="kk-serif">{{ sec.title }}</h2>
                  @if (sec.subtitle) { <p>{{ sec.subtitle }}</p> }
                </div>
              </div>
              <div class="kk-brand-grid">
                @for (b of sec.brands; track b.id) {
                  <a [routerLink]="['/shop']" [queryParams]="{ brand: b.slug }" class="kk-brand-card">
                    <h3 class="kk-serif">{{ b.name }}</h3>
                    <p>{{ b.description }}</p>
                    <span class="kk-brand-link">Explore →</span>
                  </a>
                }
              </div>
            </section>
          }

          @case ('NEWSLETTER') {
            <section class="kk-section kk-container">
              <div class="kk-newsletter">
                <h2 class="kk-serif">{{ sec.title || 'STAY TUNED' }}</h2>
                <p>{{ sec.subtitle }}</p>
                <form class="kk-news-form" (ngSubmit)="onSubscribe()">
                  <input type="email" [(ngModel)]="newsletterEmail" name="email" required placeholder="Enter Email Address" class="kk-input" />
                  <input type="tel" [(ngModel)]="newsletterPhone" name="phone" placeholder="Enter Mobile Number" class="kk-input" />
                  <button type="submit" class="kk-btn kk-btn-dark">SUBSCRIBE</button>
                </form>
                <div class="kk-news-loc">
                  <label><input type="radio" name="loc" value="bd" [(ngModel)]="newsletterLoc" /> I live in Bangladesh</label>
                  <label><input type="radio" name="loc" value="intl" [(ngModel)]="newsletterLoc" /> I live outside Bangladesh</label>
                </div>
                @if (newsletterSuccess()) {
                  <div class="kk-news-ok">Thank you for subscribing to kenaKata updates.</div>
                }
              </div>
            </section>
          }
        }
      }
    </div>
  `,
  styles: [`
    .kk-loading { padding: 80px 0; text-align: center; color: var(--kk-muted); }
    .kk-hero { position: relative; overflow: hidden; }
    .kk-hero-track {
      display: flex;
      transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
      will-change: transform;
    }
    .kk-hero-slide {
      min-width: 100%;
      flex-shrink: 0;
      min-height: 540px;
      background-size: cover;
      background-position: center;
      position: relative;
      display: flex;
      align-items: center;
    }
    .kk-hero-overlay {
      position: absolute;
      inset: 0;
      background: #000;
    }
    .kk-hero-content {
      position: relative;
      z-index: 2;
      max-width: 680px;
      margin: 0 auto;
      text-align: center;
      padding: 120px 24px 56px;
      align-self: flex-end;
      h1 { font-size: clamp(36px, 4.5vw, 56px); line-height: 1.08; margin: 12px 0; }
      p { font-size: 16px; opacity: 0.92; margin: 0 0 22px; }
    }
    .kk-hero-arrow {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      z-index: 3;
      width: 42px;
      height: 42px;
      border-radius: 50%;
      border: 1px solid rgba(255,255,255,0.45);
      background: rgba(0,0,0,0.28);
      color: #fff;
      font-size: 26px;
      line-height: 1;
      cursor: pointer;
      &.kk-prev { left: 20px; }
      &.kk-next { right: 20px; }
      &:hover { background: rgba(0,0,0,0.55); }
    }
    .kk-hero-badge {
      display: inline-block;
      border: 1px solid rgba(255,255,255,0.6);
      padding: 4px 12px;
      font-size: 11px;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }
    .kk-hero-dots {
      position: absolute;
      bottom: 20px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      gap: 8px;
      z-index: 3;
      button {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        border: none;
        background: rgba(255,255,255,0.45);
        cursor: pointer;
        &.active { background: #fff; width: 26px; border-radius: 999px; }
      }
    }
    .kk-section { margin-top: 64px; }
    .kk-sec-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      margin-bottom: 26px;
      gap: 16px;
      h2 { font-size: 34px; }
      p { margin: 4px 0 0; color: var(--kk-muted); }
    }
    .kk-view-all {
      font-size: 13px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--kk-primary);
    }
    .kk-cat-strip {
      padding: 12px 12px 0;
    }
    .kk-cat-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 12px;
    }
    .kk-cat-card {
      text-align: center;
      position: relative;
      &:hover img { transform: scale(1.03); }
    }
    .kk-cat-img {
      aspect-ratio: 4 / 5;
      overflow: hidden;
      background: #F4F4F4;
      img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.35s ease; }
    }
    .kk-cat-name { font-size: 14px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; padding: 10px 0; }
    .kk-sec-head-center {
      text-align: center;
      margin-bottom: 24px;
      h2 { font-size: 26px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.06em; }
    }
    .kk-view-more-wrap {
      text-align: center;
      margin-top: 28px;
    }
    .kk-prod-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 22px;
    }
    .kk-split-story {
      display: grid;
      grid-template-columns: 1.1fr 1fr;
      background: var(--kk-surface);
      border: 1px solid var(--kk-border);
      border-radius: var(--kk-radius);
      overflow: hidden;
    }
    .kk-split-media img { width: 100%; height: 100%; object-fit: cover; min-height: 360px; }
    .kk-split-body {
      padding: 48px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-start;
      gap: 14px;
      h2 { font-size: 38px; }
      p { color: var(--kk-muted); margin: 0 0 10px; }
    }
    .kk-editorial-banner {
      border-radius: var(--kk-radius);
      padding: 64px 48px;
      color: #fff;
      background-size: cover;
      background-position: center;
      h2 { font-size: 40px; margin: 12px 0; }
      p { max-width: 520px; margin: 0 0 22px; opacity: 0.9; }
    }
    .kk-brand-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 18px;
    }
    .kk-brand-card {
      background: var(--kk-surface);
      border: 1px solid var(--kk-border);
      border-radius: var(--kk-radius);
      padding: 28px 22px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      transition: border-color 0.2s, transform 0.2s;
      h3 { font-size: 24px; color: var(--kk-primary); }
      p { font-size: 13px; color: var(--kk-muted); margin: 0; flex: 1; }
      .kk-brand-link { font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; }
      &:hover { border-color: var(--kk-primary); transform: translateY(-2px); }
    }
    .kk-newsletter {
      background: var(--kk-surface);
      border: 1px solid var(--kk-border);
      border-radius: var(--kk-radius);
      padding: 48px 24px;
      text-align: center;
      h2 { font-size: 34px; margin-bottom: 8px; }
      p { color: var(--kk-muted); margin: 0 auto 22px; max-width: 520px; }
    }
    .kk-news-form {
      display: flex;
      max-width: 680px;
      margin: 0 auto;
      gap: 10px;
    }
    .kk-news-loc {
      display: flex;
      justify-content: center;
      gap: 20px;
      margin-top: 14px;
      font-size: 13px;
      color: var(--kk-muted);
      label { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; }
    }
    .kk-news-ok { margin-top: 12px; color: #15803d; font-weight: 600; font-size: 14px; }
    @media (max-width: 1024px) {
      .kk-cat-grid { grid-template-columns: repeat(3, 1fr); }
      .kk-prod-grid, .kk-brand-grid { grid-template-columns: repeat(2, 1fr); }
      .kk-split-story { grid-template-columns: 1fr; }
    }
    @media (max-width: 560px) {
      .kk-cat-grid { grid-template-columns: repeat(2, 1fr); }
      .kk-prod-grid, .kk-brand-grid { grid-template-columns: 1fr; }
      .kk-news-form { flex-direction: column; }
    }
  `]
})
export class HomeComponent implements OnInit, OnDestroy {
  private store = inject(StorefrontService);
  sections = signal<HomeSection[]>([]);
  loading = signal(true);
  heroIndex = signal(0);
  newsletterEmail = '';
  newsletterPhone = '';
  newsletterLoc = 'bd';
  newsletterSuccess = signal(false);
  private timer?: ReturnType<typeof setInterval>;

  ngOnInit() {
    this.store.getHomeSections().subscribe({
      next: res => {
        this.sections.set(res.data || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false)
    });
    this.startTimer();
  }

  ngOnDestroy() {
    this.stopTimer();
  }

  startTimer() {
    this.stopTimer();
    this.timer = setInterval(() => this.heroIndex.update(i => i + 1), 4000);
  }

  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = undefined;
    }
  }

  pauseHero() { this.stopTimer(); }
  resumeHero() { this.startTimer(); }

  goHero(idx: number) {
    this.heroIndex.set(idx);
    this.startTimer();
  }

  prevHero(len: number) {
    this.heroIndex.update(i => (i - 1 + len) % len);
    this.startTimer();
  }

  nextHero(len: number) {
    this.heroIndex.update(i => (i + 1) % len);
    this.startTimer();
  }

  onSubscribe() {
    if (!this.newsletterEmail.trim()) return;
    this.store.subscribeNewsletter(this.newsletterEmail).subscribe(() => {
      this.newsletterSuccess.set(true);
      this.newsletterEmail = '';
    });
  }
}
