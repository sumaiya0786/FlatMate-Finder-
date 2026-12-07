package com.flatmate.profile;

import com.flatmate.auth.AuthUser;
import com.flatmate.common.ApiResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProfileController {

    private final ProfileService profileService;

    @GetMapping("/profile/me")
    public ApiResponse<MyProfileResponse> getMine(@AuthenticationPrincipal AuthUser user) {
        return ApiResponse.ok(profileService.getMine(user.id()));
    }

    @PutMapping("/profile/me")
    public ApiResponse<MyProfileResponse> saveProfile(@AuthenticationPrincipal AuthUser user,
                                                      @Valid @RequestBody ProfileRequest request) {
        return ApiResponse.ok(profileService.saveProfile(user.id(), request));
    }

    @PutMapping("/profile/me/preferences")
    public ApiResponse<MyProfileResponse> savePreferences(@AuthenticationPrincipal AuthUser user,
                                                          @Valid @RequestBody PreferenceDto request) {
        return ApiResponse.ok(profileService.savePreferences(user.id(), request));
    }

    @PutMapping("/profile/me/requirements")
    public ApiResponse<MyProfileResponse> saveRequirements(@AuthenticationPrincipal AuthUser user,
                                                           @Valid @RequestBody RequirementsRequest request) {
        return ApiResponse.ok(profileService.saveRequirements(user.id(), request));
    }

    @PostMapping(value = "/profile/me/photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<MyProfileResponse> uploadPhoto(@AuthenticationPrincipal AuthUser user,
                                                      @RequestPart("file") MultipartFile file) {
        return ApiResponse.ok(profileService.uploadPhoto(user.id(), file));
    }

    @GetMapping("/profiles/{userId}")
    public ApiResponse<ProfileResponse> getProfile(@AuthenticationPrincipal AuthUser user,
                                                   @PathVariable Long userId) {
        return ApiResponse.ok(profileService.getPublic(user.id(), userId));
    }
}
