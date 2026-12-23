package com.kenakata.admin.controller;

import com.kenakata.admin.dto.AdminDtos.*;
import com.kenakata.cms.entity.*;
import com.kenakata.cms.repository.*;
import com.kenakata.cms.service.StorefrontCmsService;
import com.kenakata.common.ApiResponse;
import com.kenakata.common.ResourceNotFoundException;
import com.kenakata.media.repository.MediaFileRepository;
import com.kenakata.storefront.dto.StorefrontDtos.*;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/cms")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
@RequiredArgsConstructor
public class AdminCmsController {

    private final SiteSettingRepository siteSettingRepository;
    private final NavMenuRepository navMenuRepository;
    private final NavItemRepository navItemRepository;
    private final HomeSectionRepository homeSectionRepository;
    private final BannerRepository bannerRepository;
    private final CmsPageRepository cmsPageRepository;
    private final SearchFilterConfigRepository filterConfigRepository;
    private final MediaFileRepository mediaFileRepository;
    private final StorefrontCmsService storefrontCmsService;

    // --- SITE SETTINGS & THEME ---
    @GetMapping("/settings")
    public ApiResponse<List<SiteSetting>> getAllSettings() {
        return ApiResponse.ok(siteSettingRepository.findAllByOrderBySettingGroupAscSettingKeyAsc());
    }

    @PutMapping("/settings/bulk")
    @Transactional
    public ApiResponse<List<SiteSetting>> bulkUpsertSettings(@RequestBody BulkSettingsRequest req) {
        if (req.getSettings() != null) {
            for (Map.Entry<String, String> entry : req.getSettings().entrySet()) {
                SiteSetting s = siteSettingRepository.findBySettingKey(entry.getKey())
                        .orElseGet(() -> SiteSetting.builder()
                                .settingKey(entry.getKey())
                                .settingGroup("GENERAL")
                                .valueType("STRING")
                                .isPublic(true)
                                .build());
                s.setSettingValue(entry.getValue());
                siteSettingRepository.save(s);
            }
        }
        return ApiResponse.ok("Settings saved", siteSettingRepository.findAllByOrderBySettingGroupAscSettingKeyAsc());
    }

    @PostMapping("/settings")
    @Transactional
    public ApiResponse<SiteSetting> upsertSetting(@RequestBody SiteSettingUpsert req) {
        SiteSetting s = siteSettingRepository.findBySettingKey(req.getSettingKey())
                .orElseGet(() -> SiteSetting.builder().settingKey(req.getSettingKey()).build());
        s.setSettingValue(req.getSettingValue());
        if (req.getSettingGroup() != null) s.setSettingGroup(req.getSettingGroup());
        if (req.getValueType() != null) s.setValueType(req.getValueType());
        if (req.getDescription() != null) s.setDescription(req.getDescription());
        if (req.getIsPublic() != null) s.setIsPublic(req.getIsPublic());
        return ApiResponse.ok("Setting saved", siteSettingRepository.save(s));
    }

    // --- NAVIGATION MENUS & ITEMS ---
    @GetMapping("/menus")
    public ApiResponse<List<NavMenu>> listMenus() {
        return ApiResponse.ok(navMenuRepository.findAll());
    }

    @PostMapping("/menus")
    @Transactional
    public ApiResponse<NavMenu> saveMenu(@RequestBody NavMenu menu) {
        return ApiResponse.ok("Menu saved", navMenuRepository.save(menu));
    }

    @GetMapping("/menus/{menuId}/items")
    @Transactional(readOnly = true)
    public ApiResponse<List<NavItemDto>> listMenuItems(@PathVariable Long menuId) {
        return ApiResponse.ok(storefrontCmsService.buildNavTree(navItemRepository.findByMenuIdOrderBySortOrderAscIdAsc(menuId)));
    }

    @PostMapping("/nav-items")
    @Transactional
    public ApiResponse<NavItem> createNavItem(@RequestBody NavItemRequest req) {
        NavItem item = NavItem.builder()
                .menuId(req.getMenuId())
                .parentId(req.getParentId())
                .label(req.getLabel())
                .url(req.getUrl())
                .itemType(req.getItemType() != null ? req.getItemType() : "LINK")
                .targetId(req.getTargetId())
                .imageMedia(req.getImageMediaId() != null ? mediaFileRepository.findById(req.getImageMediaId()).orElse(null) : null)
                .badgeText(req.getBadgeText())
                .sortOrder(req.getSortOrder() != null ? req.getSortOrder() : 0)
                .isActive(req.getIsActive() == null || req.getIsActive())
                .openInNewTab(Boolean.TRUE.equals(req.getOpenInNewTab()))
                .build();
        return ApiResponse.ok("Menu item created", navItemRepository.save(item));
    }

