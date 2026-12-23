package com.kenakata.catalog.repository;

import com.kenakata.catalog.entity.Brand;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface BrandRepository extends JpaRepository<Brand, Long> {
    Optional<Brand> findBySlug(String slug);
    List<Brand> findByIsActiveTrueOrderBySortOrderAscIdAsc();
    List<Brand> findAllByOrderBySortOrderAscIdAsc();
}
