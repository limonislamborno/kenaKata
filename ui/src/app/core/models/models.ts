export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  timestamp?: string;
}

export interface PageResult<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

export interface NavItem {
  id: number;
  parentId?: number;
  label: string;
  url: string;
  itemType: string;
  targetId?: number;
  imageUrl?: string;
  badgeText?: string;
  sortOrder: number;
  openInNewTab?: boolean;
  children: NavItem[];
}

export interface FooterMenu {
  code: string;
  name: string;
  items: NavItem[];
}

export interface Category {
  id: number;
  parentId?: number;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  imageMediaId?: number;
  bannerUrl?: string;
  bannerMediaId?: number;
  sortOrder: number;
  isFeatured: boolean;
  isActive: boolean;
  seoTitle?: string;
  seoDescription?: string;
  children: Category[];
}

export interface Brand {
  id: number;
  name: string;
  slug: string;
  description?: string;
  logoUrl?: string;
  logoMediaId?: number;
  bannerUrl?: string;
  bannerMediaId?: number;
  isFeatured: boolean;
  isActive: boolean;
  sortOrder: number;
}

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface ProductSummary {
  id: number;
  sku: string;
  name: string;
  slug: string;
  shortDescription?: string;
  categoryName?: string;
  categorySlug?: string;
  brandName?: string;
  brandSlug?: string;
  basePrice: number;
  compareAtPrice?: number;
  discountPercent?: number;
  badgeText?: string;
  isFeatured: boolean;
  isNewArrival: boolean;
  isTrending: boolean;
  isPublished: boolean;
  avgRating: number;
  reviewCount: number;
  totalStock: number;
  primaryImageUrl?: string;
  secondaryImageUrl?: string;
  availableSizes: string[];
  availableColors: ColorSwatch[];
}

export interface ProductImage {
  id?: number;
  mediaId: number;
  url?: string;
  altText?: string;
  sortOrder: number;
  isPrimary: boolean;
}

export interface ProductVariant {
  id?: number;
  sku: string;
  sizeLabel?: string;
  colorName?: string;
  colorHex?: string;
  priceOverride?: number;
  stockQty: number;
  lowStockThreshold?: number;
  mediaId?: number;
  imageUrl?: string;
  isActive: boolean;
  sortOrder: number;
}

export interface ProductAttribute {
  id?: number;
  attrName: string;
  attrValue: string;
  sortOrder: number;
}

export interface Review {
  id: number;
  userId: number;
  authorName: string;
  rating: number;
  title?: string;
  commentText?: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
}

export interface ProductDetail extends ProductSummary {
  description?: string;
  fabricCare?: string;
  categoryId?: number;
  brandId?: number;
  weightGrams?: number;
  seoTitle?: string;
  seoDescription?: string;
  images: ProductImage[];
  variants: ProductVariant[];
  attributes: ProductAttribute[];
  reviews: Review[];
  relatedProducts: ProductSummary[];
}

export interface Banner {
  id: number;
  sectionId?: number;
  title: string;
  subtitle?: string;
  badgeText?: string;
  ctaText?: string;
  ctaUrl?: string;
  desktopMediaId?: number;
  desktopImageUrl?: string;
  mobileMediaId?: number;
  mobileImageUrl?: string;
  textColor?: string;
  overlayOpacity?: number;
  sortOrder: number;
  isActive: boolean;
}

export interface HomeSection {
  id: number;
  sectionType: string;
  title?: string;
  subtitle?: string;
  configJson?: string;
  sortOrder: number;
  isPublished: boolean;
  banners: Banner[];
  products: ProductSummary[];
  categories: Category[];
  brands: Brand[];
}

export interface FilterConfig {
  id: number;
  filterKey: string;
  label: string;
  filterType: string;
  configJson?: string;
  sortOrder: number;
}

export interface ShippingMethod {
  id: number;
  name: string;
  code: string;
  description?: string;
  baseRate: number;
  freeAboveAmount?: number;
  estimatedDays?: string;
  isActive: boolean;
  sortOrder: number;
}

export interface PaymentMethod {
  id: number;
  name: string;
  code: string;
  description?: string;
  instructions?: string;
  iconUrl?: string;
  isActive: boolean;
  sortOrder: number;
}

export interface CmsPage {
  id?: number;
  title: string;
  slug: string;
  excerpt?: string;
  contentHtml?: string;
  bannerMediaId?: number;
  bannerUrl?: string;
  isPublished: boolean;
  seoTitle?: string;
  seoDescription?: string;
  updatedAt?: string;
}

export interface BootstrapData {
  settings: Record<string, string>;
  headerMenu: NavItem[];
  footerMenus: FooterMenu[];
  categories: Category[];
  brands: Brand[];
  searchFilters: FilterConfig[];
  shippingMethods: ShippingMethod[];
  paymentMethods: PaymentMethod[];
}

export interface CartItem {
  id: number;
  productId: number;
  productName: string;
  productSlug: string;
  variantId?: number;
  variantLabel?: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  imageUrl?: string;
  maxStock: number;
}

export interface Cart {
  id: number;
  sessionToken: string;
  couponCode?: string;
  subtotal: number;
  discountAmount: number;
  estimatedTotal: number;
  totalItems: number;
  items: CartItem[];
}

export interface OrderItem {
  id: number;
  productId?: number;
  variantId?: number;
  productName: string;
  variantLabel?: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  imageUrl?: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethodCode: string;
  shippingMethodCode: string;
  subtotal: number;
  discountAmount: number;
  shippingAmount: number;
  taxAmount: number;
  totalAmount: number;
  couponCode?: string;
  giftWrap: boolean;
  giftMessage?: string;
  shippingName: string;
  shippingPhone: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPostalCode?: string;
  shippingCountry: string;
  trackingNumber?: string;
  notes?: string;
  createdAt: string;
  items: OrderItem[];
}

export interface AuthUser {
  token: string;
  userId: number;
  email: string;
  fullName: string;
  phone?: string;
  roles: string[];
  permissions: string[];
}

export interface MediaFile {
  id: number;
  fileName: string;
  originalName: string;
  contentType: string;
  fileSize: number;
  storagePath: string;
  publicUrl: string;
  altText?: string;
  title?: string;
  folder: string;
  createdAt: string;
}
