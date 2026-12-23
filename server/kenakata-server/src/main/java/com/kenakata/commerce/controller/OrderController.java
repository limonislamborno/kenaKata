package com.kenakata.commerce.controller;

import com.kenakata.commerce.dto.CommerceDtos.*;
import com.kenakata.commerce.service.CartAndOrderService;
import com.kenakata.common.ApiResponse;
import com.kenakata.security.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final CartAndOrderService cartAndOrderService;
    private final UserRepository userRepository;

    @PostMapping("/checkout")
    public ApiResponse<OrderDto> checkout(
            @RequestHeader(value = "X-Session-Token", required = false) String sessionToken,
            @Valid @RequestBody CheckoutRequest req,
            Authentication auth) {
        if (req.getSessionToken() == null) req.setSessionToken(sessionToken);
        Long userId = auth != null && auth.isAuthenticated()
                ? userRepository.findByEmailIgnoreCase(auth.getName()).map(u -> u.getId()).orElse(null)
                : null;
        return ApiResponse.ok("Order placed successfully", cartAndOrderService.checkout(userId, req));
    }

    @GetMapping("/my")
    public ApiResponse<List<OrderDto>> myOrders(Authentication auth) {
        Long userId = userRepository.findByEmailIgnoreCase(auth.getName())
                .orElseThrow().getId();
        return ApiResponse.ok(cartAndOrderService.getUserOrders(userId));
    }

    @GetMapping("/track/{orderNumber}")
    public ApiResponse<OrderDto> trackOrder(@PathVariable String orderNumber) {
        return ApiResponse.ok(cartAndOrderService.getOrderByNumber(orderNumber));
    }

    @PostMapping("/{orderNumber}/payment-callback")
    public ApiResponse<OrderDto> paymentCallback(
            @PathVariable String orderNumber,
            @RequestBody Map<String, String> body) {
        return ApiResponse.ok("Payment confirmed",
                cartAndOrderService.confirmGatewayPayment(orderNumber, body.get("transactionId"), body.get("gateway")));
    }
}
