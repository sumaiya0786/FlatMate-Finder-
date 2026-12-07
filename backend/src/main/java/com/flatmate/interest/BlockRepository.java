package com.flatmate.interest;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface BlockRepository extends JpaRepository<Block, Long> {

    boolean existsByBlockerIdAndBlockedId(Long blockerId, Long blockedId);

    List<Block> findByBlockerIdOrderByCreatedAtDesc(Long blockerId);

    @Query("select count(b) > 0 from Block b "
            + "where (b.blockerId = :a and b.blockedId = :b) or (b.blockerId = :b and b.blockedId = :a)")
    boolean existsBetween(@Param("a") Long a, @Param("b") Long b);

    /** Ids of everyone the user has blocked or who has blocked the user. */
    @Query("select case when b.blockerId = :userId then b.blockedId else b.blockerId end from Block b "
            + "where b.blockerId = :userId or b.blockedId = :userId")
    List<Long> findBlockedEitherWay(@Param("userId") Long userId);

    @Modifying
    @Query("delete from Block b where b.blockerId = :blockerId and b.blockedId = :blockedId")
    void deleteEntry(@Param("blockerId") Long blockerId, @Param("blockedId") Long blockedId);
}
