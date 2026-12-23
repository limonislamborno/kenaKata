package com.kenakata.catalog.repository;

import com.kenakata.catalog.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    Optional<Product> findBySlug(String slug);
    List<Product> findTop12ByIsPublishedTrueAndIsNewArrivalTrueOrderByCreatedAtDesc();
    List<Product> findTop12ByIsPublishedTrueAndIsTrendingTrueOrderByCreatedAtDesc();
    List<Product> findTop12ByIsPublishedTrueAndIsFeaturedTrueOrderByCreatedAtDesc();
    List<Product> findTop12ByIsPublishedTrueOrderByCreatedAtDesc();
    List<Product> findTop8ByCategoryIdAndIdNotAndIsPublishedTrueOrderByCreatedAtDesc(Long categoryId, Long excludeId);
}