    @PutMapping("/nav-items/{id}")
    @Transactional
    public ApiResponse<NavItem> updateNavItem(@PathVariable Long id, @RequestBody NavItemRequest req) {
        NavItem item = navItemRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Nav item not found"));
        if (req.getParentId() != null) item.setParentId(req.getParentId());
        if (req.getLabel() != null) item.setLabel(req.getLabel());
        if (req.getUrl() != null) item.setUrl(req.getUrl());
        if (req.getItemType() != null) item.setItemType(req.getItemType());
        if (req.getBadgeText() != null) item.setBadgeText(req.getBadgeText());
        if (req.getSortOrder() != null) item.setSortOrder(req.getSortOrder());
        if (req.getIsActive() != null) item.setIsActive(req.getIsActive());
        if (req.getOpenInNewTab() != null) item.setOpenInNewTab(req.getOpenInNewTab());
        if (req.getImageMediaId() != null) item.setImageMedia(mediaFileRepository.findById(req.getImageMediaId()).orElse(null));
        return ApiResponse.ok("Menu item updated", navItemRepository.save(item));
    }

    @DeleteMapping("/nav-items/{id}")
    @Transactional
    public ApiResponse<Void> deleteNavItem(@PathVariable Long id) {
        navItemRepository.deleteById(id);
        return ApiResponse.ok("Menu item deleted", null);
    }

    // --- HOMEPAGE BUILDER (SECTIONS & BANNERS) ---
    @GetMapping("/home-sections")
    @Transactional(readOnly = true)
    public ApiResponse<List<HomeSectionDto>> listHomeSections() {
        return ApiResponse.ok(homeSectionRepository.findAllByOrderBySortOrderAscIdAsc().stream()
                .map(s -> HomeSectionDto.builder()
                        .id(s.getId())
                        .sectionType(s.getSectionType())
                        .title(s.getTitle())
                        .subtitle(s.getSubtitle())
                        .configJson(s.getConfigJson())
                        .sortOrder(s.getSortOrder())
                        .isPublished(s.getIsPublished())
                        .banners(bannerRepository.findBySectionIdOrderBySortOrderAscIdAsc(s.getId())
                                .stream().map(storefrontCmsService::toBannerDto).toList())
                        .build())
                .toList());
    }

    @PostMapping("/home-sections")
    @Transactional
    public ApiResponse<HomeSection> createHomeSection(@RequestBody HomeSectionRequest req) {
        HomeSection s = HomeSection.builder()
                .sectionType(req.getSectionType())
                .title(req.getTitle())
                .subtitle(req.getSubtitle())
                .configJson(req.getConfigJson())
                .sortOrder(req.getSortOrder() != null ? req.getSortOrder() : 0)
                .isPublished(req.getIsPublished() == null || req.getIsPublished())
                .build();
        return ApiResponse.ok("Section created", homeSectionRepository.save(s));
    }

    @PutMapping("/home-sections/{id}")
    @Transactional
    public ApiResponse<HomeSection> updateHomeSection(@PathVariable Long id, @RequestBody HomeSectionRequest req) {
        HomeSection s = homeSectionRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Section not found"));
        if (req.getSectionType() != null) s.setSectionType(req.getSectionType());
        if (req.getTitle() != null) s.setTitle(req.getTitle());
        if (req.getSubtitle() != null) s.setSubtitle(req.getSubtitle());
        if (req.getConfigJson() != null) s.setConfigJson(req.getConfigJson());
        if (req.getSortOrder() != null) s.setSortOrder(req.getSortOrder());
        if (req.getIsPublished() != null) s.setIsPublished(req.getIsPublished());
        return ApiResponse.ok("Section updated", homeSectionRepository.save(s));
    }

    @DeleteMapping("/home-sections/{id}")
    @Transactional
    public ApiResponse<Void> deleteHomeSection(@PathVariable Long id) {
        homeSectionRepository.deleteById(id);
        return ApiResponse.ok("Section deleted", null);
    }

