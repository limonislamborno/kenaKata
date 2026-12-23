package com.kenakata.commerce.controller;

import com.kenakata.commerce.dto.CommerceDtos.*;
import com.kenakata.commerce.service.CartAndOrderService;
import com.kenakata.common.ApiResponse;
import com.kenakata.security.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartAndOrderService cartAndOrderService;
    private final UserRepository userRepository;

    @GetMapping
    public ApiResponse<CartDto> getCart(
            @RequestHeader(value = "X-Session-Token", required = false) String sessionToken,
            Authentication auth) {
        return ApiResponse.ok(cartAndOrderService.getOrCreateCart(resolveUserId(auth), sessionToken));
    }

    @PostMapping("/items")
    public ApiResponse<CartDto> addItem(
            @RequestHeader(value = "X-Session-Token", required = false) String sessionToken,
            @Valid @RequestBody AddToCartRequest req,
            Authentication auth) {
        return ApiResponse.ok("Added to bag", cartAndOrderService.addItem(resolveUserId(auth), sessionToken, req));
    }

    @PatchMapping("/items/{itemId}")
    public ApiResponse<CartDto> updateItem(
            @RequestHeader(value = "X-Session-Token", required = false) String sessionToken,
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateCartItemRequest req,
            Authentication auth) {
        return ApiResponse.ok(cartAndOrderService.updateItemQuantity(resolveUserId(auth), sessionToken, itemId, req.getQuantity()));
    }

    @PostMapping("/coupon")
    public ApiResponse<CartDto> applyCoupon(
            @RequestHeader(value = "X-Session-Token", required = false) String sessionToken,
            @RequestBody Map<String, String> body,
            Authentication auth) {
        return ApiResponse.ok(cartAndOrderService.applyCoupon(resolveUserId(auth), sessionToken, body.get("code")));
    }

    private Long resolveUserId(Authentication auth) {
        if (auth == null || !auth.isAuthenticated()) return null;
        return userRepository.findByEmailIgnoreCase(auth.getName()).map(u -> u.getId()).orElse(null);
    }
}
