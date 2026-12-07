package com.flatmate.ai;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.flatmate.common.exception.BadRequestException;
import com.flatmate.match.MatchResponse;
import com.flatmate.match.MatchSearchService;
import com.flatmate.match.ScoreBreakdown;
import com.flatmate.match.SearchFilters;
import com.flatmate.profile.FoodPreference;
import com.flatmate.profile.Gender;
import com.flatmate.profile.Occupation;
import com.flatmate.profile.Preference;
import com.flatmate.profile.PreferenceDto;
import com.flatmate.profile.PreferenceRepository;
import com.flatmate.profile.Profile;
import com.flatmate.profile.ProfileMapper;
import com.flatmate.profile.ProfileRepository;
import com.flatmate.profile.ProfileSummary;
import com.flatmate.profile.SleepSchedule;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.regex.Pattern;

/**
 * All AI features. Every call degrades to a built-in fallback when the provider is not configured, slow or
 * failing, so a missing API key or an outage never breaks the rest of the app.
 */
@Slf4j
@Service
public class AiService {

    private static final int MAX_TEXT_LENGTH = 600;
    private static final Pattern ABUSE = Pattern.compile(
            "\\b(?:fuck\\w*|bitch\\w*|bastard|asshole|whore|slut|cunt|kill (?:you|yourself)"
                    + "|i(?:'ll| will) (?:kill|rape) you|rape (?:you|her))\\b",
            Pattern.CASE_INSENSITIVE);

    private final AiClient client;
    private final AiRateLimiter rateLimiter;
    private final MatchSearchService matchSearchService;
    private final ProfileRepository profileRepository;
    private final PreferenceRepository preferenceRepository;
    private final ObjectMapper objectMapper;
    private final Cache<String, String> explanationCache;

    public AiService(AiClient client, AiRateLimiter rateLimiter, MatchSearchService matchSearchService,
                     ProfileRepository profileRepository, PreferenceRepository preferenceRepository,
                     ObjectMapper objectMapper, AiProperties props) {
        this.client = client;
        this.rateLimiter = rateLimiter;
        this.matchSearchService = matchSearchService;
        this.profileRepository = profileRepository;
        this.preferenceRepository = preferenceRepository;
        this.objectMapper = objectMapper;
        this.explanationCache = Caffeine.newBuilder()
                .expireAfterWrite(Duration.ofMinutes(props.explanationCacheMinutes()))
                .maximumSize(10_000)
                .build();
    }

    // ---- 1. match explanation ----

    public ExplanationResponse explainMatch(Long viewerId, Long otherUserId) {
        MatchResponse match = matchSearchService.matchWith(viewerId, otherUserId);
        Self self = loadSelf(viewerId);
        if (!client.isAvailable()) {
            return new ExplanationResponse(fallbackExplanation(match), false);
        }

        String key = viewerId + ":" + otherUserId + ":"
                + Objects.hash(match.score(), match.breakdown(), match.dealBreakers(), match.profile(),
                match.preferences(), self.summary(), self.preferences());
        String cached = explanationCache.getIfPresent(key);
        if (cached != null) {
            return new ExplanationResponse(cached, true);
        }
        rateLimiter.acquire(viewerId);
        try {
            String text = clean(client.complete(PromptTemplates.EXPLAIN_SYSTEM,
                    PromptTemplates.explainUser(self.summary(), self.preferences(), match)));
            explanationCache.put(key, text);
            return new ExplanationResponse(text, true);
        } catch (AiUnavailableException e) {
            log.warn("AI explanation unavailable, using fallback: {}", e.getMessage());
            return new ExplanationResponse(fallbackExplanation(match), false);
        }
    }

    // ---- 2. natural-language search ----

    public QueryInterpretation interpretSearch(Long userId, String query) {
        SearchFilters keywordFilters = KeywordSearchParser.parse(query);
        if (!client.isAvailable()) {
            return new QueryInterpretation(keywordFilters, false);
        }
        rateLimiter.acquire(userId);
        try {
            String reply = client.complete(PromptTemplates.SEARCH_SYSTEM, "<data>\n" + query + "\n</data>");
            SearchFilters aiFilters = toFilters(readJson(reply, '{', '}'));
            if (!aiFilters.equals(SearchFilters.none())) {
                return new QueryInterpretation(aiFilters, true);
            }
        } catch (AiUnavailableException | JsonProcessingException e) {
            log.warn("AI search interpretation failed, using keyword fallback: {}", e.getMessage());
        }
        return new QueryInterpretation(keywordFilters, false);
    }

