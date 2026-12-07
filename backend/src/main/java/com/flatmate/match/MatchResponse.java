package com.flatmate.match;

import com.flatmate.interest.InterestResponse;
import com.flatmate.interest.InterestStatus;
import com.flatmate.profile.PreferenceDto;
import com.flatmate.profile.ProfileSummary;

import java.util.List;

/**
 * One ranked profile. {@code interestId}, {@code interestStatus} and {@code interestDirection} describe any
 * existing interest between the viewer and this profile, and are null when there is none.
 */
public record MatchResponse(
        ProfileSummary profile,
        PreferenceDto preferences,
        int score,
        ScoreBreakdown breakdown,
        List<String> dealBreakers,
        double distanceKm,
        boolean shortlisted,
        Long interestId,
        InterestStatus interestStatus,
        InterestResponse.Direction interestDirection) {
}
