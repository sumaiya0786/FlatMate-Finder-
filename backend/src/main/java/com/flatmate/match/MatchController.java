package com.flatmate.match;

import com.flatmate.auth.AuthUser;
import com.flatmate.common.ApiResponse;
import com.flatmate.common.PageResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class MatchController {

    private final MatchSearchService matchSearchService;

    @GetMapping("/matches")
    public ApiResponse<PageResponse<MatchResponse>> matches(@AuthenticationPrincipal AuthUser user,
                                                            @RequestParam(defaultValue = "0") int page,
                                                            @RequestParam(defaultValue = "12") int size) {
        return ApiResponse.ok(matchSearchService.search(user.id(), SearchFilters.none(), page, size));
    }

    @GetMapping("/matches/{userId}")
    public ApiResponse<MatchResponse> matchWith(@AuthenticationPrincipal AuthUser user,
                                                @PathVariable Long userId) {
        return ApiResponse.ok(matchSearchService.matchWith(user.id(), userId));
    }

    @GetMapping("/search")
    public ApiResponse<PageResponse<MatchResponse>> search(@AuthenticationPrincipal AuthUser user,
                                                           @ModelAttribute SearchFilters filters,
                                                           @RequestParam(defaultValue = "0") int page,
                                                           @RequestParam(defaultValue = "12") int size) {
        return ApiResponse.ok(matchSearchService.search(user.id(), filters, page, size));
    }
}
