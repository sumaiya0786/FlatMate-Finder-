package com.flatmate.auth;

public record AuthUser(Long id, String email, Role role) {
}
