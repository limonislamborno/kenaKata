package com.kenakata.media.repository;

import com.kenakata.media.entity.MediaFile;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface MediaFileRepository extends JpaRepository<MediaFile, Long> {
    Page<MediaFile> findByFolderIgnoreCaseOrderByCreatedAtDesc(String folder, Pageable pageable);
    Page<MediaFile> findByOriginalNameContainingIgnoreCaseOrAltTextContainingIgnoreCaseOrderByCreatedAtDesc(
            String originalName, String altText, Pageable pageable);
}
