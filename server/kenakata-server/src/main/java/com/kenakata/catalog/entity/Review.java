package com.kenakata.catalog.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "E_T_REVIEWS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_REVIEWS_GEN")
    @SequenceGenerator(name = "E_S_REVIEWS_GEN", sequenceName = "E_S_REVIEWS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "PRODUCT_ID", nullable = false)
    private Long productId;

    @Column(name = "USER_ID", nullable = false)
    private Long userId;

    @Column(name = "RATING", nullable = false)
    private Integer rating;

    @Column(name = "TITLE", length = 180)
    private String title;

    @Column(name = "COMMENT_TEXT", length = 2000)
    private String commentText;

    @Column(name = "IS_VERIFIED_PURCHASE", nullable = false)
    @Builder.Default
    private Boolean isVerifiedPurchase = false;

    @Column(name = "IS_APPROVED", nullable = false)
    @Builder.Default
    private Boolean isApproved = true;

    @Column(name = "CREATED_AT", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) createdAt = Instant.now();
    }
}
