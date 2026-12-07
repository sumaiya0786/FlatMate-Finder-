package com.flatmate.chat;

import com.flatmate.auth.AuthUser;
import com.flatmate.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/chat/{interestId}/messages")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @GetMapping
    public ApiResponse<List<MessageResponse>> list(@AuthenticationPrincipal AuthUser user,
                                                   @PathVariable Long interestId,
                                                   @RequestParam(required = false) Long after) {
        return ApiResponse.ok(chatService.list(user.id(), interestId, after));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ApiResponse<MessageResponse> send(@AuthenticationPrincipal AuthUser user,
                                             @PathVariable Long interestId,
                                             @Valid @RequestBody SendMessageRequest request) {
        return ApiResponse.ok(chatService.send(user.id(), interestId, request.content()));
    }
}
