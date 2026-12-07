package com.flatmate.profile;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record RequirementsRequest(@NotNull @Size(max = 13) List<@Valid RequirementDto> requirements) {
}
