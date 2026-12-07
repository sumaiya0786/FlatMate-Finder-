package com.flatmate.match;

import java.util.List;

/**
 * @param score       overall match percentage, 0-100
 * @param dealBreakers failed must-have requirements, either the seeker's or the other person's
 * @param excluded    true when a deal-breaker failed and the configuration says such profiles are dropped
 */
public record MatchResult(int score, ScoreBreakdown breakdown, List<String> dealBreakers, boolean excluded,
                          double distanceKm) {
}
