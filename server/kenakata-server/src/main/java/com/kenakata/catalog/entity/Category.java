package com.kenakata.catalog.entity;

import com.kenakata.media.entity.MediaFile;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "E_T_CATEGORIES")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_CATEGORIES_GEN")
    @SequenceGenerator(name = "E_S_CATEGORIES_GEN", sequenceName = "E_S_CATEGORIES", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "PARENT_ID")
    private Long parentId;

    @Column(name = "NAME", nullable = false, length = 120)
    private String name;

    @Column(name = "SLUG", nullable = false, unique = true, length = 150)
    private String slug;

    @Column(name = "DESCRIPTION", length = 1000)
    private String description;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "IMAGE_MEDIA_ID")
    private MediaFile imageMedia;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "BANNER_MEDIA_ID")
    private MediaFile bannerMedia;

    @Column(name = "SORT_ORDER", nullable = false)
    @Builder.Default
    private Integer sortOrder = 0;

    @Column(name = "IS_FEATURED", nullable = false)
    @Builder.Default
    private Boolean isFeatured = false;

    @Column(name = "IS_ACTIVE", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "SEO_TITLE", length = 200)
    private String seoTitle;

    @Column(name = "SEO_DESCRIPTION", length = 500)
    private String seoDescription;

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
