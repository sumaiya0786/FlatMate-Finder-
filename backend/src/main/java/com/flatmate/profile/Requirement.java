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

/**
 * One thing the owner wants in a flatmate. The meaning of {@code value} depends on the category:
 * booleans are "true"/"false", FOOD/SLEEP/GENDER use the enum names, CLEANLINESS/NOISE use 1-5.
 * AGE uses ageMin/ageMax, LOCATION uses radiusKm and BUDGET only carries its importance.
 */
@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "requirements")
public class Requirement extends AuditedEntity {

    @Column(name = "profile_id", nullable = false, updatable = false)
    private Long profileId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private RequirementCategory category;

    @Column(length = 30)
    private String value;

    @Column(name = "age_min")
    private Integer ageMin;

    @Column(name = "age_max")
    private Integer ageMax;

    @Column(name = "radius_km")
    private Double radiusKm;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 15)
    private Importance importance;
}
