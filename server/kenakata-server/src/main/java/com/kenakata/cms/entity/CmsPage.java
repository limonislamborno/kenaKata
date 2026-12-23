package com.kenakata.cms.entity;

import com.kenakata.media.entity.MediaFile;
import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "E_T_CMS_PAGES")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CmsPage {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_CMS_PAGES_GEN")
    @SequenceGenerator(name = "E_S_CMS_PAGES_GEN", sequenceName = "E_S_CMS_PAGES", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "TITLE", nullable = false, length = 200)
    private String title;

    @Column(name = "SLUG", nullable = false, unique = true, length = 200)
    private String slug;

    @Column(name = "EXCERPT", length = 500)
    private String excerpt;

    @Lob
    @Column(name = "CONTENT_HTML")
    private String contentHtml;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "BANNER_MEDIA_ID")
    private MediaFile bannerMedia;

    @Column(name = "IS_PUBLISHED", nullable = false)
    @Builder.Default
    private Boolean isPublished = true;

    @Column(name = "SHOW_IN_SITEMAP", nullable = false)
    @Builder.Default
    private Boolean showInSitemap = true;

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
