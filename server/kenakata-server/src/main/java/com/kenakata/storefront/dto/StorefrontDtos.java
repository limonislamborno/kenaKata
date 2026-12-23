package com.kenakata.storefront.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public class StorefrontDtos {

    @Data @Builder
    public static class BootstrapResponse {
        private Map<String, String> settings;
        private List<NavItemDto> headerMenu;
        private List<FooterMenuDto> footerMenus;
        private List<CategoryDto> categories;
        private List<BrandDto> brands;
        private List<FilterConfigDto> searchFilters;
        private List<ShippingMethodDto> shippingMethods;
        private List<PaymentMethodDto> paymentMethods;
    }

    @Data @Builder
    public static class NavItemDto {
        private Long id;
        private Long parentId;
        private String label;
        private String url;
        private String itemType;
        private Long targetId;
        private String imageUrl;
        private String badgeText;
        private Integer sortOrder;
        private Boolean openInNewTab;
        private List<NavItemDto> children;
    }

    @Data @Builder
    public static class FooterMenuDto {
        private String code;
        private String name;
        private List<NavItemDto> items;
    }

    @Data @Builder
    public static class CategoryDto {
        private Long id;
        private Long parentId;
        private String name;
        private String slug;
        private String description;
        private String imageUrl;
        private Long imageMediaId;
        private String bannerUrl;
        private Long bannerMediaId;
        private Integer sortOrder;
        private Boolean isFeatured;
        private Boolean isActive;
        private String seoTitle;
        private String seoDescription;
        private List<CategoryDto> children;
    }

    @Data @Builder
    public static class BrandDto {
        private Long id;
        private String name;
        private String slug;
        private String description;
        private String logoUrl;
        private Long logoMediaId;
        private String bannerUrl;
        private Long bannerMediaId;
        private Boolean isFeatured;
        private Boolean isActive;
        private Integer sortOrder;
    }

    @Data @Builder
    public static class ProductSummaryDto {
        private Long id;
        private String sku;
        private String name;
        private String slug;
        private String shortDescription;
        private String categoryName;
        private String categorySlug;
        private String brandName;
        private String brandSlug;
        private BigDecimal basePrice;
        private BigDecimal compareAtPrice;
        private Integer discountPercent;
        private String badgeText;
        private Boolean isFeatured;
        private Boolean isNewArrival;
        private Boolean isTrending;
        private Boolean isPublished;
        private BigDecimal avgRating;
        private Integer reviewCount;
        private Integer totalStock;
        private String primaryImageUrl;
        private String secondaryImageUrl;
        private List<String> availableSizes;
        private List<ColorSwatchDto> availableColors;
    }

    @Data @Builder
    public static class ColorSwatchDto {
        private String name;
        private String hex;
    }

    @Data @Builder
    public static class ProductDetailDto {
        private Long id;
        private String sku;
        private String name;
        private String slug;
        private String shortDescription;
        private String description;
        private String fabricCare;
        private Long categoryId;
        private String categoryName;
        private String categorySlug;
        private Long brandId;
        private String brandName;
        private String brandSlug;
        private BigDecimal basePrice;
        private BigDecimal compareAtPrice;
        private Integer discountPercent;
        private String badgeText;
        private Boolean isFeatured;
        private Boolean isNewArrival;
        private Boolean isTrending;
        private Boolean isPublished;
        private Integer weightGrams;
        private BigDecimal avgRating;
        private Integer reviewCount;
        private String seoTitle;
        private String seoDescription;
        private List<ProductImageDto> images;
        private List<ProductVariantDto> variants;
        private List<ProductAttributeDto> attributes;
        private List<ReviewDto> reviews;
        private List<ProductSummaryDto> relatedProducts;
    }

    @Data @Builder
    public static class ProductImageDto {
        private Long id;
        private Long mediaId;
        private String url;
        private String altText;
        private Integer sortOrder;
        private Boolean isPrimary;
    }

    @Data @Builder
    public static class ProductVariantDto {
        private Long id;
        private String sku;
        private String sizeLabel;
        private String colorName;
        private String colorHex;
        private BigDecimal priceOverride;
        private Integer stockQty;
        private Integer lowStockThreshold;
        private Long mediaId;
        private String imageUrl;
        private Boolean isActive;
        private Integer sortOrder;
    }

    @Data @Builder
    public static class ProductAttributeDto {
        private Long id;
        private String attrName;
        private String attrValue;
        private Integer sortOrder;
    }

    @Data @Builder
    public static class ReviewDto {
        private Long id;
        private Long userId;
        private String authorName;
        private Integer rating;
        private String title;
        private String commentText;
        private Boolean isVerifiedPurchase;
        private Instant createdAt;
    }

    @Data @Builder
    public static class HomeSectionDto {
        private Long id;
        private String sectionType;
        private String title;
        private String subtitle;
        private String configJson;
        private Integer sortOrder;
        private Boolean isPublished;
        private List<BannerDto> banners;
        private List<ProductSummaryDto> products;
        private List<CategoryDto> categories;
        private List<BrandDto> brands;
    }

    @Data @Builder
    public static class BannerDto {
        private Long id;
        private Long sectionId;
        private String title;
        private String subtitle;
        private String badgeText;
        private String ctaText;
        private String ctaUrl;
        private Long desktopMediaId;
        private String desktopImageUrl;
        private Long mobileMediaId;
        private String mobileImageUrl;
        private String textColor;
        private BigDecimal overlayOpacity;
        private Integer sortOrder;
        private Boolean isActive;
    }

    @Data @Builder
    public static class FilterConfigDto {
        private Long id;
        private String filterKey;
        private String label;
        private String filterType;
        private String configJson;
        private Integer sortOrder;
    }

    @Data @Builder
    public static class ShippingMethodDto {
        private Long id;
        private String name;
        private String code;
        private String description;
        private BigDecimal baseRate;
        private BigDecimal freeAboveAmount;
        private String estimatedDays;
        private Boolean isActive;
        private Integer sortOrder;
    }

    @Data @Builder
    public static class PaymentMethodDto {
        private Long id;
        private String name;
        private String code;
        private String description;
        private String instructions;
        private Long iconMediaId;
        private String iconUrl;
        private Boolean isActive;
        private Integer sortOrder;
    }

    @Data @Builder
    public static class CmsPageDto {
        private Long id;
        private String title;
        private String slug;
        private String excerpt;
        private String contentHtml;
        private Long bannerMediaId;
        private String bannerUrl;
        private Boolean isPublished;
        private String seoTitle;
        private String seoDescription;
        private Instant updatedAt;
    }
}
