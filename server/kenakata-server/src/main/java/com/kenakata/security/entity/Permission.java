package com.kenakata.security.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "E_T_PERMISSIONS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Permission {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_PERMISSIONS_GEN")
    @SequenceGenerator(name = "E_S_PERMISSIONS_GEN", sequenceName = "E_S_PERMISSIONS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "CODE", nullable = false, unique = true, length = 100)
    private String code;

    @Column(name = "NAME", nullable = false, length = 150)
    private String name;

    @Column(name = "MODULE", nullable = false, length = 80)
    private String module;
}
