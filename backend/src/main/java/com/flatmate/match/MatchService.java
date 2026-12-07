package com.flatmate.match;

import com.flatmate.profile.FoodPreference;
import com.flatmate.profile.Gender;
import com.flatmate.profile.Importance;
import com.flatmate.profile.Preference;
import com.flatmate.profile.Profile;
import com.flatmate.profile.Requirement;
import com.flatmate.profile.RequirementCategory;
import org.springframework.stereotype.Service;

import java.util.EnumMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static com.flatmate.profile.RequirementCategory.CLEANLINESS;
import static com.flatmate.profile.RequirementCategory.DRINKING;
import static com.flatmate.profile.RequirementCategory.FOOD;
import static com.flatmate.profile.RequirementCategory.GUESTS;
import static com.flatmate.profile.RequirementCategory.NOISE;
import static com.flatmate.profile.RequirementCategory.PETS;
import static com.flatmate.profile.RequirementCategory.SLEEP;
import static com.flatmate.profile.RequirementCategory.SMOKING;
import static com.flatmate.profile.RequirementCategory.WFH;

/**
 * Scores how well {@code other} fits what {@code seeker} is looking for.
 *
 * <p>Six categories are scored 0-1 and combined with the configured weights:
 * location, budget, lifestyle, schedule, age and gender. Lifestyle and schedule are averages of
 * individual traits; a trait with an explicit requirement is weighted by its importance, and a trait
 * without one is compared against the seeker's own habits at a low "implicit" weight. For the
 * single-requirement categories (location, budget, age, gender) the importance scales the category weight
 * relative to IMPORTANT.
 *
 * <p>A MUST_HAVE requirement that the other person fails is a deal-breaker. So is a MUST_HAVE of the
 * other person that the seeker fails, because a match has to work for both sides.
 */
@Service
public class MatchService {

    private static final List<RequirementCategory> LIFESTYLE_TRAITS =
            List.of(SMOKING, DRINKING, FOOD, CLEANLINESS, GUESTS, PETS, NOISE);
    private static final List<RequirementCategory> SCHEDULE_TRAITS = List.of(SLEEP, WFH);

    /** A trait with fit at or above this counts as satisfied for must-have purposes. */
    private static final double TRAIT_SATISFIED = 0.75;
    private static final double LEVEL_SCALE = 4.0;
    private static final double AGE_TOLERANCE_YEARS = 5.0;
    private static final double BUDGET_PARTIAL_CREDIT_CAP = 0.4;
    private static final double BUDGET_GAP_TOLERANCE = 0.2;
    private static final String THEIR_REQUIREMENT = " (their requirement)";

    private final MatchProperties props;

    public MatchService(MatchProperties props) {
        this.props = props;
    }

    public MatchResult score(MatchSubject seeker, MatchSubject other) {
        Map<RequirementCategory, Requirement> mine = index(seeker.requirements());
        Profile me = seeker.profile();
        Profile them = other.profile();
        double distance = GeoUtils.haversineKm(me.getLatitude(), me.getLongitude(),
                them.getLatitude(), them.getLongitude());

        double location = locationFit(distance, radiusOf(mine.get(RequirementCategory.LOCATION)));
        double budget = budgetFit(me, them);
        double age = ageFit(mine.get(RequirementCategory.AGE), them.getAge());
        double gender = genderViolated(wantedGender(seeker, mine), them.getGender()) ? 0.0 : 1.0;
        double lifestyle = traitAverage(LIFESTYLE_TRAITS, mine, seeker.preference(), other.preference());
        double schedule = traitAverage(SCHEDULE_TRAITS, mine, seeker.preference(), other.preference());

        MatchProperties.Weights w = props.weights();
        double wLocation = w.location() * factor(mine.get(RequirementCategory.LOCATION));
        double wBudget = w.budget() * factor(mine.get(RequirementCategory.BUDGET));
        double wAge = w.age() * factor(mine.get(RequirementCategory.AGE));
        double wGender = w.gender() * factor(mine.get(RequirementCategory.GENDER));

        double total = wLocation + wBudget + w.lifestyle() + w.schedule() + wAge + wGender;
        double weighted = wLocation * location + wBudget * budget + w.lifestyle() * lifestyle
                + w.schedule() * schedule + wAge * age + wGender * gender;
        double raw = total <= 0 ? 0.0 : weighted / total;

        Set<String> dealBreakers = new LinkedHashSet<>();
        collectDealBreakers(seeker, other, distance, "", dealBreakers);
        collectDealBreakers(other, seeker, distance, THEIR_REQUIREMENT, dealBreakers);

        boolean hasDealBreakers = !dealBreakers.isEmpty();
        double finalScore = hasDealBreakers ? raw * props.dealBreakerPenalty() : raw;

        ScoreBreakdown breakdown = new ScoreBreakdown(
                percent(location), percent(budget), percent(lifestyle), percent(schedule), percent(age),
                percent(gender));
        return new MatchResult(percent(finalScore), breakdown, List.copyOf(dealBreakers),
                hasDealBreakers && props.excludeOnDealBreaker(), distance);
    }

