
package com.flatmate.auth;

import com.flatmate.common.exception.BadRequestException;
import com.flatmate.common.exception.ConflictException;
import com.flatmate.common.exception.ForbiddenException;
import com.flatmate.common.exception.NotFoundException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

@Slf4j
@Service
public class AuthService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final Duration refreshTtl;

    public AuthService(UserRepository userRepository,
                       RefreshTokenRepository refreshTokenRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       @Value("${app.jwt.refresh-token-ttl-days}") long refreshTtlDays) {
        this.userRepository = userRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.refreshTtl = Duration.ofDays(refreshTtlDays);
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = normalize(request.email());

        if (userRepository.existsByEmail(email)) {
            throw new ConflictException("Email is already registered");
        }

        User user = new User();
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));

        userRepository.save(user);
        log.info("Registered user id={}", user.getId());

        return issueTokens(user);
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(normalize(request.email()))
                .filter(u -> passwordEncoder.matches(request.password(), u.getPasswordHash()))
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        ensureActive(user);
        return issueTokens(user);
    }

    /**
     * Logs in a user using an email already verified by Google.
     * Creates a new account when the email is not registered.
     */
    @Transactional
    public AuthResponse loginWithGoogle(String verifiedEmail) {
        if (verifiedEmail == null || verifiedEmail.isBlank()) {
            throw new BadCredentialsException("Google account email is unavailable");
        }

        String email = normalize(verifiedEmail);

        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = new User();
            newUser.setEmail(email);

            // Google users do not set a local password during signup.
            // Store a random, unusable password instead of a blank password.
            byte[] randomBytes = new byte[32];
            RANDOM.nextBytes(randomBytes);
            String randomPassword = Base64.getUrlEncoder()
                    .withoutPadding()
                    .encodeToString(randomBytes);

            newUser.setPasswordHash(passwordEncoder.encode(randomPassword));

            User savedUser = userRepository.save(newUser);
            log.info("Registered Google user id={}", savedUser.getId());

            return savedUser;
        });

        ensureActive(user);
        return issueTokens(user);
    }

    /**
     * Rotates the refresh token. Presenting an already-revoked token is treated as theft
     * and revokes every session of that user.
     */
    @Transactional(noRollbackFor = BadCredentialsException.class)
    public AuthResponse refresh(RefreshRequest request) {
        RefreshToken stored = refreshTokenRepository.findByTokenHash(hash(request.refreshToken()))
                .orElseThrow(AuthService::invalidRefreshToken);

        User user = stored.getUser();

        if (stored.isRevoked()) {
            refreshTokenRepository.revokeAllByUserId(user.getId());
            log.warn("Revoked refresh token reused, all sessions revoked for user id={}", user.getId());
            throw invalidRefreshToken();
        }

        if (stored.getExpiresAt().isBefore(Instant.now())) {
            throw invalidRefreshToken();
        }

        ensureActive(user);
        stored.setRevoked(true);

        return issueTokens(user);
    }

    @Transactional
    public void logout(RefreshRequest request) {
        refreshTokenRepository.findByTokenHash(hash(request.refreshToken()))
                .ifPresent(token -> token.setRevoked(true));
    }

    @Transactional
    public void changePassword(Long userId, ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));

        if (!passwordEncoder.matches(request.currentPassword(), user.getPasswordHash())) {
            throw new BadRequestException("Current password is incorrect");
        }

        if (request.currentPassword().equals(request.newPassword())) {
            throw new BadRequestException("New password must be different from the current password");
        }

        user.setPasswordHash(passwordEncoder.encode(request.newPassword()));
        refreshTokenRepository.revokeAllByUserId(userId);

        log.info("Password changed for user id={}", userId);
    }

    private AuthResponse issueTokens(User user) {
        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);

        String rawRefreshToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);

        RefreshToken token = new RefreshToken();
        token.setUser(user);
        token.setTokenHash(hash(rawRefreshToken));
        token.setExpiresAt(Instant.now().plus(refreshTtl));

        refreshTokenRepository.save(token);

        return new AuthResponse(
                jwtService.generateAccessToken(user),
                rawRefreshToken,
                "Bearer",
                jwtService.accessTtlSeconds(),
                new AuthResponse.UserInfo(user.getId(), user.getEmail(), user.getRole())
        );
    }

    private static void ensureActive(User user) {
        if (user.getStatus() != UserStatus.ACTIVE) {
            throw new ForbiddenException("Your account has been blocked");
        }
    }

    private static BadCredentialsException invalidRefreshToken() {
        return new BadCredentialsException("Invalid or expired refresh token");
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private static String hash(String rawToken) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            return HexFormat.of().formatHex(
                    digest.digest(rawToken.getBytes(StandardCharsets.UTF_8))
            );
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 is not available", e);
        }
    }
}
