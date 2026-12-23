package com.kenakata.cms.entity;

import com.kenakata.media.entity.MediaFile;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "E_T_NAV_ITEMS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class NavItem {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_NAV_ITEMS_GEN")
    @SequenceGenerator(name = "E_S_NAV_ITEMS_GEN", sequenceName = "E_S_NAV_ITEMS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "MENU_ID", nullable = false)
    private Long menuId;

    @Column(name = "PARENT_ID")
    private Long parentId;

    @Column(name = "LABEL", nullable = false, length = 120)
    private String label;

    @Column(name = "URL", nullable = false, length = 300)
    private String url;

    @Column(name = "ITEM_TYPE", nullable = false, length = 30)
    @Builder.Default
    private String itemType = "LINK";

    @Column(name = "TARGET_ID")
    private Long targetId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "IMAGE_MEDIA_ID")
    private MediaFile imageMedia;

    @Column(name = "BADGE_TEXT", length = 40)
    private String badgeText;

    @Column(name = "SORT_ORDER", nullable = false)
    @Builder.Default
    private Integer sortOrder = 0;

    @Column(name = "IS_ACTIVE", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "OPEN_IN_NEW_TAB", nullable = false)
    @Builder.Default
    private Boolean openInNewTab = false;
}
