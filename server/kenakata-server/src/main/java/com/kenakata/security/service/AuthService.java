package com.kenakata.security.service;

import com.kenakata.cms.entity.SiteSetting;
import com.kenakata.cms.repository.SiteSettingRepository;
import com.kenakata.common.BadRequestException;
import com.kenakata.common.ResourceNotFoundException;
import com.kenakata.security.dto.AuthDto;
import com.kenakata.security.entity.Permission;
import com.kenakata.security.entity.Role;
import com.kenakata.security.entity.User;
import com.kenakata.security.repository.RoleRepository;
import com.kenakata.security.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final JwtService jwtService;
    private final SiteSettingRepository siteSettingRepository;

    @Value("${kenakata.google.client-id:}")
    private String configuredGoogleClientId;

    private final Map<String, String> resetTokens = new ConcurrentHashMap<>();

    public AuthDto.AuthResponse login(AuthDto.LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword()));
        User user = userRepository.findByEmailIgnoreCase(request.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return buildAuthResponse(user);
    }

    @Transactional
    public AuthDto.AuthResponse register(AuthDto.RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.getEmail())) {
            throw new BadRequestException("An account with this email already exists");
        }
        Role customerRole = roleRepository.findByName("ROLE_CUSTOMER")
                .orElseThrow(() -> new ResourceNotFoundException("Default customer role not configured"));

        User user = User.builder()
                .email(request.getEmail().trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName().trim())
                .phone(request.getPhone())
                .status("ACTIVE")
                .emailVerified(false)
                .roles(Set.of(customerRole))
                .build();
        user = userRepository.save(user);
        return buildAuthResponse(user);
    }

    @Transactional
    @SuppressWarnings("unchecked")
    public AuthDto.AuthResponse googleLogin(String idToken) {
        if (!StringUtils.hasText(idToken)) {
            throw new BadRequestException("Google ID token is required");
        }
        Map<String, Object> tokenInfo;
        try {
            RestTemplate rest = new RestTemplate();
            tokenInfo = rest.getForObject(
                    "https://oauth2.googleapis.com/tokeninfo?id_token={token}",
                    Map.class,
                    idToken);
        } catch (Exception e) {
            throw new BadRequestException("Invalid Google ID token");
        }
        if (tokenInfo == null || tokenInfo.get("email") == null) {
            throw new BadRequestException("Unable to verify Google account");
        }

        String expectedClientId = siteSettingRepository.findBySettingKey("google.client_id")
                .map(SiteSetting::getSettingValue)
                .filter(StringUtils::hasText)
                .orElse(configuredGoogleClientId);
        if (StringUtils.hasText(expectedClientId)) {
            String aud = String.valueOf(tokenInfo.get("aud"));
            if (!expectedClientId.equals(aud)) {
                throw new BadRequestException("Google token audience mismatch");
            }
        }

        String email = String.valueOf(tokenInfo.get("email")).trim().toLowerCase();
        String name = tokenInfo.get("name") != null ? String.valueOf(tokenInfo.get("name")) : email;

        User user = userRepository.findByEmailIgnoreCase(email).orElseGet(() -> {
            Role customerRole = roleRepository.findByName("ROLE_CUSTOMER")
                    .orElseThrow(() -> new ResourceNotFoundException("Default customer role not configured"));
            return userRepository.save(User.builder()
                    .email(email)
                    .passwordHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .fullName(name)
                    .status("ACTIVE")
                    .emailVerified(true)
                    .roles(Set.of(customerRole))
                    .build());
        });
        return buildAuthResponse(user);
    }

    public String requestPasswordReset(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("No account found with this email"));
        String token = UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        resetTokens.put(token, user.getEmail());
        return token;
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        String email = resetTokens.remove(token != null ? token.trim().toUpperCase() : "");
        if (email == null) {
            throw new BadRequestException("Invalid or expired reset code");
        }
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    public AuthDto.AuthResponse me(String email) {
        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return buildAuthResponse(user);
    }

    private AuthDto.AuthResponse buildAuthResponse(User user) {
        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtService.generateToken(userDetails, user.getId(), user.getFullName());
        List<String> roles = user.getRoles().stream().map(Role::getName).sorted().toList();
        List<String> permissions = user.getRoles().stream()
                .flatMap(r -> r.getPermissions().stream())
                .map(Permission::getCode)
                .distinct()
                .sorted()
                .toList();
        return AuthDto.AuthResponse.builder()
                .token(token)
                .userId(user.getId())
                .email(user.getEmail())
                .fullName(user.getFullName())
                .phone(user.getPhone())
                .roles(roles)
                .permissions(permissions)
                .build();
    }
}