    // ---- category scoring ----

    /** 1.0 at the spot, 0.5 at the radius, falling to 0 at twice the radius. */
    private static double locationFit(double distanceKm, double radiusKm) {
        if (distanceKm <= radiusKm) {
            return 1.0 - 0.5 * (distanceKm / radiusKm);
        }
        return Math.max(0.0, 0.5 * (1.0 - (distanceKm - radiusKm) / radiusKm));
    }

    private static double budgetFit(Profile a, Profile b) {
        int low = Math.max(a.getBudgetMin(), b.getBudgetMin());
        int high = Math.min(a.getBudgetMax(), b.getBudgetMax());
        if (high < low) {
            double gap = low - high;
            double reference = Math.max(1.0, Math.max(a.getBudgetMax(), b.getBudgetMax()));
            double closeness = Math.max(0.0, 1.0 - gap / (BUDGET_GAP_TOLERANCE * reference));
            return BUDGET_PARTIAL_CREDIT_CAP * closeness;
        }
        int narrowest = Math.min(a.getBudgetMax() - a.getBudgetMin(), b.getBudgetMax() - b.getBudgetMin());
        if (narrowest <= 0) {
            return 1.0;
        }
        return Math.min(1.0, (double) (high - low) / narrowest);
    }

    private static double ageFit(Requirement requirement, Integer age) {
        if (requirement == null || requirement.getAgeMin() == null || requirement.getAgeMax() == null
                || age == null) {
            return 1.0;
        }
        int outside = age < requirement.getAgeMin()
                ? requirement.getAgeMin() - age
                : Math.max(0, age - requirement.getAgeMax());
        return Math.max(0.0, 1.0 - outside / AGE_TOLERANCE_YEARS);
    }

    private double traitAverage(List<RequirementCategory> traits, Map<RequirementCategory, Requirement> mine,
                                Preference myPreference, Preference theirPreference) {
        double weighted = 0;
        double total = 0;
        for (RequirementCategory trait : traits) {
            Requirement requirement = mine.get(trait);
            String desired;
            double weight;
            if (requirement != null && requirement.getValue() != null) {
                desired = requirement.getValue();
                weight = props.importance().of(requirement.getImportance());
            } else {
                desired = ownValue(trait, myPreference);
                weight = props.importance().implicit();
            }
            weighted += weight * traitFit(trait, desired, theirPreference);
            total += weight;
        }
        return total <= 0 ? 1.0 : weighted / total;
    }

    // ---- trait comparison ----

    private static String ownValue(RequirementCategory trait, Preference p) {
        return switch (trait) {
            case SMOKING -> String.valueOf(p.isSmoking());
            case DRINKING -> String.valueOf(p.isDrinking());
            case FOOD -> p.getFood().name();
            case SLEEP -> p.getSleepSchedule().name();
            case CLEANLINESS -> String.valueOf(p.getCleanliness());
            case GUESTS -> String.valueOf(p.isGuestsAllowed());
            case PETS -> String.valueOf(p.isPets());
            case NOISE -> String.valueOf(p.getNoiseTolerance());
            case WFH -> String.valueOf(p.isWorkFromHome());
            default -> throw new IllegalArgumentException("Not a trait category: " + trait);
        };
    }

    /** How well {@code theirs} matches the {@code desired} value of a trait, 0-1. */
    private static double traitFit(RequirementCategory trait, String desired, Preference theirs) {
        return switch (trait) {
            case SMOKING -> booleanFit(desired, theirs.isSmoking());
            case DRINKING -> booleanFit(desired, theirs.isDrinking());
            case GUESTS -> booleanFit(desired, theirs.isGuestsAllowed());
            case PETS -> booleanFit(desired, theirs.isPets());
            case WFH -> booleanFit(desired, theirs.isWorkFromHome());
            case FOOD -> foodFit(desired, theirs.getFood());
            case SLEEP -> theirs.getSleepSchedule().name().equals(desired) ? 1.0 : 0.0;
            case CLEANLINESS -> cleanlinessFit(desired, theirs.getCleanliness());
            case NOISE -> noiseFit(desired, theirs.getNoiseTolerance());
            default -> throw new IllegalArgumentException("Not a trait category: " + trait);
        };
    }

    private static double booleanFit(String desired, boolean actual) {
        return Boolean.parseBoolean(desired) == actual ? 1.0 : 0.0;
    }

    /** Eggetarian sits between vegetarian and non-vegetarian. */
    private static double foodFit(String desired, FoodPreference actual) {
        FoodPreference wanted;
        try {
            wanted = FoodPreference.valueOf(desired);
        } catch (IllegalArgumentException e) {
            return 1.0;
        }
        if (wanted == actual) {
            return 1.0;
        }
        boolean vegAgainstNonVeg = (wanted == FoodPreference.VEG && actual == FoodPreference.NON_VEG)
                || (wanted == FoodPreference.NON_VEG && actual == FoodPreference.VEG);
        return vegAgainstNonVeg ? 0.0 : 0.5;
    }

