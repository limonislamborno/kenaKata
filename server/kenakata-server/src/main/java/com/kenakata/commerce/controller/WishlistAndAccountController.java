package com.kenakata.commerce.controller;

import com.kenakata.catalog.entity.Review;
import com.kenakata.catalog.repository.ProductRepository;
import com.kenakata.catalog.repository.ReviewRepository;
import com.kenakata.catalog.service.CatalogService;
import com.kenakata.commerce.entity.Wishlist;
import com.kenakata.commerce.repository.WishlistRepository;
import com.kenakata.common.ApiResponse;
import com.kenakata.common.ResourceNotFoundException;
import com.kenakata.security.entity.User;
import com.kenakata.security.entity.UserAddress;
import com.kenakata.security.repository.UserAddressRepository;
import com.kenakata.security.repository.UserRepository;
import com.kenakata.storefront.dto.StorefrontDtos.ProductSummaryDto;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/account")
@RequiredArgsConstructor
public class WishlistAndAccountController {

    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final CatalogService catalogService;
    private final UserRepository userRepository;
    private final UserAddressRepository addressRepository;
    private final ReviewRepository reviewRepository;

    @GetMapping("/wishlist")
    @Transactional(readOnly = true)
    public ApiResponse<List<ProductSummaryDto>> getWishlist(Authentication auth) {
        User user = getUser(auth);
        List<Long> productIds = wishlistRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream().map(Wishlist::getProductId).toList();
        List<ProductSummaryDto> items = productRepository.findAllById(productIds)
                .stream().map(catalogService::toProductSummaryDto).toList();
        return ApiResponse.ok(items);
    }

    @PostMapping("/wishlist/{productId}")
    @Transactional
    public ApiResponse<Map<String, Boolean>> toggleWishlist(@PathVariable Long productId, Authentication auth) {
        User user = getUser(auth);
        var existing = wishlistRepository.findByUserIdAndProductId(user.getId(), productId);
        if (existing.isPresent()) {
            wishlistRepository.delete(existing.get());
            return ApiResponse.ok("Removed from wishlist", Map.of("wishlisted", false));
        }
        wishlistRepository.save(Wishlist.builder().userId(user.getId()).productId(productId).build());
        return ApiResponse.ok("Added to wishlist", Map.of("wishlisted", true));
    }

    @GetMapping("/addresses")
    public ApiResponse<List<UserAddress>> getAddresses(Authentication auth) {
        return ApiResponse.ok(addressRepository.findByUserIdOrderByIsDefaultDescIdDesc(getUser(auth).getId()));
    }

    @PostMapping("/addresses")
    @Transactional
    public ApiResponse<UserAddress> saveAddress(@RequestBody UserAddress addr, Authentication auth) {
        User user = getUser(auth);
        addr.setUserId(user.getId());
        return ApiResponse.ok("Address saved", addressRepository.save(addr));
    }

    @DeleteMapping("/addresses/{id}")
    @Transactional
    public ApiResponse<Void> deleteAddress(@PathVariable Long id, Authentication auth) {
        User user = getUser(auth);
        addressRepository.findById(id)
                .filter(a -> a.getUserId().equals(user.getId()))
                .ifPresent(addressRepository::delete);
        return ApiResponse.ok("Address removed", null);
    }

    @PostMapping("/reviews")
    @Transactional
    public ApiResponse<Review> addReview(@RequestBody Map<String, Object> body, Authentication auth) {
        User user = getUser(auth);
        Long productId = Long.valueOf(body.get("productId").toString());
        Integer rating = Integer.valueOf(body.get("rating").toString());
        var product = productRepository.findById(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        Review review = reviewRepository.save(Review.builder()
                .productId(productId)
                .userId(user.getId())
                .rating(Math.max(1, Math.min(5, rating)))
                .title((String) body.get("title"))
                .commentText((String) body.get("commentText"))
                .isApproved(true)
                .build());

        List<Review> approved = reviewRepository.findByProductIdAndIsApprovedTrueOrderByCreatedAtDesc(productId);
        double avg = approved.stream().mapToInt(Review::getRating).average().orElse(0.0);
        product.setAvgRating(BigDecimal.valueOf(avg).setScale(2, RoundingMode.HALF_UP));
        product.setReviewCount(approved.size());
        productRepository.save(product);

        return ApiResponse.ok("Review submitted", review);
    }

    private User getUser(Authentication auth) {
        return userRepository.findByEmailIgnoreCase(auth.getName())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }
}
