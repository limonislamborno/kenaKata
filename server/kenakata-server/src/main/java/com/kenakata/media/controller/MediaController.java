package com.kenakata.media.controller;

import com.kenakata.common.ApiResponse;
import com.kenakata.media.entity.MediaFile;
import com.kenakata.media.service.MediaService;
import com.kenakata.security.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/media")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','MANAGER')")
@RequiredArgsConstructor
public class MediaController {

    private final MediaService mediaService;
    private final UserRepository userRepository;

    @GetMapping
    public ApiResponse<Page<MediaFile>> list(
            @RequestParam(required = false) String folder,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "24") int size) {
        return ApiResponse.ok(mediaService.list(
                folder, search, PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"))));
    }

    @PostMapping("/upload")
    public ApiResponse<MediaFile> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(defaultValue = "general") String folder,
            @RequestParam(required = false) String altText,
            @RequestParam(required = false) String title,
            Authentication auth) {
        Long userId = auth != null
                ? userRepository.findByEmailIgnoreCase(auth.getName()).map(u -> u.getId()).orElse(null)
                : null;
        return ApiResponse.ok("Media uploaded", mediaService.upload(file, folder, altText, title, userId));
    }

    @PutMapping("/{id}/replace")
    public ApiResponse<MediaFile> replace(
            @PathVariable Long id,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(required = false) String altText,
            @RequestParam(required = false) String title) {
        return ApiResponse.ok("Media updated", mediaService.replace(id, file, altText, title));
    }

    @PatchMapping("/{id}")
    public ApiResponse<MediaFile> updateMetadata(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        return ApiResponse.ok("Metadata updated",
                mediaService.updateMetadata(id, body.get("altText"), body.get("title"), body.get("folder")));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id) {
        mediaService.delete(id);
        return ApiResponse.ok("Media deleted", null);
    }
}
