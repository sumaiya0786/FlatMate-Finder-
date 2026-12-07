
package com.flatmate.match;

import com.flatmate.auth.UserStatus;
import com.flatmate.common.PageResponse;
import com.flatmate.common.exception.BadRequestException;
import com.flatmate.common.exception.NotFoundException;
import com.flatmate.interest.AccessGuard;
import com.flatmate.interest.Interest;
import com.flatmate.interest.InterestRepository;
import com.flatmate.interest.InterestResponse;
import com.flatmate.interest.ShortlistRepository;
import com.flatmate.profile.Preference;
import com.flatmate.profile.PreferenceRepository;
import com.flatmate.profile.Profile;
import com.flatmate.profile.ProfileMapper;
import com.flatmate.profile.ProfileRepository;
import com.flatmate.profile.Requirement;
import com.flatmate.profile.RequirementRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MatchSearchService {

    private static final int CANDIDATE_LIMIT = 500;
    private static final double DEFAULT_LOCALITY_RADIUS_KM = 5.0;

    private final ProfileRepository profileRepository;
    private final PreferenceRepository preferenceRepository;
    private final RequirementRepository requirementRepository;
    private final InterestRepository interestRepository;
    private final ShortlistRepository shortlistRepository;
    private final MatchService matchService;
    private final AccessGuard accessGuard;

    @Transactional(readOnly = true)
    public PageResponse<MatchResponse> search(
            Long userId, SearchFilters filters, int page, int size) {

        MatchSubject me = loadOwnSubject(userId);

        String requestedCity = normalize(filters.city());

        List<Profile> candidates = profileRepository.findCandidates(
                userId,
                requestedCity,
                filters.budgetMin(),
                filters.budgetMax(),
                UserStatus.ACTIVE,
                PageRequest.of(0, CANDIDATE_LIMIT));

        List<Scored> ranked = rankCandidates(me, filters, candidates);

        // Retry across all cities only when the city search has no matches.
        if (ranked.isEmpty() && requestedCity != null) {

            candidates = profileRepository.findCandidates(
                    userId,
                    null,
                    filters.budgetMin(),
                    filters.budgetMax(),
                    UserStatus.ACTIVE,
                    PageRequest.of(0, CANDIDATE_LIMIT));

            // Retain other filters, but remove the city restriction for fallback.
            SearchFilters fallbackFilters = new SearchFilters(
                    null,
                    null,
                    filters.radiusKm(),
                    filters.budgetMin(),
                    filters.budgetMax(),
                    filters.gender(),
                    filters.occupation(),
                    filters.ageMin(),
                    filters.ageMax(),
                    filters.smoking(),
                    filters.drinking(),
                    filters.food(),
                    filters.sleepSchedule(),
                    filters.pets(),
                    filters.workFromHome());

            ranked = rankCandidates(me, fallbackFilters, candidates);
        }

        ranked.sort(
                Comparator.comparingInt(
                        (Scored s) -> s.result().score()).reversed()
                        .thenComparing(
                                (Scored a, Scored b) ->
                                        a.profile().getName()
                                                .compareTo(b.profile().getName()))
        );

        PageResponse<Scored> pageOfScored =
                PageResponse.slice(ranked, page, size);

        List<MatchResponse> responses =
                toResponses(userId, pageOfScored.content());

        return new PageResponse<>(
                responses,
                pageOfScored.page(),
                pageOfScored.size(),
                pageOfScored.totalElements(),
                pageOfScored.totalPages());
    }

    private List<Scored> rankCandidates(
            MatchSubject me,
            SearchFilters filters,
            List<Profile> candidates) {

        if (candidates.isEmpty()) {
            return new ArrayList<>();
        }

        List<Long> profileIds = candidates.stream()
                .map(Profile::getId)
                .toList();

        Map<Long, Preference> preferences =
                preferenceRepository.findByProfileIdIn(profileIds).stream()
                        .collect(Collectors.toMap(
                                Preference::getProfileId,
                                Function.identity()));

        Map<Long, List<Requirement>> requirements =
                requirementRepository.findByProfileIdIn(profileIds).stream()
                        .collect(Collectors.groupingBy(Requirement::getProfileId));

        Area area = resolveArea(filters, me.profile());

        List<Scored> ranked = new ArrayList<>();

        for (Profile candidate : candidates) {

            Preference preference = preferences.get(candidate.getId());

            if (preference == null
                    || !passes(filters, candidate, preference)
                    || !area.contains(candidate)) {
                continue;
            }

            MatchSubject other = new MatchSubject(
                    candidate,
                    preference,
                    requirements.getOrDefault(candidate.getId(), List.of()));

            MatchResult result = matchService.score(me, other);

            if (!result.excluded()) {
                ranked.add(new Scored(candidate, preference, result));
            }
        }

        return ranked;
    }

    @Transactional(readOnly = true)
    public MatchResponse matchWith(Long viewerId, Long targetUserId) {

        accessGuard.requireInteractable(viewerId, targetUserId);

        MatchSubject me = loadOwnSubject(viewerId);

        Profile target = profileRepository.findByUserId(targetUserId)
                .filter(Profile::basicsComplete)
                .orElseThrow(() -> new NotFoundException("Profile not found"));

        Preference preference = preferenceRepository
                .findByProfileId(target.getId())
                .orElseThrow(() -> new NotFoundException("Profile not found"));

        MatchSubject other = new MatchSubject(
                target,
                preference,
                requirementRepository.findByProfileId(target.getId()));

        Scored scored = new Scored(
                target,
                preference,
                matchService.score(me, other));

        return toResponses(viewerId, List.of(scored)).get(0);
    }

    private MatchSubject loadOwnSubject(Long userId) {

        String message =
                "Complete your profile and lifestyle preferences to see matches";

        Profile profile = profileRepository.findByUserId(userId)
                .filter(Profile::basicsComplete)
                .orElseThrow(() -> new BadRequestException(message));

        Preference preference = preferenceRepository
                .findByProfileId(profile.getId())
                .orElseThrow(() -> new BadRequestException(message));

        return new MatchSubject(
                profile,
                preference,
                requirementRepository.findByProfileId(profile.getId()));
    }

    private static boolean passes(
            SearchFilters f,
            Profile p,
            Preference pref) {

        return (f.gender() == null || p.getGender() == f.gender())
                && (f.occupation() == null || p.getOccupation() == f.occupation())
                && (f.ageMin() == null || p.getAge() >= f.ageMin())
                && (f.ageMax() == null || p.getAge() <= f.ageMax())
                && (f.smoking() == null || f.smoking() == pref.isSmoking())
                && (f.drinking() == null || f.drinking() == pref.isDrinking())
                && (f.food() == null || pref.getFood() == f.food())
                && (f.sleepSchedule() == null
                    || f.sleepSchedule() == pref.getSleepSchedule())
                && (f.pets() == null || f.pets() == pref.isPets())
                && (f.workFromHome() == null
                    || f.workFromHome() == pref.isWorkFromHome());
    }

    private Area resolveArea(SearchFilters f, Profile me) {

        String locality = normalize(f.locality());

        Double radius = f.radiusKm() != null && f.radiusKm() > 0
                ? f.radiusKm()
                : null;

        if (locality == null) {
            return radius == null
                    ? Area.unrestricted()
                    : Area.within(
                            me.getLatitude(),
                            me.getLongitude(),
                            radius);
        }

        String city = normalize(f.city()) != null
                ? normalize(f.city())
                : normalize(me.getCity());

        ProfileRepository.Coordinates center =
                profileRepository.findLocalityCenter(locality, city);

        if (center == null
                || center.getLat() == null
                || center.getLng() == null) {
            return Area.named(locality);
        }

        return Area.within(
                center.getLat(),
                center.getLng(),
                radius != null ? radius : DEFAULT_LOCALITY_RADIUS_KM);
    }

    private List<MatchResponse> toResponses(
            Long userId,
            List<Scored> scored) {

        if (scored.isEmpty()) {
            return List.of();
        }

        Set<Long> shortlisted =
                new HashSet<>(shortlistRepository.findSavedUserIds(userId));

        Map<Long, Interest> interests = new HashMap<>();

        for (Interest interest : interestRepository.findAllInvolving(userId)) {
            interests.put(interest.otherParty(userId), interest);
        }

        return scored.stream().map(s -> {

            Long otherUserId = s.profile().getUserId();
            Interest interest = interests.get(otherUserId);

            return new MatchResponse(
                    ProfileMapper.toSummary(s.profile()),
                    ProfileMapper.toDto(s.preference()),
                    s.result().score(),
                    s.result().breakdown(),
                    s.result().dealBreakers(),
                    Math.round(s.result().distanceKm() * 10) / 10.0,
                    shortlisted.contains(otherUserId),
                    interest == null ? null : interest.getId(),
                    interest == null ? null : interest.getStatus(),
                    interest == null ? null
                            : interest.getSenderId().equals(userId)
                            ? InterestResponse.Direction.SENT
                            : InterestResponse.Direction.RECEIVED
            );

        }).toList();
    }

    private static String normalize(String text) {
        return text == null || text.isBlank()
                ? null
                : text.trim().toLowerCase(Locale.ROOT);
    }

    private record Scored(
            Profile profile,
            Preference preference,
            MatchResult result) {
    }

    private record Area(
            Double lat,
            Double lng,
            Double radiusKm,
            String localityName) {

        static Area unrestricted() {
            return new Area(null, null, null, null);
        }

        static Area within(double lat, double lng, double radiusKm) {
            return new Area(lat, lng, radiusKm, null);
        }

        static Area named(String localityName) {
            return new Area(null, null, null, localityName);
        }

        boolean contains(Profile p) {

            if (radiusKm != null) {
                return GeoUtils.haversineKm(
                        lat,
                        lng,
                        p.getLatitude(),
                        p.getLongitude()) <= radiusKm;
            }

            if (localityName != null) {
                return p.getLocality() != null
                        && p.getLocality().toLowerCase(Locale.ROOT)
                        .contains(localityName);
            }

            return true;
        }
    }
}
