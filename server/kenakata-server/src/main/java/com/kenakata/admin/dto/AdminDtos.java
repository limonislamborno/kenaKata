package com.kenakata.admin.dto;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public class AdminDtos {

    @Data @Builder
    public static class DashboardSummary {
        private long totalProducts;
        private long totalOrders;
        private long pendingOrders;
        private long totalCustomers;
        private long lowStockVariants;
        private BigDecimal totalRevenue;
    }

    @Data
    public static class SiteSettingUpsert {
        private String settingKey;
        private String settingValue;
        private String settingGroup;
        private String valueType;
        private String description;
        private Boolean isPublic;
    }

    @Data
    public static class CategoryRequest {
        private Long parentId;
        private String name;
        private String slug;
        private String description;
        private Long imageMediaId;
        private Long bannerMediaId;
        private Integer sortOrder;
        private Boolean isFeatured;
        private Boolean isActive;
        private String seoTitle;
        private String seoDescription;
    }

    @Data
    public static class BrandRequest {
        private String name;
        private String slug;
        private String description;
        private Long logoMediaId;
        private Long bannerMediaId;
        private Boolean isFeatured;
        private Boolean isActive;
        private Integer sortOrder;
    }

    @Data
    public static class ProductRequest {
        private String sku;
        private String name;
        private String slug;
        private String shortDescription;
        private String description;
        private String fabricCare;
        private Long categoryId;
        private Long brandId;
        private BigDecimal basePrice;
        private BigDecimal compareAtPrice;
        private BigDecimal costPrice;
        private Boolean isFeatured;
        private Boolean isNewArrival;
        private Boolean isTrending;
        private Boolean isPublished;
        private String badgeText;
        private Integer weightGrams;
        private String seoTitle;
        private String seoDescription;
        private List<VariantInput> variants;
        private List<ImageInput> images;
        private List<AttributeInput> attributes;
    }

    @Data
    public static class VariantInput {
        private Long id;
        private String sku;
        private String sizeLabel;
        private String colorName;
        private String colorHex;
        private BigDecimal priceOverride;
        private Integer stockQty;
        private Integer lowStockThreshold;
        private Long mediaId;
        private Boolean isActive;
        private Integer sortOrder;
    }

    @Data
    public static class ImageInput {
        private Long mediaId;
        private String altText;
        private Integer sortOrder;
        private Boolean isPrimary;
    }

    @Data
    public static class AttributeInput {
        private String attrName;
        private String attrValue;
        private Integer sortOrder;
    }

    @Data
    public static class HomeSectionRequest {
        private String sectionType;
        private String title;
        private String subtitle;
        private String configJson;
        private Integer sortOrder;
        private Boolean isPublished;
    }

    @Data
    public static class BannerRequest {
        private Long sectionId;
        private String title;
        private String subtitle;
        private String badgeText;
        private String ctaText;
        private String ctaUrl;
        private Long desktopMediaId;
        private Long mobileMediaId;
        private String textColor;
        private BigDecimal overlayOpacity;
        private Integer sortOrder;
        private Boolean isActive;
    }

    @Data
    public static class NavItemRequest {
        private Long menuId;
        private Long parentId;
        private String label;
        private String url;
        private String itemType;
        private Long targetId;
        private Long imageMediaId;
        private String badgeText;
        private Integer sortOrder;
        private Boolean isActive;
        private Boolean openInNewTab;
    }

    @Data
    public static class OrderStatusUpdateRequest {
        private String status;
        private String paymentStatus;
        private String trackingNumber;
        private String notes;
    }

    @Data
    public static class UserRoleUpdateRequest {
        private String status;
        private List<String> roleNames;
    }

    @Data @Builder
    public static class UserAdminDto {
        private Long id;
        private String email;
        private String fullName;
        private String phone;
        private String status;
        private List<String> roles;
        private java.time.Instant createdAt;
    }

    @Data
    public static class BulkSettingsRequest {
        private Map<String, String> settings;
    }
}
