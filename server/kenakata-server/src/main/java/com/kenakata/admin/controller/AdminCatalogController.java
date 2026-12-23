package com.kenakata.admin.controller;

import com.kenakata.admin.dto.AdminDtos.*;
import com.kenakata.catalog.entity.*;
import com.kenakata.catalog.repository.*;
import com.kenakata.catalog.service.CatalogService;
import com.kenakata.common.ApiResponse;
import com.kenakata.common.ResourceNotFoundException;
import com.kenakata.media.entity.MediaFile;
import com.kenakata.media.repository.MediaFileRepository;
import com.kenakata.storefront.dto.StorefrontDtos.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/admin/catalog")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','MANAGER')")
@RequiredArgsConstructor
public class AdminCatalogController {

    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final ProductRepository productRepository;
    private final MediaFileRepository mediaFileRepository;
    private final CatalogService catalogService;

    // --- CATEGORIES ---
    @GetMapping("/categories")
    @Transactional(readOnly = true)
    public ApiResponse<List<CategoryDto>> listCategories() {
        return ApiResponse.ok(categoryRepository.findAllByOrderBySortOrderAscIdAsc()
                .stream().map(catalogService::toCategoryDto).toList());
    }

    @PostMapping("/categories")
    @Transactional
    public ApiResponse<CategoryDto> createCategory(@RequestBody CategoryRequest req) {
        Category c = new Category();
        applyCategory(c, req);
        return ApiResponse.ok("Category created", catalogService.toCategoryDto(categoryRepository.save(c)));
    }

    @PutMapping("/categories/{id}")
    @Transactional
    public ApiResponse<CategoryDto> updateCategory(@PathVariable Long id, @RequestBody CategoryRequest req) {
        Category c = categoryRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        applyCategory(c, req);
        return ApiResponse.ok("Category updated", catalogService.toCategoryDto(categoryRepository.save(c)));
    }

    @DeleteMapping("/categories/{id}")
    @Transactional
    public ApiResponse<Void> deleteCategory(@PathVariable Long id) {
        categoryRepository.deleteById(id);
        return ApiResponse.ok("Category deleted", null);
    }

    private void applyCategory(Category c, CategoryRequest req) {
        c.setParentId(req.getParentId());
        c.setName(req.getName());
        c.setSlug(StringUtils.hasText(req.getSlug()) ? req.getSlug() : slugify(req.getName()));
        c.setDescription(req.getDescription());
        c.setImageMedia(resolveMedia(req.getImageMediaId()));
        c.setBannerMedia(resolveMedia(req.getBannerMediaId()));
        c.setSortOrder(req.getSortOrder() != null ? req.getSortOrder() : 0);
        c.setIsFeatured(Boolean.TRUE.equals(req.getIsFeatured()));
        c.setIsActive(req.getIsActive() == null || req.getIsActive());
        c.setSeoTitle(req.getSeoTitle());
        c.setSeoDescription(req.getSeoDescription());
    }

    // --- BRANDS ---
    @GetMapping("/brands")
    @Transactional(readOnly = true)
    public ApiResponse<List<BrandDto>> listBrands() {
        return ApiResponse.ok(brandRepository.findAllByOrderBySortOrderAscIdAsc()
                .stream().map(catalogService::toBrandDto).toList());
    }

    @PostMapping("/brands")
    @Transactional
    public ApiResponse<BrandDto> createBrand(@RequestBody BrandRequest req) {
        Brand b = new Brand();
        applyBrand(b, req);
        return ApiResponse.ok("Brand created", catalogService.toBrandDto(brandRepository.save(b)));
    }

    @PutMapping("/brands/{id}")
    @Transactional
    public ApiResponse<BrandDto> updateBrand(@PathVariable Long id, @RequestBody BrandRequest req) {
        Brand b = brandRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Brand not found"));
        applyBrand(b, req);
        return ApiResponse.ok("Brand updated", catalogService.toBrandDto(brandRepository.save(b)));
    }

    @DeleteMapping("/brands/{id}")
    @Transactional
    public ApiResponse<Void> deleteBrand(@PathVariable Long id) {
        brandRepository.deleteById(id);
        return ApiResponse.ok("Brand deleted", null);
    }

    private void applyBrand(Brand b, BrandRequest req) {
        b.setName(req.getName());
        b.setSlug(StringUtils.hasText(req.getSlug()) ? req.getSlug() : slugify(req.getName()));
        b.setDescription(req.getDescription());
        b.setLogoMedia(resolveMedia(req.getLogoMediaId()));
        b.setBannerMedia(resolveMedia(req.getBannerMediaId()));
        b.setIsFeatured(Boolean.TRUE.equals(req.getIsFeatured()));
        b.setIsActive(req.getIsActive() == null || req.getIsActive());
        b.setSortOrder(req.getSortOrder() != null ? req.getSortOrder() : 0);
    }

    // --- PRODUCTS ---
    @GetMapping("/products")
    @Transactional(readOnly = true)
    public ApiResponse<Page<ProductSummaryDto>> listProducts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(productRepository
                .findAll(PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")))
                .map(catalogService::toProductSummaryDto));
    }

    @GetMapping("/products/{id}")
    @Transactional(readOnly = true)
    public ApiResponse<ProductDetailDto> getProduct(@PathVariable Long id) {
        Product p = productRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        return ApiResponse.ok(catalogService.toProductDetailDto(p, List.of(), List.of()));
    }

