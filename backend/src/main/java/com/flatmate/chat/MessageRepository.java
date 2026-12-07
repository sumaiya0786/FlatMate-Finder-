package com.flatmate.chat;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Long> {

    /** Newest first when the pageable sorts by id descending; used for the initial load. */
    List<Message> findByInterestId(Long interestId, Pageable pageable);

    List<Message> findByInterestIdAndIdGreaterThanOrderByIdAsc(Long interestId, Long afterId, Pageable pageable);

    @Modifying
    @Query("update Message m set m.readAt = :now "
            + "where m.interestId = :interestId and m.senderId <> :readerId and m.readAt is null")
    void markRead(@Param("interestId") Long interestId, @Param("readerId") Long readerId, @Param("now") Instant now);

    long countByFlaggedTrue();
}
