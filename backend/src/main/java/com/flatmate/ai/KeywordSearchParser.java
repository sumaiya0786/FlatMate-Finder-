package com.flatmate.ai;

import com.flatmate.match.SearchFilters;
import com.flatmate.profile.FoodPreference;
import com.flatmate.profile.Gender;
import com.flatmate.profile.Occupation;
import com.flatmate.profile.SleepSchedule;

import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Rule-based reading of a search sentence such as
 * "quiet working girl near Vijay Nagar under 8000, vegetarian". It is the fallback when the AI provider is
 * unavailable, and it only fills in what it recognises with confidence.
 */
final class KeywordSearchParser {

    private static final Pattern BUDGET_MAX = Pattern.compile(
            "(?:\\b(?:under|below|upto|up to|max|maximum|less than)\\b|<)\\s*(?:rs\\.?|inr|\u20B9)?\\s*(\\d[\\d,]*)\\s*(k\\b)?");
    private static final Pattern BUDGET_MIN = Pattern.compile(
            "(?:\\b(?:above|over|min|minimum|more than)\\b|>)\\s*(?:rs\\.?|inr|\u20B9)?\\s*(\\d[\\d,]*)\\s*(k\\b)?");
    private static final Pattern RADIUS = Pattern.compile("(\\d+(?:\\.\\d+)?)\\s*(?:km|kms|kilometers?|kilometres?)");
    private static final Pattern LOCALITY = Pattern.compile(
            "\\b(?:near|around|in|at)\\s+([a-z][a-z .'-]*?)"
                    + "(?=\\s+(?:under|below|upto|up to|within|with|and|for|budget|who|that|having|max)\\b|[,;]|$)");
    private static final Pattern FEMALE = Pattern.compile("\\b(?:girl|girls|female|woman|women|lady|ladies)\\b");
    private static final Pattern MALE = Pattern.compile("\\b(?:boy|boys|male|man|men|guy|guys)\\b");
    private static final Pattern NON_VEG = Pattern.compile("\\bnon[ -]?veg(?:etarian)?\\b");
    private static final Pattern VEG = Pattern.compile("\\bveg(?:etarian)?\\b");
    private static final Pattern EGG = Pattern.compile("\\b(?:egg|eggetarian)\\b");
    private static final Pattern NON_SMOKER = Pattern.compile("\\bnon[ -]?smok|\\bno smok|\\bsmoke[ -]free");
    private static final Pattern NON_DRINKER = Pattern.compile(
            "\\bnon[ -]?drink|\\bteetotal|\\bno drink|\\balcohol[ -]free");
    private static final Pattern EARLY_BIRD = Pattern.compile("\\bearly (?:bird|riser)|\\bearly to bed");
    private static final Pattern NIGHT_OWL = Pattern.compile("\\bnight owl|\\blate sleeper");
    private static final Pattern STUDENT = Pattern.compile("\\bstudents?\\b");
    private static final Pattern WORKING = Pattern.compile("\\b(?:working|professional|employed)\\b");
    private static final Pattern WORK_FROM_HOME = Pattern.compile("\\bwork(?:s|ing)? from home\\b|\\bwfh\\b");
    private static final Pattern PETS = Pattern.compile("\\bpet[ -]friendly\\b|\\bloves? pets\\b|\\bhas pets\\b");

    private KeywordSearchParser() {
    }

    static SearchFilters parse(String query) {
        String text = query.toLowerCase(Locale.ROOT).trim();

        Gender gender = null;
        if (FEMALE.matcher(text).find()) {
            gender = Gender.FEMALE;
        } else if (MALE.matcher(text).find()) {
            gender = Gender.MALE;
        }

        FoodPreference food = null;
        if (NON_VEG.matcher(text).find()) {
            food = FoodPreference.NON_VEG;
        } else if (VEG.matcher(text).find()) {
            food = FoodPreference.VEG;
        } else if (EGG.matcher(text).find()) {
            food = FoodPreference.EGG;
        }

        SleepSchedule sleep = null;
        if (EARLY_BIRD.matcher(text).find()) {
            sleep = SleepSchedule.EARLY_BIRD;
        } else if (NIGHT_OWL.matcher(text).find()) {
            sleep = SleepSchedule.NIGHT_OWL;
        }

        Occupation occupation = null;
        if (STUDENT.matcher(text).find()) {
            occupation = Occupation.STUDENT;
        } else if (WORKING.matcher(text).find()) {
            occupation = Occupation.WORKING;
        }

        return new SearchFilters(
                null,
                locality(text),
                radius(text),
                amount(BUDGET_MIN, text),
                amount(BUDGET_MAX, text),
                gender,
                occupation,
                null,
                null,
                NON_SMOKER.matcher(text).find() ? Boolean.FALSE : null,
                NON_DRINKER.matcher(text).find() ? Boolean.FALSE : null,
                food,
                sleep,
                PETS.matcher(text).find() ? Boolean.TRUE : null,
                WORK_FROM_HOME.matcher(text).find() ? Boolean.TRUE : null);
    }

    private static Integer amount(Pattern pattern, String text) {
        Matcher matcher = pattern.matcher(text);
        if (!matcher.find()) {
            return null;
        }
        try {
            int value = Integer.parseInt(matcher.group(1).replace(",", ""));
            return matcher.group(2) != null ? value * 1000 : value;
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static Double radius(String text) {
        Matcher matcher = RADIUS.matcher(text);
        return matcher.find() ? Double.valueOf(matcher.group(1)) : null;
    }

    private static String locality(String text) {
        Matcher matcher = LOCALITY.matcher(text);
        if (!matcher.find()) {
            return null;
        }
        StringBuilder title = new StringBuilder();
        for (String word : matcher.group(1).trim().split("\\s+")) {
            if (!word.isEmpty()) {
                title.append(title.length() == 0 ? "" : " ")
                        .append(Character.toUpperCase(word.charAt(0)))
                        .append(word.substring(1));
            }
        }
        return title.length() == 0 ? null : title.toString();
    }
}
