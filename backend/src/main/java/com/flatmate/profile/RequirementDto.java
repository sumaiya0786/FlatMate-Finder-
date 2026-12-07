package com.flatmate.profile;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record RequirementDto(
        @NotNull RequirementCategory category,
        @Size(max = 30) String value,
        @Min(18) @Max(100) Integer ageMin,
        @Min(18) @Max(100) Integer ageMax,
        @DecimalMin("0.5") @DecimalMax("500") Double radiusKm,
        @NotNull Importance importance) {
}
