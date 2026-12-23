package com.kenakata.commerce.service;

import com.kenakata.catalog.entity.Product;
import com.kenakata.catalog.entity.ProductVariant;
import com.kenakata.catalog.repository.ProductRepository;
import com.kenakata.catalog.repository.ProductVariantRepository;
import com.kenakata.cms.repository.SiteSettingRepository;
import com.kenakata.commerce.dto.CommerceDtos.AddToCartRequest;
import com.kenakata.commerce.dto.CommerceDtos.CartDto;
import com.kenakata.commerce.entity.Cart;
import com.kenakata.commerce.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CartAndOrderServiceTest {

    @Mock private CartRepository cartRepository;
    @Mock private ProductRepository productRepository;
    @Mock private ProductVariantRepository variantRepository;
    @Mock private CouponRepository couponRepository;
    @Mock private ShippingMethodRepository shippingMethodRepository;
    @Mock private PaymentMethodRepository paymentMethodRepository;
    @Mock private OrderRepository orderRepository;
    @Mock private SiteSettingRepository siteSettingRepository;

    @InjectMocks
    private CartAndOrderService service;

    @Test
    void addItem_calculatesSubtotalAndTotalItems() {
        Cart cart = Cart.builder().id(1L).sessionToken("sess-1").items(new ArrayList<>()).build();
        Product product = Product.builder()
                .id(10L)
                .sku("KK-001")
                .name("Jamdani Saree")
                .slug("jamdani-saree")
                .basePrice(new BigDecimal("4500.00"))
                .variants(new ArrayList<>())
                .images(new ArrayList<>())
                .build();
        ProductVariant variant = ProductVariant.builder()
                .id(100L)
                .product(product)
                .sku("KK-001-FS")
                .sizeLabel("Free Size")
                .colorName("Terracotta")
                .stockQty(10)
                .build();

        when(cartRepository.findBySessionToken("sess-1")).thenReturn(Optional.of(cart));
        when(productRepository.findById(10L)).thenReturn(Optional.of(product));
        when(variantRepository.findById(100L)).thenReturn(Optional.of(variant));
        when(cartRepository.save(any(Cart.class))).thenAnswer(inv -> inv.getArgument(0));

        AddToCartRequest req = new AddToCartRequest();
        req.setProductId(10L);
        req.setVariantId(100L);
        req.setQuantity(2);

        CartDto result = service.addItem(null, "sess-1", req);

        assertThat(result.getTotalItems()).isEqualTo(2);
        assertThat(result.getSubtotal()).isEqualByComparingTo("9000.00");
        assertThat(result.getEstimatedTotal()).isEqualByComparingTo("9000.00");
    }
}
