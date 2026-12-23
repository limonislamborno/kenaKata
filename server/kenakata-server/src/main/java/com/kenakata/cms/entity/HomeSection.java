package com.kenakata.cms.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "E_T_HOME_SECTIONS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class HomeSection {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_HOME_SECTIONS_GEN")
    @SequenceGenerator(name = "E_S_HOME_SECTIONS_GEN", sequenceName = "E_S_HOME_SECTIONS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "SECTION_TYPE", nullable = false, length = 50)
    private String sectionType;

    @Column(name = "TITLE", length = 200)
    private String title;

    @Column(name = "SUBTITLE", length = 350)
    private String subtitle;

    @Lob
    @Column(name = "CONFIG_JSON")
    private String configJson;

    @Column(name = "SORT_ORDER", nullable = false)
    @Builder.Default
    private Integer sortOrder = 0;

    @Column(name = "IS_PUBLISHED", nullable = false)
    @Builder.Default
    private Boolean isPublished = true;

    @Column(name = "START_AT")
    private Instant startAt;

    @Column(name = "END_AT")
    private Instant endAt;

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
