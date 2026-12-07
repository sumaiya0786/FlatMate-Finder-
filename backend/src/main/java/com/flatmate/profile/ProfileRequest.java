package com.flatmate.profile;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record ProfileRequest(
        @NotBlank @Size(max = 100) String name,
        @NotNull @Min(18) @Max(100) Integer age,
        @NotNull Gender gender,
        @NotNull Occupation occupation,
        @Size(max = 1000) String bio,
        @NotBlank @Size(max = 100) String city,
        @NotBlank @Size(max = 150) String locality,
        @NotNull @DecimalMin("-90") @DecimalMax("90") Double latitude,
        @NotNull @DecimalMin("-180") @DecimalMax("180") Double longitude,
        @NotNull @Min(0) Integer budgetMin,
        @NotNull @Min(0) Integer budgetMax,
        @NotNull LocalDate moveInDate,
        @NotNull LookingFor lookingFor) {
}
