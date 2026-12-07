package com.flatmate.profile;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PreferenceRepository extends JpaRepository<Preference, Long> {

    Optional<Preference> findByProfileId(Long profileId);

    List<Preference> findByProfileIdIn(Collection<Long> profileIds);
}
