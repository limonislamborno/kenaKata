package com.kenakata.catalog.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "E_T_PRODUCTS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_PRODUCTS_GEN")
    @SequenceGenerator(name = "E_S_PRODUCTS_GEN", sequenceName = "E_S_PRODUCTS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "SKU", nullable = false, unique = true, length = 80)
    private String sku;

    @Column(name = "NAME", nullable = false, length = 220)
    private String name;

    @Column(name = "SLUG", nullable = false, unique = true, length = 240)
    private String slug;

    @Column(name = "SHORT_DESCRIPTION", length = 500)
    private String shortDescription;

    @Lob
    @Column(name = "DESCRIPTION")
    private String description;

    @Lob
    @Column(name = "FABRIC_CARE")
    private String fabricCare;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "CATEGORY_ID", nullable = false)
    private Category category;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "BRAND_ID")
    private Brand brand;

    @Column(name = "BASE_PRICE", nullable = false, precision = 12, scale = 2)
    private BigDecimal basePrice;

    @Column(name = "COMPARE_AT_PRICE", precision = 12, scale = 2)
    private BigDecimal compareAtPrice;

    @Column(name = "COST_PRICE", precision = 12, scale = 2)
    private BigDecimal costPrice;

    @Column(name = "IS_FEATURED", nullable = false)
    @Builder.Default
    private Boolean isFeatured = false;

    @Column(name = "IS_NEW_ARRIVAL", nullable = false)
    @Builder.Default
    private Boolean isNewArrival = false;

    @Column(name = "IS_TRENDING", nullable = false)
    @Builder.Default
    private Boolean isTrending = false;

    @Column(name = "IS_PUBLISHED", nullable = false)
    @Builder.Default
    private Boolean isPublished = true;

    @Column(name = "BADGE_TEXT", length = 50)
    private String badgeText;

    @Column(name = "WEIGHT_GRAMS")
    @Builder.Default
    private Integer weightGrams = 300;

    @Column(name = "AVG_RATING", nullable = false, precision = 3, scale = 2)
    @Builder.Default
    private BigDecimal avgRating = BigDecimal.ZERO;

    @Column(name = "REVIEW_COUNT", nullable = false)
    @Builder.Default
    private Integer reviewCount = 0;

    @Column(name = "SEO_TITLE", length = 200)
    private String seoTitle;

    @Column(name = "SEO_DESCRIPTION", length = 500)
    private String seoDescription;

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    @Builder.Default
    private List<ProductVariant> variants = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    @Builder.Default
    private List<ProductImage> images = new ArrayList<>();

    @OneToMany(mappedBy = "product", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("sortOrder ASC")
    @Builder.Default
    private List<ProductAttribute> attributes = new ArrayList<>();

    @Column(name = "CREATED_AT", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "UPDATED_AT", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (createdAt == null) createdAt = now;
        if (updatedAt == null) updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }
}
