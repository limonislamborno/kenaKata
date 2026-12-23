package com.kenakata.catalog.service;

import com.kenakata.catalog.entity.Category;
import com.kenakata.catalog.entity.Product;
import com.kenakata.catalog.entity.ProductVariant;
import com.kenakata.catalog.repository.BrandRepository;
import com.kenakata.catalog.repository.CategoryRepository;
import com.kenakata.catalog.repository.ProductRepository;
import com.kenakata.catalog.repository.ReviewRepository;
import com.kenakata.security.repository.UserRepository;
import com.kenakata.storefront.dto.StorefrontDtos.ProductSummaryDto;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@ExtendWith(MockitoExtension.class)
class CatalogServiceTest {

    @Mock private CategoryRepository categoryRepository;
    @Mock private BrandRepository brandRepository;
    @Mock private ProductRepository productRepository;
    @Mock private ReviewRepository reviewRepository;
    @Mock private UserRepository userRepository;

    @InjectMocks
    private CatalogService catalogService;

    @Test
    void toProductSummaryDto_computesDiscountAndStock() {
        Category cat = Category.builder().id(1L).name("Women").slug("women").build();
        Product p = Product.builder()
                .id(1L)
                .sku("KK-1")
                .name("Test Kurta")
                .slug("test-kurta")
                .category(cat)
                .basePrice(new BigDecimal("2000.00"))
                .compareAtPrice(new BigDecimal("2500.00"))
                .isPublished(true)
                .variants(List.of(
                        ProductVariant.builder().id(1L).sku("KK-1-M").sizeLabel("M").colorName("Ivory").colorHex("#FFF").stockQty(4).isActive(true).build(),
                        ProductVariant.builder().id(2L).sku("KK-1-L").sizeLabel("L").colorName("Ivory").colorHex("#FFF").stockQty(6).isActive(true).build()
                ))
                .images(List.of())
                .build();

        ProductSummaryDto dto = catalogService.toProductSummaryDto(p);

        assertThat(dto.getDiscountPercent()).isEqualTo(20);
        assertThat(dto.getTotalStock()).isEqualTo(10);
        assertThat(dto.getAvailableSizes()).containsExactly("M", "L");
    }
}
