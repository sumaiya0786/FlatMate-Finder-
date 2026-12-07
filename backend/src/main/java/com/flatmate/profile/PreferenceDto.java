package com.flatmate.profile;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record PreferenceDto(
        boolean smoking,
        boolean drinking,
        @NotNull FoodPreference food,
        @NotNull SleepSchedule sleepSchedule,
        @Min(1) @Max(5) int cleanliness,
        boolean guestsAllowed,
        boolean pets,
        @Min(1) @Max(5) int noiseTolerance,
        @NotNull GenderPreference genderPreference,
        boolean workFromHome) {
}
