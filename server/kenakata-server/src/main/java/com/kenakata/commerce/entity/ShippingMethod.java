package com.kenakata.commerce.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "E_T_SHIPPING_METHODS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ShippingMethod {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_SHIPPING_METHODS_GEN")
    @SequenceGenerator(name = "E_S_SHIPPING_METHODS_GEN", sequenceName = "E_S_SHIPPING_METHODS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "NAME", nullable = false, length = 120)
    private String name;

    @Column(name = "CODE", nullable = false, unique = true, length = 50)
    private String code;

    @Column(name = "DESCRIPTION", length = 300)
    private String description;

    @Column(name = "BASE_RATE", nullable = false, precision = 12, scale = 2)
    private BigDecimal baseRate;

    @Column(name = "FREE_ABOVE_AMOUNT", precision = 12, scale = 2)
    private BigDecimal freeAboveAmount;

    @Column(name = "ESTIMATED_DAYS", length = 60)
    private String estimatedDays;

    @Column(name = "IS_ACTIVE", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "SORT_ORDER", nullable = false)
    @Builder.Default
    private Integer sortOrder = 0;
}
