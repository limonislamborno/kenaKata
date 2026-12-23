package com.kenakata.cms.service;

import com.kenakata.catalog.service.CatalogService;
import com.kenakata.cms.entity.*;
import com.kenakata.cms.repository.*;
import com.kenakata.commerce.repository.PaymentMethodRepository;
import com.kenakata.commerce.repository.ShippingMethodRepository;
import com.kenakata.common.ResourceNotFoundException;
import com.kenakata.storefront.dto.StorefrontDtos.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
public class StorefrontCmsService {

    private final SiteSettingRepository siteSettingRepository;
    private final NavMenuRepository navMenuRepository;
    private final NavItemRepository navItemRepository;
    private final HomeSectionRepository homeSectionRepository;
    private final BannerRepository bannerRepository;
    private final CmsPageRepository cmsPageRepository;
    private final SearchFilterConfigRepository filterConfigRepository;
    private final NewsletterSubscriberRepository newsletterRepository;
    private final ShippingMethodRepository shippingMethodRepository;
    private final PaymentMethodRepository paymentMethodRepository;
    private final CatalogService catalogService;

    @Transactional(readOnly = true)
    public BootstrapResponse getBootstrap() {
        Map<String, String> settings = new LinkedHashMap<>();
        for (SiteSetting s : siteSettingRepository.findByIsPublicTrueOrderBySettingGroupAscSettingKeyAsc()) {
            settings.put(s.getSettingKey(), s.getSettingValue());
        }

        List<NavMenu> activeMenus = navMenuRepository.findByIsActiveTrueOrderByLocationAscIdAsc();
        List<NavItemDto> headerMenu = activeMenus.stream()
                .filter(m -> "HEADER".equalsIgnoreCase(m.getLocation()))
                .findFirst()
                .map(m -> buildNavTree(navItemRepository.findByMenuIdAndIsActiveTrueOrderBySortOrderAscIdAsc(m.getId())))
                .orElse(List.of());

        List<FooterMenuDto> footerMenus = activeMenus.stream()
                .filter(m -> "FOOTER".equalsIgnoreCase(m.getLocation()))
                .map(m -> FooterMenuDto.builder()
                        .code(m.getCode())
                        .name(m.getName())
                        .items(buildNavTree(navItemRepository.findByMenuIdAndIsActiveTrueOrderBySortOrderAscIdAsc(m.getId())))
                        .build())
                .toList();

        List<FilterConfigDto> filters = filterConfigRepository.findByIsActiveTrueOrderBySortOrderAscIdAsc()
                .stream()
                .map(f -> FilterConfigDto.builder()
                        .id(f.getId())
                        .filterKey(f.getFilterKey())
                        .label(f.getLabel())
                        .filterType(f.getFilterType())
                        .configJson(f.getConfigJson())
                        .sortOrder(f.getSortOrder())
                        .build())
                .toList();

        List<ShippingMethodDto> shipping = shippingMethodRepository.findByIsActiveTrueOrderBySortOrderAscIdAsc()
                .stream()
                .map(s -> ShippingMethodDto.builder()
                        .id(s.getId()).name(s.getName()).code(s.getCode())
                        .description(s.getDescription()).baseRate(s.getBaseRate())
                        .freeAboveAmount(s.getFreeAboveAmount()).estimatedDays(s.getEstimatedDays())
                        .isActive(s.getIsActive()).sortOrder(s.getSortOrder())
                        .build())
                .toList();

        List<PaymentMethodDto> payments = paymentMethodRepository.findByIsActiveTrueOrderBySortOrderAscIdAsc()
                .stream()
                .map(p -> PaymentMethodDto.builder()
                        .id(p.getId()).name(p.getName()).code(p.getCode())
                        .description(p.getDescription()).instructions(p.getInstructions())
                        .iconMediaId(p.getIconMedia() != null ? p.getIconMedia().getId() : null)
                        .iconUrl(p.getIconMedia() != null ? p.getIconMedia().getPublicUrl() : null)
                        .isActive(p.getIsActive()).sortOrder(p.getSortOrder())
                        .build())
                .toList();

        return BootstrapResponse.builder()
                .settings(settings)
                .headerMenu(headerMenu)
                .footerMenus(footerMenus)
                .categories(catalogService.getActiveCategoryTree())
                .brands(catalogService.getActiveBrands())
                .searchFilters(filters)
                .shippingMethods(shipping)
                .paymentMethods(payments)
                .build();
    }

    @Transactional(readOnly = true)
    public List<HomeSectionDto> getHomeSections() {
        List<HomeSection> sections = homeSectionRepository.findByIsPublishedTrueOrderBySortOrderAscIdAsc();
        return sections.stream().map(this::enrichSection).toList();
    }

