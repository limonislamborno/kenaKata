-- ============================================================================
-- kenaKata E-Commerce Platform — Initial Dynamic Seed Data (Oracle)
-- Run after 01_schema.sql
-- ============================================================================

-- 1. ROLES & PERMISSIONS
INSERT INTO E_T_ROLES (ID, NAME, DESCRIPTION) VALUES (E_S_ROLES.NEXTVAL, 'ROLE_SUPER_ADMIN', 'Full system access');
INSERT INTO E_T_ROLES (ID, NAME, DESCRIPTION) VALUES (E_S_ROLES.NEXTVAL, 'ROLE_ADMIN', 'Store & content administrator');
INSERT INTO E_T_ROLES (ID, NAME, DESCRIPTION) VALUES (E_S_ROLES.NEXTVAL, 'ROLE_MANAGER', 'Catalog & order manager');
INSERT INTO E_T_ROLES (ID, NAME, DESCRIPTION) VALUES (E_S_ROLES.NEXTVAL, 'ROLE_CUSTOMER', 'Registered storefront customer');

INSERT INTO E_T_PERMISSIONS (ID, CODE, NAME, MODULE) VALUES (E_S_PERMISSIONS.NEXTVAL, 'CATALOG_MANAGE', 'Manage Categories, Brands & Products', 'CATALOG');
INSERT INTO E_T_PERMISSIONS (ID, CODE, NAME, MODULE) VALUES (E_S_PERMISSIONS.NEXTVAL, 'ORDERS_MANAGE', 'Manage Orders & Fulfilment', 'ORDERS');
INSERT INTO E_T_PERMISSIONS (ID, CODE, NAME, MODULE) VALUES (E_S_PERMISSIONS.NEXTVAL, 'CMS_MANAGE', 'Manage Homepage, Menus & Pages', 'CMS');
INSERT INTO E_T_PERMISSIONS (ID, CODE, NAME, MODULE) VALUES (E_S_PERMISSIONS.NEXTVAL, 'MEDIA_MANAGE', 'Manage Media Library', 'MEDIA');
INSERT INTO E_T_PERMISSIONS (ID, CODE, NAME, MODULE) VALUES (E_S_PERMISSIONS.NEXTVAL, 'SETTINGS_MANAGE', 'Manage Theme & Site Settings', 'SETTINGS');
INSERT INTO E_T_PERMISSIONS (ID, CODE, NAME, MODULE) VALUES (E_S_PERMISSIONS.NEXTVAL, 'USERS_MANAGE', 'Manage Users & Roles', 'USERS');
INSERT INTO E_T_PERMISSIONS (ID, CODE, NAME, MODULE) VALUES (E_S_PERMISSIONS.NEXTVAL, 'PROMOTIONS_MANAGE', 'Manage Coupons, Shipping & Payments', 'PROMOTIONS');

INSERT INTO E_T_ROLE_PERMISSIONS (ROLE_ID, PERMISSION_ID)
SELECT r.ID, p.ID FROM E_T_ROLES r, E_T_PERMISSIONS p WHERE r.NAME IN ('ROLE_SUPER_ADMIN', 'ROLE_ADMIN');

-- Default Admin User (password: Admin@123 — BCrypt hash)
INSERT INTO E_T_USERS (ID, EMAIL, PASSWORD_HASH, FULL_NAME, PHONE, STATUS, EMAIL_VERIFIED)
VALUES (E_S_USERS.NEXTVAL, 'admin@kenakata.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'kenaKata Administrator', '+8801700000000', 'ACTIVE', 1);

INSERT INTO E_T_USER_ROLES (USER_ID, ROLE_ID)
SELECT u.ID, r.ID FROM E_T_USERS u, E_T_ROLES r WHERE u.EMAIL = 'admin@kenakata.com' AND r.NAME = 'ROLE_SUPER_ADMIN';

-- 2. DYNAMIC SITE & THEME SETTINGS
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'site.name', 'kenaKata', 'BRANDING', 'STRING', 'Storefront brand name', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'site.tagline', 'Crafted Heritage, Modern Living', 'BRANDING', 'STRING', 'Brand tagline', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'site.logo_url', '/assets/logo.webp', 'BRANDING', 'MEDIA_URL', 'Primary logo URL', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'site.favicon_url', '/assets/logo.webp', 'BRANDING', 'MEDIA_URL', 'Favicon URL', 1);

INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'theme.primary_color', '#C45732', 'THEME', 'COLOR', 'Primary terracotta accent color', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'theme.secondary_color', '#1A1A1A', 'THEME', 'COLOR', 'Charcoal secondary color', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'theme.accent_color', '#D4A373', 'THEME', 'COLOR', 'Warm gold accent', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'theme.background_color', '#FAF8F5', 'THEME', 'COLOR', 'Page background color', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'theme.surface_color', '#FFFFFF', 'THEME', 'COLOR', 'Card and surface color', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'theme.text_color', '#1E1E1E', 'THEME', 'COLOR', 'Primary text color', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'theme.heading_font', 'Cormorant Garamond, Georgia, serif', 'THEME', 'STRING', 'Heading font family', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'theme.body_font', 'Plus Jakarta Sans, Inter, sans-serif', 'THEME', 'STRING', 'Body font family', 1);

INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'announcement.enabled', 'true', 'HEADER', 'BOOLEAN', 'Show top announcement bar', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'announcement.text', 'Complimentary nationwide delivery on orders over ৳3,000 — Explore our New Heritage Edit', 'HEADER', 'STRING', 'Announcement bar text', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'announcement.link', '/shop?filter=new', 'HEADER', 'STRING', 'Announcement bar target link', 1);

INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'commerce.currency_code', 'BDT', 'COMMERCE', 'STRING', 'ISO currency code', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'commerce.currency_symbol', '৳', 'COMMERCE', 'STRING', 'Currency symbol', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'commerce.tax_rate', '0.05', 'COMMERCE', 'NUMBER', 'Default VAT/Tax rate', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'commerce.gift_wrap_fee', '120', 'COMMERCE', 'NUMBER', 'Gift wrapping fee', 1);

INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'contact.email', 'care@kenakata.com', 'CONTACT', 'STRING', 'Support email', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'contact.phone', '+880 9612-000000', 'CONTACT', 'STRING', 'Support phone', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'contact.address', 'House 14, Road 11, Banani, Dhaka 1213', 'CONTACT', 'Flagship address', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'footer.copyright', '© 2026 kenaKata Lifestyle Ltd. All rights reserved.', 'FOOTER', 'STRING', 'Footer copyright notice', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'seo.default_title', 'kenaKata | Handcrafted Fashion, Lifestyle & Home Décor', 'SEO', 'STRING', 'Default meta title', 1);
INSERT INTO E_T_SITE_SETTINGS (ID, SETTING_KEY, SETTING_VALUE, SETTING_GROUP, VALUE_TYPE, DESCRIPTION, IS_PUBLIC) VALUES (E_S_SITE_SETTINGS.NEXTVAL, 'seo.default_description', 'Discover artisanal clothing, contemporary fusion wear, fine jewellery, and handcrafted home décor at kenaKata.', 'SEO', 'STRING', 'Default meta description', 1);

-- 3. CATEGORIES (Top-level + Subcategories)
INSERT INTO E_T_CATEGORIES (ID, PARENT_ID, NAME, SLUG, DESCRIPTION, SORT_ORDER, IS_FEATURED, IS_ACTIVE) VALUES (1, NULL, 'Women', 'women', 'Handloom sarees, artisanal shalwar kameez, kurtas, and contemporary fusion wear.', 1, 1, 1);
INSERT INTO E_T_CATEGORIES (ID, PARENT_ID, NAME, SLUG, DESCRIPTION, SORT_ORDER, IS_FEATURED, IS_ACTIVE) VALUES (2, NULL, 'Men', 'men', 'Tailored panjabis, handwoven shirts, waistcoats, and everyday essentials.', 2, 1, 1);
INSERT INTO E_T_CATEGORIES (ID, PARENT_ID, NAME, SLUG, DESCRIPTION, SORT_ORDER, IS_FEATURED, IS_ACTIVE) VALUES (3, NULL, 'Kids', 'kids', 'Playful, breathable organic cotton apparel for newborns, juniors, and teens.', 3, 1, 1);
INSERT INTO E_T_CATEGORIES (ID, PARENT_ID, NAME, SLUG, DESCRIPTION, SORT_ORDER, IS_FEATURED, IS_ACTIVE) VALUES (4, NULL, 'Home Décor', 'home-decor', 'Nakshi kantha throws, terracotta accents, brassware, and table linens.', 4, 1, 1);
INSERT INTO E_T_CATEGORIES (ID, PARENT_ID, NAME, SLUG, DESCRIPTION, SORT_ORDER, IS_FEATURED, IS_ACTIVE) VALUES (5, NULL, 'Jewellery', 'jewellery', 'Handcrafted silver, brass, pearl, and heritage statement jewellery.', 5, 1, 1);
INSERT INTO E_T_CATEGORIES (ID, PARENT_ID, NAME, SLUG, DESCRIPTION, SORT_ORDER, IS_FEATURED, IS_ACTIVE) VALUES (6, NULL, 'Wedding', 'wedding', 'Bridal jamdani, silk panjabis, and festive ensembles.', 6, 1, 1);

