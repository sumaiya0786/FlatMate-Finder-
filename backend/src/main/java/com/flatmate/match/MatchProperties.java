package com.flatmate.match;

import com.flatmate.profile.Importance;
import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Scoring configuration bound from {@code app.match} in application.yml.
 *
 * @param weights              relative weight of each category (normalised, so they need not sum to 100)
 * @param importance           multipliers for requirement importance
 * @param excludeOnDealBreaker true removes a profile with a failed must-have; false only penalises its score
 * @param dealBreakerPenalty   score multiplier applied when a must-have fails and exclusion is off
 * @param defaultRadiusKm      location radius used when the user did not set one
 */
@ConfigurationProperties(prefix = "app.match")
public record MatchProperties(
        Weights weights,
        ImportanceWeights importance,
        boolean excludeOnDealBreaker,
        double dealBreakerPenalty,
        double defaultRadiusKm) {

    public record Weights(double location, double budget, double lifestyle, double schedule, double age,
                          double gender) {
    }

    public record ImportanceWeights(double mustHave, double important, double niceToHave, double implicit) {

        public double of(Importance level) {
            return switch (level) {
                case MUST_HAVE -> mustHave;
                case IMPORTANT -> important;
                case NICE_TO_HAVE -> niceToHave;
            };
        }
    }
}
