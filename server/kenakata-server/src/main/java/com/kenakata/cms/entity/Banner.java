package com.kenakata.cms.entity;

import com.kenakata.media.entity.MediaFile;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;

@Entity
@Table(name = "E_T_BANNERS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Banner {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_BANNERS_GEN")
    @SequenceGenerator(name = "E_S_BANNERS_GEN", sequenceName = "E_S_BANNERS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "SECTION_ID")
    private Long sectionId;

    @Column(name = "TITLE", nullable = false, length = 200)
    private String title;

    @Column(name = "SUBTITLE", length = 400)
    private String subtitle;

    @Column(name = "BADGE_TEXT", length = 60)
    private String badgeText;

    @Column(name = "CTA_TEXT", length = 80)
    private String ctaText;

    @Column(name = "CTA_URL", length = 300)
    private String ctaUrl;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "DESKTOP_MEDIA_ID")
    private MediaFile desktopMedia;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "MOBILE_MEDIA_ID")
    private MediaFile mobileMedia;

    @Column(name = "TEXT_COLOR", length = 30)
    @Builder.Default
    private String textColor = "#FFFFFF";

    @Column(name = "OVERLAY_OPACITY", precision = 3, scale = 2)
    @Builder.Default
    private BigDecimal overlayOpacity = new BigDecimal("0.35");

    @Column(name = "SORT_ORDER", nullable = false)
    @Builder.Default
    private Integer sortOrder = 0;

    @Column(name = "IS_ACTIVE", nullable = false)
    @Builder.Default
    private Boolean isActive = true;
}
