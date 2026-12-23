import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { StorefrontService } from '../../../core/services/storefront.service';

@Component({
  selector: 'kk-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <footer class="kk-footer">
      <div class="kk-container kk-footer-grid">
        <div class="kk-footer-brand">
          <div class="kk-footer-logo">
            <img [src]="store.logoUrl()" [alt]="store.siteName()" />
            <span class="kk-serif">{{ store.siteName() }}</span>
          </div>
          <p class="kk-footer-tagline">{{ settings()['site.tagline'] }}</p>
          <div class="kk-footer-contact">
            @if (settings()['contact.address']) { <div>{{ settings()['contact.address'] }}</div> }
            @if (settings()['contact.phone']) { <div>{{ settings()['contact.phone'] }}</div> }
            @if (settings()['contact.email']) { <div>{{ settings()['contact.email'] }}</div> }
          </div>
        </div>

        @for (col of store.footerMenus(); track col.code) {
          <div class="kk-footer-col">
            <h4>{{ col.name }}</h4>
            <ul>
              @for (item of col.items; track item.id) {
                <li>
                  <a [routerLink]="item.url">{{ item.label }}</a>
                </li>
              }
            </ul>
          </div>
        }
      </div>

      <div class="kk-footer-bottom">
        <div class="kk-container kk-footer-bottom-inner">
          <span>{{ settings()['footer.copyright'] || '© 2026 kenaKata. All rights reserved.' }}</span>
          <div class="kk-payment-badges">
            @for (badge of paymentBadges(); track badge) {
              <span>{{ badge }}</span>
            }
          </div>
        </div>
      </div>
    </footer>
  `,
  styles: [`
    .kk-footer {
      background: var(--kk-secondary);
      color: #E7E2DC;
      padding-top: 56px;
      margin-top: 72px;
    }
    .kk-footer-grid {
      display: grid;
      grid-template-columns: 1.5fr repeat(3, 1fr);
      gap: 40px;
      padding-bottom: 48px;
    }
    .kk-footer-logo {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 12px;
      img { width: 38px; height: 38px; object-fit: contain; background: #fff; border-radius: 6px; padding: 3px; }
      span { font-size: 26px; font-weight: 700; color: #fff; }
    }
    .kk-footer-tagline {
      font-size: 14px;
      color: #B8B2AA;
      margin: 0 0 16px;
    }
    .kk-footer-contact {
      font-size: 13px;
      color: #B8B2AA;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .kk-footer-col {
      h4 {
        color: #fff;
        font-size: 18px;
        margin-bottom: 14px;
      }
      ul {
        list-style: none;
        padding: 0;
        margin: 0;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      a {
        font-size: 14px;
        color: #C7C1B9;
        transition: color 0.2s;
        &:hover { color: var(--kk-accent); }
      }
    }
    .kk-footer-bottom {
      border-top: 1px solid rgba(255,255,255,0.12);
      padding: 18px 0;
      font-size: 13px;
      color: #A6A098;
    }
    .kk-footer-bottom-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .kk-payment-badges {
      display: flex;
      gap: 8px;
      span {
        border: 1px solid rgba(255,255,255,0.2);
        padding: 3px 8px;
        border-radius: 4px;
        font-size: 11px;
        letter-spacing: 0.04em;
      }
    }
    @media (max-width: 900px) {
      .kk-footer-grid { grid-template-columns: 1fr 1fr; }
    }
    @media (max-width: 560px) {
      .kk-footer-grid { grid-template-columns: 1fr; }
    }
  `]
})
export class FooterComponent {
  store = inject(StorefrontService);
  settings = this.store.settings;

  paymentBadges() {
    const raw = this.settings()['footer.payment_badges'];
    if (raw && raw.trim()) {
      return raw.split(',').map(s => s.trim()).filter(Boolean);
    }
    return ['VISA', 'Mastercard', 'bKash', 'Nagad', 'COD'];
  }
}