    // ---- 3. bio generator ----

    public BioResponse generateBio(Long userId) {
        Self self = loadSelf(userId);
        if (client.isAvailable()) {
            rateLimiter.acquire(userId);
            try {
                return new BioResponse(clean(client.complete(PromptTemplates.BIO_SYSTEM,
                        PromptTemplates.bioUser(self.summary(), self.preferences()))), true);
            } catch (AiUnavailableException e) {
                log.warn("AI bio unavailable, using template: {}", e.getMessage());
            }
        }
        return new BioResponse(templateBio(self.summary(), self.preferences()), false);
    }

    // ---- 4. icebreakers ----

    public IcebreakersResponse icebreakers(Long viewerId, Long otherUserId) {
        MatchResponse match = matchSearchService.matchWith(viewerId, otherUserId);
        Self self = loadSelf(viewerId);
        if (client.isAvailable()) {
            rateLimiter.acquire(viewerId);
            String theirBio = profileRepository.findByUserId(otherUserId).map(Profile::getBio).orElse(null);
            try {
                String reply = client.complete(PromptTemplates.ICEBREAKER_SYSTEM,
                        PromptTemplates.icebreakerUser(self.summary(), self.preferences(), match, theirBio));
                List<String> suggestions = new ArrayList<>();
                for (JsonNode item : readJson(reply, '[', ']')) {
                    String text = clean(item.asText());
                    if (!text.isEmpty() && suggestions.size() < 3) {
                        suggestions.add(text);
                    }
                }
                if (suggestions.size() == 3) {
                    return new IcebreakersResponse(suggestions, true);
                }
            } catch (AiUnavailableException | JsonProcessingException e) {
                log.warn("AI icebreakers unavailable, using fallback: {}", e.getMessage());
            }
        }
        return new IcebreakersResponse(fallbackIcebreakers(match), false);
    }

    // ---- 5. moderation ----

    /**
     * A cheap local screen always runs. When the AI provider is configured and the user is within their rate
     * limit, it adds a second opinion. Moderation fails open: an AI outage never blocks a message.
     */
    public ModerationResult moderate(Long userId, String text) {
        if (ABUSE.matcher(text).find()) {
            return new ModerationResult(true, "Contains abusive or threatening language");
        }
        if (!client.isAvailable() || !rateLimiter.tryAcquire(userId)) {
            return ModerationResult.CLEAN;
        }
        try {
            JsonNode verdict = readJson(
                    client.complete(PromptTemplates.MODERATION_SYSTEM, "<data>\n" + text + "\n</data>"), '{', '}');
            if (verdict.path("flagged").asBoolean(false)) {
                return new ModerationResult(true, verdict.path("reason").asText("Flagged by moderation"));
            }
        } catch (AiUnavailableException | JsonProcessingException e) {
            log.warn("AI moderation unavailable, allowing text: {}", e.getMessage());
        }
        return ModerationResult.CLEAN;
    }

    // ---- helpers ----

    private Self loadSelf(Long userId) {
        Profile profile = profileRepository.findByUserId(userId)
                .filter(Profile::basicsComplete)
                .orElseThrow(() -> new BadRequestException("Complete your profile first"));
        Preference preference = preferenceRepository.findByProfileId(profile.getId())
                .orElseThrow(() -> new BadRequestException("Save your lifestyle preferences first"));
        return new Self(ProfileMapper.toSummary(profile), ProfileMapper.toDto(preference));
    }

    private record Self(ProfileSummary summary, PreferenceDto preferences) {
    }

    /** Parses the first JSON value delimited by {@code open}/{@code close}, tolerating prose or code fences around it. */
    private JsonNode readJson(String text, char open, char close) throws JsonProcessingException {
        int start = text.indexOf(open);
        int end = text.lastIndexOf(close);
        if (start < 0 || end <= start) {
            throw new AiUnavailableException("AI reply did not contain JSON");
        }
        return objectMapper.readTree(text.substring(start, end + 1));
    }

