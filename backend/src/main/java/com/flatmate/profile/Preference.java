package com.flatmate.profile;

import com.flatmate.common.AuditedEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "preferences")
public class Preference extends AuditedEntity {

    @Column(name = "profile_id", nullable = false, unique = true, updatable = false)
    private Long profileId;

    @Column(nullable = false)
    private boolean smoking;

    @Column(nullable = false)
    private boolean drinking;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private FoodPreference food;

    @Enumerated(EnumType.STRING)
    @Column(name = "sleep_schedule", nullable = false, length = 12)
    private SleepSchedule sleepSchedule;

    @Column(nullable = false)
    private int cleanliness;

    @Column(name = "guests_allowed", nullable = false)
    private boolean guestsAllowed;

    @Column(nullable = false)
    private boolean pets;

    @Column(name = "noise_tolerance", nullable = false)
    private int noiseTolerance;

    @Enumerated(EnumType.STRING)
    @Column(name = "gender_preference", nullable = false, length = 10)
    private GenderPreference genderPreference = GenderPreference.ANY;

    @Column(name = "work_from_home", nullable = false)
    private boolean workFromHome;
}
