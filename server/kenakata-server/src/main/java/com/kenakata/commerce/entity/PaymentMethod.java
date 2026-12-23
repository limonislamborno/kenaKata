package com.kenakata.commerce.entity;

import com.kenakata.media.entity.MediaFile;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "E_T_PAYMENT_METHODS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class PaymentMethod {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_PAYMENT_METHODS_GEN")
    @SequenceGenerator(name = "E_S_PAYMENT_METHODS_GEN", sequenceName = "E_S_PAYMENT_METHODS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "NAME", nullable = false, length = 120)
    private String name;

    @Column(name = "CODE", nullable = false, unique = true, length = 50)
    private String code;

    @Column(name = "DESCRIPTION", length = 300)
    private String description;

    @Column(name = "INSTRUCTIONS", length = 1000)
    private String instructions;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ICON_MEDIA_ID")
    private MediaFile iconMedia;

    @Column(name = "IS_ACTIVE", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "SORT_ORDER", nullable = false)
    @Builder.Default
    private Integer sortOrder = 0;
}
