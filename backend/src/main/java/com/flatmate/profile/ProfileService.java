package com.flatmate.profile;

import com.flatmate.ai.AiService;
import com.flatmate.common.exception.BadRequestException;
import com.flatmate.common.exception.NotFoundException;
import com.flatmate.interest.AccessGuard;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.EnumSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProfileService {

    private final ProfileRepository profileRepository;
    private final PreferenceRepository preferenceRepository;
    private final RequirementRepository requirementRepository;
    private final PhotoStorageService photoStorage;
    private final AiService aiService;
    private final AccessGuard accessGuard;

    @Transactional(readOnly = true)
    public MyProfileResponse getMine(Long userId) {
        return buildMine(profileRepository.findByUserId(userId).orElse(null));
    }

    @Transactional
    public MyProfileResponse saveProfile(Long userId, ProfileRequest request) {
        if (request.budgetMin() > request.budgetMax()) {
            throw new BadRequestException("Minimum budget cannot be higher than maximum budget");
        }
        Profile profile = profileRepository.findByUserId(userId).orElseGet(() -> {
            Profile created = new Profile();
            created.setUserId(userId);
            return created;
        });

        String bio = blankToNull(request.bio());
        if (bio != null && !bio.equals(profile.getBio()) && aiService.moderate(userId, bio).flagged()) {
            throw new BadRequestException("Your bio contains language that is not allowed. Please edit it.");
        }

        profile.setName(request.name().trim());
        profile.setAge(request.age());
        profile.setGender(request.gender());
        profile.setOccupation(request.occupation());
        profile.setBio(bio);
        profile.setCity(request.city().trim());
        profile.setLocality(request.locality().trim());
        profile.setLatitude(request.latitude());
        profile.setLongitude(request.longitude());
        profile.setBudgetMin(request.budgetMin());
        profile.setBudgetMax(request.budgetMax());
        profile.setMoveInDate(request.moveInDate());
        profile.setLookingFor(request.lookingFor());
        profileRepository.save(profile);
        log.info("Profile saved for user id={}", userId);
        return buildMine(profile);
    }

    @Transactional
    public MyProfileResponse savePreferences(Long userId, PreferenceDto dto) {
        Profile profile = requireProfile(userId);
        Preference preference = preferenceRepository.findByProfileId(profile.getId()).orElseGet(() -> {
            Preference created = new Preference();
            created.setProfileId(profile.getId());
            return created;
        });
        preference.setSmoking(dto.smoking());
        preference.setDrinking(dto.drinking());
        preference.setFood(dto.food());
        preference.setSleepSchedule(dto.sleepSchedule());
        preference.setCleanliness(dto.cleanliness());
        preference.setGuestsAllowed(dto.guestsAllowed());
        preference.setPets(dto.pets());
        preference.setNoiseTolerance(dto.noiseTolerance());
        preference.setGenderPreference(dto.genderPreference());
        preference.setWorkFromHome(dto.workFromHome());
        preferenceRepository.save(preference);
        return buildMine(profile);
    }

    @Transactional
    public MyProfileResponse saveRequirements(Long userId, RequirementsRequest request) {
        Profile profile = requireProfile(userId);
        Set<RequirementCategory> seen = EnumSet.noneOf(RequirementCategory.class);
        List<Requirement> entities = new ArrayList<>();
        for (RequirementDto dto : request.requirements()) {
            if (!seen.add(dto.category())) {
                throw new BadRequestException("Duplicate requirement for " + dto.category());
            }
            entities.add(toEntity(profile.getId(), dto));
        }
        requirementRepository.deleteAllByProfileId(profile.getId());
        requirementRepository.saveAll(entities);
        return buildMine(profile);
    }

    @Transactional
    public MyProfileResponse uploadPhoto(Long userId, MultipartFile file) {
        Profile profile = requireProfile(userId);
        String newPhoto = photoStorage.store(file);
        String oldPhoto = profile.getPhotoPath();
        profile.setPhotoPath(newPhoto);
        profileRepository.save(profile);
        photoStorage.delete(oldPhoto);
        return buildMine(profile);
    }

    @Transactional(readOnly = true)
    public ProfileResponse getPublic(Long viewerId, Long targetUserId) {
        if (viewerId.equals(targetUserId)) {
            Profile own = requireProfile(viewerId);
            return ProfileMapper.toResponse(own, findPreference(own), true);
        }
        accessGuard.requireInteractable(viewerId, targetUserId);
        Profile profile = profileRepository.findByUserId(targetUserId)
                .filter(Profile::basicsComplete)
                .orElseThrow(() -> new NotFoundException("Profile not found"));
        return ProfileMapper.toResponse(profile, findPreference(profile), false);
    }

    private MyProfileResponse buildMine(Profile profile) {
        if (profile == null) {
            return new MyProfileResponse(null, List.of(), false);
        }
        Preference preference = findPreference(profile);
        List<RequirementDto> requirements = requirementRepository.findByProfileId(profile.getId()).stream()
                .map(ProfileMapper::toDto)
                .toList();
        boolean complete = profile.basicsComplete() && preference != null;
        return new MyProfileResponse(ProfileMapper.toResponse(profile, preference, true), requirements, complete);
    }

    private Preference findPreference(Profile profile) {
        return preferenceRepository.findByProfileId(profile.getId()).orElse(null);
    }

    private Profile requireProfile(Long userId) {
        return profileRepository.findByUserId(userId)
                .orElseThrow(() -> new BadRequestException("Please save your basic profile details first"));
    }

    private Requirement toEntity(Long profileId, RequirementDto dto) {
        String value = dto.value() == null ? null : dto.value().trim();
        Requirement requirement = new Requirement();
        requirement.setProfileId(profileId);
        requirement.setCategory(dto.category());
        requirement.setImportance(dto.importance());

        switch (dto.category()) {
            case AGE -> {
                if (dto.ageMin() == null || dto.ageMax() == null || dto.ageMin() > dto.ageMax()) {
                    throw new BadRequestException("AGE requirement needs a valid minimum and maximum age");
                }
                requirement.setAgeMin(dto.ageMin());
                requirement.setAgeMax(dto.ageMax());
            }
            case LOCATION -> {
                if (dto.radiusKm() == null) {
                    throw new BadRequestException("LOCATION requirement needs a radius in km");
                }
                requirement.setRadiusKm(dto.radiusKm());
            }
            case BUDGET -> {
                // Uses the profile's own budget range; only the importance is stored.
            }
            case GENDER -> requirement.setValue(oneOf(dto, value, "MALE", "FEMALE", "ANY"));
            case FOOD -> requirement.setValue(oneOf(dto, value, "VEG", "NON_VEG", "EGG"));
            case SLEEP -> requirement.setValue(oneOf(dto, value, "EARLY_BIRD", "NIGHT_OWL"));
            case CLEANLINESS, NOISE -> requirement.setValue(oneOf(dto, value, "1", "2", "3", "4", "5"));
            case SMOKING, DRINKING, GUESTS, PETS, WFH -> requirement.setValue(oneOf(dto, value, "true", "false"));
        }
        return requirement;
    }

    private static String oneOf(RequirementDto dto, String value, String... allowed) {
        if (value != null) {
            String normalized = value.toUpperCase(Locale.ROOT);
            for (String candidate : allowed) {
                if (candidate.toUpperCase(Locale.ROOT).equals(normalized)) {
                    return candidate;
                }
            }
        }
        throw new BadRequestException("Invalid value for " + dto.category() + " requirement");
    }

    private static String blankToNull(String text) {
        return text == null || text.isBlank() ? null : text.trim();
    }
}
