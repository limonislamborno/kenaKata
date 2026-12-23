import { Component, EventEmitter, Input, OnInit, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ApiResponse, MediaFile, PageResult } from '../../../core/models/models';

@Component({
  selector: 'kk-media-library',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="kk-media-wrap">
      <div class="kk-media-hint">
        Upload images into folders below, then pick them in Theme Settings, Homepage Builder, Categories, or Products.
      </div>
      <div class="kk-media-toolbar">
        <div class="kk-media-filters">
          <select class="kk-select" [(ngModel)]="folder" (ngModelChange)="load()">
            <option value="all">All Folders</option>
            <option value="branding">Branding (Logo &amp; Favicon)</option>
            <option value="banners">Banners (Hero Slider &amp; Promos)</option>
            <option value="categories">Categories (Department Photos)</option>
            <option value="products">Products (Product Gallery)</option>
            <option value="general">General (Other Images)</option>
          </select>
          <input type="text" class="kk-input" [(ngModel)]="search" (keyup.enter)="load()" placeholder="Search filename or alt..." />
          <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="load()">Search</button>
        </div>

        <label class="kk-btn kk-btn-primary kk-btn-sm kk-upload-label">
          + Upload Media
          <input type="file" (change)="onUpload($event)" hidden accept="image/*" multiple />
        </label>
      </div>

      <div class="kk-media-grid">
        @for (m of files(); track m.id) {
          <div class="kk-media-card">
            <div class="kk-media-thumb" (click)="pickerMode ? selectFile.emit(m) : null">
              <img [src]="m.publicUrl" [alt]="m.altText || m.originalName" />
            </div>
            <div class="kk-media-meta">
              <div class="kk-media-name" [title]="m.originalName">{{ m.originalName }}</div>
              <div class="kk-media-sub">{{ m.folder }} · {{ (m.fileSize / 1024) | number:'1.0-0' }} KB</div>
            </div>
            <div class="kk-media-actions">
              @if (pickerMode) {
                <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="selectFile.emit(m)">Select</button>
              } @else {
                <label class="kk-btn kk-btn-outline kk-btn-sm kk-upload-label">
                  Replace
                  <input type="file" (change)="onReplace(m.id, $event)" hidden accept="image/*" />
                </label>
                <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="deleteFile(m.id)">Delete</button>
              }
            </div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .kk-media-hint { font-size: 13px; color: var(--kk-muted); background: var(--kk-bg); border: 1px solid var(--kk-border); padding: 10px 14px; margin-bottom: 14px; }
    .kk-media-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; }
    .kk-media-filters { display: flex; gap: 8px; align-items: center; select { width: 150px; } input { width: 220px; } }
    .kk-upload-label { cursor: pointer; }
    .kk-media-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 16px; }
    .kk-media-card { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); overflow: hidden; display: flex; flex-direction: column; }
    .kk-media-thumb { aspect-ratio: 1; background: #F4EFE9; overflow: hidden; cursor: pointer; img { width: 100%; height: 100%; object-fit: cover; } }
    .kk-media-meta { padding: 10px; flex: 1; }
    .kk-media-name { font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .kk-media-sub { font-size: 11px; color: var(--kk-muted); }
    .kk-media-actions { display: flex; gap: 6px; padding: 0 10px 10px; }
  `]
})
export class AdminMediaLibraryComponent implements OnInit {
  @Input() pickerMode = false;
  @Output() selectFile = new EventEmitter<MediaFile>();

  private http = inject(HttpClient);
  files = signal<MediaFile[]>([]);
  folder = 'all';
  search = '';

  ngOnInit() {
    this.load();
  }

  load() {
    const params: Record<string, string> = {};
    if (this.folder && this.folder !== 'all') params['folder'] = this.folder;
    if (this.search.trim()) params['search'] = this.search.trim();
    this.http.get<ApiResponse<PageResult<MediaFile>>>('/api/v1/admin/media', { params })
      .subscribe(res => this.files.set(res.data?.content || []));
  }

  onUpload(ev: Event) {
    const input = ev.target as HTMLInputElement;
    const fileList = input.files;
    if (!fileList || fileList.length === 0) return;
    const targetFolder = this.folder === 'all' ? 'general' : this.folder;
    Array.from(fileList).forEach(file => {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', targetFolder);
      this.http.post<ApiResponse<MediaFile>>('/api/v1/admin/media/upload', fd).subscribe(() => {
        this.load();
      });
    });
    input.value = '';
  }

  onReplace(id: number, ev: Event) {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    this.http.put<ApiResponse<MediaFile>>(`/api/v1/admin/media/${id}/replace`, fd).subscribe(() => {
      input.value = '';
      this.load();
    });
  }

  deleteFile(id: number) {
    this.http.delete(`/api/v1/admin/media/${id}`).subscribe(() => this.load());
  }
}
