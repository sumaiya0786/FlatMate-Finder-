package com.flatmate.admin;

import com.flatmate.auth.UserStatus;
import com.flatmate.interest.ReportStatus;

import java.time.Instant;

public record AdminReportResponse(Long id, Person reporter, Person reported, String reason, String details,
                                  ReportStatus status, Instant createdAt) {

    public record Person(Long userId, String email, String name, UserStatus status) {
    }
}
