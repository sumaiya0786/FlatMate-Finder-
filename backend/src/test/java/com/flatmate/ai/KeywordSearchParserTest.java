package com.flatmate.ai;

import com.flatmate.match.SearchFilters;
import com.flatmate.profile.FoodPreference;
import com.flatmate.profile.Gender;
import com.flatmate.profile.Occupation;
import com.flatmate.profile.SleepSchedule;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class KeywordSearchParserTest {

    @Test
    void parsesTheExampleQuery() {
        SearchFilters f = KeywordSearchParser.parse("quiet working girl near Vijay Nagar under 8000, vegetarian");

        assertEquals(Gender.FEMALE, f.gender());
        assertEquals(Occupation.WORKING, f.occupation());
        assertEquals("Vijay Nagar", f.locality());
        assertEquals(8000, f.budgetMax());
        assertEquals(FoodPreference.VEG, f.food());
        assertNull(f.budgetMin());
        assertNull(f.smoking());
    }

    @Test
    void understandsThousandsShorthandAndCommas() {
        assertEquals(8000, KeywordSearchParser.parse("room under 8k").budgetMax());
        assertEquals(12000, KeywordSearchParser.parse("below Rs. 12,000").budgetMax());
        assertEquals(5000, KeywordSearchParser.parse("above 5000").budgetMin());
    }

    @Test
    void nonVegIsNotReadAsVeg() {
        assertEquals(FoodPreference.NON_VEG, KeywordSearchParser.parse("non veg male student").food());
        assertEquals(FoodPreference.NON_VEG, KeywordSearchParser.parse("non-vegetarian guy").food());
    }

    @Test
    void femaleIsNotReadAsMale() {
        assertEquals(Gender.FEMALE, KeywordSearchParser.parse("female flatmate").gender());
        assertEquals(Gender.MALE, KeywordSearchParser.parse("male flatmate").gender());
    }

    @Test
    void readsLifestyleAndSchedule() {
        SearchFilters f = KeywordSearchParser.parse(
                "non smoker, teetotal early bird who works from home, pet friendly");

        assertEquals(Boolean.FALSE, f.smoking());
        assertEquals(Boolean.FALSE, f.drinking());
        assertEquals(SleepSchedule.EARLY_BIRD, f.sleepSchedule());
        assertEquals(Boolean.TRUE, f.workFromHome());
        assertEquals(Boolean.TRUE, f.pets());
    }

    @Test
    void readsRadiusAndStudentOccupation() {
        SearchFilters f = KeywordSearchParser.parse("student within 3 km of Palasia");

        assertEquals(Occupation.STUDENT, f.occupation());
        assertEquals(3.0, f.radiusKm());
    }

    @Test
    void unrelatedTextLeavesEverythingOpen() {
        assertEquals(SearchFilters.none(), KeywordSearchParser.parse("someone nice and friendly"));
    }
}
