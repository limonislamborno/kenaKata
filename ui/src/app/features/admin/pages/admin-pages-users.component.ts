import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ApiResponse, CmsPage } from '../../../core/models/models';

@Component({
  selector: 'kk-admin-pages-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="kk-head-row">
      <h1 class="kk-serif">{{ mode === 'users' ? 'Users & Roles' : 'CMS Pages' }}</h1>
      @if (mode === 'pages') {
        <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="editingPage = { title: '', slug: '', contentHtml: '', isPublished: true }">+ New Page</button>
      }
    </div>

    @if (mode === 'pages') {
      <div class="kk-table-card">
        <table>
          <thead><tr><th>Title</th><th>Slug</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            @for (p of pages(); track p.id) {
              <tr>
                <td><strong>{{ p.title }}</strong></td><td>/page/{{ p.slug }}</td><td>{{ p.isPublished ? 'Published' : 'Draft' }}</td>
                <td class="kk-td-actions">
                  <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="editingPage = { ...p }">Edit</button>
                  <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="deletePage(p.id!)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (editingPage) {
        <div class="kk-modal-backdrop" (click)="editingPage = null">
          <div class="kk-modal" (click)="$event.stopPropagation()">
            <h3 class="kk-serif">{{ editingPage.id ? 'Edit CMS Page' : 'New CMS Page' }}</h3>
            <form (ngSubmit)="savePage()" class="kk-form-col">
              <label>Title</label><input class="kk-input" [(ngModel)]="editingPage.title" name="pTitle" required />
              <label>Slug</label><input class="kk-input" [(ngModel)]="editingPage.slug" name="pSlug" required />
              <label>Content HTML</label><textarea class="kk-textarea" [(ngModel)]="editingPage.contentHtml" name="pHtml" rows="8"></textarea>
              <div class="kk-modal-actions">
                <button type="button" class="kk-btn kk-btn-outline" (click)="editingPage = null">Cancel</button>
                <button type="submit" class="kk-btn kk-btn-primary">Save Page</button>
              </div>
            </form>
          </div>
        </div>
      }
    } @else {
      <div class="kk-table-card">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Roles</th><th>Status</th></tr></thead>
          <tbody>
            @for (u of users(); track u.id) {
              <tr>
                <td><strong>{{ u.fullName }}</strong></td><td>{{ u.email }}</td><td>{{ u.roles.join(', ') }}</td>
                <td>
                  <select class="kk-select" [(ngModel)]="u.status" (ngModelChange)="updateUserStatus(u)">
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="INACTIVE">INACTIVE</option>
                    <option value="SUSPENDED">SUSPENDED</option>
                  </select>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: [`
    .kk-head-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; h1 { font-size: 32px; } }
    .kk-table-card { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); overflow-x: auto; table { width: 100%; border-collapse: collapse; th, td { padding: 12px 14px; text-align: left; border-bottom: 1px solid var(--kk-border); font-size: 13px; } th { background: var(--kk-bg); font-size: 11px; text-transform: uppercase; } } }
    .kk-td-actions { display: flex; gap: 6px; }
    .kk-modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 120; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .kk-modal { background: var(--kk-surface); border-radius: var(--kk-radius); width: min(720px, 100%); max-height: 88vh; overflow-y: auto; padding: 24px; }
    .kk-form-col { display: flex; flex-direction: column; gap: 10px; margin-top: 14px; label { font-size: 12px; font-weight: 600; } }
    .kk-modal-actions { display: flex; justify-content: flex-end; gap: 10px; }
  `]
})
export class AdminPagesUsersComponent implements OnInit {
  private http = inject(HttpClient);
  mode: 'pages' | 'users' = window.location.pathname.includes('/admin/users') ? 'users' : 'pages';
  pages = signal<CmsPage[]>([]);
  users = signal<any[]>([]);
  editingPage: CmsPage | null = null;

  ngOnInit() { this.load(); }

  load() {
    if (this.mode === 'pages') {
      this.http.get<ApiResponse<CmsPage[]>>('/api/v1/admin/cms/pages').subscribe(r => this.pages.set(r.data || []));
    } else {
      this.http.get<ApiResponse<any[]>>('/api/v1/admin/users').subscribe(r => this.users.set(r.data || []));
    }
  }

  savePage() {
    if (!this.editingPage) return;
    this.http.post('/api/v1/admin/cms/pages', this.editingPage).subscribe(() => { this.editingPage = null; this.load(); });
  }

  deletePage(id: number) { this.http.delete(`/api/v1/admin/cms/pages/${id}`).subscribe(() => this.load()); }

  updateUserStatus(u: any) { this.http.patch(`/api/v1/admin/users/${u.id}`, { status: u.status }).subscribe(); }
}
