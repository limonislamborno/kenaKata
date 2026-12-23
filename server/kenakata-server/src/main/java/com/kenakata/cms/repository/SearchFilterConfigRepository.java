package com.kenakata.cms.repository;

import com.kenakata.cms.entity.SearchFilterConfig;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SearchFilterConfigRepository extends JpaRepository<SearchFilterConfig, Long> {
    List<SearchFilterConfig> findByIsActiveTrueOrderBySortOrderAscIdAsc();
    List<SearchFilterConfig> findAllByOrderBySortOrderAscIdAsc();
}
