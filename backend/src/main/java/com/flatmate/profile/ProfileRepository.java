package com.flatmate.profile;

import com.flatmate.auth.UserStatus;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ProfileRepository extends JpaRepository<Profile, Long> {

    Optional<Profile> findByUserId(Long userId);

    List<Profile> findByUserIdIn(Collection<Long> userIds);

    /**
     * Candidate pool for matching: complete, active, not blocked in either direction, optionally
     * narrowed by city and budget overlap. Everything else is filtered in memory after scoring.
     */
    @Query("""
            select p from Profile p
            where p.userId <> :userId
              and p.age is not null and p.gender is not null
              and p.latitude is not null and p.longitude is not null
              and p.budgetMin is not null and p.budgetMax is not null
              and (:city is null or lower(p.city) = :city)
              and (:budgetMin is null or p.budgetMax >= :budgetMin)
              and (:budgetMax is null or p.budgetMin <= :budgetMax)
              and exists (select 1 from User u where u.id = p.userId and u.status = :status)
              and exists (select 1 from Preference pr where pr.profileId = p.id)
              and not exists (select 1 from Block b
                              where (b.blockerId = :userId and b.blockedId = p.userId)
                                 or (b.blockerId = p.userId and b.blockedId = :userId))
            """)
    List<Profile> findCandidates(@Param("userId") Long userId,
                                 @Param("city") String city,
                                 @Param("budgetMin") Integer budgetMin,
                                 @Param("budgetMax") Integer budgetMax,
                                 @Param("status") UserStatus status,
                                 Pageable pageable);

    @Query("""
            select avg(p.latitude) as lat, avg(p.longitude) as lng from Profile p
            where lower(p.locality) = :locality and lower(p.city) = :city and p.latitude is not null
            """)
    Coordinates findLocalityCenter(@Param("locality") String locality, @Param("city") String city);

    interface Coordinates {

        Double getLat();

        Double getLng();
    }
}
