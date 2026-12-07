
package com.flatmate.auth;

import com.flatmate.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final PasswordResetService passwordResetService;
    private final OAuthLoginTicketService ticketService;

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        return ApiResponse.ok("Registered successfully", authService.register(request));
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ApiResponse.ok(authService.login(request));
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthResponse> refresh(@Valid @RequestBody RefreshRequest request) {
        return ApiResponse.ok(authService.refresh(request));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(@Valid @RequestBody RefreshRequest request) {
        authService.logout(request);
        return ApiResponse.message("Logged out");
    }

    @PostMapping("/oauth/exchange")
    public ApiResponse<AuthResponse> exchangeOAuthTicket(@RequestParam String ticket) {
        AuthResponse authResponse = ticketService.consume(ticket);
        if (authResponse == null) {
            throw new BadCredentialsException("Google login ticket is invalid or expired");
        }
        return ApiResponse.ok("Google login successful", authResponse);
    }

    @PostMapping("/change-password")
    public ApiResponse<Void> changePassword(
            @AuthenticationPrincipal AuthUser user,
            @Valid @RequestBody ChangePasswordRequest request) {
        authService.changePassword(user.id(), request);
        return ApiResponse.message("Password changed. Please log in again.");
    }

    @PostMapping("/forgot-password")
    public ApiResponse<Void> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        passwordResetService.requestOtp(request.email());
        return ApiResponse.message("If the email is registered, a reset code has been sent.");
    }

    @PostMapping("/verify-reset-otp")
    public ApiResponse<VerifyResetOtpResponse> verifyResetOtp(
            @Valid @RequestBody VerifyResetOtpRequest request) {
        String resetToken = passwordResetService.verifyOtp(request.email(), request.otp());
        return ApiResponse.ok("OTP verified", new VerifyResetOtpResponse(resetToken));
    }

    @PostMapping("/reset-password")
    public ApiResponse<Void> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        passwordResetService.resetPassword(
                request.email(), request.resetToken(), request.newPassword());
        return ApiResponse.message("Password reset successfully. Please log in again.");
    }
}
