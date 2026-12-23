package com.kenakata.cms.repository;

import com.kenakata.cms.entity.NavMenu;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface NavMenuRepository extends JpaRepository<NavMenu, Long> {
    Optional<NavMenu> findByCode(String code);
    List<NavMenu> findByIsActiveTrueOrderByLocationAscIdAsc();
}
