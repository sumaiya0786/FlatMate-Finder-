package com.flatmate.auth;

public record AuthResponse(String accessToken, String refreshToken, String tokenType, long expiresIn, UserInfo user) {

    public record UserInfo(Long id, String email, Role role) {
    }
}
