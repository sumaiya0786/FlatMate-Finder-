package com.flatmate.match;

import com.flatmate.profile.Preference;
import com.flatmate.profile.Profile;
import com.flatmate.profile.Requirement;

import java.util.List;

/** Everything the engine needs to know about one person. */
public record MatchSubject(Profile profile, Preference preference, List<Requirement> requirements) {
}
