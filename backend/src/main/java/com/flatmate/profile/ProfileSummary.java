package com.flatmate.profile;

public record ProfileSummary(
        Long userId,
        String name,
        Integer age,
        Gender gender,
        Occupation occupation,
        String city,
        String locality,
        String photoUrl,
        Integer budgetMin,
        Integer budgetMax,
        LookingFor lookingFor) {
}
