package com.kenakata.commerce.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "E_T_ORDERS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_ORDERS_GEN")
    @SequenceGenerator(name = "E_S_ORDERS_GEN", sequenceName = "E_S_ORDERS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "ORDER_NUMBER", nullable = false, unique = true, length = 50)
    private String orderNumber;

    @Column(name = "USER_ID")
    private Long userId;

    @Column(name = "GUEST_EMAIL", length = 180)
    private String guestEmail;

    @Column(name = "STATUS", nullable = false, length = 30)
    @Builder.Default
    private String status = "PENDING";

    @Column(name = "PAYMENT_STATUS", nullable = false, length = 30)
    @Builder.Default
    private String paymentStatus = "UNPAID";

    @Column(name = "PAYMENT_METHOD_CODE", nullable = false, length = 50)
    private String paymentMethodCode;

    @Column(name = "SHIPPING_METHOD_CODE", nullable = false, length = 50)
    private String shippingMethodCode;

    @Column(name = "SUBTOTAL", nullable = false, precision = 12, scale = 2)
    private BigDecimal subtotal;

    @Column(name = "DISCOUNT_AMOUNT", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Column(name = "SHIPPING_AMOUNT", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal shippingAmount = BigDecimal.ZERO;

    @Column(name = "TAX_AMOUNT", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal taxAmount = BigDecimal.ZERO;

    @Column(name = "TOTAL_AMOUNT", nullable = false, precision = 12, scale = 2)
    private BigDecimal totalAmount;

    @Column(name = "COUPON_CODE", length = 60)
    private String couponCode;

    @Column(name = "GIFT_WRAP", nullable = false)
    @Builder.Default
    private Boolean giftWrap = false;

    @Column(name = "GIFT_MESSAGE", length = 500)
    private String giftMessage;

    @Column(name = "SHIPPING_NAME", nullable = false, length = 150)
    private String shippingName;

    @Column(name = "SHIPPING_PHONE", nullable = false, length = 40)
    private String shippingPhone;

    @Column(name = "SHIPPING_ADDRESS", nullable = false, length = 500)
    private String shippingAddress;

    @Column(name = "SHIPPING_CITY", nullable = false, length = 100)
    private String shippingCity;

    @Column(name = "SHIPPING_POSTAL_CODE", length = 30)
    private String shippingPostalCode;

    @Column(name = "SHIPPING_COUNTRY", nullable = false, length = 100)
    @Builder.Default
    private String shippingCountry = "Bangladesh";

    @Column(name = "TRACKING_NUMBER", length = 120)
    private String trackingNumber;

    @Column(name = "NOTES", length = 1000)
    private String notes;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @Builder.Default
    private List<OrderItem> items = new ArrayList<>();

    @Column(name = "CREATED_AT", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "UPDATED_AT", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (createdAt == null) createdAt = now;
        if (updatedAt == null) updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }
}
