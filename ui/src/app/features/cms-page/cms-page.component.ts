import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { StorefrontService } from '../../core/services/storefront.service';
import { CmsPage } from '../../core/models/models';

@Component({
  selector: 'kk-cms-page',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="kk-container kk-cms">
      @if (page(); as p) {
        @if (p.bannerUrl) {
          <img class="kk-cms-banner" [src]="p.bannerUrl" [alt]="p.title" />
        }
        <h1 class="kk-serif">{{ p.title }}</h1>
        @if (p.excerpt) { <p class="kk-excerpt">{{ p.excerpt }}</p> }
        <div class="kk-cms-body" [innerHTML]="p.contentHtml"></div>
      } @else {
        <div class="kk-empty">Page not found or loading...</div>
      }
    </div>
  `,
  styles: [`
    .kk-cms { max-width: 880px; padding-top: 40px; }
    .kk-cms-banner { width: 100%; max-height: 320px; object-fit: cover; border-radius: var(--kk-radius); margin-bottom: 24px; }
    h1 { font-size: 42px; margin-bottom: 10px; }
    .kk-excerpt { color: var(--kk-muted); font-size: 17px; margin-bottom: 24px; }
    .kk-cms-body { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); padding: 32px; line-height: 1.8; }
    .kk-empty { padding: 64px 0; text-align: center; color: var(--kk-muted); }
  `]
})
export class CmsPageComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private store = inject(StorefrontService);
  page = signal<CmsPage | null>(null);

  ngOnInit() {
    this.route.params.subscribe(p => {
      this.store.getCmsPage(p['slug']).subscribe({
        next: res => this.page.set(res.data),
        error: () => this.page.set(null)
      });
    });
  }
}
