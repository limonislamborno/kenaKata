package com.kenakata.media.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "E_T_MEDIA_FILES")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MediaFile {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_MEDIA_FILES_GEN")
    @SequenceGenerator(name = "E_S_MEDIA_FILES_GEN", sequenceName = "E_S_MEDIA_FILES", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "FILE_NAME", nullable = false, length = 255)
    private String fileName;

    @Column(name = "ORIGINAL_NAME", nullable = false, length = 255)
    private String originalName;

    @Column(name = "CONTENT_TYPE", nullable = false, length = 120)
    private String contentType;

    @Column(name = "FILE_SIZE", nullable = false)
    private Long fileSize;

    @Column(name = "STORAGE_PATH", nullable = false, length = 500)
    private String storagePath;

    @Column(name = "PUBLIC_URL", nullable = false, length = 500)
    private String publicUrl;

    @Column(name = "ALT_TEXT", length = 255)
    private String altText;

    @Column(name = "TITLE", length = 255)
    private String title;

    @Column(name = "FOLDER", nullable = false, length = 100)
    @Builder.Default
    private String folder = "general";

    @Column(name = "WIDTH")
    private Integer width;

    @Column(name = "HEIGHT")
    private Integer height;

    @Column(name = "UPLOADED_BY")
    private Long uploadedBy;

    @Column(name = "CREATED_AT", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "UPDATED_AT", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (createdAt == null) createdAt = now;
        if (updatedAt == null) updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }
}
