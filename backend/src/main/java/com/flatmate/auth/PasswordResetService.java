
package com.flatmate.auth;

import com.flatmate.common.exception.BadRequestException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

@Service
public class PasswordResetService {

    private static final SecureRandom RANDOM = new SecureRandom();

    private final UserRepository userRepository;
    private final PasswordResetOtpRepository otpRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;
    private final String hashSecret;
    private final String mailUsername;

    public PasswordResetService(
            UserRepository userRepository,
            PasswordResetOtpRepository otpRepository,
            RefreshTokenRepository refreshTokenRepository,
            PasswordEncoder passwordEncoder,
            JavaMailSender mailSender,
            @Value("${app.jwt.secret}") String hashSecret,
            @Value("${spring.mail.username:}") String mailUsername) {

        this.userRepository = userRepository;
        this.otpRepository = otpRepository;
        this.refreshTokenRepository = refreshTokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
        this.hashSecret = hashSecret;
        this.mailUsername = mailUsername;
    }

    @Transactional
    public void requestOtp(String email) {
        String normalizedEmail = normalize(email);

        User user = userRepository.findByEmail(normalizedEmail).orElse(null);

        if (user == null) {
            return;
        }

        Instant now = Instant.now();

        PasswordResetOtp resetOtp = otpRepository.findByUserId(user.getId())
                .orElseGet(() -> {
                    PasswordResetOtp newOtp = new PasswordResetOtp();
                    newOtp.setUser(user);
                    return newOtp;
                });

        if (resetOtp.getLastSentAt() != null
                && resetOtp.getLastSentAt().plusSeconds(60).isAfter(now)) {
            return;
        }

        String otp = String.format("%06d", RANDOM.nextInt(1_000_000));

        resetOtp.setOtpHash(hashOtp(otp));
        resetOtp.setExpiresAt(now.plusSeconds(300));
        resetOtp.setAttempts(0);
        resetOtp.setLastSentAt(now);
        resetOtp.setResetTokenHash(null);
        resetOtp.setResetTokenExpiresAt(null);

        otpRepository.save(resetOtp);

        SimpleMailMessage message = new SimpleMailMessage();
        if (!mailUsername.isBlank()) {
            message.setFrom(mailUsername);
        }
        message.setTo(normalizedEmail);
        message.setSubject("FlatMate Finder - Password Reset OTP");
        message.setText(
                "Your password reset OTP is: " + otp
                + "\n\nThis OTP expires in 5 minutes."
                + "\nDo not share this code with anyone."
        );

        mailSender.send(message);
    }

    @Transactional(noRollbackFor = BadRequestException.class)
    public String verifyOtp(String email, String otp) {
        User user = userRepository.findByEmail(normalize(email))
                .orElseThrow(() -> new BadRequestException("Invalid or expired OTP"));

        PasswordResetOtp resetOtp = otpRepository.findByUserId(user.getId())
                .orElseThrow(() -> new BadRequestException("Invalid or expired OTP"));

        Instant now = Instant.now();

        if (resetOtp.getExpiresAt().isBefore(now)
                || resetOtp.getAttempts() >= 5) {
            throw new BadRequestException("OTP expired. Request a new OTP.");
        }

        String submittedHash = hashOtp(otp);

        if (!MessageDigest.isEqual(
                submittedHash.getBytes(StandardCharsets.UTF_8),
                resetOtp.getOtpHash().getBytes(StandardCharsets.UTF_8))) {

            resetOtp.setAttempts(resetOtp.getAttempts() + 1);
            otpRepository.save(resetOtp);

            throw new BadRequestException("Incorrect OTP");
        }

        byte[] tokenBytes = new byte[32];
        RANDOM.nextBytes(tokenBytes);

        String resetToken = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(tokenBytes);

        resetOtp.setExpiresAt(now);
        resetOtp.setResetTokenHash(sha256(resetToken));
        resetOtp.setResetTokenExpiresAt(now.plusSeconds(600));

        otpRepository.save(resetOtp);

        return resetToken;
    }

    @Transactional
    public void resetPassword(String email, String resetToken, String newPassword) {
        User user = userRepository.findByEmail(normalize(email))
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset token"));

        PasswordResetOtp resetOtp = otpRepository.findByUserId(user.getId())
                .orElseThrow(() -> new BadRequestException("Invalid or expired reset token"));

        if (resetOtp.getResetTokenHash() == null
                || resetOtp.getResetTokenExpiresAt() == null
                || resetOtp.getResetTokenExpiresAt().isBefore(Instant.now())
                || !MessageDigest.isEqual(
                    sha256(resetToken).getBytes(StandardCharsets.UTF_8),
                    resetOtp.getResetTokenHash().getBytes(StandardCharsets.UTF_8))) {

            throw new BadRequestException("Invalid or expired reset token");
        }

        if (passwordEncoder.matches(newPassword, user.getPasswordHash())) {
            throw new BadRequestException("New password must be different from the old password");
        }

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        refreshTokenRepository.revokeAllByUserId(user.getId());
        otpRepository.deleteByUserId(user.getId());
    }

    private String hashOtp(String otp) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(
                    hashSecret.getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256"
            ));
            return HexFormat.of().formatHex(
                    mac.doFinal(otp.getBytes(StandardCharsets.UTF_8))
            );
        } catch (Exception e) {
            throw new IllegalStateException("Could not hash OTP", e);
        }
    }

    private static String sha256(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(
                    digest.digest(value.getBytes(StandardCharsets.UTF_8))
            );
        } catch (Exception e) {
            throw new IllegalStateException("Could not hash reset token", e);
        }
    }

    private static String normalize(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
