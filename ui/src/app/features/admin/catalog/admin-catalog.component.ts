import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ApiResponse, Brand, Category, MediaFile, PageResult, ProductDetail, ProductSummary } from '../../../core/models/models';
import { AlertService } from '../../../core/services/alert.service';

interface GalleryDraft {
  mediaId: number;
  url: string;
  isPrimary: boolean;
}

interface VariantDraft {
  sku: string;
  sizeLabel: string;
  colorName: string;
  colorHex: string;
  stockQty: number;
}

interface AttributeDraft {
  attrName: string;
  attrValue: string;
}

@Component({
  selector: 'kk-admin-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="kk-head-row">
      <h1 class="kk-serif">Catalog Management</h1>
      <div class="kk-tabs-inline">
        <button [class.active]="tab() === 'products'" (click)="tab.set('products')">Products</button>
        <button [class.active]="tab() === 'categories'" (click)="tab.set('categories')">Categories</button>
        <button [class.active]="tab() === 'brands'" (click)="tab.set('brands')">Brands</button>
      </div>
    </div>

    @if (tab() === 'products') {
      <div class="kk-bar"><button class="kk-btn kk-btn-primary kk-btn-sm" (click)="openNewProduct()">+ New Product</button></div>
      <div class="kk-table-card">
        <table>
          <thead><tr><th>SKU</th><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            @for (p of products(); track p.id) {
              <tr>
                <td>{{ p.sku }}</td>
                <td><strong>{{ p.name }}</strong></td>
                <td>{{ p.categoryName }}</td>
                <td>{{ p.basePrice | number:'1.0-0' }}</td>
                <td>{{ p.totalStock }}</td>
                <td>{{ p.isPublished ? 'Published' : 'Draft' }}</td>
                <td class="kk-td-actions">
                  <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="editProduct(p.id)">Edit</button>
                  <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="toggleProductPublish(p)">{{ p.isPublished ? 'Unpublish' : 'Publish' }}</button>
                  <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="deleteProduct(p.id)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else if (tab() === 'categories') {
      <div class="kk-inline-form">
        <select class="kk-select" [(ngModel)]="newCatParentId" style="max-width:220px">
          <option [ngValue]="null">Top-Level Category</option>
          @for (c of categories(); track c.id) {
            @if (!c.parentId) { <option [ngValue]="c.id">Under: {{ c.name }}</option> }
          }
        </select>
        <input type="text" class="kk-input" [(ngModel)]="newCatName" placeholder="Category / Subcategory Name" />
        <input type="text" class="kk-input" [(ngModel)]="newCatSlug" placeholder="slug (optional)" />
        <label class="kk-btn kk-btn-outline kk-btn-sm" style="cursor:pointer">
          {{ newCatImageUrl ? 'Image Ready ✓' : '+ Category Image' }}
          <input type="file" accept="image/*" (change)="uploadNewCategoryImage($event)" hidden />
        </label>
        <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="createCategory()">+ Add Category</button>
      </div>
      <div class="kk-table-card">
        <table>
          <thead><tr><th>Image</th><th>Name</th><th>Parent</th><th>Slug</th><th>Featured</th><th>Actions</th></tr></thead>
          <tbody>
            @for (c of categories(); track c.id) {
              <tr>
                <td>
                  <div style="display:flex;align-items:center;gap:6px">
                    @if (c.imageUrl) { <img [src]="c.imageUrl" style="width:36px;height:44px;object-fit:cover;border-radius:3px" /> }
                    <label class="kk-link-btn" style="cursor:pointer">
                      {{ c.imageUrl ? 'Change' : 'Upload' }}
                      <input type="file" accept="image/*" (change)="updateCategoryImage(c, $event)" hidden />
                    </label>
                  </div>
                </td>
                <td><strong>{{ c.name }}</strong></td>
                <td>{{ getCategoryName(c.parentId) }}</td>
                <td>{{ c.slug }}</td>
                <td>{{ c.isFeatured ? 'Yes' : 'No' }}</td>
                <td><button class="kk-btn kk-btn-outline kk-btn-sm" (click)="deleteCategory(c.id)">Delete</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    } @else {
      <div class="kk-inline-form">
        <input type="text" class="kk-input" [(ngModel)]="newBrandName" placeholder="Brand Name" />
        <button class="kk-btn kk-btn-primary kk-btn-sm" (click)="createBrand()">+ Add Brand</button>
      </div>
      <div class="kk-table-card">
        <table>
          <thead><tr><th>Name</th><th>Slug</th><th>Actions</th></tr></thead>
          <tbody>
            @for (b of brands(); track b.id) {
              <tr>
                <td>{{ b.name }}</td><td>{{ b.slug }}</td>
                <td><button class="kk-btn kk-btn-outline kk-btn-sm" (click)="deleteBrand(b.id)">Delete</button></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }

    @if (creatingProduct) {
      <div class="kk-modal-backdrop" (click)="creatingProduct = null">
        <div class="kk-modal" (click)="$event.stopPropagation()">
          <h3 class="kk-serif">{{ creatingProduct.id ? 'Edit Product' : 'Create Product' }}</h3>
          <form (ngSubmit)="saveProduct()" class="kk-form-grid">
            <div><label>SKU *</label><input class="kk-input" [(ngModel)]="creatingProduct.sku" name="sku" required /></div>
            <div><label>Name *</label><input class="kk-input" [(ngModel)]="creatingProduct.name" name="name" required /></div>

            <div class="kk-full">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                <label style="margin:0">Category / Subcategory *</label>
                <button type="button" class="kk-link-btn" (click)="quickSubOpen = !quickSubOpen">
                  {{ quickSubOpen ? 'Close' : '+ Quick Add Subcategory' }}
                </button>
              </div>
              <select class="kk-select" [(ngModel)]="creatingProduct.categoryId" name="categoryId" required>
                @for (opt of hierarchicalCategories(); track opt.id) {
                  <option [ngValue]="opt.id">{{ opt.label }}</option>
                }
              </select>

              @if (quickSubOpen) {
                <div class="kk-quick-sub">
                  <select class="kk-select" [(ngModel)]="quickSubParentId" name="qsParent">
                    @for (c of categories(); track c.id) {
                      @if (!c.parentId) { <option [ngValue]="c.id">Parent: {{ c.name }}</option> }
                    }
                  </select>
                  <input class="kk-input" [(ngModel)]="quickSubName" name="qsName" placeholder="e.g. Lungi, Pant, Serum" />
                  <button type="button" class="kk-btn kk-btn-dark kk-btn-sm" (click)="createQuickSubcategory()">Create &amp; Select</button>
                </div>
              }
            </div>

            <div>
              <label>Brand</label>
              <select class="kk-select" [(ngModel)]="creatingProduct.brandId" name="brandId">
                <option [ngValue]="null">None</option>
                @for (b of brands(); track b.id) { <option [ngValue]="b.id">{{ b.name }}</option> }
              </select>
            </div>
            <div><label>Badge Text</label><input class="kk-input" [(ngModel)]="creatingProduct.badgeText" name="badge" placeholder="NEW / ARTISAN" /></div>
            <div><label>Base Price *</label><input type="number" class="kk-input" [(ngModel)]="creatingProduct.basePrice" name="basePrice" required /></div>
            <div><label>Compare At Price</label><input type="number" class="kk-input" [(ngModel)]="creatingProduct.compareAtPrice" name="compareAtPrice" /></div>
            <div class="kk-full"><label>Short Description</label><input class="kk-input" [(ngModel)]="creatingProduct.shortDescription" name="shortDesc" /></div>

            <div class="kk-full">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:8px">
                <label style="margin:0">Product Images ({{ galleryDraft.length }})</label>
                <label class="kk-btn kk-btn-primary kk-btn-sm" style="cursor:pointer">
                  + Upload Images
                  <input type="file" multiple accept="image/*" (change)="uploadProductImagesDirectly($event)" hidden />
                </label>
              </div>
              <div class="kk-gallery-draft">
                @for (img of galleryDraft; track img.mediaId; let i = $index) {
                  <div class="kk-gal-chip" [class.primary]="img.isPrimary">
                    <img [src]="img.url" alt="preview" />
                    <div class="kk-gal-btns">
                      <button type="button" (click)="setPrimaryImage(i)" title="Primary">{{ img.isPrimary ? '★ Primary' : 'Set Primary' }}</button>
                      <button type="button" (click)="removeGalleryImage(i)">✕</button>
                    </div>
                  </div>
                }
              </div>
            </div>

            <div class="kk-full">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                <label style="margin:0">Variants (Sizes / Colors / Stock)</label>
                <button type="button" class="kk-btn kk-btn-outline kk-btn-sm" (click)="addVariantRow()">+ Add Variant</button>
              </div>
              @for (v of variantDraft; track $index; let i = $index) {
                <div class="kk-var-row">
                  <input class="kk-input" [(ngModel)]="v.sku" [name]="'vsku' + i" placeholder="Variant SKU" required />
                  <input class="kk-input" [(ngModel)]="v.sizeLabel" [name]="'vsize' + i" placeholder="Size / Option (M, 100ml, 256GB)" />
                  <input class="kk-input" [(ngModel)]="v.colorName" [name]="'vcol' + i" placeholder="Color / Finish" />
                  <input type="color" [(ngModel)]="v.colorHex" [name]="'vhex' + i" title="Color Hex" />
                  <input type="number" class="kk-input" [(ngModel)]="v.stockQty" [name]="'vstk' + i" placeholder="Stock" style="max-width:90px" />
                  <button type="button" class="kk-btn kk-btn-outline kk-btn-sm" (click)="removeVariantRow(i)" [disabled]="variantDraft.length <= 1">✕</button>
                </div>
              }
            </div>

            <div class="kk-full">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;flex-wrap:wrap;gap:6px">
                <label style="margin:0">Product Specifications / Attributes</label>
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <button type="button" class="kk-btn kk-btn-outline kk-btn-sm" (click)="applySpecPreset('dress')">+ Dress</button>
                  <button type="button" class="kk-btn kk-btn-outline kk-btn-sm" (click)="applySpecPreset('skincare')">+ Skin Care</button>
                  <button type="button" class="kk-btn kk-btn-outline kk-btn-sm" (click)="applySpecPreset('electronics')">+ Electronics</button>
                  <button type="button" class="kk-btn kk-btn-outline kk-btn-sm" (click)="addAttributeRow()">+ Custom Field</button>
                </div>
              </div>
              @for (a of attributeDraft; track $index; let i = $index) {
                <div class="kk-var-row">
                  <input class="kk-input" [(ngModel)]="a.attrName" [name]="'aname' + i" placeholder="Attribute (e.g. Fabric, Volume, Warranty)" />
                  <input class="kk-input" [(ngModel)]="a.attrValue" [name]="'aval' + i" placeholder="Value (e.g. Cotton, 100ml, 1 Year)" />
                  <button type="button" class="kk-btn kk-btn-outline kk-btn-sm" (click)="attributeDraft.splice(i, 1)">✕</button>
                </div>
              }
            </div>

            <div class="kk-full kk-modal-actions">
              <button type="button" class="kk-btn kk-btn-outline" (click)="creatingProduct = null">Cancel</button>
              <button type="submit" class="kk-btn kk-btn-primary">{{ creatingProduct.id ? 'Update Product' : 'Create Product' }}</button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    .kk-head-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; h1 { font-size: 32px; } }
    .kk-tabs-inline { display: flex; gap: 8px; button { padding: 8px 16px; border: 1px solid var(--kk-border); background: var(--kk-surface); border-radius: 6px; cursor: pointer; font-weight: 600; &.active { background: var(--kk-primary); color: #fff; border-color: var(--kk-primary); } } }
    .kk-bar, .kk-inline-form { display: flex; gap: 10px; margin-bottom: 16px; flex-wrap: wrap; }
    .kk-table-card { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); overflow-x: auto; table { width: 100%; border-collapse: collapse; th, td { padding: 12px 14px; text-align: left; border-bottom: 1px solid var(--kk-border); font-size: 13px; } th { background: var(--kk-bg); font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; } } }
    .kk-td-actions { display: flex; gap: 6px; }
    .kk-modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 120; display: flex; align-items: center; justify-content: center; padding: 20px; }
    .kk-modal { background: var(--kk-surface); border-radius: var(--kk-radius); width: min(880px, 100%); max-height: 90vh; overflow-y: auto; padding: 24px; }
    .kk-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-top: 14px; label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 4px; } .kk-full { grid-column: 1 / -1; } }
    .kk-link-btn { background: none; border: none; color: var(--kk-primary); font-size: 12px; font-weight: 700; cursor: pointer; text-decoration: underline; }
    .kk-quick-sub { display: flex; gap: 8px; margin-top: 8px; padding: 10px; background: var(--kk-bg); border: 1px solid var(--kk-border); }
    .kk-gallery-draft { display: flex; flex-wrap: wrap; gap: 10px; }
    .kk-gal-chip { width: 110px; border: 1px solid var(--kk-border); padding: 4px; background: var(--kk-bg); &.primary { border-color: var(--kk-primary); border-width: 2px; } img { width: 100%; height: 100px; object-fit: cover; } }
    .kk-gal-btns { display: flex; justify-content: space-between; margin-top: 4px; button { font-size: 10px; border: none; background: none; cursor: pointer; color: var(--kk-text); padding: 2px; } }
    .kk-var-row { display: flex; gap: 8px; align-items: center; margin-bottom: 6px; input[type="color"] { width: 40px; height: 34px; border: none; padding: 0; background: none; } }
    .kk-modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 8px; }
  `]
})
export class AdminCatalogComponent implements OnInit {
  private http = inject(HttpClient);
  private alert = inject(AlertService);
  tab = signal<'products' | 'categories' | 'brands'>('products');
  products = signal<ProductSummary[]>([]);
  categories = signal<Category[]>([]);
  brands = signal<Brand[]>([]);
  creatingProduct: any = null;
  galleryDraft: GalleryDraft[] = [];
  variantDraft: VariantDraft[] = [];
  attributeDraft: AttributeDraft[] = [];
  showPicker = false;

  quickSubOpen = false;
  quickSubParentId: number | null = null;
  quickSubName = '';

  newCatParentId: number | null = null;
  newCatName = '';
  newCatSlug = '';
  newCatImageMediaId: number | null = null;
  newCatImageUrl = '';
  newBrandName = '';

  ngOnInit() { this.loadAll(); }

  loadAll() {
    this.http.get<ApiResponse<PageResult<ProductSummary>>>('/api/v1/admin/catalog/products').subscribe(r => this.products.set(r.data?.content || []));
    this.http.get<ApiResponse<Category[]>>('/api/v1/admin/catalog/categories').subscribe(r => {
      const list = r.data || [];
      this.categories.set(list);
      if (!this.quickSubParentId) {
        this.quickSubParentId = list.find(c => !c.parentId)?.id || null;
      }
    });
    this.http.get<ApiResponse<Brand[]>>('/api/v1/admin/catalog/brands').subscribe(r => this.brands.set(r.data || []));
  }

  hierarchicalCategories() {
    const all = this.categories();
    const out: { id: number; label: string }[] = [];
    for (const parent of all.filter(c => !c.parentId)) {
      out.push({ id: parent.id, label: parent.name });
      for (const child of all.filter(c => c.parentId === parent.id)) {
        out.push({ id: child.id, label: `  ↳ ${parent.name} / ${child.name}` });
      }
    }
    return out;
  }

  openNewProduct() {
    const sku = 'KK-' + Math.floor(1000 + Math.random() * 9000);
    this.creatingProduct = {
      sku,
      name: '',
      categoryId: this.categories()[0]?.id,
      brandId: null,
      basePrice: 2500,
      compareAtPrice: null,
      badgeText: 'NEW',
      shortDescription: ''
    };
    this.galleryDraft = [];
    this.variantDraft = [{ sku: sku + '-1', sizeLabel: 'Standard', colorName: '', colorHex: '', stockQty: 15 }];
    this.attributeDraft = [];
    this.showPicker = false;
    this.quickSubOpen = false;
  }

  editProduct(id: number) {
    this.http.get<ApiResponse<ProductDetail>>(`/api/v1/admin/catalog/products/${id}`).subscribe(res => {
      const p = res.data;
      this.creatingProduct = {
        id: p.id,
        sku: p.sku,
        name: p.name,
        categoryId: p.categoryId,
        brandId: p.brandId,
        basePrice: p.basePrice,
        compareAtPrice: p.compareAtPrice,
        badgeText: p.badgeText,
        shortDescription: p.shortDescription
      };
      this.galleryDraft = (p.images || []).map(i => ({ mediaId: i.mediaId, url: i.url || '', isPrimary: !!i.isPrimary }));
      this.variantDraft = (p.variants || []).map(v => ({
        sku: v.sku,
        sizeLabel: v.sizeLabel || '',
        colorName: v.colorName || '',
        colorHex: v.colorHex || '#111111',
        stockQty: v.stockQty
      }));
      if (this.variantDraft.length === 0) {
        this.variantDraft = [{ sku: p.sku + '-1', sizeLabel: 'Free Size', colorName: '', colorHex: '#111111', stockQty: 10 }];
      }
      this.attributeDraft = (p.attributes || []).map(a => ({ attrName: a.attrName, attrValue: a.attrValue }));
      this.showPicker = false;
    });
  }

  createQuickSubcategory() {
    if (!this.quickSubName.trim() || !this.quickSubParentId) return;
    this.http.post<ApiResponse<Category>>('/api/v1/admin/catalog/categories', {
      parentId: this.quickSubParentId,
      name: this.quickSubName.trim(),
      isFeatured: false,
      isActive: true
    }).subscribe(res => {
      this.quickSubName = '';
      this.quickSubOpen = false;
      this.loadAll();
      if (res.data?.id && this.creatingProduct) {
        this.creatingProduct.categoryId = res.data.id;
      }
    });
  }

  onPickProductMedia(m: MediaFile) {
    if (this.galleryDraft.some(g => g.mediaId === m.id)) return;
    this.galleryDraft.push({
      mediaId: m.id,
      url: m.publicUrl,
      isPrimary: this.galleryDraft.length === 0
    });
  }

  uploadProductImagesDirectly(ev: Event) {
    const input = ev.target as HTMLInputElement;
    const files = input.files;
    if (!files || files.length === 0) return;
    Array.from(files).forEach(file => {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'products');
      this.http.post<ApiResponse<MediaFile>>('/api/v1/admin/media/upload', fd).subscribe(res => {
        if (res.data) this.onPickProductMedia(res.data);
      });
    });
    input.value = '';
  }

  setPrimaryImage(idx: number) {
    this.galleryDraft.forEach((g, i) => g.isPrimary = i === idx);
  }

  removeGalleryImage(idx: number) {
    this.galleryDraft.splice(idx, 1);
    if (this.galleryDraft.length > 0 && !this.galleryDraft.some(g => g.isPrimary)) {
      this.galleryDraft[0].isPrimary = true;
    }
  }

  addVariantRow() {
    const idx = this.variantDraft.length + 1;
    this.variantDraft.push({
      sku: (this.creatingProduct?.sku || 'KK') + '-' + idx,
      sizeLabel: 'M',
      colorName: '',
      colorHex: '#111111',
      stockQty: 10
    });
  }

  removeVariantRow(idx: number) {
    if (this.variantDraft.length > 1) this.variantDraft.splice(idx, 1);
  }

  addAttributeRow() {
    this.attributeDraft.push({ attrName: '', attrValue: '' });
  }

  applySpecPreset(type: 'dress' | 'skincare' | 'electronics') {
    const presets: Record<string, string[]> = {
      dress: ['Fabric', 'Fit', 'Pattern', 'Wash Care'],
      skincare: ['Skin Type', 'Volume / Net Weight', 'Key Ingredients', 'Shelf Life'],
      electronics: ['Model', 'Warranty', 'Specifications', 'In The Box']
    };
    for (const key of presets[type]) {
      if (!this.attributeDraft.some(a => a.attrName.toLowerCase() === key.toLowerCase())) {
        this.attributeDraft.push({ attrName: key, attrValue: '' });
      }
    }
  }

  saveProduct() {
    const p = this.creatingProduct;
    if (!p?.name?.trim() || !p?.sku?.trim() || !p?.categoryId || p?.basePrice == null) {
      this.alert.warning('Required Fields Missing', 'Please enter Product Name, SKU, Category, and Base Price.');
      return;
    }
    const payload = {
      sku: p.sku.trim(),
      name: p.name.trim(),
      categoryId: p.categoryId,
      brandId: p.brandId,
      basePrice: p.basePrice,
      compareAtPrice: p.compareAtPrice,
      badgeText: p.badgeText,
      shortDescription: p.shortDescription,
      isFeatured: true,
      isNewArrival: true,
      isPublished: true,
      variants: this.variantDraft.map((v, idx) => ({
        ...v,
        colorName: v.colorName?.trim() || null,
        colorHex: v.colorName?.trim() ? (v.colorHex || '#111111') : null,
        isActive: true,
        sortOrder: idx
      })),
      images: this.galleryDraft.map((g, idx) => ({ mediaId: g.mediaId, isPrimary: g.isPrimary, sortOrder: idx })),
      attributes: this.attributeDraft
        .filter(a => a.attrName.trim() && a.attrValue.trim())
        .map((a, idx) => ({ attrName: a.attrName.trim(), attrValue: a.attrValue.trim(), sortOrder: idx }))
    };
    const req = p.id
      ? this.http.put(`/api/v1/admin/catalog/products/${p.id}`, payload)
      : this.http.post('/api/v1/admin/catalog/products', payload);
    req.subscribe(() => {
      this.creatingProduct = null;
      this.loadAll();
    });
  }

  toggleProductPublish(p: ProductSummary) {
    this.http.patch(`/api/v1/admin/catalog/products/${p.id}/publish`, { isPublished: !p.isPublished }).subscribe(() => this.loadAll());
  }

  deleteProduct(id: number) { this.http.delete(`/api/v1/admin/catalog/products/${id}`).subscribe(() => this.loadAll()); }

  getCategoryName(parentId?: number) {
    if (!parentId) return '— (Top Level)';
    return this.categories().find(c => c.id === parentId)?.name || '—';
  }

  uploadNewCategoryImage(ev: Event) {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'categories');
    this.http.post<ApiResponse<MediaFile>>('/api/v1/admin/media/upload', fd).subscribe(res => {
      if (res.data) {
        this.newCatImageMediaId = res.data.id;
        this.newCatImageUrl = res.data.publicUrl;
      }
    });
    input.value = '';
  }

  updateCategoryImage(c: Category, ev: Event) {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    fd.append('folder', 'categories');
    this.http.post<ApiResponse<MediaFile>>('/api/v1/admin/media/upload', fd).subscribe(res => {
      if (res.data) {
        this.http.put(`/api/v1/admin/catalog/categories/${c.id}`, {
          parentId: c.parentId,
          name: c.name,
          slug: c.slug,
          description: c.description,
          imageMediaId: res.data.id,
          bannerMediaId: c.bannerMediaId,
          sortOrder: c.sortOrder,
          isFeatured: c.isFeatured,
          isActive: c.isActive
        }).subscribe(() => this.loadAll());
      }
    });
    input.value = '';
  }

  createCategory() {
    if (!this.newCatName.trim()) return;
    this.http.post('/api/v1/admin/catalog/categories', {
      parentId: this.newCatParentId,
      name: this.newCatName,
      slug: this.newCatSlug,
      imageMediaId: this.newCatImageMediaId,
      isFeatured: !this.newCatParentId,
      isActive: true
    }).subscribe(() => {
      this.newCatName = '';
      this.newCatSlug = '';
      this.newCatParentId = null;
      this.newCatImageMediaId = null;
      this.newCatImageUrl = '';
      this.loadAll();
    });
  }

  deleteCategory(id: number) { this.http.delete(`/api/v1/admin/catalog/categories/${id}`).subscribe(() => this.loadAll()); }

  createBrand() {
    if (!this.newBrandName.trim()) return;
    this.http.post('/api/v1/admin/catalog/brands', { name: this.newBrandName, isFeatured: true, isActive: true })
      .subscribe(() => { this.newBrandName = ''; this.loadAll(); });
  }

  deleteBrand(id: number) { this.http.delete(`/api/v1/admin/catalog/brands/${id}`).subscribe(() => this.loadAll()); }
}
