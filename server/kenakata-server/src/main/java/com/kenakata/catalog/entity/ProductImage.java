package com.kenakata.catalog.entity;

import com.kenakata.media.entity.MediaFile;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "E_T_PRODUCT_IMAGES")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProductImage {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_PRODUCT_IMAGES_GEN")
    @SequenceGenerator(name = "E_S_PRODUCT_IMAGES_GEN", sequenceName = "E_S_PRODUCT_IMAGES", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "PRODUCT_ID", nullable = false)
    private Product product;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MEDIA_ID", nullable = false)
    private MediaFile media;

    @Column(name = "ALT_TEXT", length = 255)
    private String altText;

    @Column(name = "SORT_ORDER", nullable = false)
    @Builder.Default
    private Integer sortOrder = 0;

    @Column(name = "IS_PRIMARY", nullable = false)
    @Builder.Default
    private Boolean isPrimary = false;
}
