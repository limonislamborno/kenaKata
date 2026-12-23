package com.kenakata.cms.repository;

import com.kenakata.cms.entity.Banner;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BannerRepository extends JpaRepository<Banner, Long> {
    List<Banner> findBySectionIdAndIsActiveTrueOrderBySortOrderAscIdAsc(Long sectionId);
    List<Banner> findBySectionIdOrderBySortOrderAscIdAsc(Long sectionId);
}
