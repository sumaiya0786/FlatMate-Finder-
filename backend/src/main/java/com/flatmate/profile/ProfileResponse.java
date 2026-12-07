package com.flatmate.profile;

import java.time.LocalDate;

public record ProfileResponse(
        Long userId,
        String name,
        Integer age,
        Gender gender,
        Occupation occupation,
        String bio,
        String photoUrl,
        String city,
        String locality,
        Double latitude,
        Double longitude,
        Integer budgetMin,
        Integer budgetMax,
        LocalDate moveInDate,
        LookingFor lookingFor,
        PreferenceDto preferences) {
}
