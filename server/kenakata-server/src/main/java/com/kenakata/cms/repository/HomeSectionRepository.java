package com.kenakata.cms.repository;

import com.kenakata.cms.entity.HomeSection;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HomeSectionRepository extends JpaRepository<HomeSection, Long> {
    List<HomeSection> findByIsPublishedTrueOrderBySortOrderAscIdAsc();
    List<HomeSection> findAllByOrderBySortOrderAscIdAsc();
}
