package com.kenakata.storefront.controller;

import com.kenakata.catalog.service.CatalogService;
import com.kenakata.cms.service.StorefrontCmsService;
import com.kenakata.common.ApiResponse;
import com.kenakata.storefront.dto.StorefrontDtos.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/storefront")
@RequiredArgsConstructor
public class StorefrontController {

    private final StorefrontCmsService storefrontCmsService;
    private final CatalogService catalogService;

    @GetMapping("/bootstrap")
    public ApiResponse<BootstrapResponse> bootstrap() {
        return ApiResponse.ok(storefrontCmsService.getBootstrap());
    }

    @GetMapping("/home")
    public ApiResponse<List<HomeSectionDto>> home() {
        return ApiResponse.ok(storefrontCmsService.getHomeSections());
    }

    @GetMapping("/products")
    public ApiResponse<Page<ProductSummaryDto>> products(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) BigDecimal minPrice,
            @RequestParam(required = false) BigDecimal maxPrice,
            @RequestParam(required = false) String size,
            @RequestParam(required = false) String color,
            @RequestParam(required = false) String flag,
            @RequestParam(defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "16") int pageSize) {
        return ApiResponse.ok(catalogService.searchProducts(
                q, category, brand, minPrice, maxPrice, size, color, flag, sort, page, pageSize));
    }

    @GetMapping("/products/{slug}")
    public ApiResponse<ProductDetailDto> productDetail(@PathVariable String slug) {
        return ApiResponse.ok(catalogService.getProductBySlug(slug));
    }

    @GetMapping("/pages/{slug}")
    public ApiResponse<CmsPageDto> cmsPage(@PathVariable String slug) {
        return ApiResponse.ok(storefrontCmsService.getPublishedPage(slug));
    }

    @PostMapping("/newsletter")
    public ApiResponse<Void> subscribe(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email != null && !email.isBlank()) {
            storefrontCmsService.subscribeNewsletter(email);
        }
        return ApiResponse.ok("Subscribed to kenaKata updates", null);
    }
}
