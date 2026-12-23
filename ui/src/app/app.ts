import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { StorefrontService } from './core/services/storefront.service';
import { CartService } from './core/services/cart.service';
import { HeaderComponent } from './shared/components/header/header.component';
import { FooterComponent } from './shared/components/footer/footer.component';
import { CartDrawerComponent } from './shared/components/cart-drawer/cart-drawer.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent, FooterComponent, CartDrawerComponent],
  template: `
    @if (!isAdminRoute) {
      <kk-header />
    }
    <router-outlet />
    @if (!isAdminRoute) {
      <kk-footer />
      <kk-cart-drawer />
    }
  `
})
export class App implements OnInit {
  private store = inject(StorefrontService);
  private cart = inject(CartService);
  private router = inject(Router);
  isAdminRoute = false;

  ngOnInit() {
    this.store.loadBootstrap().subscribe({ error: () => {} });
    this.cart.loadCart().subscribe({ error: () => {} });
    this.isAdminRoute = this.router.url.startsWith('/admin');
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      this.isAdminRoute = this.router.url.startsWith('/admin');
    });
  }
}
