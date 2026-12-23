package com.kenakata.catalog.repository;

import com.kenakata.catalog.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    Optional<Category> findBySlug(String slug);
    List<Category> findByIsActiveTrueOrderBySortOrderAscIdAsc();
    List<Category> findByIsActiveTrueAndIsFeaturedTrueOrderBySortOrderAscIdAsc();
    List<Category> findAllByOrderBySortOrderAscIdAsc();
}
