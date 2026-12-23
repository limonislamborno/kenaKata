import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ApiResponse, Banner, HomeSection, MediaFile } from '../../../core/models/models';
import { AdminMediaLibraryComponent } from '../media/admin-media-picker.component';

@Component({
  selector: 'kk-admin-home-builder',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminMediaLibraryComponent],
  template: `
    <div class="kk-head-row">
      <h1 class="kk-serif">Homepage Builder</h1>
      <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="openNewSection()">+ Add Section</button>
    </div>

    <div class="kk-sec-list">
      @for (sec of sections(); track sec.id) {
        <div class="kk-sec-card">
          <div class="kk-sec-top">
            <div>
              <span class="kk-badge">{{ sec.sectionType }}</span>
              <strong style="margin-left:10px">{{ sec.title || 'Untitled Section' }}</strong>
              <span class="kk-muted"> · Order: {{ sec.sortOrder }}</span>
            </div>
            <div class="kk-sec-actions">
              <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="togglePublish(sec)">
                {{ sec.isPublished ? 'Unpublish' : 'Publish' }}
              </button>
              @if (sec.sectionType === 'HERO_SLIDER' || sec.sectionType === 'SPLIT_STORY' || sec.sectionType === 'EDITORIAL_BANNER') {
                <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="openNewBanner(sec.id)">+ Banner</button>
              }
              <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="editSection(sec)">Edit</button>
              <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="deleteSection(sec.id)">Delete</button>
            </div>
          </div>

          @if (sec.banners.length > 0) {
            <div class="kk-ban-list">
              @for (b of sec.banners; track b.id) {
                <div class="kk-ban-chip">
                  @if (b.desktopImageUrl) { <img [src]="b.desktopImageUrl" alt="banner" /> }
                  <div>
                    <strong>{{ b.title }}</strong>
                    <div class="kk-muted">{{ b.ctaText }} → {{ b.ctaUrl }}</div>
                  </div>
                  <button (click)="deleteBanner(b.id)">✕</button>
                </div>
              }
            </div>
          }
        </div>
      }
    </div>

    @if (editingSection) {
      <div class="kk-modal-backdrop" (click)="editingSection = null">
        <div class="kk-modal" (click)="$event.stopPropagation()">
          <h3 class="kk-serif">{{ editingSection.id ? 'Edit Section' : 'Add Homepage Section' }}</h3>
          <form (ngSubmit)="saveSection()" class="kk-form-col">
            <label>Section Type</label>
            <select class="kk-select" [(ngModel)]="editingSection.sectionType" name="sectionType" (ngModelChange)="onTypeChange($event)">
              <option value="HERO_SLIDER">Hero Carousel — Top full-width banner slider</option>
              <option value="CATEGORY_GRID">Category Photo Grid — 4-column department tiles</option>
              <option value="PRODUCT_CAROUSEL">Product Showcase — New Arrivals / Trending / Featured grid</option>
              <option value="SPLIT_STORY">Split Story Banner — Image + Editorial text</option>
              <option value="EDITORIAL_BANNER">Full-Width Promo Banner — Collection or offer banner</option>
              <option value="BRAND_SPOTLIGHT">Brands Showcase — Brand / Sub-brand cards</option>
              <option value="NEWSLETTER">Newsletter Box — Email &amp; mobile signup</option>
            </select>

            @if (editingSection.sectionType === 'PRODUCT_CAROUSEL') {
              <label>Products to Display</label>
              <select class="kk-select" [(ngModel)]="carouselFilter" name="cFilter" (ngModelChange)="syncCarouselConfig()">
                <option value="new">New Arrivals (What's New)</option>
                <option value="trending">Trending Now</option>
                <option value="featured">Featured Products</option>
              </select>
            }

            <label>Title</label>
            <input type="text" class="kk-input" [(ngModel)]="editingSection.title" name="title" placeholder="e.g. What's New" />
            <label>Subtitle (optional)</label>
            <input type="text" class="kk-input" [(ngModel)]="editingSection.subtitle" name="subtitle" />
            <label>Display Order (1, 2, 3...)</label>
            <input type="number" class="kk-input" [(ngModel)]="editingSection.sortOrder" name="sortOrder" />
            <div class="kk-modal-actions">
              <button type="button" class="kk-btn kk-btn-outline" (click)="editingSection = null">Cancel</button>
              <button type="submit" class="kk-btn kk-btn-primary">Save Section</button>
            </div>
          </form>
        </div>
      </div>
    }

    @if (editingBanner) {
      <div class="kk-modal-backdrop" (click)="editingBanner = null">
        <div class="kk-modal" (click)="$event.stopPropagation()">
          <h3 class="kk-serif">Add Banner</h3>
          <form (ngSubmit)="saveBanner()" class="kk-form-col">
            <label>Title</label>
            <input type="text" class="kk-input" [(ngModel)]="editingBanner.title" name="bTitle" required />
            <label>Subtitle</label>
            <input type="text" class="kk-input" [(ngModel)]="editingBanner.subtitle" name="bSub" />
            <label>Badge Text</label>
            <input type="text" class="kk-input" [(ngModel)]="editingBanner.badgeText" name="bBadge" />
            <label>CTA Text</label>
            <input type="text" class="kk-input" [(ngModel)]="editingBanner.ctaText" name="bCta" />
            <label>CTA URL</label>
            <input type="text" class="kk-input" [(ngModel)]="editingBanner.ctaUrl" name="bUrl" />
            <label>Desktop Banner Image</label>
            <div style="display:flex;gap:8px;align-items:center">
              <span>Media ID: {{ editingBanner.desktopMediaId || 'None' }}</span>
              <button type="button" class="kk-btn kk-btn-outline kk-btn-sm" (click)="showMediaPicker = true">Pick Image</button>
            </div>
            <div class="kk-modal-actions">
              <button type="button" class="kk-btn kk-btn-outline" (click)="editingBanner = null">Cancel</button>
              <button type="submit" class="kk-btn kk-btn-primary">Save Banner</button>
            </div>
          </form>
          @if (showMediaPicker) {
            <hr />
            <kk-media-library [pickerMode]="true" (selectFile)="onPickBannerMedia($event)" />
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .kk-head-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; h1 { font-size: 32px; } }
    .kk-sec-list { display: flex; flex-direction: column; gap: 14px; }
    .kk-sec-card { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); padding: 18px; }
    .kk-sec-top { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px; }
    .kk-sec-actions { display: flex; gap: 8px; }
    .kk-muted { font-size: 12px; color: var(--kk-muted); }
    .kk-ban-list { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--kk-border); }
    .kk-ban-chip { display: flex; align-items: center; gap: 10px; background: var(--kk-bg); padding: 8px 12px; border-radius: 6px; img { width: 48px; height: 36px; object-fit: cover; border-radius: 4px; } button { border: none; background: none; cursor: pointer; } }
    .kk-modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 120; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .kk-modal { background: var(--kk-surface); border-radius: var(--kk-radius); width: min(720px, 100%); max-height: 88vh; overflow-y: auto; padding: 24px; }
    .kk-form-col { display: flex; flex-direction: column; gap: 10px; margin-top: 14px; label { font-size: 12px; font-weight: 600; } }
    .kk-modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 10px; }
  `]
})
export class AdminHomeBuilderComponent implements OnInit {
  private http = inject(HttpClient);
  sections = signal<HomeSection[]>([]);
  editingSection: Partial<HomeSection> | null = null;
  editingBanner: Partial<Banner> | null = null;
  showMediaPicker = false;
  carouselFilter = 'new';

