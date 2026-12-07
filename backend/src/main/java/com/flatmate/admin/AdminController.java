package com.flatmate.admin;

import com.flatmate.auth.AuthUser;
import com.flatmate.common.ApiResponse;
import com.flatmate.common.PageResponse;
import com.flatmate.interest.ReportStatus;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Access is restricted to the ADMIN role in {@code SecurityConfig}. */
@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    public ApiResponse<AdminStatsResponse> stats() {
        return ApiResponse.ok(adminService.stats());
    }

    @GetMapping("/reports")
    public ApiResponse<PageResponse<AdminReportResponse>> reports(@RequestParam(required = false) ReportStatus status,
                                                                  @RequestParam(defaultValue = "0") int page,
                                                                  @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(adminService.reports(status, page, size));
    }

    @PatchMapping("/reports/{reportId}")
    public ApiResponse<AdminReportResponse> updateReport(@PathVariable Long reportId,
                                                         @Valid @RequestBody UpdateReportRequest request) {
        return ApiResponse.ok(adminService.updateReport(reportId, request.status()));
    }

    @GetMapping("/users")
    public ApiResponse<PageResponse<AdminUserResponse>> users(@RequestParam(required = false) String q,
                                                              @RequestParam(defaultValue = "0") int page,
                                                              @RequestParam(defaultValue = "20") int size) {
        return ApiResponse.ok(adminService.users(q, page, size));
    }

    @PostMapping("/users/{userId}/block")
    public ApiResponse<AdminUserResponse> block(@AuthenticationPrincipal AuthUser admin, @PathVariable Long userId) {
        return ApiResponse.ok(adminService.setBlocked(admin.id(), userId, true));
    }

    @PostMapping("/users/{userId}/unblock")
    public ApiResponse<AdminUserResponse> unblock(@AuthenticationPrincipal AuthUser admin,
                                                  @PathVariable Long userId) {
        return ApiResponse.ok(adminService.setBlocked(admin.id(), userId, false));
    }
}
