package com.kenakata.commerce.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "E_T_COUPONS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Coupon {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_COUPONS_GEN")
    @SequenceGenerator(name = "E_S_COUPONS_GEN", sequenceName = "E_S_COUPONS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "CODE", nullable = false, unique = true, length = 60)
    private String code;

    @Column(name = "DESCRIPTION", length = 255)
    private String description;

    @Column(name = "DISCOUNT_TYPE", nullable = false, length = 20)
    private String discountType;

    @Column(name = "DISCOUNT_VALUE", nullable = false, precision = 12, scale = 2)
    private BigDecimal discountValue;

    @Column(name = "MIN_ORDER_AMOUNT", precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal minOrderAmount = BigDecimal.ZERO;

    @Column(name = "MAX_DISCOUNT_AMOUNT", precision = 12, scale = 2)
    private BigDecimal maxDiscountAmount;

    @Column(name = "USAGE_LIMIT")
    private Integer usageLimit;

    @Column(name = "USED_COUNT", nullable = false)
    @Builder.Default
    private Integer usedCount = 0;

    @Column(name = "STARTS_AT")
    private Instant startsAt;

    @Column(name = "EXPIRES_AT")
    private Instant expiresAt;

    @Column(name = "IS_ACTIVE", nullable = false)
    @Builder.Default
    private Boolean isActive = true;
}
