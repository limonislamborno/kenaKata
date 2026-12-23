import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards/admin.guard';
import { HomeComponent } from './features/home/home.component';
import { ShopComponent } from './features/shop/shop.component';
import { ProductDetailComponent } from './features/product-detail/product-detail.component';
import { CheckoutComponent } from './features/checkout/checkout.component';
import { CmsPageComponent } from './features/cms-page/cms-page.component';
import { LoginComponent } from './features/auth/login.component';
import { AccountComponent } from './features/account/account.component';
import { AdminLayoutComponent } from './features/admin/admin-layout.component';
import { AdminDashboardComponent } from './features/admin/dashboard/admin-dashboard.component';
import { AdminThemeSettingsComponent } from './features/admin/theme/admin-theme-settings.component';
import { AdminHomeBuilderComponent } from './features/admin/home-builder/admin-home-builder.component';
import { AdminMenusComponent } from './features/admin/menus/admin-menus.component';
import { AdminCatalogComponent } from './features/admin/catalog/admin-catalog.component';
import { AdminMediaLibraryComponent } from './features/admin/media/admin-media-picker.component';
import { AdminOrdersCommerceComponent } from './features/admin/orders/admin-orders-commerce.component';
import { AdminPagesUsersComponent } from './features/admin/pages/admin-pages-users.component';
import { AdminReportsComponent } from './features/admin/reports/admin-reports.component';
import { TrackOrderComponent } from './features/track-order/track-order.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'shop', component: ShopComponent },
  { path: 'shop/:category', component: ShopComponent },
  { path: 'product/:slug', component: ProductDetailComponent },
  { path: 'checkout', component: CheckoutComponent },
  { path: 'track-order', component: TrackOrderComponent },
  { path: 'page/:slug', component: CmsPageComponent },
  { path: 'auth/login', component: LoginComponent },
  { path: 'account', component: AccountComponent, canActivate: [authGuard] },
  { path: 'account/wishlist', component: AccountComponent, canActivate: [authGuard] },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: [
      { path: '', component: AdminDashboardComponent },
      { path: 'theme', component: AdminThemeSettingsComponent },
      { path: 'home-builder', component: AdminHomeBuilderComponent },
      { path: 'menus', component: AdminMenusComponent },
      { path: 'catalog', component: AdminCatalogComponent },
      { path: 'media', component: AdminMediaLibraryComponent },
      { path: 'orders', component: AdminOrdersCommerceComponent },
      { path: 'reports', component: AdminReportsComponent },
      { path: 'pages', component: AdminPagesUsersComponent },
      { path: 'users', component: AdminPagesUsersComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];
