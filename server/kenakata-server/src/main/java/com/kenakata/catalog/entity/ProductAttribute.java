package com.kenakata.catalog.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "E_T_PRODUCT_ATTRIBUTES")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProductAttribute {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_PRODUCT_ATTRIBUTES_GEN")
    @SequenceGenerator(name = "E_S_PRODUCT_ATTRIBUTES_GEN", sequenceName = "E_S_PRODUCT_ATTRIBUTES", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "PRODUCT_ID", nullable = false)
    private Product product;

    @Column(name = "ATTR_NAME", nullable = false, length = 100)
    private String attrName;

    @Column(name = "ATTR_VALUE", nullable = false, length = 255)
    private String attrValue;

    @Column(name = "SORT_ORDER", nullable = false)
    @Builder.Default
    private Integer sortOrder = 0;
}
