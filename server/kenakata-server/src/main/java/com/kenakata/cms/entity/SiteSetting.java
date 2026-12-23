package com.kenakata.cms.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "E_T_SITE_SETTINGS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SiteSetting {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_SITE_SETTINGS_GEN")
    @SequenceGenerator(name = "E_S_SITE_SETTINGS_GEN", sequenceName = "E_S_SITE_SETTINGS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "SETTING_KEY", nullable = false, unique = true, length = 120)
    private String settingKey;

    @Lob
    @Column(name = "SETTING_VALUE")
    private String settingValue;

    @Column(name = "SETTING_GROUP", nullable = false, length = 60)
    @Builder.Default
    private String settingGroup = "GENERAL";

    @Column(name = "VALUE_TYPE", nullable = false, length = 30)
    @Builder.Default
    private String valueType = "STRING";

    @Column(name = "DESCRIPTION", length = 255)
    private String description;

    @Column(name = "IS_PUBLIC", nullable = false)
    @Builder.Default
    private Boolean isPublic = true;

    @Column(name = "UPDATED_AT", nullable = false)
    private Instant updatedAt;

    @PrePersist @PreUpdate
    void touch() {
        updatedAt = Instant.now();
    }
}
