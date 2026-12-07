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

import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "profiles")
public class Profile extends AuditedEntity {

    @Column(name = "user_id", nullable = false, unique = true, updatable = false)
    private Long userId;

    @Column(nullable = false, length = 100)
    private String name;

    private Integer age;

    @Enumerated(EnumType.STRING)
    @Column(length = 10)
    private Gender gender;

    @Enumerated(EnumType.STRING)
    @Column(length = 10)
    private Occupation occupation;

    @Column(length = 1000)
    private String bio;

    @Column(name = "photo_path", length = 255)
    private String photoPath;

    @Column(length = 100)
    private String city;

    @Column(length = 150)
    private String locality;

    private Double latitude;

    private Double longitude;

    @Column(name = "budget_min")
    private Integer budgetMin;

    @Column(name = "budget_max")
    private Integer budgetMax;

    @Column(name = "move_in_date")
    private LocalDate moveInDate;

    @Enumerated(EnumType.STRING)
    @Column(name = "looking_for", length = 10)
    private LookingFor lookingFor;

    public boolean basicsComplete() {
        return name != null && age != null && gender != null && occupation != null
                && city != null && latitude != null && longitude != null
                && budgetMin != null && budgetMax != null && moveInDate != null && lookingFor != null;
    }
}
