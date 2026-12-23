import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { ApiResponse, Cart, Order } from '../models/models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private cartSig = signal<Cart | null>(null);
  private drawerOpenSig = signal(false);

  readonly cart = this.cartSig.asReadonly();
  readonly drawerOpen = this.drawerOpenSig.asReadonly();
  readonly totalItems = computed(() => this.cartSig()?.totalItems ?? 0);

  openDrawer() { this.drawerOpenSig.set(true); }
  closeDrawer() { this.drawerOpenSig.set(false); }
  toggleDrawer() { this.drawerOpenSig.update(v => !v); }

  loadCart() {
    return this.http.get<ApiResponse<Cart>>('/api/v1/cart').pipe(
      tap(res => { if (res.success) this.cartSig.set(res.data); })
    );
  }

  addItem(productId: number, variantId?: number, quantity = 1, openDrawer = true) {
    return this.http.post<ApiResponse<Cart>>('/api/v1/cart/items', { productId, variantId, quantity }).pipe(
      tap(res => {
        if (res.success) {
          this.cartSig.set(res.data);
          if (openDrawer) this.drawerOpenSig.set(true);
        }
      })
    );
  }

  updateItem(itemId: number, quantity: number) {
    return this.http.patch<ApiResponse<Cart>>(`/api/v1/cart/items/${itemId}`, { quantity }).pipe(
      tap(res => { if (res.success) this.cartSig.set(res.data); })
    );
  }

  applyCoupon(code: string) {
    return this.http.post<ApiResponse<Cart>>('/api/v1/cart/coupon', { code }).pipe(
      tap(res => { if (res.success) this.cartSig.set(res.data); })
    );
  }

  checkout(payload: Record<string, unknown>) {
    return this.http.post<ApiResponse<Order>>('/api/v1/orders/checkout', payload).pipe(
      tap(res => {
        if (res.success) {
          this.loadCart().subscribe();
        }
      })
    );
  }
}
