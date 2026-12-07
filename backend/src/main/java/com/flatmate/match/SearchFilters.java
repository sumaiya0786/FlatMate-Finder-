
package com.flatmate.match;

import com.flatmate.profile.FoodPreference;
import com.flatmate.profile.Gender;
import com.flatmate.profile.Occupation;
import com.flatmate.profile.SleepSchedule;

public record SearchFilters(
        String city,
        String locality,
        Double radiusKm,
        Integer budgetMin,
        Integer budgetMax,
        Gender gender,
        Occupation occupation,
        Integer ageMin,
        Integer ageMax,
        Boolean smoking,
        Boolean drinking,
        FoodPreference food,
        SleepSchedule sleepSchedule,
        Boolean pets,
        Boolean workFromHome) {

    public static SearchFilters none() {
        return new SearchFilters(
                null, null, null, null, null,
                null, null, null, null, null,
                null, null, null, null, null);
    }
}
