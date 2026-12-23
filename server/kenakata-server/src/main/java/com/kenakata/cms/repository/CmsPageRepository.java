package com.kenakata.cms.repository;

import com.kenakata.cms.entity.CmsPage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CmsPageRepository extends JpaRepository<CmsPage, Long> {
    Optional<CmsPage> findBySlugAndIsPublishedTrue(String slug);
    Optional<CmsPage> findBySlug(String slug);
    List<CmsPage> findAllByOrderByUpdatedAtDesc();
}
