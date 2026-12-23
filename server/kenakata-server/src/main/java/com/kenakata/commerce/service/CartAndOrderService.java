package com.kenakata.commerce.service;

import com.kenakata.catalog.entity.Product;
import com.kenakata.catalog.entity.ProductImage;
import com.kenakata.catalog.entity.ProductVariant;
import com.kenakata.catalog.repository.ProductRepository;
import com.kenakata.catalog.repository.ProductVariantRepository;
import com.kenakata.cms.entity.SiteSetting;
import com.kenakata.cms.repository.SiteSettingRepository;
import com.kenakata.commerce.dto.CommerceDtos.*;
import com.kenakata.commerce.entity.*;
import com.kenakata.commerce.repository.*;
import com.kenakata.common.BadRequestException;
import com.kenakata.common.ResourceNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
@RequiredArgsConstructor
public class CartAndOrderService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final CouponRepository couponRepository;
    private final ShippingMethodRepository shippingMethodRepository;
    private final PaymentMethodRepository paymentMethodRepository;
    private final OrderRepository orderRepository;
    private final SiteSettingRepository siteSettingRepository;

    @Transactional
    public CartDto getOrCreateCart(Long userId, String sessionToken) {
        Cart cart = resolveCart(userId, sessionToken);
        return toCartDto(cart);
    }

    @Transactional
    public CartDto addItem(Long userId, String sessionToken, AddToCartRequest req) {
        Cart cart = resolveCart(userId, sessionToken);
        Product product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        ProductVariant variant = null;
        if (req.getVariantId() != null) {
            variant = variantRepository.findById(req.getVariantId())
                    .orElseThrow(() -> new ResourceNotFoundException("Variant not found"));
        } else if (!product.getVariants().isEmpty()) {
            variant = product.getVariants().get(0);
        }

        BigDecimal unitPrice = (variant != null && variant.getPriceOverride() != null)
                ? variant.getPriceOverride()
                : product.getBasePrice();

        Long targetVariantId = variant != null ? variant.getId() : null;
        Optional<CartItem> existingOpt = cart.getItems().stream()
                .filter(i -> Objects.equals(i.getProductId(), product.getId())
                        && Objects.equals(i.getVariantId(), targetVariantId))
                .findFirst();

        if (existingOpt.isPresent()) {
            CartItem item = existingOpt.get();
            item.setQuantity(item.getQuantity() + req.getQuantity());
            item.setUnitPrice(unitPrice);
        } else {
            cart.getItems().add(CartItem.builder()
                    .cart(cart)
                    .productId(product.getId())
                    .variantId(targetVariantId)
                    .quantity(req.getQuantity())
                    .unitPrice(unitPrice)
                    .build());
        }

        cart = cartRepository.save(cart);
        return toCartDto(cart);
    }

    @Transactional
    public CartDto updateItemQuantity(Long userId, String sessionToken, Long itemId, int quantity) {
        Cart cart = resolveCart(userId, sessionToken);
        if (quantity <= 0) {
            cart.getItems().removeIf(i -> Objects.equals(i.getId(), itemId));
        } else {
            cart.getItems().stream()
                    .filter(i -> Objects.equals(i.getId(), itemId))
                    .findFirst()
                    .ifPresent(i -> i.setQuantity(quantity));
        }
        cart = cartRepository.save(cart);
        return toCartDto(cart);
    }

    @Transactional
    public CartDto applyCoupon(Long userId, String sessionToken, String couponCode) {
        Cart cart = resolveCart(userId, sessionToken);
        if (!StringUtils.hasText(couponCode)) {
            cart.setCouponCode(null);
        } else {
            Coupon coupon = couponRepository.findByCodeIgnoreCase(couponCode.trim())
                    .orElseThrow(() -> new BadRequestException("Invalid coupon code"));
            validateCoupon(coupon, calcSubtotal(cart));
            cart.setCouponCode(coupon.getCode());
        }
        cart = cartRepository.save(cart);
        return toCartDto(cart);
    }

    @Transactional
    public OrderDto checkout(Long userId, CheckoutRequest req) {
        Cart cart = resolveCart(userId, req.getSessionToken());
        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Your shopping bag is empty");
        }

        ShippingMethod shipping = shippingMethodRepository.findByCode(req.getShippingMethodCode())
                .filter(ShippingMethod::getIsActive)
                .orElseThrow(() -> new BadRequestException("Invalid shipping method"));

        PaymentMethod payment = paymentMethodRepository.findByCode(req.getPaymentMethodCode())
                .filter(PaymentMethod::getIsActive)
                .orElseThrow(() -> new BadRequestException("Invalid payment method"));

        BigDecimal subtotal = calcSubtotal(cart);
        String couponCode = StringUtils.hasText(req.getCouponCode()) ? req.getCouponCode() : cart.getCouponCode();
        BigDecimal discount = BigDecimal.ZERO;
        if (StringUtils.hasText(couponCode)) {
            Coupon coupon = couponRepository.findByCodeIgnoreCase(couponCode.trim())
                    .orElseThrow(() -> new BadRequestException("Invalid coupon code"));
            discount = calculateDiscount(coupon, subtotal);
            coupon.setUsedCount(coupon.getUsedCount() + 1);
            couponRepository.save(coupon);
        }

        BigDecimal shippingFee = shipping.getBaseRate();
        if (shipping.getFreeAboveAmount() != null && subtotal.compareTo(shipping.getFreeAboveAmount()) >= 0) {
            shippingFee = BigDecimal.ZERO;
        }

        BigDecimal giftWrapFee = Boolean.TRUE.equals(req.getGiftWrap()) ? getDecimalSetting("commerce.gift_wrap_fee", new BigDecimal("120")) : BigDecimal.ZERO;
        BigDecimal taxRate = getDecimalSetting("commerce.tax_rate", new BigDecimal("0.05"));
        BigDecimal taxable = subtotal.subtract(discount).max(BigDecimal.ZERO);
        BigDecimal taxAmount = taxable.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = taxable.add(shippingFee).add(giftWrapFee).add(taxAmount);

        String orderNumber = "KK-" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE) + "-"
                + String.format("%04d", new Random().nextInt(10000));

        Order order = Order.builder()
                .orderNumber(orderNumber)
                .userId(userId)
                .guestEmail(req.getGuestEmail())
                .status("PENDING")
                .paymentStatus("COD".equalsIgnoreCase(payment.getCode()) ? "UNPAID" : "PAID")
                .paymentMethodCode(payment.getCode())
                .shippingMethodCode(shipping.getCode())
                .subtotal(subtotal)
                .discountAmount(discount)
                .shippingAmount(shippingFee.add(giftWrapFee))
                .taxAmount(taxAmount)
                .totalAmount(total)
                .couponCode(couponCode)
                .giftWrap(Boolean.TRUE.equals(req.getGiftWrap()))
                .giftMessage(req.getGiftMessage())
                .shippingName(req.getShippingName())
                .shippingPhone(req.getShippingPhone())
                .shippingAddress(req.getShippingAddress())
                .shippingCity(req.getShippingCity())
                .shippingPostalCode(req.getShippingPostalCode())
                .shippingCountry(req.getShippingCountry())
                .notes(req.getNotes())
                .build();

        for (CartItem ci : cart.getItems()) {
            Product p = productRepository.findById(ci.getProductId()).orElse(null);
            ProductVariant v = ci.getVariantId() != null ? variantRepository.findById(ci.getVariantId()).orElse(null) : null;
            if (v != null && v.getStockQty() >= ci.getQuantity()) {
                v.setStockQty(v.getStockQty() - ci.getQuantity());
                variantRepository.save(v);
            }
            String variantLabel = v != null
                    ? ((v.getColorName() != null ? v.getColorName() : "") + " " + (v.getSizeLabel() != null ? v.getSizeLabel() : "")).trim()
                    : "";
            String imageUrl = p != null ? resolveProductImage(p) : null;
            order.getItems().add(OrderItem.builder()
                    .order(order)
                    .productId(ci.getProductId())
                    .variantId(ci.getVariantId())
                    .productName(p != null ? p.getName() : "Product")
                    .variantLabel(variantLabel)
                    .sku(v != null ? v.getSku() : (p != null ? p.getSku() : "SKU"))
                    .quantity(ci.getQuantity())
                    .unitPrice(ci.getUnitPrice())
                    .lineTotal(ci.getUnitPrice().multiply(BigDecimal.valueOf(ci.getQuantity())))
                    .imageUrl(imageUrl)
                    .build());
        }

        order = orderRepository.save(order);
        cart.getItems().clear();
        cart.setCouponCode(null);
        cartRepository.save(cart);

        return toOrderDto(order);
    }

    @Transactional(readOnly = true)
    public List<OrderDto> getUserOrders(Long userId) {
        return orderRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toOrderDto)
                .toList();
    }

    @Transactional(readOnly = true)
    public OrderDto getOrderByNumber(String orderNumber) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));
        return toOrderDto(order);
    }

    @Transactional
    public OrderDto confirmGatewayPayment(String orderNumber, String transactionId, String gateway) {
        Order order = orderRepository.findByOrderNumber(orderNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));
        order.setPaymentStatus("PAID");
        if ("PENDING".equalsIgnoreCase(order.getStatus())) {
            order.setStatus("CONFIRMED");
        }
        String note = "Gateway: " + (gateway != null ? gateway : order.getPaymentMethodCode())
                + " | TxnID: " + (transactionId != null ? transactionId : "SANDBOX-" + System.currentTimeMillis());
        order.setNotes(order.getNotes() != null ? order.getNotes() + " | " + note : note);
        return toOrderDto(orderRepository.save(order));
    }

    private Cart resolveCart(Long userId, String sessionToken) {
        if (userId != null) {
            Optional<Cart> byUser = cartRepository.findByUserId(userId);
            if (byUser.isPresent()) return byUser.get();
        }
        if (StringUtils.hasText(sessionToken)) {
            Optional<Cart> byToken = cartRepository.findBySessionToken(sessionToken);
            if (byToken.isPresent()) {
                Cart c = byToken.get();
                if (userId != null && c.getUserId() == null) {
                    c.setUserId(userId);
                    return cartRepository.save(c);
                }
                return c;
            }
        }
        Cart created = Cart.builder()
                .userId(userId)
                .sessionToken(StringUtils.hasText(sessionToken) ? sessionToken : UUID.randomUUID().toString())
                .build();
        return cartRepository.save(created);
    }

    private BigDecimal calcSubtotal(Cart cart) {
        return cart.getItems().stream()
                .map(i -> i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private void validateCoupon(Coupon c, BigDecimal subtotal) {
        if (!Boolean.TRUE.equals(c.getIsActive())) throw new BadRequestException("Coupon is inactive");
        Instant now = Instant.now();
        if (c.getStartsAt() != null && now.isBefore(c.getStartsAt())) throw new BadRequestException("Coupon not started yet");
        if (c.getExpiresAt() != null && now.isAfter(c.getExpiresAt())) throw new BadRequestException("Coupon has expired");
        if (c.getUsageLimit() != null && c.getUsedCount() >= c.getUsageLimit()) throw new BadRequestException("Coupon usage limit reached");
        if (c.getMinOrderAmount() != null && subtotal.compareTo(c.getMinOrderAmount()) < 0) {
            throw new BadRequestException("Minimum order amount not met for this coupon");
        }
    }

    private BigDecimal calculateDiscount(Coupon c, BigDecimal subtotal) {
        validateCoupon(c, subtotal);
        BigDecimal discount = "PERCENTAGE".equalsIgnoreCase(c.getDiscountType())
                ? subtotal.multiply(c.getDiscountValue()).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP)
                : c.getDiscountValue();
        if (c.getMaxDiscountAmount() != null && discount.compareTo(c.getMaxDiscountAmount()) > 0) {
            discount = c.getMaxDiscountAmount();
        }
        return discount.min(subtotal);
    }

    private BigDecimal getDecimalSetting(String key, BigDecimal fallback) {
        return siteSettingRepository.findBySettingKey(key)
                .map(SiteSetting::getSettingValue)
                .filter(StringUtils::hasText)
                .map(v -> {
                    try { return new BigDecimal(v.trim()); } catch (Exception e) { return fallback; }
                })
                .orElse(fallback);
    }

    private String resolveProductImage(Product p) {
        return p.getImages().stream()
                .sorted(Comparator.comparing(ProductImage::getIsPrimary, Comparator.nullsLast(Comparator.reverseOrder()))
                        .thenComparing(ProductImage::getSortOrder))
                .findFirst()
                .map(img -> img.getMedia().getPublicUrl())
                .orElse(null);
    }

    public CartDto toCartDto(Cart cart) {
        List<CartItemDto> items = cart.getItems().stream().map(ci -> {
            Product p = productRepository.findById(ci.getProductId()).orElse(null);
            ProductVariant v = ci.getVariantId() != null ? variantRepository.findById(ci.getVariantId()).orElse(null) : null;
            String label = v != null
                    ? ((v.getColorName() != null ? v.getColorName() : "") + " " + (v.getSizeLabel() != null ? v.getSizeLabel() : "")).trim()
                    : "";
            return CartItemDto.builder()
                    .id(ci.getId())
                    .productId(ci.getProductId())
                    .productName(p != null ? p.getName() : "Product")
                    .productSlug(p != null ? p.getSlug() : "")
                    .variantId(ci.getVariantId())
                    .variantLabel(label)
                    .sku(v != null ? v.getSku() : (p != null ? p.getSku() : ""))
                    .quantity(ci.getQuantity())
                    .unitPrice(ci.getUnitPrice())
                    .lineTotal(ci.getUnitPrice().multiply(BigDecimal.valueOf(ci.getQuantity())))
                    .imageUrl(p != null ? resolveProductImage(p) : null)
                    .maxStock(v != null ? v.getStockQty() : 99)
                    .build();
        }).toList();

        BigDecimal subtotal = calcSubtotal(cart);
        BigDecimal discount = BigDecimal.ZERO;
        if (StringUtils.hasText(cart.getCouponCode())) {
            discount = couponRepository.findByCodeIgnoreCase(cart.getCouponCode())
                    .map(c -> {
                        try { return calculateDiscount(c, subtotal); } catch (Exception e) { return BigDecimal.ZERO; }
                    })
                    .orElse(BigDecimal.ZERO);
        }

        return CartDto.builder()
                .id(cart.getId())
                .sessionToken(cart.getSessionToken())
                .couponCode(cart.getCouponCode())
                .subtotal(subtotal)
                .discountAmount(discount)
                .estimatedTotal(subtotal.subtract(discount).max(BigDecimal.ZERO))
                .totalItems(items.stream().mapToInt(CartItemDto::getQuantity).sum())
                .items(items)
                .build();
    }

    public OrderDto toOrderDto(Order o) {
        return OrderDto.builder()
                .id(o.getId())
                .orderNumber(o.getOrderNumber())
                .status(o.getStatus())
                .paymentStatus(o.getPaymentStatus())
                .paymentMethodCode(o.getPaymentMethodCode())
                .shippingMethodCode(o.getShippingMethodCode())
                .subtotal(o.getSubtotal())
                .discountAmount(o.getDiscountAmount())
                .shippingAmount(o.getShippingAmount())
                .taxAmount(o.getTaxAmount())
                .totalAmount(o.getTotalAmount())
                .couponCode(o.getCouponCode())
                .giftWrap(o.getGiftWrap())
                .giftMessage(o.getGiftMessage())
                .shippingName(o.getShippingName())
                .shippingPhone(o.getShippingPhone())
                .shippingAddress(o.getShippingAddress())
                .shippingCity(o.getShippingCity())
                .shippingPostalCode(o.getShippingPostalCode())
                .shippingCountry(o.getShippingCountry())
                .trackingNumber(o.getTrackingNumber())
                .notes(o.getNotes())
                .createdAt(o.getCreatedAt())
                .items(o.getItems().stream().map(oi -> OrderItemDto.builder()
                        .id(oi.getId())
                        .productId(oi.getProductId())
                        .variantId(oi.getVariantId())
                        .productName(oi.getProductName())
                        .variantLabel(oi.getVariantLabel())
                        .sku(oi.getSku())
                        .quantity(oi.getQuantity())
                        .unitPrice(oi.getUnitPrice())
                        .lineTotal(oi.getLineTotal())
                        .imageUrl(oi.getImageUrl())
                        .build()).toList())
                .build();
    }
}
