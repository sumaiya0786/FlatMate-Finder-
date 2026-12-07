package com.flatmate.admin;

import com.flatmate.interest.ReportStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateReportRequest(@NotNull ReportStatus status) {
}
