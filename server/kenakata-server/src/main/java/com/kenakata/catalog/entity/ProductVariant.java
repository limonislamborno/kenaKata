package com.kenakata.catalog.entity;

import com.kenakata.media.entity.MediaFile;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "E_T_PRODUCT_VARIANTS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProductVariant {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_PRODUCT_VARIANTS_GEN")
    @SequenceGenerator(name = "E_S_PRODUCT_VARIANTS_GEN", sequenceName = "E_S_PRODUCT_VARIANTS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "PRODUCT_ID", nullable = false)
    private Product product;

    @Column(name = "SKU", nullable = false, unique = true, length = 100)
    private String sku;

    @Column(name = "SIZE_LABEL", length = 40)
    private String sizeLabel;

    @Column(name = "COLOR_NAME", length = 60)
    private String colorName;

    @Column(name = "COLOR_HEX", length = 20)
    private String colorHex;

    @Column(name = "PRICE_OVERRIDE", precision = 12, scale = 2)
    private BigDecimal priceOverride;

    @Column(name = "STOCK_QTY", nullable = false)
    @Builder.Default
    private Integer stockQty = 0;

    @Column(name = "LOW_STOCK_THRESHOLD", nullable = false)
    @Builder.Default
    private Integer lowStockThreshold = 5;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MEDIA_ID")
    private MediaFile media;

    @Column(name = "IS_ACTIVE", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "SORT_ORDER", nullable = false)
    @Builder.Default
    private Integer sortOrder = 0;
}
