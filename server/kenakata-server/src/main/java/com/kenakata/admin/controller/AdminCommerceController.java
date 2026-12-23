package com.kenakata.admin.controller;

import com.kenakata.admin.dto.AdminDtos.*;
import com.kenakata.catalog.repository.ProductRepository;
import com.kenakata.catalog.repository.ProductVariantRepository;
import com.kenakata.commerce.dto.CommerceDtos.OrderDto;
import com.kenakata.commerce.entity.*;
import com.kenakata.commerce.repository.*;
import com.kenakata.commerce.service.CartAndOrderService;
import com.kenakata.common.ApiResponse;
import com.kenakata.common.ResourceNotFoundException;
import com.kenakata.security.entity.Role;
import com.kenakata.security.entity.User;
import com.kenakata.security.repository.RoleRepository;
import com.kenakata.security.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;

@RestController
@RequestMapping("/api/v1/admin")
@PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN','MANAGER')")
@RequiredArgsConstructor
public class AdminCommerceController {

    private final ProductRepository productRepository;
    private final ProductVariantRepository variantRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final CouponRepository couponRepository;
    private final ShippingMethodRepository shippingMethodRepository;
    private final PaymentMethodRepository paymentMethodRepository;
    private final CartAndOrderService cartAndOrderService;

    @GetMapping("/dashboard")
    @Transactional(readOnly = true)
    public ApiResponse<DashboardSummary> dashboard() {
        List<Order> allOrders = orderRepository.findAll();
        BigDecimal revenue = allOrders.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getStatus()) && !"REFUNDED".equalsIgnoreCase(o.getStatus()))
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        long pending = allOrders.stream().filter(o -> "PENDING".equalsIgnoreCase(o.getStatus())).count();
        long lowStock = variantRepository.findByStockQtyLessThanEqualAndIsActiveTrue(5).size();

        return ApiResponse.ok(DashboardSummary.builder()
                .totalProducts(productRepository.count())
                .totalOrders(allOrders.size())
                .pendingOrders(pending)
                .totalCustomers(userRepository.count())
                .lowStockVariants(lowStock)
                .totalRevenue(revenue)
                .build());
    }

    @GetMapping("/analytics")
    @Transactional(readOnly = true)
    public ApiResponse<Map<String, Object>> analytics() {
        List<Order> allOrders = orderRepository.findAll();
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("MMM dd").withZone(ZoneId.systemDefault());
        Map<String, BigDecimal> dailyRevenue = new LinkedHashMap<>();
        Map<String, Long> statusCounts = new LinkedHashMap<>();

        for (Order o : allOrders) {
            statusCounts.merge(o.getStatus(), 1L, Long::sum);
            if (!"CANCELLED".equalsIgnoreCase(o.getStatus()) && !"REFUNDED".equalsIgnoreCase(o.getStatus())) {
                String day = fmt.format(o.getCreatedAt());
                dailyRevenue.merge(day, o.getTotalAmount(), BigDecimal::add);
            }
        }
        List<Map<String, Object>> salesSeries = dailyRevenue.entrySet().stream()
                .map(e -> Map.<String, Object>of("label", e.getKey(), "revenue", e.getValue()))
                .toList();
        return ApiResponse.ok(Map.of(
                "salesSeries", salesSeries,
                "statusCounts", statusCounts
        ));
    }

    @GetMapping("/reports/orders")
    @Transactional(readOnly = true)
    public ApiResponse<Map<String, Object>> orderReport(
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            @RequestParam(required = false) String status) {
        ZoneId zone = ZoneId.systemDefault();
        Instant fromInst = StringUtils.hasText(from) ? LocalDate.parse(from).atStartOfDay(zone).toInstant() : null;
        Instant toInst = StringUtils.hasText(to) ? LocalDate.parse(to).plusDays(1).atStartOfDay(zone).toInstant() : null;

        List<Order> filtered = orderRepository.findAll().stream()
                .filter(o -> fromInst == null || !o.getCreatedAt().isBefore(fromInst))
                .filter(o -> toInst == null || o.getCreatedAt().isBefore(toInst))
                .filter(o -> !StringUtils.hasText(status) || "ALL".equalsIgnoreCase(status) || status.equalsIgnoreCase(o.getStatus()))
                .sorted(Comparator.comparing(Order::getCreatedAt).reversed())
                .toList();

        BigDecimal totalRevenue = filtered.stream()
                .filter(o -> !"CANCELLED".equalsIgnoreCase(o.getStatus()) && !"REFUNDED".equalsIgnoreCase(o.getStatus()))
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal paidRevenue = filtered.stream()
                .filter(o -> "PAID".equalsIgnoreCase(o.getPaymentStatus()))
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        Map<String, Long> statusBreakdown = new LinkedHashMap<>();
        for (Order o : filtered) {
            statusBreakdown.merge(o.getStatus(), 1L, Long::sum);
        }

        return ApiResponse.ok(Map.of(
                "totalOrders", filtered.size(),
                "totalRevenue", totalRevenue,
                "paidRevenue", paidRevenue,
                "statusBreakdown", statusBreakdown,
                "orders", filtered.stream().map(cartAndOrderService::toOrderDto).toList()
        ));
    }

    // --- ORDERS ---
    @GetMapping("/orders")
    @Transactional(readOnly = true)
    public ApiResponse<Page<OrderDto>> listOrders(
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pr = PageRequest.of(page, size);
        Page<Order> orders = StringUtils.hasText(status) && !"ALL".equalsIgnoreCase(status)
                ? orderRepository.findByStatusOrderByCreatedAtDesc(status, pr)
                : orderRepository.findAllByOrderByCreatedAtDesc(pr);
        return ApiResponse.ok(orders.map(cartAndOrderService::toOrderDto));
    }

    @PatchMapping("/orders/{id}")
    @Transactional
    public ApiResponse<OrderDto> updateOrder(@PathVariable Long id, @RequestBody OrderStatusUpdateRequest req) {
        Order order = orderRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        if (StringUtils.hasText(req.getStatus())) order.setStatus(req.getStatus());
        if (StringUtils.hasText(req.getPaymentStatus())) order.setPaymentStatus(req.getPaymentStatus());
        if (req.getTrackingNumber() != null) order.setTrackingNumber(req.getTrackingNumber());
        if (req.getNotes() != null) order.setNotes(req.getNotes());
        return ApiResponse.ok("Order updated", cartAndOrderService.toOrderDto(orderRepository.save(order)));
    }

    // --- COUPONS ---
    @GetMapping("/coupons")
    public ApiResponse<List<Coupon>> listCoupons() {
        return ApiResponse.ok(couponRepository.findAll());
    }

    @PostMapping("/coupons")
    @Transactional
    public ApiResponse<Coupon> saveCoupon(@RequestBody Coupon coupon) {
        coupon.setCode(coupon.getCode().trim().toUpperCase());
        return ApiResponse.ok("Coupon saved", couponRepository.save(coupon));
    }

    @DeleteMapping("/coupons/{id}")
    @Transactional
    public ApiResponse<Void> deleteCoupon(@PathVariable Long id) {
        couponRepository.deleteById(id);
        return ApiResponse.ok("Coupon deleted", null);
    }

    // --- SHIPPING METHODS ---
    @GetMapping("/shipping-methods")
    public ApiResponse<List<ShippingMethod>> listShipping() {
        return ApiResponse.ok(shippingMethodRepository.findAllByOrderBySortOrderAscIdAsc());
    }

    @PostMapping("/shipping-methods")
    @Transactional
    public ApiResponse<ShippingMethod> saveShipping(@RequestBody ShippingMethod method) {
        return ApiResponse.ok("Shipping method saved", shippingMethodRepository.save(method));
    }

    @DeleteMapping("/shipping-methods/{id}")
    @Transactional
    public ApiResponse<Void> deleteShipping(@PathVariable Long id) {
        shippingMethodRepository.deleteById(id);
        return ApiResponse.ok("Shipping method deleted", null);
    }

    // --- PAYMENT METHODS ---
    @GetMapping("/payment-methods")
    public ApiResponse<List<PaymentMethod>> listPayments() {
        return ApiResponse.ok(paymentMethodRepository.findAllByOrderBySortOrderAscIdAsc());
    }

    @PostMapping("/payment-methods")
    @Transactional
    public ApiResponse<PaymentMethod> savePayment(@RequestBody PaymentMethod method) {
        return ApiResponse.ok("Payment method saved", paymentMethodRepository.save(method));
    }

    @DeleteMapping("/payment-methods/{id}")
    @Transactional
    public ApiResponse<Void> deletePayment(@PathVariable Long id) {
        paymentMethodRepository.deleteById(id);
        return ApiResponse.ok("Payment method deleted", null);
    }

    // --- USERS & ROLES ---
    @GetMapping("/users")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    @Transactional(readOnly = true)
    public ApiResponse<List<UserAdminDto>> listUsers() {
        return ApiResponse.ok(userRepository.findAll().stream()
                .map(u -> UserAdminDto.builder()
                        .id(u.getId())
                        .email(u.getEmail())
                        .fullName(u.getFullName())
                        .phone(u.getPhone())
                        .status(u.getStatus())
                        .roles(u.getRoles().stream().map(Role::getName).sorted().toList())
                        .createdAt(u.getCreatedAt())
                        .build())
                .toList());
    }

    @GetMapping("/roles")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    public ApiResponse<List<Role>> listRoles() {
        return ApiResponse.ok(roleRepository.findAll());
    }

    @PatchMapping("/users/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','ADMIN')")
    @Transactional
    public ApiResponse<UserAdminDto> updateUser(@PathVariable Long id, @RequestBody UserRoleUpdateRequest req) {
        User u = userRepository.findById(id).orElseThrow(() -> new ResourceNotFoundException("User not found"));
        if (StringUtils.hasText(req.getStatus())) u.setStatus(req.getStatus());
        if (req.getRoleNames() != null && !req.getRoleNames().isEmpty()) {
            Set<Role> roles = new HashSet<>();
            for (String rn : req.getRoleNames()) {
                roleRepository.findByName(rn).ifPresent(roles::add);
            }
            u.setRoles(roles);
        }
        u = userRepository.save(u);
        return ApiResponse.ok("User updated", UserAdminDto.builder()
                .id(u.getId())
                .email(u.getEmail())
                .fullName(u.getFullName())
                .phone(u.getPhone())
                .status(u.getStatus())
                .roles(u.getRoles().stream().map(Role::getName).sorted().toList())
                .createdAt(u.getCreatedAt())
                .build());
    }
}
