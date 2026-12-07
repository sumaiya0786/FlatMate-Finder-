package com.flatmate.interest;

import com.flatmate.profile.ProfileSummary;

import java.time.Instant;

/** An interest seen from one user's side; {@code profile} is always the other person. */
public record InterestResponse(
        Long id,
        InterestStatus status,
        Direction direction,
        Instant createdAt,
        Instant respondedAt,
        ProfileSummary profile) {

    public enum Direction {
        SENT,
        RECEIVED
    }
}
