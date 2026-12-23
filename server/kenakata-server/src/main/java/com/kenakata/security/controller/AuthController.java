package com.kenakata.security.controller;

import com.kenakata.common.ApiResponse;
import com.kenakata.security.dto.AuthDto;
import com.kenakata.security.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public ApiResponse<AuthDto.AuthResponse> login(@Valid @RequestBody AuthDto.LoginRequest request) {
        return ApiResponse.ok("Login successful", authService.login(request));
    }

    @PostMapping("/register")
    public ApiResponse<AuthDto.AuthResponse> register(@Valid @RequestBody AuthDto.RegisterRequest request) {
        return ApiResponse.ok("Registration successful", authService.register(request));
    }

    @PostMapping("/google")
    public ApiResponse<AuthDto.AuthResponse> google(@RequestBody Map<String, String> body) {
        return ApiResponse.ok("Google sign-in successful", authService.googleLogin(body.get("idToken")));
    }

    @PostMapping("/forgot-password")
    public ApiResponse<Map<String, String>> forgotPassword(@RequestBody Map<String, String> body) {
        String code = authService.requestPasswordReset(body.get("email"));
        return ApiResponse.ok("Reset code generated", Map.of("resetCode", code));
    }

    @PostMapping("/reset-password")
    public ApiResponse<Void> resetPassword(@RequestBody Map<String, String> body) {
        authService.resetPassword(body.get("code"), body.get("newPassword"));
        return ApiResponse.ok("Password updated successfully", null);
    }

    @GetMapping("/me")
    public ApiResponse<AuthDto.AuthResponse> me(Authentication authentication) {
        return ApiResponse.ok(authService.me(authentication.getName()));
    }
}
