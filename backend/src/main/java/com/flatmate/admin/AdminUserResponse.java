package com.flatmate.admin;

import com.flatmate.auth.Role;
import com.flatmate.auth.UserStatus;

import java.time.Instant;

public record AdminUserResponse(Long id, String email, String name, Role role, UserStatus status,
                                Instant createdAt) {
}
