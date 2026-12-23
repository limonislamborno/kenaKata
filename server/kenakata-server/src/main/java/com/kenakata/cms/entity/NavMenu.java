package com.kenakata.cms.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "E_T_NAV_MENUS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class NavMenu {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_NAV_MENUS_GEN")
    @SequenceGenerator(name = "E_S_NAV_MENUS_GEN", sequenceName = "E_S_NAV_MENUS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "CODE", nullable = false, unique = true, length = 60)
    private String code;

    @Column(name = "NAME", nullable = false, length = 120)
    private String name;

    @Column(name = "LOCATION", nullable = false, length = 30)
    private String location;

    @Column(name = "IS_ACTIVE", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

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