    @PostMapping("/products")
    @Transactional
    public ApiResponse<ProductDetailDto> createProduct(@RequestBody ProductRequest req) {
        Product p = new Product();
        applyProduct(p, req);
        p = productRepository.save(p);
        return ApiResponse.ok("Product created", catalogService.toProductDetailDto(p, List.of(), List.of()));
    }

    @PutMapping("/products/{id}")
    @Transactional
    public ApiResponse<ProductDetailDto> updateProduct(@PathVariable Long id, @RequestBody ProductRequest req) {
        Product p = productRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        applyProduct(p, req);
        p = productRepository.save(p);
        return ApiResponse.ok("Product updated", catalogService.toProductDetailDto(p, List.of(), List.of()));
    }

    @PatchMapping("/products/{id}/publish")
    @Transactional
    public ApiResponse<ProductSummaryDto> togglePublish(@PathVariable Long id, @RequestBody Map<String, Boolean> body) {
        Product p = productRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        p.setIsPublished(Boolean.TRUE.equals(body.get("isPublished")));
        return ApiResponse.ok(catalogService.toProductSummaryDto(productRepository.save(p)));
    }

    @DeleteMapping("/products/{id}")
    @Transactional
    public ApiResponse<Void> deleteProduct(@PathVariable Long id) {
        productRepository.deleteById(id);
        return ApiResponse.ok("Product deleted", null);
    }

    private void applyProduct(Product p, ProductRequest req) {
        Category cat = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        Brand brand = req.getBrandId() != null
                ? brandRepository.findById(req.getBrandId()).orElse(null)
                : null;

        p.setSku(req.getSku());
        p.setName(req.getName());
        p.setSlug(StringUtils.hasText(req.getSlug()) ? req.getSlug() : slugify(req.getName()));
        p.setShortDescription(req.getShortDescription());
        p.setDescription(req.getDescription());
        p.setFabricCare(req.getFabricCare());
        p.setCategory(cat);
        p.setBrand(brand);
        p.setBasePrice(req.getBasePrice());
        p.setCompareAtPrice(req.getCompareAtPrice());
        p.setCostPrice(req.getCostPrice());
        p.setIsFeatured(Boolean.TRUE.equals(req.getIsFeatured()));
        p.setIsNewArrival(Boolean.TRUE.equals(req.getIsNewArrival()));
        p.setIsTrending(Boolean.TRUE.equals(req.getIsTrending()));
        p.setIsPublished(req.getIsPublished() == null || req.getIsPublished());
        p.setBadgeText(req.getBadgeText());
        p.setWeightGrams(req.getWeightGrams() != null ? req.getWeightGrams() : 300);
        p.setSeoTitle(req.getSeoTitle());
        p.setSeoDescription(req.getSeoDescription());

        if (p.getId() != null) {
            if (req.getVariants() != null) p.getVariants().clear();
            if (req.getImages() != null) p.getImages().clear();
            if (req.getAttributes() != null) p.getAttributes().clear();
            productRepository.saveAndFlush(p);
        }

        if (req.getVariants() != null) {
            int idx = 0;
            for (VariantInput vi : req.getVariants()) {
                p.getVariants().add(ProductVariant.builder()
                        .product(p)
                        .sku(vi.getSku())
                        .sizeLabel(vi.getSizeLabel())
                        .colorName(vi.getColorName())
                        .colorHex(vi.getColorHex())
                        .priceOverride(vi.getPriceOverride())
                        .stockQty(vi.getStockQty() != null ? vi.getStockQty() : 0)
                        .lowStockThreshold(vi.getLowStockThreshold() != null ? vi.getLowStockThreshold() : 5)
                        .media(resolveMedia(vi.getMediaId()))
                        .isActive(vi.getIsActive() == null || vi.getIsActive())
                        .sortOrder(vi.getSortOrder() != null ? vi.getSortOrder() : idx++)
                        .build());
            }
        }

        if (req.getImages() != null) {
            int idx = 0;
            for (ImageInput ii : req.getImages()) {
                MediaFile mf = resolveMedia(ii.getMediaId());
                if (mf != null) {
                    p.getImages().add(ProductImage.builder()
                            .product(p)
                            .media(mf)
                            .altText(ii.getAltText())
                            .sortOrder(ii.getSortOrder() != null ? ii.getSortOrder() : idx++)
                            .isPrimary(Boolean.TRUE.equals(ii.getIsPrimary()))
                            .build());
                }
            }
        }

        if (req.getAttributes() != null) {
            int idx = 0;
            for (AttributeInput ai : req.getAttributes()) {
                p.getAttributes().add(ProductAttribute.builder()
                        .product(p)
                        .attrName(ai.getAttrName())
                        .attrValue(ai.getAttrValue())
                        .sortOrder(ai.getSortOrder() != null ? ai.getSortOrder() : idx++)
                        .build());
            }
        }
    }

    private MediaFile resolveMedia(Long mediaId) {
        if (mediaId == null) return null;
        return mediaFileRepository.findById(mediaId).orElse(null);
    }

    private String slugify(String input) {
        if (input == null) return "";
        return input.toLowerCase().trim().replaceAll("[^a-z0-9]+", "-").replaceAll("^-|-$", "");
    }
}