    private static SearchFilters toFilters(JsonNode node) {
        return new SearchFilters(
                text(node, "city"),
                text(node, "locality"),
                positive(node.path("radiusKm").isNumber() ? node.path("radiusKm").asDouble() : null),
                integer(node, "budgetMin"),
                integer(node, "budgetMax"),
                enumValue(Gender.class, text(node, "gender")),
                enumValue(Occupation.class, text(node, "occupation")),
                integer(node, "ageMin"),
                integer(node, "ageMax"),
                bool(node, "smoking"),
                bool(node, "drinking"),
                enumValue(FoodPreference.class, text(node, "food")),
                enumValue(SleepSchedule.class, text(node, "sleepSchedule")),
                bool(node, "pets"),
                bool(node, "workFromHome"));
    }

    private static String text(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return value.isTextual() && !value.asText().isBlank() ? value.asText().trim() : null;
    }

    private static Integer integer(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return value.isNumber() && value.asInt() >= 0 ? value.asInt() : null;
    }

    private static Boolean bool(JsonNode node, String field) {
        JsonNode value = node.path(field);
        return value.isBoolean() ? value.asBoolean() : null;
    }

    private static Double positive(Double value) {
        return value != null && value > 0 ? value : null;
    }

    private static <E extends Enum<E>> E enumValue(Class<E> type, String name) {
        if (name == null) {
            return null;
        }
        try {
            return Enum.valueOf(type, name.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            return null;
        }
    }

    private static String clean(String text) {
        String cleaned = text.trim().replaceAll("^[\"'`]+|[\"'`]+$", "").trim();
        return cleaned.length() > MAX_TEXT_LENGTH ? cleaned.substring(0, MAX_TEXT_LENGTH).trim() : cleaned;
    }

    // ---- fallbacks ----

    private static String fallbackExplanation(MatchResponse match) {
        ScoreBreakdown b = match.breakdown();
        Map<String, Integer> categories = Map.of(
                "location", b.location(), "budget", b.budget(), "lifestyle", b.lifestyle(),
                "schedule", b.schedule(), "age", b.age(), "gender preference", b.gender());
        List<Map.Entry<String, Integer>> ranked = new ArrayList<>(categories.entrySet());
        ranked.sort((x, y) -> y.getValue().equals(x.getValue())
                ? x.getKey().compareTo(y.getKey())
                : Integer.compare(y.getValue(), x.getValue()));
        Map.Entry<String, Integer> best = ranked.get(0);
        Map.Entry<String, Integer> second = ranked.get(1);
        Map.Entry<String, Integer> weakest = ranked.get(ranked.size() - 1);

        StringBuilder text = new StringBuilder("This is a ").append(match.score()).append("% match. ");
        text.append("Your strongest fits are ").append(best.getKey()).append(" (").append(best.getValue())
                .append("%) and ").append(second.getKey()).append(" (").append(second.getValue()).append("%)");
        if (weakest.getValue() < 70) {
            text.append(", while ").append(weakest.getKey()).append(" is the weakest area at ")
                    .append(weakest.getValue()).append("%");
        }
        text.append(".");
        if (!match.dealBreakers().isEmpty()) {
            text.append(" Note: this profile does not meet a must-have: ")
                    .append(String.join(", ", match.dealBreakers())).append(".");
        }
        return text.toString();
    }

    private static String templateBio(ProfileSummary p, PreferenceDto pref) {
        String role = p.occupation() == Occupation.STUDENT ? "student" : "working professional";
        String looking = switch (p.lookingFor()) {
            case ROOM -> "a room";
            case FLATMATE -> "a flatmate";
            case BOTH -> "a room or a flatmate";
        };
        String sleep = pref.sleepSchedule() == SleepSchedule.EARLY_BIRD ? "an early bird" : "a night owl";
        String food = switch (pref.food()) {
            case VEG -> "vegetarian";
            case NON_VEG -> "non-vegetarian";
            case EGG -> "eggetarian";
        };
        String tidy = pref.cleanliness() >= 4 ? "I like to keep the place tidy" : "I am easy going about housekeeping";
        String guests = pref.guestsAllowed() ? "I am fine with occasional guests" : "I prefer a quiet home without many guests";
        return "I am a " + p.age() + "-year-old " + role + " looking for " + looking + " around "
                + p.locality() + ". I am " + sleep + " and " + food + ". " + tidy + ", and " + guests + ".";
    }

    private static List<String> fallbackIcebreakers(MatchResponse match) {
        String area = match.profile().locality();
        return List.of(
                "Hi! I noticed we are both looking around " + area + ". Which parts of the area do you like most?",
                "What does a typical weekday at home look like for you? I would love to see if our routines fit.",
                "What matters most to you in a flatmate when it comes to cleanliness and shared spaces?");
    }
}