INSERT INTO E_T_CATEGORIES (ID, PARENT_ID, NAME, SLUG, DESCRIPTION, SORT_ORDER, IS_FEATURED, IS_ACTIVE) VALUES (7, 1, 'Saree', 'women-saree', 'Jamdani, Muslin, Katan, and Endi Silk sarees.', 1, 0, 1);
INSERT INTO E_T_CATEGORIES (ID, PARENT_ID, NAME, SLUG, DESCRIPTION, SORT_ORDER, IS_FEATURED, IS_ACTIVE) VALUES (8, 1, 'Shalwar Kameez', 'women-shalwar-kameez', 'Three-piece cotton and silk sets.', 2, 0, 1);
INSERT INTO E_T_CATEGORIES (ID, PARENT_ID, NAME, SLUG, DESCRIPTION, SORT_ORDER, IS_FEATURED, IS_ACTIVE) VALUES (9, 1, 'Kurta & Tops', 'women-kurta-tops', 'Everyday and festive kurtas.', 3, 0, 1);
INSERT INTO E_T_CATEGORIES (ID, PARENT_ID, NAME, SLUG, DESCRIPTION, SORT_ORDER, IS_FEATURED, IS_ACTIVE) VALUES (10, 2, 'Panjabi', 'men-panjabi', 'Embroidered and handloom panjabis.', 1, 0, 1);
INSERT INTO E_T_CATEGORIES (ID, PARENT_ID, NAME, SLUG, DESCRIPTION, SORT_ORDER, IS_FEATURED, IS_ACTIVE) VALUES (11, 2, 'Shirts & Kurtas', 'men-shirts', 'Casual linen and cotton shirts.', 2, 0, 1);
INSERT INTO E_T_CATEGORIES (ID, PARENT_ID, NAME, SLUG, DESCRIPTION, SORT_ORDER, IS_FEATURED, IS_ACTIVE) VALUES (12, 2, 'Waistcoats', 'men-waistcoats', 'Structured koti and waistcoats.', 3, 0, 1);

ALTER SEQUENCE E_S_CATEGORIES INCREMENT BY 20;
SELECT E_S_CATEGORIES.NEXTVAL FROM DUAL;
ALTER SEQUENCE E_S_CATEGORIES INCREMENT BY 1;

-- 4. BRANDS (Sub-brands like Heritage, Urban, Studio, Earth)
INSERT INTO E_T_BRANDS (ID, NAME, SLUG, DESCRIPTION, IS_FEATURED, IS_ACTIVE, SORT_ORDER) VALUES (E_S_BRANDS.NEXTVAL, 'kenaKata Heritage', 'kenakata-heritage', 'Timeless Bangladeshi craft, jamdani, and handloom artistry.', 1, 1, 1);
INSERT INTO E_T_BRANDS (ID, NAME, SLUG, DESCRIPTION, IS_FEATURED, IS_ACTIVE, SORT_ORDER) VALUES (E_S_BRANDS.NEXTVAL, 'kenaKata Urban', 'kenakata-urban', 'Contemporary fusion silhouettes for modern daily wear.', 1, 1, 2);
INSERT INTO E_T_BRANDS (ID, NAME, SLUG, DESCRIPTION, IS_FEATURED, IS_ACTIVE, SORT_ORDER) VALUES (E_S_BRANDS.NEXTVAL, 'kenaKata Studio', 'kenakata-studio', 'Limited-edition statement pieces and couture craftsmanship.', 1, 1, 3);
INSERT INTO E_T_BRANDS (ID, NAME, SLUG, DESCRIPTION, IS_FEATURED, IS_ACTIVE, SORT_ORDER) VALUES (E_S_BRANDS.NEXTVAL, 'kenaKata Earth', 'kenakata-earth', 'Botanical skincare, natural home scents, and organic living.', 1, 1, 4);

-- 5. NAVIGATION MENUS & ITEMS
INSERT INTO E_T_NAV_MENUS (ID, CODE, NAME, LOCATION, IS_ACTIVE) VALUES (1, 'MAIN_HEADER', 'Main Header Mega Menu', 'HEADER', 1);
INSERT INTO E_T_NAV_MENUS (ID, CODE, NAME, LOCATION, IS_ACTIVE) VALUES (2, 'FOOTER_SHOP', 'Shop Categories', 'FOOTER', 1);
INSERT INTO E_T_NAV_MENUS (ID, CODE, NAME, LOCATION, IS_ACTIVE) VALUES (3, 'FOOTER_HELP', 'Customer Care', 'FOOTER', 1);
INSERT INTO E_T_NAV_MENUS (ID, CODE, NAME, LOCATION, IS_ACTIVE) VALUES (4, 'FOOTER_ABOUT', 'About kenaKata', 'FOOTER', 1);

