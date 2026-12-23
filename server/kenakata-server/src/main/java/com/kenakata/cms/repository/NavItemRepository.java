package com.kenakata.cms.repository;

import com.kenakata.cms.entity.NavItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface NavItemRepository extends JpaRepository<NavItem, Long> {
    List<NavItem> findByMenuIdAndIsActiveTrueOrderBySortOrderAscIdAsc(Long menuId);
    List<NavItem> findByMenuIdOrderBySortOrderAscIdAsc(Long menuId);
}
