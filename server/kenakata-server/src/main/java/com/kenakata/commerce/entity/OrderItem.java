package com.kenakata.commerce.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "E_T_ORDER_ITEMS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_ORDER_ITEMS_GEN")
    @SequenceGenerator(name = "E_S_ORDER_ITEMS_GEN", sequenceName = "E_S_ORDER_ITEMS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ORDER_ID", nullable = false)
    private Order order;

    @Column(name = "PRODUCT_ID")
    private Long productId;

    @Column(name = "VARIANT_ID")
    private Long variantId;

    @Column(name = "PRODUCT_NAME", nullable = false, length = 220)
    private String productName;

    @Column(name = "VARIANT_LABEL", length = 120)
    private String variantLabel;

    @Column(name = "SKU", nullable = false, length = 100)
    private String sku;

    @Column(name = "QUANTITY", nullable = false)
    private Integer quantity;

    @Column(name = "UNIT_PRICE", nullable = false, precision = 12, scale = 2)
    private BigDecimal unitPrice;

    @Column(name = "LINE_TOTAL", nullable = false, precision = 12, scale = 2)
    private BigDecimal lineTotal;

    @Column(name = "IMAGE_URL", length = 500)
    private String imageUrl;
}
