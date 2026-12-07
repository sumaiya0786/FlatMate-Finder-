package com.flatmate.interest;

import com.flatmate.auth.AuthUser;
import com.flatmate.common.ApiResponse;
import com.flatmate.profile.ProfileSummary;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class SafetyController {

    private final SafetyService safetyService;

    @GetMapping("/blocks")
    public ApiResponse<List<ProfileSummary>> blocked(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(safetyService.blocked(user.id()));
    }

    @PostMapping("/blocks/{userId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Void> block(@AuthenticationPrincipal AuthUser user, @PathVariable Long userId) {
        safetyService.block(user.id(), userId);
        return ApiResponse.message("User blocked");
    }

    @DeleteMapping("/blocks/{userId}")
    public ApiResponse<Void> unblock(@AuthenticationPrincipal AuthUser user, @PathVariable Long userId) {
        safetyService.unblock(user.id(), userId);
        return ApiResponse.message("User unblocked");
    }

    @PostMapping("/reports")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Void> report(@AuthenticationPrincipal AuthUser user,
                                    @Valid @RequestBody ReportRequest request) {
        safetyService.report(user.id(), request);
        return ApiResponse.message("Report submitted. Our team will review it.");
    }
}