    @Transactional(readOnly = true)
    public CmsPageDto getPublishedPage(String slug) {
        CmsPage page = cmsPageRepository.findBySlugAndIsPublishedTrue(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Page not found: " + slug));
        return toCmsPageDto(page);
    }

    @Transactional
    public void subscribeNewsletter(String email) {
        String clean = email.trim().toLowerCase();
        newsletterRepository.findByEmailIgnoreCase(clean).ifPresentOrElse(
                sub -> {
                    sub.setIsActive(true);
                    newsletterRepository.save(sub);
                },
                () -> newsletterRepository.save(NewsletterSubscriber.builder().email(clean).isActive(true).build())
        );
    }

    private HomeSectionDto enrichSection(HomeSection s) {
        List<BannerDto> banners = bannerRepository.findBySectionIdAndIsActiveTrueOrderBySortOrderAscIdAsc(s.getId())
                .stream().map(this::toBannerDto).toList();

        List<ProductSummaryDto> products = List.of();
        if ("PRODUCT_CAROUSEL".equalsIgnoreCase(s.getSectionType())) {
            String filter = "featured";
            if (s.getConfigJson() != null) {
                if (s.getConfigJson().contains("\"new\"")) filter = "new";
                else if (s.getConfigJson().contains("\"trending\"")) filter = "trending";
            }
            products = catalogService.getCarouselProducts(filter, 8);
        }

        List<CategoryDto> categories = "CATEGORY_GRID".equalsIgnoreCase(s.getSectionType())
                ? catalogService.getFeaturedCategories()
                : List.of();

        List<BrandDto> brands = "BRAND_SPOTLIGHT".equalsIgnoreCase(s.getSectionType())
                ? catalogService.getActiveBrands()
                : List.of();

        return HomeSectionDto.builder()
                .id(s.getId())
                .sectionType(s.getSectionType())
                .title(s.getTitle())
                .subtitle(s.getSubtitle())
                .configJson(s.getConfigJson())
                .sortOrder(s.getSortOrder())
                .isPublished(s.getIsPublished())
                .banners(banners)
                .products(products)
                .categories(categories)
                .brands(brands)
                .build();
    }

    public BannerDto toBannerDto(Banner b) {
        return BannerDto.builder()
                .id(b.getId())
                .sectionId(b.getSectionId())
                .title(b.getTitle())
                .subtitle(b.getSubtitle())
                .badgeText(b.getBadgeText())
                .ctaText(b.getCtaText())
                .ctaUrl(b.getCtaUrl())
                .desktopMediaId(b.getDesktopMedia() != null ? b.getDesktopMedia().getId() : null)
                .desktopImageUrl(b.getDesktopMedia() != null ? b.getDesktopMedia().getPublicUrl() : null)
                .mobileMediaId(b.getMobileMedia() != null ? b.getMobileMedia().getId() : null)
                .mobileImageUrl(b.getMobileMedia() != null ? b.getMobileMedia().getPublicUrl() : null)
                .textColor(b.getTextColor())
                .overlayOpacity(b.getOverlayOpacity())
                .sortOrder(b.getSortOrder())
                .isActive(b.getIsActive())
                .build();
    }

    public CmsPageDto toCmsPageDto(CmsPage p) {
        return CmsPageDto.builder()
                .id(p.getId())
                .title(p.getTitle())
                .slug(p.getSlug())
                .excerpt(p.getExcerpt())
                .contentHtml(p.getContentHtml())
                .bannerMediaId(p.getBannerMedia() != null ? p.getBannerMedia().getId() : null)
                .bannerUrl(p.getBannerMedia() != null ? p.getBannerMedia().getPublicUrl() : null)
                .isPublished(p.getIsPublished())
                .seoTitle(p.getSeoTitle())
                .seoDescription(p.getSeoDescription())
                .updatedAt(p.getUpdatedAt())
                .build();
    }

    public List<NavItemDto> buildNavTree(List<NavItem> flat) {
        Map<Long, NavItemDto> map = new LinkedHashMap<>();
        for (NavItem item : flat) {
            map.put(item.getId(), NavItemDto.builder()
                    .id(item.getId())
                    .parentId(item.getParentId())
                    .label(item.getLabel())
                    .url(item.getUrl())
                    .itemType(item.getItemType())
                    .targetId(item.getTargetId())
                    .imageUrl(item.getImageMedia() != null ? item.getImageMedia().getPublicUrl() : null)
                    .badgeText(item.getBadgeText())
                    .sortOrder(item.getSortOrder())
                    .openInNewTab(item.getOpenInNewTab())
                    .children(new ArrayList<>())
                    .build());
        }
        List<NavItemDto> roots = new ArrayList<>();
        for (NavItemDto dto : map.values()) {
            if (dto.getParentId() != null && map.containsKey(dto.getParentId())) {
                map.get(dto.getParentId()).getChildren().add(dto);
            } else {
                roots.add(dto);
            }
        }
        return roots;
    }
}
