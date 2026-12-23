package com.kenakata.config;

import com.kenakata.catalog.entity.*;
import com.kenakata.catalog.repository.*;
import com.kenakata.cms.entity.*;
import com.kenakata.cms.repository.*;
import com.kenakata.commerce.entity.*;
import com.kenakata.commerce.repository.*;
import com.kenakata.security.entity.*;
import com.kenakata.security.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class DataSeeder implements ApplicationRunner {

    private final RoleRepository roleRepository;
    private final PermissionRepository permissionRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final SiteSettingRepository siteSettingRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final NavMenuRepository navMenuRepository;
    private final NavItemRepository navItemRepository;
    private final HomeSectionRepository homeSectionRepository;
    private final BannerRepository bannerRepository;
    private final ShippingMethodRepository shippingMethodRepository;
    private final PaymentMethodRepository paymentMethodRepository;
    private final CouponRepository couponRepository;
    private final SearchFilterConfigRepository filterConfigRepository;
    private final CmsPageRepository cmsPageRepository;
    private final ProductRepository productRepository;

    @Value("${kenakata.seed.sample-data:false}")
    private boolean seedSampleData;

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        seedSecurity();
        seedSettings();
        seedEmptyMenuContainers();
        if (seedSampleData) {
            seedCatalogAndMenus();
            seedHomeSections();
            seedCommerceAndPages();
        }
    }

    private void seedEmptyMenuContainers() {
        if (navMenuRepository.count() == 0) {
            navMenuRepository.save(NavMenu.builder().code("MAIN_HEADER").name("Main Header Mega Menu").location("HEADER").isActive(true).build());
            navMenuRepository.save(NavMenu.builder().code("FOOTER_SHOP").name("Footer Column 1").location("FOOTER").isActive(true).build());
            navMenuRepository.save(NavMenu.builder().code("FOOTER_HELP").name("Footer Column 2").location("FOOTER").isActive(true).build());
            navMenuRepository.save(NavMenu.builder().code("FOOTER_ABOUT").name("Footer Column 3").location("FOOTER").isActive(true).build());
        }
    }

    private void seedSecurity() {
        if (roleRepository.count() > 0) return;

        List<Permission> perms = permissionRepository.saveAll(List.of(
                Permission.builder().code("CATALOG_MANAGE").name("Manage Catalog").module("CATALOG").build(),
                Permission.builder().code("ORDERS_MANAGE").name("Manage Orders").module("ORDERS").build(),
                Permission.builder().code("CMS_MANAGE").name("Manage CMS").module("CMS").build(),
                Permission.builder().code("MEDIA_MANAGE").name("Manage Media").module("MEDIA").build(),
                Permission.builder().code("SETTINGS_MANAGE").name("Manage Settings").module("SETTINGS").build(),
                Permission.builder().code("USERS_MANAGE").name("Manage Users").module("USERS").build(),
                Permission.builder().code("PROMOTIONS_MANAGE").name("Manage Promotions").module("PROMOTIONS").build()
        ));

        Set<Permission> allPerms = new HashSet<>(perms);
        Role superAdmin = roleRepository.save(Role.builder().name("ROLE_SUPER_ADMIN").description("Full system access").permissions(allPerms).build());
        roleRepository.save(Role.builder().name("ROLE_ADMIN").description("Store administrator").permissions(allPerms).build());
        roleRepository.save(Role.builder().name("ROLE_MANAGER").description("Catalog & order manager").build());
        roleRepository.save(Role.builder().name("ROLE_CUSTOMER").description("Storefront customer").build());

        if (!userRepository.existsByEmailIgnoreCase("admin@kenakata.com")) {
            userRepository.save(User.builder()
                    .email("admin@kenakata.com")
                    .passwordHash(passwordEncoder.encode("Admin@123"))
                    .fullName("kenaKata Administrator")
                    .phone("+8801700000000")
                    .status("ACTIVE")
                    .emailVerified(true)
                    .roles(Set.of(superAdmin))
                    .build());
        }
    }

    private void seedSettings() {
        if (siteSettingRepository.count() > 0) return;

        siteSettingRepository.saveAll(List.of(
                setting("site.name", "kenaKata", "BRANDING", "STRING", "Storefront brand name"),
                setting("site.tagline", "Crafted Heritage, Modern Living", "BRANDING", "STRING", "Brand tagline"),
                setting("site.logo_url", "/assets/logo.webp", "BRANDING", "MEDIA_URL", "Primary logo URL"),
                setting("site.favicon_url", "/assets/logo.webp", "BRANDING", "MEDIA_URL", "Favicon URL"),
                setting("theme.primary_color", "#C45732", "THEME", "COLOR", "Primary terracotta accent"),
                setting("theme.secondary_color", "#111111", "THEME", "COLOR", "Charcoal secondary color"),
                setting("theme.accent_color", "#D4A373", "THEME", "COLOR", "Warm gold accent"),
                setting("theme.background_color", "#FFFFFF", "THEME", "COLOR", "Page background color"),
                setting("theme.surface_color", "#FFFFFF", "THEME", "COLOR", "Card surface color"),
                setting("theme.text_color", "#111111", "THEME", "COLOR", "Primary text color"),
                setting("theme.heading_font", "Montserrat, sans-serif", "THEME", "STRING", "Heading font"),
                setting("theme.body_font", "Open Sans, sans-serif", "THEME", "STRING", "Body font"),
                setting("announcement.enabled", "true", "HEADER", "BOOLEAN", "Show top announcement bar"),
                setting("announcement.text", "Complimentary nationwide delivery on orders over ৳3,000 — Explore our New Heritage Edit", "HEADER", "STRING", "Announcement text"),
                setting("announcement.link", "/shop?filter=new", "HEADER", "STRING", "Announcement link"),
                setting("commerce.currency_code", "BDT", "COMMERCE", "STRING", "ISO currency code"),
                setting("commerce.currency_symbol", "৳", "COMMERCE", "STRING", "Currency symbol"),
                setting("commerce.tax_rate", "0.05", "COMMERCE", "NUMBER", "Default VAT rate"),
                setting("commerce.gift_wrap_fee", "120", "COMMERCE", "NUMBER", "Gift wrapping fee"),
                setting("contact.email", "care@kenakata.com", "CONTACT", "STRING", "Support email"),
                setting("contact.phone", "+880 9612-000000", "CONTACT", "STRING", "Support phone"),
                setting("contact.address", "House 14, Road 11, Banani, Dhaka 1213", "CONTACT", "STRING", "Flagship address"),
                setting("footer.copyright", "© 2026 kenaKata Lifestyle Ltd. All rights reserved.", "FOOTER", "STRING", "Copyright notice"),
                setting("seo.default_title", "kenaKata | Handcrafted Fashion, Lifestyle & Home Décor", "SEO", "STRING", "Default meta title"),
                setting("seo.default_description", "Discover artisanal clothing, contemporary fusion wear, fine jewellery, and handcrafted home décor at kenaKata.", "SEO", "STRING", "Default meta description")
        ));
    }

    private void seedCatalogAndMenus() {
        Category women = null;
        Category men = null;
        Category homeDecor = null;
        Category saree = null;
        Category kurta = null;
        Category panjabi = null;

        if (categoryRepository.count() == 0) {
            women = categoryRepository.save(Category.builder().name("Women").slug("women").description("Handloom sarees, shalwar kameez, kurtas, and fusion wear.").sortOrder(1).isFeatured(true).isActive(true).build());
            men = categoryRepository.save(Category.builder().name("Men").slug("men").description("Tailored panjabis, handwoven shirts, and waistcoats.").sortOrder(2).isFeatured(true).isActive(true).build());
            categoryRepository.save(Category.builder().name("Kids").slug("kids").description("Organic cotton apparel for newborns, juniors, and teens.").sortOrder(3).isFeatured(true).isActive(true).build());
            homeDecor = categoryRepository.save(Category.builder().name("Home Décor").slug("home-decor").description("Nakshi kantha throws, terracotta, and table linens.").sortOrder(4).isFeatured(true).isActive(true).build());
            categoryRepository.save(Category.builder().name("Jewellery").slug("jewellery").description("Handcrafted silver, brass, and heritage jewellery.").sortOrder(5).isFeatured(true).isActive(true).build());
            categoryRepository.save(Category.builder().name("Skin & Hair").slug("skin-hair").description("Botanical skincare, herbal hair oils, and natural soaps.").sortOrder(6).isFeatured(true).isActive(true).build());
            categoryRepository.save(Category.builder().name("Gifts & Crafts").slug("gifts-crafts").description("Artisanal gift boxes, pottery, and heritage crafts.").sortOrder(7).isFeatured(true).isActive(true).build());
            categoryRepository.save(Category.builder().name("Wedding").slug("wedding").description("Bridal jamdani, silk panjabis, and festive ensembles.").sortOrder(8).isFeatured(true).isActive(true).build());

            saree = categoryRepository.save(Category.builder().parentId(women.getId()).name("Saree").slug("women-saree").sortOrder(1).isActive(true).build());
            categoryRepository.save(Category.builder().parentId(women.getId()).name("Shalwar Kameez").slug("women-shalwar-kameez").sortOrder(2).isActive(true).build());
            kurta = categoryRepository.save(Category.builder().parentId(women.getId()).name("Kurta & Tops").slug("women-kurta-tops").sortOrder(3).isActive(true).build());
            panjabi = categoryRepository.save(Category.builder().parentId(men.getId()).name("Panjabi").slug("men-panjabi").sortOrder(1).isActive(true).build());
            categoryRepository.save(Category.builder().parentId(men.getId()).name("Shirts & Kurtas").slug("men-shirts").sortOrder(2).isActive(true).build());
        }

        Brand heritage = null;
        Brand urban = null;
        if (brandRepository.count() == 0) {
            heritage = brandRepository.save(Brand.builder().name("kenaKata Heritage").slug("kenakata-heritage").description("Timeless Bangladeshi craft, jamdani, and handloom artistry.").isFeatured(true).isActive(true).sortOrder(1).build());
            urban = brandRepository.save(Brand.builder().name("kenaKata Urban").slug("kenakata-urban").description("Contemporary fusion silhouettes for modern daily wear.").isFeatured(true).isActive(true).sortOrder(2).build());
            brandRepository.save(Brand.builder().name("kenaKata Studio").slug("kenakata-studio").description("Limited-edition statement pieces and couture craftsmanship.").isFeatured(true).isActive(true).sortOrder(3).build());
            brandRepository.save(Brand.builder().name("kenaKata Earth").slug("kenakata-earth").description("Botanical skincare, natural home scents, and organic living.").isFeatured(true).isActive(true).sortOrder(4).build());
        }

        if (navMenuRepository.count() == 0) {
            NavMenu header = navMenuRepository.save(NavMenu.builder().code("MAIN_HEADER").name("Main Header Mega Menu").location("HEADER").isActive(true).build());
            NavMenu fShop = navMenuRepository.save(NavMenu.builder().code("FOOTER_SHOP").name("Shop Categories").location("FOOTER").isActive(true).build());
            NavMenu fHelp = navMenuRepository.save(NavMenu.builder().code("FOOTER_HELP").name("Customer Care").location("FOOTER").isActive(true).build());
            NavMenu fAbout = navMenuRepository.save(NavMenu.builder().code("FOOTER_ABOUT").name("About kenaKata").location("FOOTER").isActive(true).build());

            navItemRepository.save(NavItem.builder().menuId(header.getId()).label("New Arrivals").url("/shop?filter=new").itemType("LINK").sortOrder(1).isActive(true).build());
            NavItem nWomen = navItemRepository.save(NavItem.builder().menuId(header.getId()).label("Women").url("/shop/women").itemType("CATEGORY").sortOrder(2).isActive(true).build());
            NavItem nMen = navItemRepository.save(NavItem.builder().menuId(header.getId()).label("Men").url("/shop/men").itemType("CATEGORY").sortOrder(3).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(header.getId()).label("Kids").url("/shop/kids").itemType("CATEGORY").sortOrder(4).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(header.getId()).label("Home Décor").url("/shop/home-decor").itemType("CATEGORY").sortOrder(5).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(header.getId()).label("Jewellery").url("/shop/jewellery").itemType("CATEGORY").sortOrder(6).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(header.getId()).label("Skin & Hair").url("/shop/skin-hair").itemType("CATEGORY").sortOrder(7).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(header.getId()).label("Gifts & Crafts").url("/shop/gifts-crafts").itemType("CATEGORY").sortOrder(8).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(header.getId()).label("Wedding").url("/shop/wedding").itemType("CATEGORY").sortOrder(9).isActive(true).build());

            navItemRepository.save(NavItem.builder().menuId(header.getId()).parentId(nWomen.getId()).label("Saree").url("/shop/women-saree").itemType("CATEGORY").sortOrder(1).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(header.getId()).parentId(nWomen.getId()).label("Shalwar Kameez").url("/shop/women-shalwar-kameez").itemType("CATEGORY").sortOrder(2).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(header.getId()).parentId(nWomen.getId()).label("Kurta & Tops").url("/shop/women-kurta-tops").itemType("CATEGORY").sortOrder(3).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(header.getId()).parentId(nMen.getId()).label("Panjabi").url("/shop/men-panjabi").itemType("CATEGORY").sortOrder(1).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(header.getId()).parentId(nMen.getId()).label("Shirts & Kurtas").url("/shop/men-shirts").itemType("CATEGORY").sortOrder(2).isActive(true).build());

            navItemRepository.save(NavItem.builder().menuId(fShop.getId()).label("Women").url("/shop/women").sortOrder(1).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(fShop.getId()).label("Men").url("/shop/men").sortOrder(2).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(fShop.getId()).label("Home Décor").url("/shop/home-decor").sortOrder(3).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(fShop.getId()).label("Jewellery").url("/shop/jewellery").sortOrder(4).isActive(true).build());

            navItemRepository.save(NavItem.builder().menuId(fHelp.getId()).label("Shipping & Returns").url("/page/shipping-returns").itemType("CMS_PAGE").sortOrder(1).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(fHelp.getId()).label("Size Guide").url("/page/size-guide").itemType("CMS_PAGE").sortOrder(2).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(fHelp.getId()).label("Contact Us").url("/page/contact-us").itemType("CMS_PAGE").sortOrder(3).isActive(true).build());

            navItemRepository.save(NavItem.builder().menuId(fAbout.getId()).label("Our Heritage").url("/page/about-us").itemType("CMS_PAGE").sortOrder(1).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(fAbout.getId()).label("Privacy Policy").url("/page/privacy-policy").itemType("CMS_PAGE").sortOrder(2).isActive(true).build());
            navItemRepository.save(NavItem.builder().menuId(fAbout.getId()).label("Terms & Conditions").url("/page/terms-conditions").itemType("CMS_PAGE").sortOrder(3).isActive(true).build());
        }

        // Ensure Skin & Hair and Gifts & Crafts exist on already-seeded databases
        if (categoryRepository.findBySlug("skin-hair").isEmpty()) {
            categoryRepository.save(Category.builder().name("Skin & Hair").slug("skin-hair").description("Botanical skincare, herbal hair oils, and natural soaps.").sortOrder(6).isFeatured(true).isActive(true).build());
        }
        if (categoryRepository.findBySlug("gifts-crafts").isEmpty()) {
            categoryRepository.save(Category.builder().name("Gifts & Crafts").slug("gifts-crafts").description("Artisanal gift boxes, pottery, and heritage crafts.").sortOrder(7).isFeatured(true).isActive(true).build());
        }
        navMenuRepository.findByCode("MAIN_HEADER").ifPresent(hm -> {
            List<NavItem> existing = navItemRepository.findByMenuIdOrderBySortOrderAscIdAsc(hm.getId());
            if (existing.stream().noneMatch(i -> "/shop/skin-hair".equals(i.getUrl()))) {
                navItemRepository.save(NavItem.builder().menuId(hm.getId()).label("Skin & Hair").url("/shop/skin-hair").itemType("CATEGORY").sortOrder(7).isActive(true).build());
            }
            if (existing.stream().noneMatch(i -> "/shop/gifts-crafts".equals(i.getUrl()))) {
                navItemRepository.save(NavItem.builder().menuId(hm.getId()).label("Gifts & Crafts").url("/shop/gifts-crafts").itemType("CATEGORY").sortOrder(8).isActive(true).build());
            }
        });

        if (productRepository.count() == 0 && saree != null && panjabi != null && kurta != null && homeDecor != null) {
            Product p1 = Product.builder()
                    .sku("KK-WM-SAR-001").name("Terracotta Handloom Jamdani Saree").slug("terracotta-handloom-jamdani-saree")
                    .shortDescription("Half-silk jamdani saree with geometric floral motifs woven by master artisans.")
                    .description("<p>Woven over three weeks on traditional pit looms, this terracotta and ivory Jamdani saree pairs airy half-silk drape with intricate geometric zari borders.</p>")
                    .fabricCare("Dry clean only. Store wrapped in unbleached muslin cloth.")
                    .category(saree).brand(heritage)
                    .basePrice(new BigDecimal("14500.00")).compareAtPrice(new BigDecimal("16500.00"))
                    .isFeatured(true).isNewArrival(true).isTrending(true).isPublished(true).badgeText("ARTISAN").build();
            p1.getVariants().add(ProductVariant.builder().product(p1).sku("KK-WM-SAR-001-FS").sizeLabel("Free Size").colorName("Terracotta").colorHex("#C45732").stockQty(12).isActive(true).sortOrder(1).build());

            Product p2 = Product.builder()
                    .sku("KK-MN-PNJ-001").name("Ivory Embroidered Endi Cotton Panjabi").slug("ivory-embroidered-endi-cotton-panjabi")
                    .shortDescription("Relaxed-fit Endi cotton panjabi with subtle tonal placket embroidery.")
                    .description("<p>Crafted from breathable handspun Endi cotton, tailored with a mandarin collar and fine resham embroidery along the placket.</p>")
                    .fabricCare("Gentle hand wash in cold water. Dry in shade.")
                    .category(panjabi).brand(heritage)
                    .basePrice(new BigDecimal("3450.00")).compareAtPrice(new BigDecimal("3900.00"))
                    .isFeatured(true).isNewArrival(true).isTrending(true).isPublished(true).badgeText("NEW").build();
            p2.getVariants().add(ProductVariant.builder().product(p2).sku("KK-MN-PNJ-001-M").sizeLabel("M").colorName("Ivory").colorHex("#F4EFE6").stockQty(18).isActive(true).sortOrder(1).build());
            p2.getVariants().add(ProductVariant.builder().product(p2).sku("KK-MN-PNJ-001-L").sizeLabel("L").colorName("Ivory").colorHex("#F4EFE6").stockQty(25).isActive(true).sortOrder(2).build());
            p2.getVariants().add(ProductVariant.builder().product(p2).sku("KK-MN-PNJ-001-XL").sizeLabel("XL").colorName("Ivory").colorHex("#F4EFE6").stockQty(14).isActive(true).sortOrder(3).build());

            Product p3 = Product.builder()
                    .sku("KK-WM-KRT-001").name("Indigo Block-Print Cotton Kurta").slug("indigo-block-print-cotton-kurta")
                    .shortDescription("A-line cotton kurta featuring hand-carved wooden block motifs.")
                    .description("<p>Designed for effortless daily elegance, this natural indigo-dyed cotton kurta offers side pockets and delicate kantha stitch detailing.</p>")
                    .fabricCare("Wash separately in cold water.")
                    .category(kurta).brand(urban)
                    .basePrice(new BigDecimal("2250.00"))
                    .isFeatured(true).isNewArrival(true).isTrending(false).isPublished(true).badgeText("BESTSELLER").build();
            p3.getVariants().add(ProductVariant.builder().product(p3).sku("KK-WM-KRT-001-S").sizeLabel("S").colorName("Indigo").colorHex("#263B5E").stockQty(15).isActive(true).sortOrder(1).build());
            p3.getVariants().add(ProductVariant.builder().product(p3).sku("KK-WM-KRT-001-M").sizeLabel("M").colorName("Indigo").colorHex("#263B5E").stockQty(20).isActive(true).sortOrder(2).build());

            Product p4 = Product.builder()
                    .sku("KK-HM-DEC-001").name("Nakshi Kantha Hand-Stitched Throw").slug("nakshi-kantha-hand-stitched-throw")
                    .shortDescription("Reversible organic cotton throw with traditional running-stitch storytelling.")
                    .description("<p>Hand-stitched by rural women artisans, this lightweight throw brings warmth and heritage texture to living spaces.</p>")
                    .fabricCare("Gentle machine wash on cold cycle.")
                    .category(homeDecor).brand(heritage)
                    .basePrice(new BigDecimal("4800.00")).compareAtPrice(new BigDecimal("5400.00"))
                    .isFeatured(true).isNewArrival(false).isTrending(true).isPublished(true).badgeText("CRAFT").build();
            p4.getVariants().add(ProductVariant.builder().product(p4).sku("KK-HM-DEC-001-STD").sizeLabel("150x220 cm").colorName("Warm Earth").colorHex("#A85C3A").stockQty(9).isActive(true).sortOrder(1).build());

            productRepository.saveAll(List.of(p1, p2, p3, p4));
        }
    }

    private void seedHomeSections() {
        if (homeSectionRepository.count() > 0) return;

        HomeSection hero = homeSectionRepository.save(HomeSection.builder()
                .sectionType("HERO_SLIDER").title("Hero Showcase").configJson("{\"autoplay\":true,\"intervalMs\":5500}").sortOrder(1).isPublished(true).build());
        bannerRepository.save(Banner.builder().sectionId(hero.getId()).title("The Autumn Heritage Edit").subtitle("Handloom Jamdani, Muslin & Terracotta-dyed ensembles crafted for effortless grace.").badgeText("NEW COLLECTION").ctaText("Shop Women").ctaUrl("/shop/women").sortOrder(1).isActive(true).build());
        bannerRepository.save(Banner.builder().sectionId(hero.getId()).title("Tailored Menswear & Panjabis").subtitle("Breathable cottons and intricate hand embroidery for festive evenings.").badgeText("MENSWEAR 2026").ctaText("Explore Men").ctaUrl("/shop/men").sortOrder(2).isActive(true).build());

        homeSectionRepository.save(HomeSection.builder().sectionType("CATEGORY_GRID").title("Shop by Department").subtitle("Curated artisanal collections for wardrobe and home").configJson("{\"columns\":6}").sortOrder(2).isPublished(true).build());
        homeSectionRepository.save(HomeSection.builder().sectionType("PRODUCT_CAROUSEL").title("New Arrivals").subtitle("Fresh from our artisan looms and design studios").configJson("{\"filter\":\"new\",\"limit\":8}").sortOrder(3).isPublished(true).build());
        homeSectionRepository.save(HomeSection.builder().sectionType("SPLIT_STORY").title("The Jamdani Revival").subtitle("Every motif woven by hand over weeks of patient mastery in Narayanganj.").sortOrder(4).isPublished(true).build());
        homeSectionRepository.save(HomeSection.builder().sectionType("PRODUCT_CAROUSEL").title("Trending Now").subtitle("Most loved silhouettes of the season").configJson("{\"filter\":\"trending\",\"limit\":8}").sortOrder(5).isPublished(true).build());
        homeSectionRepository.save(HomeSection.builder().sectionType("BRAND_SPOTLIGHT").title("Our House of Brands").subtitle("Distinct expressions of contemporary craft").sortOrder(6).isPublished(true).build());
        homeSectionRepository.save(HomeSection.builder().sectionType("NEWSLETTER").title("Join the kenaKata Circle").subtitle("Receive early access to seasonal lookbooks, artisan stories, and private previews.").sortOrder(7).isPublished(true).build());
    }

    private void seedCommerceAndPages() {
        if (shippingMethodRepository.count() == 0) {
            shippingMethodRepository.saveAll(List.of(
                    ShippingMethod.builder().name("Standard Dhaka Delivery").code("DHAKA_STD").description("Doorstep delivery inside Dhaka Metro").baseRate(new BigDecimal("80.00")).freeAboveAmount(new BigDecimal("3000.00")).estimatedDays("2-3 Business Days").isActive(true).sortOrder(1).build(),
                    ShippingMethod.builder().name("Nationwide Courier").code("NATIONWIDE").description("Reliable courier across all districts").baseRate(new BigDecimal("150.00")).freeAboveAmount(new BigDecimal("5000.00")).estimatedDays("3-5 Business Days").isActive(true).sortOrder(2).build(),
                    ShippingMethod.builder().name("Express Same-Day").code("EXPRESS").description("Priority dispatch before 2 PM").baseRate(new BigDecimal("220.00")).estimatedDays("Same Day").isActive(true).sortOrder(3).build()
            ));
        }

        if (paymentMethodRepository.count() == 0) {
            paymentMethodRepository.saveAll(List.of(
                    PaymentMethod.builder().name("Cash on Delivery").code("COD").description("Pay in cash upon receiving your parcel").isActive(true).sortOrder(1).build(),
                    PaymentMethod.builder().name("Mobile Financial Service (bKash / Nagad)").code("MFS").description("Instant digital wallet checkout").isActive(true).sortOrder(2).build(),
                    PaymentMethod.builder().name("Credit / Debit Card").code("CARD").description("Visa, Mastercard & Amex").isActive(true).sortOrder(3).build()
            ));
        }

        if (couponRepository.count() == 0) {
            couponRepository.saveAll(List.of(
                    Coupon.builder().code("WELCOME10").description("10% off your first kenaKata order").discountType("PERCENTAGE").discountValue(new BigDecimal("10.00")).minOrderAmount(new BigDecimal("1000.00")).maxDiscountAmount(new BigDecimal("1500.00")).usageLimit(1000).isActive(true).build(),
                    Coupon.builder().code("HERITAGE500").description("Flat ৳500 off orders above ৳4,000").discountType("FIXED").discountValue(new BigDecimal("500.00")).minOrderAmount(new BigDecimal("4000.00")).maxDiscountAmount(new BigDecimal("500.00")).usageLimit(500).isActive(true).build()
            ));
        }

        if (filterConfigRepository.count() == 0) {
            filterConfigRepository.saveAll(List.of(
                    SearchFilterConfig.builder().filterKey("category").label("Category").filterType("CATEGORY").sortOrder(1).isActive(true).build(),
                    SearchFilterConfig.builder().filterKey("brand").label("Brand").filterType("BRAND").sortOrder(2).isActive(true).build(),
                    SearchFilterConfig.builder().filterKey("price").label("Price Range").filterType("PRICE_RANGE").sortOrder(3).isActive(true).build(),
                    SearchFilterConfig.builder().filterKey("size").label("Size").filterType("SIZE").sortOrder(4).isActive(true).build(),
                    SearchFilterConfig.builder().filterKey("sort").label("Sort By").filterType("SORT").sortOrder(5).isActive(true).build()
            ));
        }

        if (cmsPageRepository.count() == 0) {
            cmsPageRepository.saveAll(List.of(
                    CmsPage.builder().title("About kenaKata").slug("about-us").excerpt("Celebrating artisans and contemporary lifestyle.").contentHtml("<h2>Our Craft &amp; Heritage</h2><p>kenaKata partners directly with master weavers, potters, and embroiderers to bring timeless handcrafted fashion and home décor to modern wardrobes.</p>").isPublished(true).build(),
                    CmsPage.builder().title("Size Guide").slug("size-guide").excerpt("Measurements for Women, Men, and Kids apparel.").contentHtml("<h2>Apparel Size Chart</h2><p>All measurements are in inches. For tailored panjabis and kurtas, choose your true chest size.</p>").isPublished(true).build(),
                    CmsPage.builder().title("Shipping & Returns").slug("shipping-returns").excerpt("Delivery timelines and 7-day easy exchange policy.").contentHtml("<h2>Delivery &amp; Exchanges</h2><p>Orders are dispatched within 24 hours. Unused items with original tags may be exchanged within 7 days.</p>").isPublished(true).build(),
                    CmsPage.builder().title("Privacy Policy").slug("privacy-policy").excerpt("How kenaKata protects your personal data.").contentHtml("<h2>Privacy Commitment</h2><p>We respect your privacy and safeguard your account and order information.</p>").isPublished(true).build(),
                    CmsPage.builder().title("Terms & Conditions").slug("terms-conditions").excerpt("Terms of use for kenaKata storefront.").contentHtml("<h2>Terms of Service</h2><p>By placing an order on kenaKata, you agree to our transparent pricing and return guidelines.</p>").isPublished(true).build(),
                    CmsPage.builder().title("Contact Us").slug("contact-us").excerpt("Reach our customer care studio.").contentHtml("<h2>Customer Care</h2><p>Email care@kenakata.com or call +880 9612-000000 Saturday through Thursday, 9 AM to 8 PM.</p>").isPublished(true).build()
            ));
        }
    }

    private SiteSetting setting(String key, String value, String group, String type, String desc) {
        return SiteSetting.builder()
                .settingKey(key)
                .settingValue(value)
                .settingGroup(group)
                .valueType(type)
                .description(desc)
                .isPublic(true)
                .build();
    }
}
