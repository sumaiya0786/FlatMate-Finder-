package com.flatmate.ai;

import com.flatmate.auth.AuthUser;
import com.flatmate.common.ApiResponse;
import com.flatmate.match.MatchSearchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
@RequiredArgsConstructor
public class AiController {

    private static final int SEARCH_PAGE_SIZE = 12;

    private final AiService aiService;
    private final MatchSearchService matchSearchService;

    @GetMapping("/explain/{userId}")
    public ApiResponse<ExplanationResponse> explain(@AuthenticationPrincipal AuthUser user,
                                                    @PathVariable Long userId) {
        return ApiResponse.ok(aiService.explainMatch(user.id(), userId));
    }

    @PostMapping("/search")
    public ApiResponse<AiSearchResponse> search(@AuthenticationPrincipal AuthUser user,
                                                @Valid @RequestBody AiSearchRequest request) {
        QueryInterpretation interpretation = aiService.interpretSearch(user.id(), request.query());
        var results = matchSearchService.search(user.id(), interpretation.filters(), 0, SEARCH_PAGE_SIZE);
        return ApiResponse.ok(new AiSearchResponse(interpretation.filters(), interpretation.aiGenerated(), results));
    }

    @PostMapping("/bio")
    public ApiResponse<BioResponse> bio(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(aiService.generateBio(user.id()));
    }

    @GetMapping("/icebreakers/{userId}")
    public ApiResponse<IcebreakersResponse> icebreakers(@AuthenticationPrincipal AuthUser user,
                                                        @PathVariable Long userId) {
        return ApiResponse.ok(aiService.icebreakers(user.id(), userId));
    }
}
