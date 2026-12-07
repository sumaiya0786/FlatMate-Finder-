package com.flatmate.admin;

public record AdminStatsResponse(
        long totalUsers,
        long activeUsers,
        long blockedUsers,
        long profiles,
        long pendingInterests,
        long acceptedInterests,
        long rejectedInterests,
        long messages,
        long flaggedMessages,
        long openReports) {
}
