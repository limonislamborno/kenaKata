package com.kenakata.catalog.service;

import com.kenakata.catalog.entity.*;
import com.kenakata.catalog.repository.*;
import com.kenakata.common.ResourceNotFoundException;
import com.kenakata.security.repository.UserRepository;
import com.kenakata.storefront.dto.StorefrontDtos.*;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Predicate;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CatalogService {

    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<CategoryDto> getActiveCategoryTree() {
        return buildCategoryTree(categoryRepository.findByIsActiveTrueOrderBySortOrderAscIdAsc());
    }

    @Transactional(readOnly = true)
    public List<CategoryDto> getFeaturedCategories() {
        return categoryRepository.findByIsActiveTrueAndIsFeaturedTrueOrderBySortOrderAscIdAsc()
                .stream().map(this::toCategoryDto).toList();
    }

    @Transactional(readOnly = true)
    public List<BrandDto> getActiveBrands() {
        return brandRepository.findByIsActiveTrueOrderBySortOrderAscIdAsc()
                .stream().map(this::toBrandDto).toList();
    }

    @Transactional(readOnly = true)
    public Page<ProductSummaryDto> searchProducts(
            String q,
            String categorySlug,
            String brandSlug,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            String size,
            String color,
            String flag,
            String sort,
            int page,
            int pageSize) {

        Sort springSort = switch (sort != null ? sort : "newest") {
            case "price_asc" -> Sort.by(Sort.Direction.ASC, "basePrice");
            case "price_desc" -> Sort.by(Sort.Direction.DESC, "basePrice");
            case "rating" -> Sort.by(Sort.Direction.DESC, "avgRating");
            default -> Sort.by(Sort.Direction.DESC, "createdAt");
        };

        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(48, Math.max(1, pageSize)), springSort);

        Set<Long> categoryIds = resolveCategoryIdsWithChildren(categorySlug);

        Specification<Product> spec = (root, query, cb) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(cb.isTrue(root.get("isPublished")));

            if (StringUtils.hasText(q)) {
                String pattern = "%" + q.trim().toLowerCase() + "%";
                predicates.add(cb.or(
                        cb.like(cb.lower(root.get("name")), pattern),
                        cb.like(cb.lower(root.get("sku")), pattern),
                        cb.like(cb.lower(root.get("shortDescription")), pattern)
                ));
            }
            if (!categoryIds.isEmpty()) {
                predicates.add(root.get("category").get("id").in(categoryIds));
            } else if (StringUtils.hasText(categorySlug)) {
                predicates.add(cb.disjunction());
            }
            if (StringUtils.hasText(brandSlug)) {
                predicates.add(cb.equal(root.get("brand").get("slug"), brandSlug));
            }
            if (minPrice != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("basePrice"), minPrice));
            }
            if (maxPrice != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("basePrice"), maxPrice));
            }
            if ("new".equalsIgnoreCase(flag)) {
                predicates.add(cb.isTrue(root.get("isNewArrival")));
            } else if ("trending".equalsIgnoreCase(flag)) {
                predicates.add(cb.isTrue(root.get("isTrending")));
            } else if ("featured".equalsIgnoreCase(flag)) {
                predicates.add(cb.isTrue(root.get("isFeatured")));
            }
            if (StringUtils.hasText(size) || StringUtils.hasText(color)) {
                Join<Product, ProductVariant> vJoin = root.join("variants", JoinType.INNER);
                predicates.add(cb.isTrue(vJoin.get("isActive")));
                if (StringUtils.hasText(size)) {
                    predicates.add(cb.equal(cb.lower(vJoin.get("sizeLabel")), size.trim().toLowerCase()));
                }
                if (StringUtils.hasText(color)) {
                    predicates.add(cb.equal(cb.lower(vJoin.get("colorName")), color.trim().toLowerCase()));
                }
                query.distinct(true);
            }
            return cb.and(predicates.toArray(new Predicate[0]));
        };

        return productRepository.findAll(spec, pageable).map(this::toProductSummaryDto);
    }

    @Transactional(readOnly = true)
    public ProductDetailDto getProductBySlug(String slug) {
        Product p = productRepository.findBySlug(slug)
                .filter(Product::getIsPublished)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + slug));

        List<ReviewDto> reviews = reviewRepository.findByProductIdAndIsApprovedTrueOrderByCreatedAtDesc(p.getId())
                .stream()
                .map(r -> ReviewDto.builder()
                        .id(r.getId())
                        .userId(r.getUserId())
                        .authorName(userRepository.findById(r.getUserId()).map(u -> u.getFullName()).orElse("Customer"))
                        .rating(r.getRating())
                        .title(r.getTitle())
                        .commentText(r.getCommentText())
                        .isVerifiedPurchase(r.getIsVerifiedPurchase())
                        .createdAt(r.getCreatedAt())
                        .build())
                .toList();

        List<ProductSummaryDto> related = productRepository
                .findTop8ByCategoryIdAndIdNotAndIsPublishedTrueOrderByCreatedAtDesc(p.getCategory().getId(), p.getId())
                .stream().map(this::toProductSummaryDto).toList();

        return toProductDetailDto(p, reviews, related);
    }

    @Transactional(readOnly = true)
    public List<ProductSummaryDto> getCarouselProducts(String filter, int limit) {
        List<Product> list = switch (filter != null ? filter.toLowerCase() : "featured") {
            case "new" -> productRepository.findTop12ByIsPublishedTrueAndIsNewArrivalTrueOrderByCreatedAtDesc();
            case "trending" -> productRepository.findTop12ByIsPublishedTrueAndIsTrendingTrueOrderByCreatedAtDesc();
            default -> productRepository.findTop12ByIsPublishedTrueAndIsFeaturedTrueOrderByCreatedAtDesc();
        };
        if (list.isEmpty()) {
            list = productRepository.findTop12ByIsPublishedTrueOrderByCreatedAtDesc();
        }
        return list.stream().limit(limit).map(this::toProductSummaryDto).toList();
    }

    private Set<Long> resolveCategoryIdsWithChildren(String slug) {
        if (!StringUtils.hasText(slug)) return Collections.emptySet();
        Optional<Category> rootOpt = categoryRepository.findBySlug(slug);
        if (rootOpt.isEmpty()) return Collections.emptySet();
        Category root = rootOpt.get();
        List<Category> all = categoryRepository.findByIsActiveTrueOrderBySortOrderAscIdAsc();
        Set<Long> ids = new HashSet<>();
        ids.add(root.getId());
        boolean added = true;
        while (added) {
            added = false;
            for (Category c : all) {
                if (c.getParentId() != null && ids.contains(c.getParentId()) && ids.add(c.getId())) {
                    added = true;
                }
            }
        }
        return ids;
    }

    public List<CategoryDto> buildCategoryTree(List<Category> flat) {
        Map<Long, CategoryDto> map = new LinkedHashMap<>();
        for (Category c : flat) {
            map.put(c.getId(), toCategoryDto(c));
        }
        List<CategoryDto> roots = new ArrayList<>();
        for (CategoryDto dto : map.values()) {
            if (dto.getParentId() != null && map.containsKey(dto.getParentId())) {
                map.get(dto.getParentId()).getChildren().add(dto);
            } else {
                roots.add(dto);
            }
        }
        return roots;
    }

    public CategoryDto toCategoryDto(Category c) {
        return CategoryDto.builder()
                .id(c.getId())
                .parentId(c.getParentId())
                .name(c.getName())
                .slug(c.getSlug())
                .description(c.getDescription())
                .imageMediaId(c.getImageMedia() != null ? c.getImageMedia().getId() : null)
                .imageUrl(c.getImageMedia() != null ? c.getImageMedia().getPublicUrl() : null)
                .bannerMediaId(c.getBannerMedia() != null ? c.getBannerMedia().getId() : null)
                .bannerUrl(c.getBannerMedia() != null ? c.getBannerMedia().getPublicUrl() : null)
                .sortOrder(c.getSortOrder())
                .isFeatured(c.getIsFeatured())
                .isActive(c.getIsActive())
                .seoTitle(c.getSeoTitle())
                .seoDescription(c.getSeoDescription())
                .children(new ArrayList<>())
                .build();
    }

    public BrandDto toBrandDto(Brand b) {
        return BrandDto.builder()
                .id(b.getId())
                .name(b.getName())
                .slug(b.getSlug())
                .description(b.getDescription())
                .logoMediaId(b.getLogoMedia() != null ? b.getLogoMedia().getId() : null)
                .logoUrl(b.getLogoMedia() != null ? b.getLogoMedia().getPublicUrl() : null)
                .bannerMediaId(b.getBannerMedia() != null ? b.getBannerMedia().getId() : null)
                .bannerUrl(b.getBannerMedia() != null ? b.getBannerMedia().getPublicUrl() : null)
                .isFeatured(b.getIsFeatured())
                .isActive(b.getIsActive())
                .sortOrder(b.getSortOrder())
                .build();
    }

    public ProductSummaryDto toProductSummaryDto(Product p) {
        int stock = p.getVariants().stream()
                .filter(v -> Boolean.TRUE.equals(v.getIsActive()))
                .mapToInt(ProductVariant::getStockQty)
                .sum();

        List<String> images = p.getImages().stream()
                .sorted(Comparator.comparing(ProductImage::getIsPrimary, Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(ProductImage::getSortOrder))
                .map(img -> img.getMedia().getPublicUrl())
                .toList();

        String primary = images.isEmpty() ? null : images.get(0);
        String secondary = images.size() > 1 ? images.get(1) : primary;

        List<String> sizes = p.getVariants().stream()
                .filter(v -> Boolean.TRUE.equals(v.getIsActive()) && StringUtils.hasText(v.getSizeLabel()))
                .map(ProductVariant::getSizeLabel)
                .distinct()
                .toList();

        Map<String, ColorSwatchDto> colorsMap = new LinkedHashMap<>();
        for (ProductVariant v : p.getVariants()) {
            if (Boolean.TRUE.equals(v.getIsActive()) && StringUtils.hasText(v.getColorName())) {
                colorsMap.putIfAbsent(v.getColorName(), ColorSwatchDto.builder()
                        .name(v.getColorName())
                        .hex(v.getColorHex())
                        .build());
            }
        }

        return ProductSummaryDto.builder()
                .id(p.getId())
                .sku(p.getSku())
                .name(p.getName())
                .slug(p.getSlug())
                .shortDescription(p.getShortDescription())
                .categoryName(p.getCategory() != null ? p.getCategory().getName() : null)
                .categorySlug(p.getCategory() != null ? p.getCategory().getSlug() : null)
                .brandName(p.getBrand() != null ? p.getBrand().getName() : null)
                .brandSlug(p.getBrand() != null ? p.getBrand().getSlug() : null)
                .basePrice(p.getBasePrice())
                .compareAtPrice(p.getCompareAtPrice())
                .discountPercent(calcDiscount(p.getBasePrice(), p.getCompareAtPrice()))
                .badgeText(p.getBadgeText())
                .isFeatured(p.getIsFeatured())
                .isNewArrival(p.getIsNewArrival())
                .isTrending(p.getIsTrending())
                .isPublished(p.getIsPublished())
                .avgRating(p.getAvgRating())
                .reviewCount(p.getReviewCount())
                .totalStock(stock)
                .primaryImageUrl(primary)
                .secondaryImageUrl(secondary)
                .availableSizes(sizes)
                .availableColors(new ArrayList<>(colorsMap.values()))
                .build();
    }

    public ProductDetailDto toProductDetailDto(Product p, List<ReviewDto> reviews, List<ProductSummaryDto> related) {
        return ProductDetailDto.builder()
                .id(p.getId())
                .sku(p.getSku())
                .name(p.getName())
                .slug(p.getSlug())
                .shortDescription(p.getShortDescription())
                .description(p.getDescription())
                .fabricCare(p.getFabricCare())
                .categoryId(p.getCategory() != null ? p.getCategory().getId() : null)
                .categoryName(p.getCategory() != null ? p.getCategory().getName() : null)
                .categorySlug(p.getCategory() != null ? p.getCategory().getSlug() : null)
                .brandId(p.getBrand() != null ? p.getBrand().getId() : null)
                .brandName(p.getBrand() != null ? p.getBrand().getName() : null)
                .brandSlug(p.getBrand() != null ? p.getBrand().getSlug() : null)
                .basePrice(p.getBasePrice())
                .compareAtPrice(p.getCompareAtPrice())
                .discountPercent(calcDiscount(p.getBasePrice(), p.getCompareAtPrice()))
                .badgeText(p.getBadgeText())
                .isFeatured(p.getIsFeatured())
                .isNewArrival(p.getIsNewArrival())
                .isTrending(p.getIsTrending())
                .isPublished(p.getIsPublished())
                .weightGrams(p.getWeightGrams())
                .avgRating(p.getAvgRating())
                .reviewCount(p.getReviewCount())
                .seoTitle(p.getSeoTitle())
                .seoDescription(p.getSeoDescription())
                .images(p.getImages().stream().map(img -> ProductImageDto.builder()
                        .id(img.getId())
                        .mediaId(img.getMedia().getId())
                        .url(img.getMedia().getPublicUrl())
                        .altText(img.getAltText())
                        .sortOrder(img.getSortOrder())
                        .isPrimary(img.getIsPrimary())
                        .build()).toList())
                .variants(p.getVariants().stream().map(v -> ProductVariantDto.builder()
                        .id(v.getId())
                        .sku(v.getSku())
                        .sizeLabel(v.getSizeLabel())
                        .colorName(v.getColorName())
                        .colorHex(v.getColorHex())
                        .priceOverride(v.getPriceOverride())
                        .stockQty(v.getStockQty())
                        .lowStockThreshold(v.getLowStockThreshold())
                        .mediaId(v.getMedia() != null ? v.getMedia().getId() : null)
                        .imageUrl(v.getMedia() != null ? v.getMedia().getPublicUrl() : null)
                        .isActive(v.getIsActive())
                        .sortOrder(v.getSortOrder())
                        .build()).toList())
                .attributes(p.getAttributes().stream().map(a -> ProductAttributeDto.builder()
                        .id(a.getId())
                        .attrName(a.getAttrName())
                        .attrValue(a.getAttrValue())
                        .sortOrder(a.getSortOrder())
                        .build()).toList())
                .reviews(reviews)
                .relatedProducts(related)
                .build();
    }

    private Integer calcDiscount(BigDecimal base, BigDecimal compareAt) {
        if (compareAt == null || compareAt.compareTo(base) <= 0 || compareAt.compareTo(BigDecimal.ZERO) == 0) {
            return 0;
        }
        return compareAt.subtract(base)
                .multiply(BigDecimal.valueOf(100))
                .divide(compareAt, 0, RoundingMode.HALF_UP)
                .intValue();
    }
}
