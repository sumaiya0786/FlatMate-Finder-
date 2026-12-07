package com.flatmate.interest;

import com.flatmate.auth.AuthUser;
import com.flatmate.common.ApiResponse;
import com.flatmate.profile.ProfileSummary;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class InterestController {

    private final InterestService interestService;

    @PostMapping("/interests/{userId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<InterestResponse> send(@AuthenticationPrincipal AuthUser user, @PathVariable Long userId) {
        return ApiResponse.ok(interestService.send(user.id(), userId));
    }

    @GetMapping("/interests/sent")
    public ApiResponse<List<InterestResponse>> sent(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(interestService.sent(user.id()));
    }

    @GetMapping("/interests/received")
    public ApiResponse<List<InterestResponse>> received(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(interestService.received(user.id()));
    }

    @GetMapping("/interests/connections")
    public ApiResponse<List<InterestResponse>> connections(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(interestService.connections(user.id()));
    }

    @PostMapping("/interests/{interestId}/accept")
    public ApiResponse<InterestResponse> accept(@AuthenticationPrincipal AuthUser user,
                                                @PathVariable Long interestId) {
        return ApiResponse.ok(interestService.respond(user.id(), interestId, true));
    }

    @PostMapping("/interests/{interestId}/reject")
    public ApiResponse<InterestResponse> reject(@AuthenticationPrincipal AuthUser user,
                                                @PathVariable Long interestId) {
        return ApiResponse.ok(interestService.respond(user.id(), interestId, false));
    }

    @GetMapping("/shortlist")
    public ApiResponse<List<ProfileSummary>> shortlist(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(interestService.shortlist(user.id()));
    }

    @PostMapping("/shortlist/{userId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<Void> addToShortlist(@AuthenticationPrincipal AuthUser user, @PathVariable Long userId) {
        interestService.addToShortlist(user.id(), userId);
        return ApiResponse.message("Saved to shortlist");
    }

    @DeleteMapping("/shortlist/{userId}")
    public ApiResponse<Void> removeFromShortlist(@AuthenticationPrincipal AuthUser user,
                                                 @PathVariable Long userId) {
        interestService.removeFromShortlist(user.id(), userId);
        return ApiResponse.message("Removed from shortlist");
    }
}