ALTER SEQUENCE E_S_NAV_MENUS INCREMENT BY 10;
SELECT E_S_NAV_MENUS.NEXTVAL FROM DUAL;
ALTER SEQUENCE E_S_NAV_MENUS INCREMENT BY 1;

INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (1, 1, NULL, 'New Arrivals', '/shop?filter=new', 'LINK', 1, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (2, 1, NULL, 'Women', '/shop/women', 'CATEGORY', 2, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (3, 1, NULL, 'Men', '/shop/men', 'CATEGORY', 3, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (4, 1, NULL, 'Kids', '/shop/kids', 'CATEGORY', 4, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (5, 1, NULL, 'Home Décor', '/shop/home-decor', 'CATEGORY', 5, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (6, 1, NULL, 'Jewellery', '/shop/jewellery', 'CATEGORY', 6, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (7, 1, NULL, 'Wedding', '/shop/wedding', 'CATEGORY', 7, 1);

INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (8, 1, 2, 'Saree', '/shop/women-saree', 'CATEGORY', 1, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (9, 1, 2, 'Shalwar Kameez', '/shop/women-shalwar-kameez', 'CATEGORY', 2, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (10, 1, 2, 'Kurta & Tops', '/shop/women-kurta-tops', 'CATEGORY', 3, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (11, 1, 3, 'Panjabi', '/shop/men-panjabi', 'CATEGORY', 1, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (12, 1, 3, 'Shirts & Kurtas', '/shop/men-shirts', 'CATEGORY', 2, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (13, 1, 3, 'Waistcoats', '/shop/men-waistcoats', 'CATEGORY', 3, 1);

INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (14, 2, NULL, 'Women', '/shop/women', 'LINK', 1, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (15, 2, NULL, 'Men', '/shop/men', 'LINK', 2, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (16, 2, NULL, 'Home Décor', '/shop/home-decor', 'LINK', 3, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (17, 2, NULL, 'Jewellery', '/shop/jewellery', 'LINK', 4, 1);

INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (18, 3, NULL, 'Shipping & Returns', '/page/shipping-returns', 'CMS_PAGE', 1, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (19, 3, NULL, 'Size Guide', '/page/size-guide', 'CMS_PAGE', 2, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (20, 3, NULL, 'Contact Us', '/page/contact-us', 'CMS_PAGE', 3, 1);

INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (21, 4, NULL, 'Our Heritage', '/page/about-us', 'CMS_PAGE', 1, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (22, 4, NULL, 'Privacy Policy', '/page/privacy-policy', 'CMS_PAGE', 2, 1);
INSERT INTO E_T_NAV_ITEMS (ID, MENU_ID, PARENT_ID, LABEL, URL, ITEM_TYPE, SORT_ORDER, IS_ACTIVE) VALUES (23, 4, NULL, 'Terms & Conditions', '/page/terms-conditions', 'CMS_PAGE', 3, 1);

ALTER SEQUENCE E_S_NAV_ITEMS INCREMENT BY 30;
SELECT E_S_NAV_ITEMS.NEXTVAL FROM DUAL;
ALTER SEQUENCE E_S_NAV_ITEMS INCREMENT BY 1;

-- 6. HOMEPAGE DYNAMIC SECTIONS & BANNERS
INSERT INTO E_T_HOME_SECTIONS (ID, SECTION_TYPE, TITLE, SUBTITLE, CONFIG_JSON, SORT_ORDER, IS_PUBLISHED)
VALUES (1, 'HERO_SLIDER', 'Hero Showcase', NULL, '{"autoplay":true,"intervalMs":5500}', 1, 1);

INSERT INTO E_T_HOME_SECTIONS (ID, SECTION_TYPE, TITLE, SUBTITLE, CONFIG_JSON, SORT_ORDER, IS_PUBLISHED)
VALUES (2, 'CATEGORY_GRID', 'Shop by Department', 'Curated artisanal collections for wardrobe and home', '{"columns":6,"featuredOnly":true}', 2, 1);

INSERT INTO E_T_HOME_SECTIONS (ID, SECTION_TYPE, TITLE, SUBTITLE, CONFIG_JSON, SORT_ORDER, IS_PUBLISHED)
VALUES (3, 'PRODUCT_CAROUSEL', 'New Arrivals', 'Fresh from our artisan looms and design studios', '{"filter":"new","limit":8}', 3, 1);

INSERT INTO E_T_HOME_SECTIONS (ID, SECTION_TYPE, TITLE, SUBTITLE, CONFIG_JSON, SORT_ORDER, IS_PUBLISHED)
VALUES (4, 'SPLIT_STORY', 'The Jamdani Revival', 'Every motif woven by hand over weeks of patient mastery in Narayanganj.', '{"ctaText":"Discover Heritage","ctaUrl":"/shop/women-saree","badge":"ARTISAN CRAFT"}', 4, 1);

INSERT INTO E_T_HOME_SECTIONS (ID, SECTION_TYPE, TITLE, SUBTITLE, CONFIG_JSON, SORT_ORDER, IS_PUBLISHED)
VALUES (5, 'PRODUCT_CAROUSEL', 'Trending Now', 'Most loved silhouettes of the season', '{"filter":"trending","limit":8}', 5, 1);

INSERT INTO E_T_HOME_SECTIONS (ID, SECTION_TYPE, TITLE, SUBTITLE, CONFIG_JSON, SORT_ORDER, IS_PUBLISHED)
VALUES (6, 'BRAND_SPOTLIGHT', 'Our House of Brands', 'Distinct expressions of contemporary craft', '{"limit":4}', 6, 1);

INSERT INTO E_T_HOME_SECTIONS (ID, SECTION_TYPE, TITLE, SUBTITLE, CONFIG_JSON, SORT_ORDER, IS_PUBLISHED)
VALUES (7, 'NEWSLETTER', 'Join the kenaKata Circle', 'Receive early access to seasonal lookbooks, artisan stories, and private previews.', '{"placeholder":"Enter your email address","buttonText":"Subscribe"}', 7, 1);

ALTER SEQUENCE E_S_HOME_SECTIONS INCREMENT BY 10;
SELECT E_S_HOME_SECTIONS.NEXTVAL FROM DUAL;
ALTER SEQUENCE E_S_HOME_SECTIONS INCREMENT BY 1;

INSERT INTO E_T_BANNERS (ID, SECTION_ID, TITLE, SUBTITLE, BADGE_TEXT, CTA_TEXT, CTA_URL, TEXT_COLOR, OVERLAY_OPACITY, SORT_ORDER, IS_ACTIVE)
VALUES (E_S_BANNERS.NEXTVAL, 1, 'The Autumn Heritage Edit', 'Handloom Jamdani, Muslin & Terracotta-dyed ensembles crafted for effortless grace.', 'NEW COLLECTION', 'Shop Women', '/shop/women', '#FFFFFF', 0.35, 1, 1);

INSERT INTO E_T_BANNERS (ID, SECTION_ID, TITLE, SUBTITLE, BADGE_TEXT, CTA_TEXT, CTA_URL, TEXT_COLOR, OVERLAY_OPACITY, SORT_ORDER, IS_ACTIVE)
VALUES (E_S_BANNERS.NEXTVAL, 1, 'Tailored Menswear & Panjabis', 'Breathable cottons and intricate hand embroidery for festive evenings.', 'MENSWEAR 2026', 'Explore Men', '/shop/men', '#FFFFFF', 0.38, 2, 1);

-- 7. SHIPPING, PAYMENT & COUPONS
INSERT INTO E_T_SHIPPING_METHODS (ID, NAME, CODE, DESCRIPTION, BASE_RATE, FREE_ABOVE_AMOUNT, ESTIMATED_DAYS, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_SHIPPING_METHODS.NEXTVAL, 'Standard Dhaka Delivery', 'DHAKA_STD', 'Doorstep delivery inside Dhaka Metro', 80.00, 3000.00, '2-3 Business Days', 1, 1);

INSERT INTO E_T_SHIPPING_METHODS (ID, NAME, CODE, DESCRIPTION, BASE_RATE, FREE_ABOVE_AMOUNT, ESTIMATED_DAYS, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_SHIPPING_METHODS.NEXTVAL, 'Nationwide Courier', 'NATIONWIDE', 'Reliable courier across all districts of Bangladesh', 150.00, 5000.00, '3-5 Business Days', 1, 2);

INSERT INTO E_T_SHIPPING_METHODS (ID, NAME, CODE, DESCRIPTION, BASE_RATE, FREE_ABOVE_AMOUNT, ESTIMATED_DAYS, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_SHIPPING_METHODS.NEXTVAL, 'Express Same-Day', 'EXPRESS', 'Priority same-day dispatch for orders placed before 2 PM', 220.00, NULL, 'Same Day', 1, 3);

INSERT INTO E_T_PAYMENT_METHODS (ID, NAME, CODE, DESCRIPTION, INSTRUCTIONS, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_PAYMENT_METHODS.NEXTVAL, 'Cash on Delivery', 'COD', 'Pay in cash upon receiving your parcel', 'Please keep exact change ready at delivery.', 1, 1);

INSERT INTO E_T_PAYMENT_METHODS (ID, NAME, CODE, DESCRIPTION, INSTRUCTIONS, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_PAYMENT_METHODS.NEXTVAL, 'Mobile Financial Service (bKash / Nagad)', 'MFS', 'Instant digital wallet checkout', 'You will be guided to confirm your MFS transaction.', 1, 2);

INSERT INTO E_T_PAYMENT_METHODS (ID, NAME, CODE, DESCRIPTION, INSTRUCTIONS, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_PAYMENT_METHODS.NEXTVAL, 'Credit / Debit Card', 'CARD', 'Visa, Mastercard & Amex', 'Secured encrypted card processing.', 1, 3);

INSERT INTO E_T_COUPONS (ID, CODE, DESCRIPTION, DISCOUNT_TYPE, DISCOUNT_VALUE, MIN_ORDER_AMOUNT, MAX_DISCOUNT_AMOUNT, USAGE_LIMIT, IS_ACTIVE)
VALUES (E_S_COUPONS.NEXTVAL, 'WELCOME10', '10% off your first kenaKata order', 'PERCENTAGE', 10.00, 1000.00, 1500.00, 1000, 1);

INSERT INTO E_T_COUPONS (ID, CODE, DESCRIPTION, DISCOUNT_TYPE, DISCOUNT_VALUE, MIN_ORDER_AMOUNT, MAX_DISCOUNT_AMOUNT, USAGE_LIMIT, IS_ACTIVE)
VALUES (E_S_COUPONS.NEXTVAL, 'HERITAGE500', 'Flat ৳500 off orders above ৳4,000', 'FIXED', 500.00, 4000.00, 500.00, 500, 1);

-- 8. SEARCH & FILTER CONFIGURATION
INSERT INTO E_T_SEARCH_FILTER_CONFIGS (ID, FILTER_KEY, LABEL, FILTER_TYPE, CONFIG_JSON, SORT_ORDER, IS_ACTIVE)
VALUES (E_S_SEARCH_FILTERS.NEXTVAL, 'category', 'Category', 'CATEGORY', '{"multiSelect":false}', 1, 1);

INSERT INTO E_T_SEARCH_FILTER_CONFIGS (ID, FILTER_KEY, LABEL, FILTER_TYPE, CONFIG_JSON, SORT_ORDER, IS_ACTIVE)
VALUES (E_S_SEARCH_FILTERS.NEXTVAL, 'brand', 'Brand', 'BRAND', '{"multiSelect":true}', 2, 1);

INSERT INTO E_T_SEARCH_FILTER_CONFIGS (ID, FILTER_KEY, LABEL, FILTER_TYPE, CONFIG_JSON, SORT_ORDER, IS_ACTIVE)
VALUES (E_S_SEARCH_FILTERS.NEXTVAL, 'price', 'Price Range', 'PRICE_RANGE', '{"min":0,"max":50000,"step":250}', 3, 1);

INSERT INTO E_T_SEARCH_FILTER_CONFIGS (ID, FILTER_KEY, LABEL, FILTER_TYPE, CONFIG_JSON, SORT_ORDER, IS_ACTIVE)
VALUES (E_S_SEARCH_FILTERS.NEXTVAL, 'size', 'Size', 'SIZE', '{"options":["XS","S","M","L","XL","XXL","Free Size"]}', 4, 1);

INSERT INTO E_T_SEARCH_FILTER_CONFIGS (ID, FILTER_KEY, LABEL, FILTER_TYPE, CONFIG_JSON, SORT_ORDER, IS_ACTIVE)
VALUES (E_S_SEARCH_FILTERS.NEXTVAL, 'sort', 'Sort By', 'SORT', '{"options":[{"key":"newest","label":"Newest Arrivals"},{"key":"price_asc","label":"Price: Low to High"},{"key":"price_desc","label":"Price: High to Low"},{"key":"rating","label":"Top Rated"}]}', 5, 1);

-- 9. CMS PAGES
INSERT INTO E_T_CMS_PAGES (ID, TITLE, SLUG, EXCERPT, CONTENT_HTML, IS_PUBLISHED, SEO_TITLE)
VALUES (E_S_CMS_PAGES.NEXTVAL, 'About kenaKata', 'about-us', 'Celebrating artisans and contemporary Bangladeshi lifestyle.', '<h2>Our Craft &amp; Heritage</h2><p>kenaKata partners directly with master weavers, potters, and embroiderers across Bangladesh to bring timeless handcrafted fashion and home décor to modern wardrobes.</p>', 1, 'About kenaKata | Heritage & Craft');

INSERT INTO E_T_CMS_PAGES (ID, TITLE, SLUG, EXCERPT, CONTENT_HTML, IS_PUBLISHED, SEO_TITLE)
VALUES (E_S_CMS_PAGES.NEXTVAL, 'Size Guide', 'size-guide', 'Measurements for Women, Men, and Kids apparel.', '<h2>Apparel Size Chart</h2><p>All measurements are in inches. For tailored panjabis and kurtas, choose your true chest size for a relaxed artisanal fit.</p>', 1, 'Size Guide | kenaKata');

INSERT INTO E_T_CMS_PAGES (ID, TITLE, SLUG, EXCERPT, CONTENT_HTML, IS_PUBLISHED, SEO_TITLE)
VALUES (E_S_CMS_PAGES.NEXTVAL, 'Shipping & Returns', 'shipping-returns', 'Delivery timelines and 7-day easy exchange policy.', '<h2>Delivery &amp; Exchanges</h2><p>Orders are dispatched within 24 hours. Unused items with original tags may be exchanged within 7 days of delivery.</p>', 1, 'Shipping & Returns | kenaKata');

INSERT INTO E_T_CMS_PAGES (ID, TITLE, SLUG, EXCERPT, CONTENT_HTML, IS_PUBLISHED, SEO_TITLE)
VALUES (E_S_CMS_PAGES.NEXTVAL, 'Privacy Policy', 'privacy-policy', 'How kenaKata protects your personal data.', '<h2>Privacy Commitment</h2><p>We respect your privacy and use industry-standard encryption to safeguard your account and order information.</p>', 1, 'Privacy Policy | kenaKata');

INSERT INTO E_T_CMS_PAGES (ID, TITLE, SLUG, EXCERPT, CONTENT_HTML, IS_PUBLISHED, SEO_TITLE)
VALUES (E_S_CMS_PAGES.NEXTVAL, 'Terms & Conditions', 'terms-conditions', 'Terms of use for kenaKata storefront.', '<h2>Terms of Service</h2><p>By placing an order on kenaKata, you agree to our transparent pricing, shipping, and return guidelines.</p>', 1, 'Terms & Conditions | kenaKata');

INSERT INTO E_T_CMS_PAGES (ID, TITLE, SLUG, EXCERPT, CONTENT_HTML, IS_PUBLISHED, SEO_TITLE)
VALUES (E_S_CMS_PAGES.NEXTVAL, 'Contact Us', 'contact-us', 'Reach our customer care studio.', '<h2>Customer Care</h2><p>Email us at care@kenakata.com or call +880 9612-000000 Saturday through Thursday, 9 AM to 8 PM.</p>', 1, 'Contact Us | kenaKata');

-- 10. SAMPLE PRODUCTS & VARIANTS
INSERT INTO E_T_PRODUCTS (ID, SKU, NAME, SLUG, SHORT_DESCRIPTION, DESCRIPTION, FABRIC_CARE, CATEGORY_ID, BRAND_ID, BASE_PRICE, COMPARE_AT_PRICE, IS_FEATURED, IS_NEW_ARRIVAL, IS_TRENDING, IS_PUBLISHED, BADGE_TEXT)
VALUES (1, 'KK-WM-SAR-001', 'Terracotta Handloom Jamdani Saree', 'terracotta-handloom-jamdani-saree', 'Half-silk jamdani saree with geometric floral motifs woven by master artisans.', '<p>Woven over three weeks on traditional pit looms, this terracotta and ivory Jamdani saree pairs airy half-silk drape with intricate geometric zari borders.</p>', 'Dry clean only. Store wrapped in unbleached muslin cloth.', 7, 1, 14500.00, 16500.00, 1, 1, 1, 1, 'ARTISAN');

INSERT INTO E_T_PRODUCTS (ID, SKU, NAME, SLUG, SHORT_DESCRIPTION, DESCRIPTION, FABRIC_CARE, CATEGORY_ID, BRAND_ID, BASE_PRICE, COMPARE_AT_PRICE, IS_FEATURED, IS_NEW_ARRIVAL, IS_TRENDING, IS_PUBLISHED, BADGE_TEXT)
VALUES (2, 'KK-MN-PNJ-001', 'Ivory Embroidered Endi Cotton Panjabi', 'ivory-embroidered-endi-cotton-panjabi', 'Relaxed-fit Endi cotton panjabi with subtle tonal placket embroidery.', '<p>Crafted from breathable handspun Endi cotton, tailored with a mandarin collar and fine resham embroidery along the placket.</p>', 'Gentle hand wash in cold water. Dry in shade.', 10, 1, 3450.00, 3900.00, 1, 1, 1, 1, 'NEW');

INSERT INTO E_T_PRODUCTS (ID, SKU, NAME, SLUG, SHORT_DESCRIPTION, DESCRIPTION, FABRIC_CARE, CATEGORY_ID, BRAND_ID, BASE_PRICE, COMPARE_AT_PRICE, IS_FEATURED, IS_NEW_ARRIVAL, IS_TRENDING, IS_PUBLISHED, BADGE_TEXT)
VALUES (3, 'KK-WM-KRT-001', 'Indigo Block-Print Cotton Kurta', 'indigo-block-print-cotton-kurta', 'A-line cotton kurta featuring hand-carved wooden block motifs.', '<p>Designed for effortless daily elegance, this natural indigo-dyed cotton kurta offers side pockets and delicate kantha stitch detailing.</p>', 'Wash separately in cold water.', 9, 2, 2250.00, NULL, 1, 1, 0, 1, 'BESTSELLER');

INSERT INTO E_T_PRODUCTS (ID, SKU, NAME, SLUG, SHORT_DESCRIPTION, DESCRIPTION, FABRIC_CARE, CATEGORY_ID, BRAND_ID, BASE_PRICE, COMPARE_AT_PRICE, IS_FEATURED, IS_NEW_ARRIVAL, IS_TRENDING, IS_PUBLISHED, BADGE_TEXT)
VALUES (4, 'KK-HM-DEC-001', 'Nakshi Kantha Hand-Stitched Throw', 'nakshi-kantha-hand-stitched-throw', 'Reversible organic cotton throw with traditional running-stitch storytelling.', '<p>Hand-stitched by rural women artisans, this lightweight throw brings warmth and heritage texture to living spaces.</p>', 'Gentle machine wash on cold cycle.', 4, 1, 4800.00, 5400.00, 1, 0, 1, 1, 'CRAFT');

ALTER SEQUENCE E_S_PRODUCTS INCREMENT BY 10;
SELECT E_S_PRODUCTS.NEXTVAL FROM DUAL;
ALTER SEQUENCE E_S_PRODUCTS INCREMENT BY 1;

INSERT INTO E_T_PRODUCT_VARIANTS (ID, PRODUCT_ID, SKU, SIZE_LABEL, COLOR_NAME, COLOR_HEX, STOCK_QTY, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_PRODUCT_VARIANTS.NEXTVAL, 1, 'KK-WM-SAR-001-FS', 'Free Size', 'Terracotta', '#C45732', 12, 1, 1);

INSERT INTO E_T_PRODUCT_VARIANTS (ID, PRODUCT_ID, SKU, SIZE_LABEL, COLOR_NAME, COLOR_HEX, STOCK_QTY, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_PRODUCT_VARIANTS.NEXTVAL, 2, 'KK-MN-PNJ-001-M', 'M', 'Ivory', '#F4EFE6', 18, 1, 1);
INSERT INTO E_T_PRODUCT_VARIANTS (ID, PRODUCT_ID, SKU, SIZE_LABEL, COLOR_NAME, COLOR_HEX, STOCK_QTY, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_PRODUCT_VARIANTS.NEXTVAL, 2, 'KK-MN-PNJ-001-L', 'L', 'Ivory', '#F4EFE6', 25, 1, 2);
INSERT INTO E_T_PRODUCT_VARIANTS (ID, PRODUCT_ID, SKU, SIZE_LABEL, COLOR_NAME, COLOR_HEX, STOCK_QTY, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_PRODUCT_VARIANTS.NEXTVAL, 2, 'KK-MN-PNJ-001-XL', 'XL', 'Ivory', '#F4EFE6', 14, 1, 3);

INSERT INTO E_T_PRODUCT_VARIANTS (ID, PRODUCT_ID, SKU, SIZE_LABEL, COLOR_NAME, COLOR_HEX, STOCK_QTY, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_PRODUCT_VARIANTS.NEXTVAL, 3, 'KK-WM-KRT-001-S', 'S', 'Indigo', '#263B5E', 15, 1, 1);
INSERT INTO E_T_PRODUCT_VARIANTS (ID, PRODUCT_ID, SKU, SIZE_LABEL, COLOR_NAME, COLOR_HEX, STOCK_QTY, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_PRODUCT_VARIANTS.NEXTVAL, 3, 'KK-WM-KRT-001-M', 'M', 'Indigo', '#263B5E', 20, 1, 2);
INSERT INTO E_T_PRODUCT_VARIANTS (ID, PRODUCT_ID, SKU, SIZE_LABEL, COLOR_NAME, COLOR_HEX, STOCK_QTY, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_PRODUCT_VARIANTS.NEXTVAL, 3, 'KK-WM-KRT-001-L', 'L', 'Indigo', '#263B5E', 10, 1, 3);

INSERT INTO E_T_PRODUCT_VARIANTS (ID, PRODUCT_ID, SKU, SIZE_LABEL, COLOR_NAME, COLOR_HEX, STOCK_QTY, IS_ACTIVE, SORT_ORDER)
VALUES (E_S_PRODUCT_VARIANTS.NEXTVAL, 4, 'KK-HM-DEC-001-STD', '150x220 cm', 'Warm Earth', '#A85C3A', 9, 1, 1);

COMMIT;
