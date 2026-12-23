package com.kenakata.cms.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "E_T_SEARCH_FILTER_CONFIGS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SearchFilterConfig {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_SEARCH_FILTERS_GEN")
    @SequenceGenerator(name = "E_S_SEARCH_FILTERS_GEN", sequenceName = "E_S_SEARCH_FILTERS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "FILTER_KEY", nullable = false, unique = true, length = 80)
    private String filterKey;

    @Column(name = "LABEL", nullable = false, length = 120)
    private String label;

    @Column(name = "FILTER_TYPE", nullable = false, length = 30)
    private String filterType;

    @Lob
    @Column(name = "CONFIG_JSON")
    private String configJson;

    @Column(name = "SORT_ORDER", nullable = false)
    @Builder.Default
    private Integer sortOrder = 0;

    @Column(name = "IS_ACTIVE", nullable = false)
    @Builder.Default
    private Boolean isActive = true;
}
