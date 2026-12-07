package com.flatmate.profile;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;

public interface RequirementRepository extends JpaRepository<Requirement, Long> {

    List<Requirement> findByProfileId(Long profileId);

    List<Requirement> findByProfileIdIn(Collection<Long> profileIds);

    /** Bulk delete runs immediately, so re-inserting the same category does not hit the unique key. */
    @Modifying
    @Query("delete from Requirement r where r.profileId = :profileId")
    void deleteAllByProfileId(@Param("profileId") Long profileId);
}
