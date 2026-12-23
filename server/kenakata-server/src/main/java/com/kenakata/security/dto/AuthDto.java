package com.kenakata.security.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Builder;
import lombok.Data;

import java.util.List;

public class AuthDto {

    @Data
    public static class LoginRequest {
        @NotBlank @Email
        private String email;
        @NotBlank
        private String password;
    }

    @Data
    public static class RegisterRequest {
        @NotBlank @Size(min = 2, max = 150)
        private String fullName;
        @NotBlank @Email
        private String email;
        @NotBlank @Size(min = 6, max = 100)
        private String password;
        private String phone;
    }

    @Data
    @Builder
    public static class AuthResponse {
        private String token;
        private Long userId;
        private String email;
        private String fullName;
        private String phone;
        private List<String> roles;
        private List<String> permissions;
    }
}
