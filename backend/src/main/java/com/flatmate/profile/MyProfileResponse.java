package com.flatmate.profile;

import java.util.List;

public record MyProfileResponse(ProfileResponse profile, List<RequirementDto> requirements, boolean complete) {
}
