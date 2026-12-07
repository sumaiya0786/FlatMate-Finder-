package com.flatmate.match;

import com.flatmate.profile.FoodPreference;
import com.flatmate.profile.Gender;
import com.flatmate.profile.GenderPreference;
import com.flatmate.profile.Importance;
import com.flatmate.profile.Preference;
import com.flatmate.profile.Profile;
import com.flatmate.profile.Requirement;
import com.flatmate.profile.RequirementCategory;
import com.flatmate.profile.SleepSchedule;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class MatchServiceTest {

    // Vijay Nagar and Scheme 54, Indore: roughly 1 km apart.
    private static final double[] VIJAY_NAGAR = {22.7533, 75.8937};
    private static final double[] SCHEME_54 = {22.7480, 75.8980};

    private final MatchProperties props = properties(true);
    private final MatchService service = new MatchService(props);

    // ---- distance ----

    @Test
    void haversineMatchesKnownCityDistance() {
        double indoreToBhopal = GeoUtils.haversineKm(22.7196, 75.8577, 23.2599, 77.4126);
        assertTrue(indoreToBhopal > 165 && indoreToBhopal < 185, "was " + indoreToBhopal);
        assertEquals(0.0, GeoUtils.haversineKm(22.7, 75.8, 22.7, 75.8), 1e-9);
    }

    // ---- overall scoring ----

    @Test
    void compatibleProfilesScoreHigh() {
        MatchSubject seeker = subject(profile(24, Gender.FEMALE, VIJAY_NAGAR, 7000, 10000), pref());
        MatchSubject other = subject(profile(25, Gender.FEMALE, SCHEME_54, 7000, 10000), pref());

        MatchResult result = service.score(seeker, other);

        assertTrue(result.score() >= 90, "score was " + result.score());
        assertTrue(result.dealBreakers().isEmpty());
        assertFalse(result.excluded());
        assertEquals(100, result.breakdown().budget());
        assertEquals(100, result.breakdown().lifestyle());
        assertEquals(100, result.breakdown().schedule());
    }

    @Test
    void breakdownValuesStayWithinZeroToHundred() {
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 5000, 6000), pref());
        Preference different = pref();
        different.setSmoking(true);
        different.setFood(FoodPreference.NON_VEG);
        different.setSleepSchedule(SleepSchedule.NIGHT_OWL);
        different.setCleanliness(1);
        different.setNoiseTolerance(5);
        MatchSubject other = subject(profile(40, Gender.MALE, new double[]{23.2599, 77.4126}, 20000, 30000), different);

        ScoreBreakdown b = service.score(seeker, other).breakdown();

        for (int value : new int[]{b.location(), b.budget(), b.lifestyle(), b.schedule(), b.age(), b.gender()}) {
            assertTrue(value >= 0 && value <= 100, "out of range: " + value);
        }
    }

    // ---- location ----

    @Test
    void locationScoreFallsWithDistance() {
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref(),
                locationRequirement(Importance.IMPORTANT, 5.0));

        int atSamePlace = scoreLocation(seeker, VIJAY_NAGAR);
        // 0.05 degrees of latitude is about 5.5 km, just beyond the 5 km radius.
        int justOutside = scoreLocation(seeker, new double[]{VIJAY_NAGAR[0] + 0.05, VIJAY_NAGAR[1]});
        int farAway = scoreLocation(seeker, new double[]{VIJAY_NAGAR[0] + 0.5, VIJAY_NAGAR[1]});

        assertEquals(100, atSamePlace);
        assertTrue(justOutside < 50 && justOutside > 40, "was " + justOutside);
        assertEquals(0, farAway);
    }

    @Test
    void defaultRadiusIsUsedWithoutLocationRequirement() {
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref());
        // About 11 km away with the default radius of 10 km: just past it.
        int score = scoreLocation(seeker, new double[]{VIJAY_NAGAR[0] + 0.1, VIJAY_NAGAR[1]});
        assertTrue(score > 0 && score < 50, "was " + score);
    }

    private int scoreLocation(MatchSubject seeker, double[] otherLocation) {
        MatchSubject other = subject(profile(25, Gender.MALE, otherLocation, 6000, 9000), pref());
        return service.score(seeker, other).breakdown().location();
    }

    // ---- budget ----

    @Test
    void identicalBudgetsScoreFull() {
        assertEquals(100, budgetScore(6000, 9000, 6000, 9000));
    }

    @Test
    void partialBudgetOverlapScoresProportionally() {
        // Overlap 7500-9000 is 1500 of the narrower 3000 range.
        assertEquals(50, budgetScore(6000, 9000, 7500, 12000));
    }

    @Test
    void disjointBudgetsScoreLowButCloseOnesGetSomeCredit() {
        int veryFar = budgetScore(5000, 6000, 20000, 25000);
        int nearMiss = budgetScore(6000, 8000, 8500, 10000);
        assertEquals(0, veryFar);
        assertTrue(nearMiss > 0 && nearMiss <= 40, "was " + nearMiss);
    }

    private int budgetScore(int minA, int maxA, int minB, int maxB) {
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, minA, maxA), pref());
        MatchSubject other = subject(profile(24, Gender.MALE, VIJAY_NAGAR, minB, maxB), pref());
        return service.score(seeker, other).breakdown().budget();
    }

    // ---- age ----

    @Test
    void ageInsideRangeIsFullAndOutsideDecays() {
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref(),
                ageRequirement(Importance.IMPORTANT, 22, 28));

        assertEquals(100, ageScore(seeker, 25));
        assertEquals(60, ageScore(seeker, 30));
        assertEquals(0, ageScore(seeker, 40));
    }

    private int ageScore(MatchSubject seeker, int otherAge) {
        MatchSubject other = subject(profile(otherAge, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref());
        return service.score(seeker, other).breakdown().age();
    }

    // ---- deal-breakers ----

    @Test
    void failedMustHaveExcludesProfile() {
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref(),
                requirement(RequirementCategory.SMOKING, "false", Importance.MUST_HAVE));
        Preference smoker = pref();
        smoker.setSmoking(true);
        MatchSubject other = subject(profile(25, Gender.MALE, VIJAY_NAGAR, 6000, 9000), smoker);

        MatchResult result = service.score(seeker, other);

        assertTrue(result.excluded());
        assertEquals(List.of("Smoking"), result.dealBreakers());
    }

    @Test
    void dealBreakerOnlyPenalisesWhenExclusionIsOff() {
        MatchService lenient = new MatchService(properties(false));
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref(),
                requirement(RequirementCategory.SMOKING, "false", Importance.MUST_HAVE));
        Preference smoker = pref();
        smoker.setSmoking(true);
        MatchSubject other = subject(profile(25, Gender.MALE, VIJAY_NAGAR, 6000, 9000), smoker);

        MatchResult penalised = lenient.score(seeker, other);
        MatchResult clean = lenient.score(
                subject(seeker.profile(), pref()), subject(other.profile(), smoker));

        assertFalse(penalised.excluded());
        assertFalse(penalised.dealBreakers().isEmpty());
        assertTrue(penalised.score() < clean.score() * 0.5, penalised.score() + " vs " + clean.score());
    }

    @Test
    void theOtherPersonsMustHaveCountsToo() {
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), smokerPref());
        MatchSubject other = subject(profile(25, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref(),
                requirement(RequirementCategory.SMOKING, "false", Importance.MUST_HAVE));

        MatchResult result = service.score(seeker, other);

        assertTrue(result.excluded());
        assertEquals(List.of("Smoking (their requirement)"), result.dealBreakers());
    }

    @Test
    void niceToHaveMismatchDoesNotExcludeAndCostsLessThanImportant() {
        Preference smoker = smokerPref();
        MatchSubject other = subject(profile(25, Gender.MALE, VIJAY_NAGAR, 6000, 9000), smoker);

        int nice = service.score(seekerWith(Importance.NICE_TO_HAVE), other).score();
        int important = service.score(seekerWith(Importance.IMPORTANT), other).score();

        MatchResult niceResult = service.score(seekerWith(Importance.NICE_TO_HAVE), other);
        assertFalse(niceResult.excluded());
        assertTrue(niceResult.dealBreakers().isEmpty());
        assertTrue(nice > important, nice + " should be above " + important);
    }

    private MatchSubject seekerWith(Importance importance) {
        return subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref(),
                requirement(RequirementCategory.SMOKING, "false", importance));
    }

    @Test
    void mustHaveBudgetWithNoOverlapIsADealBreaker() {
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 5000, 6000), pref(),
                requirement(RequirementCategory.BUDGET, null, Importance.MUST_HAVE));
        MatchSubject other = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 9000, 12000), pref());

        MatchResult result = service.score(seeker, other);

        assertTrue(result.excluded());
        assertEquals(List.of("Budget"), result.dealBreakers());
    }

    @Test
    void mustHaveAgeOutsideRangeIsADealBreaker() {
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref(),
                ageRequirement(Importance.MUST_HAVE, 22, 28));

        assertFalse(service.score(seeker, subject(
                profile(27, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref())).excluded());
        assertTrue(service.score(seeker, subject(
                profile(29, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref())).excluded());
    }

    // ---- gender ----

    @Test
    void genderPreferenceOnProfileIsAHardRuleInBothDirections() {
        Preference wantsFemale = pref();
        wantsFemale.setGenderPreference(GenderPreference.FEMALE);
        MatchSubject seeker = subject(profile(24, Gender.FEMALE, VIJAY_NAGAR, 6000, 9000), wantsFemale);

        MatchResult maleCandidate = service.score(seeker,
                subject(profile(25, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref()));
        MatchResult femaleCandidate = service.score(seeker,
                subject(profile(25, Gender.FEMALE, VIJAY_NAGAR, 6000, 9000), pref()));

        assertTrue(maleCandidate.excluded());
        assertEquals(0, maleCandidate.breakdown().gender());
        assertFalse(femaleCandidate.excluded());
        assertEquals(100, femaleCandidate.breakdown().gender());

        // A male seeker is rejected by the candidate who only wants women.
        MatchResult reverse = service.score(
                subject(profile(25, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref()),
                subject(profile(24, Gender.FEMALE, VIJAY_NAGAR, 6000, 9000), wantsFemale));
        assertTrue(reverse.excluded());
        assertEquals(List.of("Gender preference (their requirement)"), reverse.dealBreakers());
    }

    // ---- lifestyle and schedule ----

    @Test
    void explicitRequirementsOutweighImplicitHabits() {
        // Seeker is an early bird and asks for a night owl as an important requirement.
        Preference earlyBird = pref();
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), earlyBird,
                requirement(RequirementCategory.SLEEP, "NIGHT_OWL", Importance.IMPORTANT));
        Preference owl = pref();
        owl.setSleepSchedule(SleepSchedule.NIGHT_OWL);

        int withOwl = service.score(seeker, subject(
                profile(25, Gender.MALE, VIJAY_NAGAR, 6000, 9000), owl)).breakdown().schedule();
        int withEarlyBird = service.score(seeker, subject(
                profile(25, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref())).breakdown().schedule();

        assertTrue(withOwl > withEarlyBird, withOwl + " vs " + withEarlyBird);
    }

    @Test
    void eggetarianIsCloserToVegThanNonVegIsToVeg() {
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref(),
                requirement(RequirementCategory.FOOD, "VEG", Importance.IMPORTANT));
        Preference egg = pref();
        egg.setFood(FoodPreference.EGG);
        Preference nonVeg = pref();
        nonVeg.setFood(FoodPreference.NON_VEG);

        int eggScore = service.score(seeker, subject(
                profile(25, Gender.MALE, VIJAY_NAGAR, 6000, 9000), egg)).breakdown().lifestyle();
        int nonVegScore = service.score(seeker, subject(
                profile(25, Gender.MALE, VIJAY_NAGAR, 6000, 9000), nonVeg)).breakdown().lifestyle();

        assertTrue(eggScore > nonVegScore, eggScore + " vs " + nonVegScore);
    }

    @Test
    void cleanlinessIsOneSided() {
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref(),
                requirement(RequirementCategory.CLEANLINESS, "4", Importance.IMPORTANT));
        Preference spotless = pref();
        spotless.setCleanliness(5);
        Preference messy = pref();
        messy.setCleanliness(1);

        int cleanerThanAsked = service.score(seeker, subject(
                profile(25, Gender.MALE, VIJAY_NAGAR, 6000, 9000), spotless)).breakdown().lifestyle();
        int messier = service.score(seeker, subject(
                profile(25, Gender.MALE, VIJAY_NAGAR, 6000, 9000), messy)).breakdown().lifestyle();

        assertEquals(100, cleanerThanAsked);
        assertTrue(messier < 100);
    }

    // ---- configuration ----

    @Test
    void weightsAreConfigurable() {
        MatchProperties onlyBudget = new MatchProperties(
                new MatchProperties.Weights(0, 100, 0, 0, 0, 0),
                props.importance(), true, 0.3, 10);
        MatchService budgetOnly = new MatchService(onlyBudget);

        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref());
        Preference different = pref();
        different.setSmoking(true);
        different.setFood(FoodPreference.NON_VEG);
        MatchSubject other = subject(profile(24, Gender.MALE, new double[]{23.2599, 77.4126}, 6000, 9000), different);

        assertEquals(100, budgetOnly.score(seeker, other).score());
        assertTrue(service.score(seeker, other).score() < 100);
    }

    @Test
    void zeroTotalWeightGivesZeroInsteadOfDividingByZero() {
        MatchProperties none = new MatchProperties(
                new MatchProperties.Weights(0, 0, 0, 0, 0, 0), props.importance(), true, 0.3, 10);
        MatchSubject seeker = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref());
        MatchSubject other = subject(profile(24, Gender.MALE, VIJAY_NAGAR, 6000, 9000), pref());

        assertEquals(0, new MatchService(none).score(seeker, other).score());
    }

    // ---- fixtures ----

    private static MatchProperties properties(boolean excludeOnDealBreaker) {
        return new MatchProperties(
                new MatchProperties.Weights(25, 20, 30, 10, 10, 5),
                new MatchProperties.ImportanceWeights(3.0, 2.0, 1.0, 0.5),
                excludeOnDealBreaker, 0.3, 10);
    }

    private static Profile profile(int age, Gender gender, double[] location, int budgetMin, int budgetMax) {
        Profile p = new Profile();
        p.setName("Test");
        p.setAge(age);
        p.setGender(gender);
        p.setLatitude(location[0]);
        p.setLongitude(location[1]);
        p.setBudgetMin(budgetMin);
        p.setBudgetMax(budgetMax);
        return p;
    }

    private static Preference pref() {
        Preference p = new Preference();
        p.setSmoking(false);
        p.setDrinking(false);
        p.setFood(FoodPreference.VEG);
        p.setSleepSchedule(SleepSchedule.EARLY_BIRD);
        p.setCleanliness(4);
        p.setGuestsAllowed(true);
        p.setPets(false);
        p.setNoiseTolerance(3);
        p.setGenderPreference(GenderPreference.ANY);
        p.setWorkFromHome(false);
        return p;
    }

    private static Preference smokerPref() {
        Preference p = pref();
        p.setSmoking(true);
        return p;
    }

    private static MatchSubject subject(Profile profile, Preference preference, Requirement... requirements) {
        return new MatchSubject(profile, preference, List.of(requirements));
    }

    private static Requirement requirement(RequirementCategory category, String value, Importance importance) {
        Requirement r = new Requirement();
        r.setCategory(category);
        r.setValue(value);
        r.setImportance(importance);
        return r;
    }

    private static Requirement ageRequirement(Importance importance, int min, int max) {
        Requirement r = requirement(RequirementCategory.AGE, null, importance);
        r.setAgeMin(min);
        r.setAgeMax(max);
        return r;
    }

    private static Requirement locationRequirement(Importance importance, double radiusKm) {
        Requirement r = requirement(RequirementCategory.LOCATION, null, importance);
        r.setRadiusKm(radiusKm);
        return r;
    }
}