    @PostMapping("/banners")
    @Transactional
    public ApiResponse<BannerDto> createBanner(@RequestBody BannerRequest req) {
        Banner b = new Banner();
        applyBanner(b, req);
        return ApiResponse.ok("Banner created", storefrontCmsService.toBannerDto(bannerRepository.save(b)));
    }

    @PutMapping("/banners/{id}")
    @Transactional
    public ApiResponse<BannerDto> updateBanner(@PathVariable Long id, @RequestBody BannerRequest req) {
        Banner b = bannerRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Banner not found"));
        applyBanner(b, req);
        return ApiResponse.ok("Banner updated", storefrontCmsService.toBannerDto(bannerRepository.save(b)));
    }

    @DeleteMapping("/banners/{id}")
    @Transactional
    public ApiResponse<Void> deleteBanner(@PathVariable Long id) {
        bannerRepository.deleteById(id);
        return ApiResponse.ok("Banner deleted", null);
    }

    private void applyBanner(Banner b, BannerRequest req) {
        b.setSectionId(req.getSectionId());
        b.setTitle(req.getTitle());
        b.setSubtitle(req.getSubtitle());
        b.setBadgeText(req.getBadgeText());
        b.setCtaText(req.getCtaText());
        b.setCtaUrl(req.getCtaUrl());
        if (req.getDesktopMediaId() != null) {
            b.setDesktopMedia(mediaFileRepository.findById(req.getDesktopMediaId()).orElse(null));
        }
        if (req.getMobileMediaId() != null) {
            b.setMobileMedia(mediaFileRepository.findById(req.getMobileMediaId()).orElse(null));
        }
        if (req.getTextColor() != null) b.setTextColor(req.getTextColor());
        if (req.getOverlayOpacity() != null) b.setOverlayOpacity(req.getOverlayOpacity());
        if (req.getSortOrder() != null) b.setSortOrder(req.getSortOrder());
        if (req.getIsActive() != null) b.setIsActive(req.getIsActive());
    }

    // --- CMS PAGES ---
    @GetMapping("/pages")
    @Transactional(readOnly = true)
    public ApiResponse<List<CmsPageDto>> listPages() {
        return ApiResponse.ok(cmsPageRepository.findAllByOrderByUpdatedAtDesc()
                .stream().map(storefrontCmsService::toCmsPageDto).toList());
    }

    @PostMapping("/pages")
    @Transactional
    public ApiResponse<CmsPageDto> savePage(@RequestBody CmsPageDto req) {
        CmsPage page = req.getId() != null
                ? cmsPageRepository.findById(req.getId()).orElse(new CmsPage())
                : new CmsPage();
        page.setTitle(req.getTitle());
        page.setSlug(req.getSlug());
        page.setExcerpt(req.getExcerpt());
        page.setContentHtml(req.getContentHtml());
        page.setIsPublished(req.getIsPublished() == null || req.getIsPublished());
        page.setSeoTitle(req.getSeoTitle());
        page.setSeoDescription(req.getSeoDescription());
        if (req.getBannerMediaId() != null) {
            page.setBannerMedia(mediaFileRepository.findById(req.getBannerMediaId()).orElse(null));
        }
        return ApiResponse.ok("Page saved", storefrontCmsService.toCmsPageDto(cmsPageRepository.save(page)));
    }

    @DeleteMapping("/pages/{id}")
    @Transactional
    public ApiResponse<Void> deletePage(@PathVariable Long id) {
        cmsPageRepository.deleteById(id);
        return ApiResponse.ok("Page deleted", null);
    }

    // --- SEARCH & FILTER CONFIGS ---
    @GetMapping("/search-filters")
    public ApiResponse<List<SearchFilterConfig>> listSearchFilters() {
        return ApiResponse.ok(filterConfigRepository.findAllByOrderBySortOrderAscIdAsc());
    }

    @PostMapping("/search-filters")
    @Transactional
    public ApiResponse<SearchFilterConfig> saveSearchFilter(@RequestBody SearchFilterConfig config) {
        return ApiResponse.ok("Filter saved", filterConfigRepository.save(config));
    }

    @DeleteMapping("/search-filters/{id}")
    @Transactional
    public ApiResponse<Void> deleteSearchFilter(@PathVariable Long id) {
        filterConfigRepository.deleteById(id);
        return ApiResponse.ok("Filter deleted", null);
    }
}
