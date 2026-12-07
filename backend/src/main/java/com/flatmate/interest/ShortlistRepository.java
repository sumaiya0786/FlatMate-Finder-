package com.flatmate.interest;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ShortlistRepository extends JpaRepository<Shortlist, Long> {

    boolean existsByUserIdAndSavedUserId(Long userId, Long savedUserId);

    List<Shortlist> findByUserIdOrderByCreatedAtDesc(Long userId);

    @Query("select s.savedUserId from Shortlist s where s.userId = :userId")
    List<Long> findSavedUserIds(@Param("userId") Long userId);

    @Modifying
    @Query("delete from Shortlist s where s.userId = :userId and s.savedUserId = :savedUserId")
    void deleteEntry(@Param("userId") Long userId, @Param("savedUserId") Long savedUserId);

    @Modifying
    @Query("delete from Shortlist s where (s.userId = :a and s.savedUserId = :b) or (s.userId = :b and s.savedUserId = :a)")
    void deleteBetween(@Param("a") Long a, @Param("b") Long b);
}
