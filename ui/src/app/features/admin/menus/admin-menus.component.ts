import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ApiResponse, NavItem } from '../../../core/models/models';
import { StorefrontService } from '../../../core/services/storefront.service';
import { AlertService } from '../../../core/services/alert.service';

interface NavMenu { id: number; code: string; name: string; location: string; isActive: boolean; }

@Component({
  selector: 'kk-admin-menus',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h1 class="kk-serif kk-adm-title">Menus &amp; Navigation</h1>

    <div class="kk-menu-tabs">
      @for (m of menus(); track m.id) {
        <button [class.active]="selectedMenu()?.id === m.id" (click)="selectMenu(m)">
          {{ m.name }} ({{ m.location }})
        </button>
      }
    </div>

    @if (selectedMenu(); as menu) {
      <div class="kk-menu-panel">
        <div class="kk-add-bar">
          <select class="kk-select" [(ngModel)]="newParentId" style="max-width:200px">
            <option [ngValue]="null">Top-Level Menu</option>
            @for (it of items(); track it.id) {
              <option [ngValue]="it.id">Submenu of: {{ it.label }}</option>
            }
          </select>
          <select class="kk-select" (ngModelChange)="quickPickCategory($event)" [ngModel]="null" style="max-width:220px">
            <option [ngValue]="null">Quick-fill from Category...</option>
            @for (opt of filteredQuickCategories(); track opt.cat.id) {
              <option [ngValue]="opt.cat">{{ opt.label }}</option>
            }
          </select>
          <input type="text" class="kk-input" [(ngModel)]="newLabel" placeholder="Label (e.g. Laptops)" />
          <input type="text" class="kk-input" [(ngModel)]="newUrl" placeholder="URL (e.g. /shop/laptops)" />
          <input type="text" class="kk-input" [(ngModel)]="newBadge" placeholder="Badge (NEW/HOT)" style="max-width:120px" />
          <input type="number" class="kk-input" [(ngModel)]="newOrder" placeholder="Order" style="max-width:85px" />
          <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="addItem(menu.id)">+ Add Link</button>
        </div>

        <div class="kk-nav-tree">
          @for (item of items(); track item.id) {
            <div class="kk-nav-row">
              @if (editingId === item.id) {
                <div class="kk-edit-inline">
                  <input class="kk-input" [(ngModel)]="editLabel" placeholder="Label" />
                  <input class="kk-input" [(ngModel)]="editUrl" placeholder="URL" />
                  <input class="kk-input" [(ngModel)]="editBadge" placeholder="Badge" style="max-width:100px" />
                  <input type="number" class="kk-input" [(ngModel)]="editOrder" style="max-width:80px" />
                  <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="saveEdit(item.id)">Save</button>
                  <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="editingId = null">Cancel</button>
                </div>
              } @else {
                <div>
                  <strong>{{ item.label }}</strong>
                  @if (item.badgeText) { <span class="kk-badge" style="margin-left:6px">{{ item.badgeText }}</span> }
                  <span class="kk-muted"> → {{ item.url }} (Order {{ item.sortOrder }})</span>
                </div>
                <div class="kk-row-btns">
                  <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="startEdit(item)">Edit</button>
                  <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="deleteItem(item.id)">Delete</button>
                </div>
              }
            </div>
            @for (child of item.children; track child.id) {
              <div class="kk-nav-row kk-nav-child">
                @if (editingId === child.id) {
                  <div class="kk-edit-inline">
                    <input class="kk-input" [(ngModel)]="editLabel" />
                    <input class="kk-input" [(ngModel)]="editUrl" />
                    <input type="number" class="kk-input" [(ngModel)]="editOrder" style="max-width:80px" />
                    <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="saveEdit(child.id)">Save</button>
                    <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="editingId = null">Cancel</button>
                  </div>
                } @else {
                  <div>
                    — {{ child.label }} <span class="kk-muted">→ {{ child.url }} (Order {{ child.sortOrder }})</span>
                  </div>
                  <div class="kk-row-btns">
                    <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="startEdit(child)">Edit</button>
                    <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="deleteItem(child.id)">Delete</button>
                  </div>
                }
              </div>
            }
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .kk-adm-title { font-size: 32px; margin-bottom: 18px; }
    .kk-menu-tabs { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; button { padding: 8px 16px; border: 1px solid var(--kk-border); background: var(--kk-surface); border-radius: 6px; cursor: pointer; font-weight: 600; &.active { background: var(--kk-primary); color: #fff; border-color: var(--kk-primary); } } }
    .kk-menu-panel { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); padding: 20px; }
    .kk-add-bar { display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap; }
    .kk-nav-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 8px; border-bottom: 1px solid var(--kk-border); gap: 10px; }
    .kk-nav-child { padding-left: 28px; background: var(--kk-bg); }
    .kk-row-btns, .kk-edit-inline { display: flex; gap: 6px; align-items: center; flex: 1; justify-content: flex-end; }
    .kk-edit-inline { justify-content: flex-start; }
    .kk-muted { font-size: 12px; color: var(--kk-muted); }
  `]
})
export class AdminMenusComponent implements OnInit {
  private http = inject(HttpClient);
  store = inject(StorefrontService);
  private alert = inject(AlertService);

  menus = signal<NavMenu[]>([]);
  selectedMenu = signal<NavMenu | null>(null);
  items = signal<NavItem[]>([]);

  newParentId: number | null = null;
  newLabel = '';
  newUrl = '/shop';
  newBadge = '';
  newOrder = 1;
  menuError = '';

  editingId: number | null = null;
  editLabel = '';
  editUrl = '';
  editBadge = '';
  editOrder = 1;

  ngOnInit() {
    this.http.get<ApiResponse<NavMenu[]>>('/api/v1/admin/cms/menus').subscribe(res => {
      const list = res.data || [];
      this.menus.set(list);
      if (list.length > 0) this.selectMenu(list[0]);
    });
  }

  selectMenu(m: NavMenu) {
    this.selectedMenu.set(m);
    this.http.get<ApiResponse<NavItem[]>>(`/api/v1/admin/cms/menus/${m.id}/items`)
      .subscribe(res => this.items.set(res.data || []));
  }

  quickPickCategory(cat: any) {
    if (!cat) return;
    this.newLabel = cat.name;
    this.newUrl = `/shop/${cat.slug}`;
  }

  filteredQuickCategories() {
    const cats = this.store.categories();
    if (this.newParentId) {
      const parentItem = this.items().find(i => i.id === this.newParentId);
      if (parentItem) {
        const matchedParent = cats.find(c =>
          c.name.toLowerCase() === parentItem.label.toLowerCase() ||
          parentItem.url.endsWith('/' + c.slug)
        );
        if (matchedParent && matchedParent.children.length > 0) {
          return matchedParent.children.map(sub => ({ cat: sub, label: `↳ ${matchedParent.name} / ${sub.name}` }));
        }
      }
    }
    const out: { cat: any; label: string }[] = [];
    for (const c of cats) {
      if (!this.newParentId) {
        out.push({ cat: c, label: c.name });
      }
      for (const sub of c.children) {
        out.push({ cat: sub, label: `↳ ${c.name} / ${sub.name}` });
      }
    }
    return out;
  }

  addItem(menuId: number) {
    const label = this.newLabel.trim();
    const url = this.newUrl.trim();
    if (!label) {
      this.alert.warning('Label required', 'Please enter a menu label.');
      return;
    }

    const siblings = this.newParentId
      ? (this.items().find(i => i.id === this.newParentId)?.children || [])
      : this.items();
    const duplicate = siblings.some(s =>
      s.label.toLowerCase() === label.toLowerCase() || s.url.toLowerCase() === url.toLowerCase()
    );
    if (duplicate) {
      this.alert.warning('Already Exists', `"${label}" is already added in this menu.`);
      return;
    }

    this.http.post('/api/v1/admin/cms/nav-items', {
      menuId,
      parentId: this.newParentId,
      label,
      url,
      badgeText: this.newBadge || null,
      sortOrder: this.newOrder,
      itemType: 'LINK',
      isActive: true
    }).subscribe(() => {
      this.newLabel = '';
      this.newUrl = '/shop';
      this.newBadge = '';
      this.newParentId = null;
      this.selectMenu(this.selectedMenu()!);
      this.store.loadBootstrap().subscribe();
      this.alert.success('Menu Added', `"${label}" has been added.`);
    });
  }

  startEdit(item: NavItem) {
    this.editingId = item.id;
    this.editLabel = item.label;
    this.editUrl = item.url;
    this.editBadge = item.badgeText || '';
    this.editOrder = item.sortOrder;
  }

  saveEdit(id: number) {
    this.http.put(`/api/v1/admin/cms/nav-items/${id}`, {
      label: this.editLabel,
      url: this.editUrl,
      badgeText: this.editBadge,
      sortOrder: this.editOrder
    }).subscribe(() => {
      this.editingId = null;
      this.selectMenu(this.selectedMenu()!);
      this.store.loadBootstrap().subscribe();
    });
  }

  async deleteItem(id: number) {
    if (!(await this.alert.confirm('Delete menu item?', 'This will remove the item and any submenus under it.'))) return;
    this.http.delete(`/api/v1/admin/cms/nav-items/${id}`).subscribe(() => {
      this.selectMenu(this.selectedMenu()!);
      this.store.loadBootstrap().subscribe();
      this.alert.success('Deleted', 'Menu item removed.');
    });
  }
}