    /** Cleanliness is one-sided: a cleaner flatmate than asked for is fine, a messier one is not. */
    private static double cleanlinessFit(String desired, int actual) {
        Integer wanted = parseLevel(desired);
        if (wanted == null || actual >= wanted) {
            return 1.0;
        }
        return Math.max(0.0, 1.0 - (wanted - actual) / LEVEL_SCALE);
    }

    private static double noiseFit(String desired, int actual) {
        Integer wanted = parseLevel(desired);
        if (wanted == null) {
            return 1.0;
        }
        return Math.max(0.0, 1.0 - Math.abs(wanted - actual) / LEVEL_SCALE);
    }

    private static Integer parseLevel(String text) {
        try {
            return Integer.valueOf(text.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    // ---- deal-breakers ----

    /** Adds a label for every MUST_HAVE of {@code owner} that {@code subject} does not meet. */
    private void collectDealBreakers(MatchSubject owner, MatchSubject subject, double distanceKm, String suffix,
                                     Set<String> out) {
        boolean hasGenderRequirement = false;
        for (Requirement requirement : owner.requirements()) {
            if (requirement.getCategory() == RequirementCategory.GENDER) {
                hasGenderRequirement = true;
            }
            if (requirement.getImportance() == Importance.MUST_HAVE
                    && violated(requirement, owner, subject, distanceKm)) {
                out.add(label(requirement.getCategory()) + suffix);
            }
        }
        // The gender preference on the profile is a hard rule unless an explicit requirement overrides it.
        if (!hasGenderRequirement
                && genderViolated(owner.preference().getGenderPreference().name(), subject.profile().getGender())) {
            out.add("Gender preference" + suffix);
        }
    }

    private boolean violated(Requirement requirement, MatchSubject owner, MatchSubject subject, double distanceKm) {
        return switch (requirement.getCategory()) {
            case AGE -> {
                Integer age = subject.profile().getAge();
                yield age != null && requirement.getAgeMin() != null && requirement.getAgeMax() != null
                        && (age < requirement.getAgeMin() || age > requirement.getAgeMax());
            }
            case GENDER -> genderViolated(requirement.getValue(), subject.profile().getGender());
            case LOCATION -> distanceKm > radiusOf(requirement);
            case BUDGET -> !budgetsIntersect(owner.profile(), subject.profile());
            default -> requirement.getValue() != null
                    && traitFit(requirement.getCategory(), requirement.getValue(), subject.preference())
                    < TRAIT_SATISFIED;
        };
    }

    private static boolean budgetsIntersect(Profile a, Profile b) {
        return Math.max(a.getBudgetMin(), b.getBudgetMin()) <= Math.min(a.getBudgetMax(), b.getBudgetMax());
    }

    private static boolean genderViolated(String wanted, Gender actual) {
        return wanted != null && !"ANY".equals(wanted) && !actual.name().equals(wanted);
    }

    private static String wantedGender(MatchSubject seeker, Map<RequirementCategory, Requirement> mine) {
        Requirement explicit = mine.get(RequirementCategory.GENDER);
        if (explicit != null && explicit.getValue() != null) {
            return explicit.getValue();
        }
        return seeker.preference().getGenderPreference().name();
    }

    // ---- helpers ----

    private double radiusOf(Requirement locationRequirement) {
        if (locationRequirement != null && locationRequirement.getRadiusKm() != null
                && locationRequirement.getRadiusKm() > 0) {
            return locationRequirement.getRadiusKm();
        }
        return props.defaultRadiusKm();
    }

    /** Importance of a single-requirement category relative to IMPORTANT; 1.0 when there is no requirement. */
    private double factor(Requirement requirement) {
        if (requirement == null) {
            return 1.0;
        }
        double baseline = props.importance().of(Importance.IMPORTANT);
        return baseline <= 0 ? 1.0 : props.importance().of(requirement.getImportance()) / baseline;
    }

    private static Map<RequirementCategory, Requirement> index(List<Requirement> requirements) {
        Map<RequirementCategory, Requirement> byCategory = new EnumMap<>(RequirementCategory.class);
        for (Requirement requirement : requirements) {
            byCategory.put(requirement.getCategory(), requirement);
        }
        return byCategory;
    }

    private static int percent(double fraction) {
        return (int) Math.round(Math.max(0.0, Math.min(1.0, fraction)) * 100);
    }

    private static String label(RequirementCategory category) {
        return switch (category) {
            case AGE -> "Age";
            case GENDER -> "Gender";
            case SMOKING -> "Smoking";
            case DRINKING -> "Drinking";
            case FOOD -> "Food preference";
            case SLEEP -> "Sleep schedule";
            case CLEANLINESS -> "Cleanliness";
            case GUESTS -> "Guests";
            case PETS -> "Pets";
            case NOISE -> "Noise tolerance";
            case WFH -> "Work from home";
            case BUDGET -> "Budget";
            case LOCATION -> "Location";
        };
    }
}
