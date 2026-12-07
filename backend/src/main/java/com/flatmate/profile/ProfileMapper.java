package com.flatmate.profile;

public final class ProfileMapper {

    private static final String PHOTO_URL_PREFIX = "/uploads/";

    private ProfileMapper() {
    }

    /** Coordinates are only included for the owner; other users only see the locality name. */
    public static ProfileResponse toResponse(Profile p, Preference pref, boolean includeCoordinates) {
        return new ProfileResponse(
                p.getUserId(), p.getName(), p.getAge(), p.getGender(), p.getOccupation(), p.getBio(),
                photoUrl(p.getPhotoPath()), p.getCity(), p.getLocality(),
                includeCoordinates ? p.getLatitude() : null,
                includeCoordinates ? p.getLongitude() : null,
                p.getBudgetMin(), p.getBudgetMax(), p.getMoveInDate(), p.getLookingFor(),
                pref == null ? null : toDto(pref));
    }

    public static ProfileSummary toSummary(Profile p) {
        return new ProfileSummary(
                p.getUserId(), p.getName(), p.getAge(), p.getGender(), p.getOccupation(), p.getCity(),
                p.getLocality(), photoUrl(p.getPhotoPath()), p.getBudgetMin(), p.getBudgetMax(), p.getLookingFor());
    }

    public static PreferenceDto toDto(Preference p) {
        return new PreferenceDto(
                p.isSmoking(), p.isDrinking(), p.getFood(), p.getSleepSchedule(), p.getCleanliness(),
                p.isGuestsAllowed(), p.isPets(), p.getNoiseTolerance(), p.getGenderPreference(), p.isWorkFromHome());
    }

    public static RequirementDto toDto(Requirement r) {
        return new RequirementDto(
                r.getCategory(), r.getValue(), r.getAgeMin(), r.getAgeMax(), r.getRadiusKm(), r.getImportance());
    }

    private static String photoUrl(String photoPath) {
        return photoPath == null ? null : PHOTO_URL_PREFIX + photoPath;
    }
}
