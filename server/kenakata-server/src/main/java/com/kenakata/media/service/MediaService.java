package com.kenakata.media.service;

import com.kenakata.common.BadRequestException;
import com.kenakata.common.ResourceNotFoundException;
import com.kenakata.media.entity.MediaFile;
import com.kenakata.media.repository.MediaFileRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MediaService {

    private final MediaFileRepository mediaFileRepository;

    @Value("${kenakata.storage.upload-dir:./uploads}")
    private String uploadDir;

    @Value("${kenakata.storage.public-base-url:http://localhost:8080/media}")
    private String publicBaseUrl;

    public Page<MediaFile> list(String folder, String search, Pageable pageable) {
        if (StringUtils.hasText(search)) {
            return mediaFileRepository
                    .findByOriginalNameContainingIgnoreCaseOrAltTextContainingIgnoreCaseOrderByCreatedAtDesc(
                            search, search, pageable);
        }
        if (StringUtils.hasText(folder) && !"all".equalsIgnoreCase(folder)) {
            return mediaFileRepository.findByFolderIgnoreCaseOrderByCreatedAtDesc(folder, pageable);
        }
        return mediaFileRepository.findAll(pageable);
    }

    @Transactional
    public MediaFile upload(MultipartFile file, String folder, String altText, String title, Long userId) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException("File cannot be empty");
        }
        String cleanFolder = sanitizeFolder(folder);
        String originalName = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : "file");
        String ext = "";
        int dotIdx = originalName.lastIndexOf('.');
        if (dotIdx >= 0) {
            ext = originalName.substring(dotIdx).toLowerCase();
        }
        String storedName = UUID.randomUUID() + ext;
        Path targetDir = Paths.get(uploadDir, cleanFolder).toAbsolutePath().normalize();
        Path targetPath = targetDir.resolve(storedName);

        try {
            Files.createDirectories(targetDir);
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new BadRequestException("Failed to store uploaded file: " + e.getMessage());
        }

        String relativePath = cleanFolder + "/" + storedName;
        String publicUrl = publicBaseUrl.replaceAll("/+$", "") + "/" + relativePath;

        MediaFile entity = MediaFile.builder()
                .fileName(storedName)
                .originalName(originalName)
                .contentType(file.getContentType() != null ? file.getContentType() : "application/octet-stream")
                .fileSize(file.getSize())
                .storagePath(relativePath)
                .publicUrl(publicUrl)
                .altText(StringUtils.hasText(altText) ? altText : originalName)
                .title(StringUtils.hasText(title) ? title : originalName)
                .folder(cleanFolder)
                .uploadedBy(userId)
                .build();

        return mediaFileRepository.save(entity);
    }

    @Transactional
    public MediaFile replace(Long id, MultipartFile file, String altText, String title) {
        MediaFile existing = mediaFileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Media file not found"));

        if (file != null && !file.isEmpty()) {
            Path oldPath = Paths.get(uploadDir, existing.getStoragePath()).toAbsolutePath().normalize();
            String originalName = StringUtils.cleanPath(file.getOriginalFilename() != null ? file.getOriginalFilename() : existing.getOriginalName());
            String ext = "";
            int dotIdx = originalName.lastIndexOf('.');
            if (dotIdx >= 0) ext = originalName.substring(dotIdx).toLowerCase();
            String storedName = UUID.randomUUID() + ext;
            Path targetDir = Paths.get(uploadDir, existing.getFolder()).toAbsolutePath().normalize();
            Path targetPath = targetDir.resolve(storedName);

            try {
                Files.createDirectories(targetDir);
                Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
                Files.deleteIfExists(oldPath);
            } catch (IOException e) {
                throw new BadRequestException("Failed to replace file: " + e.getMessage());
            }

            String relativePath = existing.getFolder() + "/" + storedName;
            existing.setFileName(storedName);
            existing.setOriginalName(originalName);
            existing.setContentType(file.getContentType() != null ? file.getContentType() : existing.getContentType());
            existing.setFileSize(file.getSize());
            existing.setStoragePath(relativePath);
            existing.setPublicUrl(publicBaseUrl.replaceAll("/+$", "") + "/" + relativePath);
        }

        if (altText != null) existing.setAltText(altText);
        if (title != null) existing.setTitle(title);
        return mediaFileRepository.save(existing);
    }

    @Transactional
    public MediaFile updateMetadata(Long id, String altText, String title, String folder) {
        MediaFile existing = mediaFileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Media file not found"));
        if (altText != null) existing.setAltText(altText);
        if (title != null) existing.setTitle(title);
        if (StringUtils.hasText(folder)) existing.setFolder(sanitizeFolder(folder));
        return mediaFileRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        MediaFile existing = mediaFileRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Media file not found"));
        Path path = Paths.get(uploadDir, existing.getStoragePath()).toAbsolutePath().normalize();
        try {
            Files.deleteIfExists(path);
        } catch (IOException ignored) {
        }
        mediaFileRepository.delete(existing);
    }

    private String sanitizeFolder(String folder) {
        if (!StringUtils.hasText(folder)) return "general";
        return folder.toLowerCase().replaceAll("[^a-z0-9_-]", "-");
    }
}
