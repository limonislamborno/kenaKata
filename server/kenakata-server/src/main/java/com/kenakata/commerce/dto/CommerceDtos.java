package com.kenakata.commerce.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public class CommerceDtos {

    @Data
    public static class AddToCartRequest {
        @NotNull
        private Long productId;
        private Long variantId;
        @Min(1)
        private int quantity = 1;
    }

    @Data
    public static class UpdateCartItemRequest {
        @Min(0)
        private int quantity;
    }

    @Data @Builder
    public static class CartItemDto {
        private Long id;
        private Long productId;
        private String productName;
        private String productSlug;
        private Long variantId;
        private String variantLabel;
        private String sku;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal lineTotal;
        private String imageUrl;
        private Integer maxStock;
    }

    @Data @Builder
    public static class CartDto {
        private Long id;
        private String sessionToken;
        private String couponCode;
        private BigDecimal subtotal;
        private BigDecimal discountAmount;
        private BigDecimal estimatedTotal;
        private Integer totalItems;
        private List<CartItemDto> items;
    }

    @Data
    public static class CheckoutRequest {
        private String sessionToken;
        private String guestEmail;
        @NotBlank
        private String shippingName;
        @NotBlank
        private String shippingPhone;
        @NotBlank
        private String shippingAddress;
        @NotBlank
        private String shippingCity;
        private String shippingPostalCode;
        private String shippingCountry = "Bangladesh";
        @NotBlank
        private String shippingMethodCode;
        @NotBlank
        private String paymentMethodCode;
        private String couponCode;
        private Boolean giftWrap = false;
        private String giftMessage;
        private String notes;
    }

    @Data @Builder
    public static class OrderDto {
        private Long id;
        private String orderNumber;
        private String status;
        private String paymentStatus;
        private String paymentMethodCode;
        private String shippingMethodCode;
        private BigDecimal subtotal;
        private BigDecimal discountAmount;
        private BigDecimal shippingAmount;
        private BigDecimal taxAmount;
        private BigDecimal totalAmount;
        private String couponCode;
        private Boolean giftWrap;
        private String giftMessage;
        private String shippingName;
        private String shippingPhone;
        private String shippingAddress;
        private String shippingCity;
        private String shippingPostalCode;
        private String shippingCountry;
        private String trackingNumber;
        private String notes;
        private Instant createdAt;
        private List<OrderItemDto> items;
    }

    @Data @Builder
    public static class OrderItemDto {
        private Long id;
        private Long productId;
        private Long variantId;
        private String productName;
        private String variantLabel;
        private String sku;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal lineTotal;
        private String imageUrl;
    }
}
