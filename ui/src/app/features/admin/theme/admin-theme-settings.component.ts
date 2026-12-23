import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { ApiResponse, MediaFile } from '../../../core/models/models';
import { StorefrontService } from '../../../core/services/storefront.service';
import { AdminMediaLibraryComponent } from '../media/admin-media-picker.component';

interface SettingItem {
  id: number;
  settingKey: string;
  settingValue: string;
  settingGroup: string;
  valueType: string;
  description: string;
}

@Component({
  selector: 'kk-admin-theme',
  standalone: true,
  imports: [CommonModule, FormsModule, AdminMediaLibraryComponent],
  template: `
    <div class="kk-head-row">
      <h1 class="kk-serif">Theme &amp; Site Settings</h1>
      <div style="display:flex;gap:10px">
        <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="addingNew = !addingNew">+ Add Setting</button>
        <button class="kk-btn kk-btn-primary" (click)="saveAll()">Save All Changes</button>
      </div>
    </div>
    @if (saved()) { <div class="kk-toast">Settings saved and applied live to storefront!</div> }

    @if (addingNew) {
      <div class="kk-add-setting">
        <input class="kk-input" [(ngModel)]="newKey" placeholder="Key (e.g. header.show_subbrands)" />
        <input class="kk-input" [(ngModel)]="newValue" placeholder="Value (e.g. true)" />
        <select class="kk-select" [(ngModel)]="newType" style="max-width:140px">
          <option value="STRING">STRING</option>
          <option value="BOOLEAN">BOOLEAN</option>
          <option value="COLOR">COLOR</option>
          <option value="MEDIA_URL">MEDIA_URL</option>
          <option value="NUMBER">NUMBER</option>
        </select>
        <button class="kk-btn kk-btn-dark kk-btn-sm" (click)="addSetting()">Save Key</button>
      </div>
    }

    <div class="kk-settings-groups">
      @for (s of settingsList(); track s.settingKey) {
        <div class="kk-setting-row">
          <div class="kk-setting-info">
            <strong>{{ s.settingKey }}</strong>
            <span>{{ s.description }} ({{ s.settingGroup }})</span>
          </div>
          <div class="kk-setting-control">
            @if (s.valueType === 'COLOR') {
              <div class="kk-color-input">
                <input type="color" [(ngModel)]="s.settingValue" />
                <input type="text" class="kk-input" [(ngModel)]="s.settingValue" />
              </div>
            } @else if (s.valueType === 'BOOLEAN') {
              <select class="kk-select" [(ngModel)]="s.settingValue">
                <option value="true">Enabled (true)</option>
                <option value="false">Disabled (false)</option>
              </select>
            } @else if (s.valueType === 'MEDIA_URL') {
              <div class="kk-media-input">
                <input type="text" class="kk-input" [(ngModel)]="s.settingValue" />
                <button class="kk-btn kk-btn-outline kk-btn-sm" (click)="pickerTarget = s">Pick Media</button>
              </div>
            } @else {
              <input type="text" class="kk-input" [(ngModel)]="s.settingValue" />
            }
          </div>
        </div>
      }
    </div>

    @if (pickerTarget) {
      <div class="kk-modal-backdrop" (click)="pickerTarget = null">
        <div class="kk-modal" (click)="$event.stopPropagation()">
          <div class="kk-modal-head">
            <h3 class="kk-serif">Select Media for {{ pickerTarget.settingKey }}</h3>
            <button (click)="pickerTarget = null">✕</button>
          </div>
          <kk-media-library [pickerMode]="true" (selectFile)="onPickMedia($event)" />
        </div>
      </div>
    }
  `,
  styles: [`
    .kk-head-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; h1 { font-size: 32px; } }
    .kk-toast { background: #dcfce7; color: #166534; padding: 10px 14px; border-radius: var(--kk-radius); margin-bottom: 16px; font-weight: 600; }
    .kk-add-setting { display: flex; gap: 8px; margin-bottom: 16px; padding: 14px; background: var(--kk-surface); border: 1px solid var(--kk-border); }
    .kk-settings-groups { background: var(--kk-surface); border: 1px solid var(--kk-border); border-radius: var(--kk-radius); padding: 20px; display: flex; flex-direction: column; gap: 14px; }
    .kk-setting-row { display: grid; grid-template-columns: 1fr 1.2fr; gap: 20px; align-items: center; padding-bottom: 12px; border-bottom: 1px solid var(--kk-border); }
    .kk-setting-info { strong { display: block; font-size: 13px; } span { font-size: 12px; color: var(--kk-muted); } }
    .kk-color-input, .kk-media-input { display: flex; gap: 8px; align-items: center; input[type="color"] { width: 46px; height: 38px; border: none; padding: 0; background: none; cursor: pointer; } }
    .kk-modal-backdrop { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 120; display: flex; align-items: center; justify-content: center; padding: 24px; }
    .kk-modal { background: var(--kk-surface); border-radius: var(--kk-radius); width: min(920px, 100%); max-height: 85vh; overflow-y: auto; padding: 24px; }
    .kk-modal-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; button { border: none; background: none; font-size: 20px; cursor: pointer; } }
  `]
})
export class AdminThemeSettingsComponent implements OnInit {
  private http = inject(HttpClient);
  private store = inject(StorefrontService);

  settingsList = signal<SettingItem[]>([]);
  saved = signal(false);
  pickerTarget: SettingItem | null = null;
  addingNew = false;
  newKey = '';
  newValue = '';
  newType = 'STRING';

  ngOnInit() {
    this.load();
  }

  load() {
    this.http.get<ApiResponse<SettingItem[]>>('/api/v1/admin/cms/settings')
      .subscribe(res => this.settingsList.set(res.data || []));
  }

  addSetting() {
    if (!this.newKey.trim()) return;
    this.http.post('/api/v1/admin/cms/settings', {
      settingKey: this.newKey.trim(),
      settingValue: this.newValue,
      valueType: this.newType,
      settingGroup: 'CUSTOM',
      isPublic: true
    }).subscribe(() => {
      this.newKey = '';
      this.newValue = '';
      this.addingNew = false;
      this.load();
      this.store.loadBootstrap().subscribe();
    });
  }

  onPickMedia(file: MediaFile) {
    if (this.pickerTarget) {
      this.pickerTarget.settingValue = file.publicUrl;
      this.pickerTarget = null;
    }
  }

  saveAll() {
    const map: Record<string, string> = {};
    for (const s of this.settingsList()) {
      map[s.settingKey] = s.settingValue;
    }
    this.http.put('/api/v1/admin/cms/settings/bulk', { settings: map }).subscribe(() => {
      this.saved.set(true);
      this.store.loadBootstrap().subscribe();
      setTimeout(() => this.saved.set(false), 3000);
    });
  }
}