  ngOnInit() { this.load(); }

  load() {
    this.http.get<ApiResponse<HomeSection[]>>('/api/v1/admin/cms/home-sections')
      .subscribe(res => this.sections.set(res.data || []));
  }

  openNewSection() {
    this.carouselFilter = 'new';
    this.editingSection = { sectionType: 'HERO_SLIDER', title: 'Hero Showcase', subtitle: '', configJson: '{"autoplay":true}', sortOrder: this.sections().length + 1, isPublished: true };
  }

  onTypeChange(type: string) {
    if (!this.editingSection) return;
    if (type === 'PRODUCT_CAROUSEL') {
      this.syncCarouselConfig();
    } else if (type === 'HERO_SLIDER') {
      this.editingSection.configJson = '{"autoplay":true}';
    } else {
      this.editingSection.configJson = '{}';
    }
  }

  syncCarouselConfig() {
    if (this.editingSection) {
      this.editingSection.configJson = JSON.stringify({ filter: this.carouselFilter, limit: 8 });
    }
  }

  editSection(s: HomeSection) { this.editingSection = { ...s }; }

  saveSection() {
    if (!this.editingSection) return;
    const req = this.editingSection.id
      ? this.http.put(`/api/v1/admin/cms/home-sections/${this.editingSection.id}`, this.editingSection)
      : this.http.post('/api/v1/admin/cms/home-sections', this.editingSection);
    req.subscribe(() => { this.editingSection = null; this.load(); });
  }

  togglePublish(s: HomeSection) {
    this.http.put(`/api/v1/admin/cms/home-sections/${s.id}`, { isPublished: !s.isPublished }).subscribe(() => this.load());
  }

  deleteSection(id: number) {
    this.http.delete(`/api/v1/admin/cms/home-sections/${id}`).subscribe(() => this.load());
  }

  openNewBanner(sectionId: number) {
    this.editingBanner = { sectionId, title: '', subtitle: '', badgeText: '', ctaText: 'Shop Now', ctaUrl: '/shop', sortOrder: 1, isActive: true };
    this.showMediaPicker = false;
  }

  onPickBannerMedia(m: MediaFile) {
    if (this.editingBanner) {
      this.editingBanner.desktopMediaId = m.id;
      this.showMediaPicker = false;
    }
  }

  saveBanner() {
    if (!this.editingBanner) return;
    this.http.post('/api/v1/admin/cms/banners', this.editingBanner).subscribe(() => {
      this.editingBanner = null;
      this.load();
    });
  }

  deleteBanner(id: number) {
    this.http.delete(`/api/v1/admin/cms/banners/${id}`).subscribe(() => this.load());
  }
}
