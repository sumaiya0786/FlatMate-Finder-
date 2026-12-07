package com.flatmate.interest;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface InterestRepository extends JpaRepository<Interest, Long> {

    Optional<Interest> findBySenderIdAndReceiverId(Long senderId, Long receiverId);

    List<Interest> findBySenderIdOrderByCreatedAtDesc(Long senderId);

    List<Interest> findByReceiverIdOrderByCreatedAtDesc(Long receiverId);

    @Query("select i from Interest i where i.status = :status and (i.senderId = :userId or i.receiverId = :userId) "
            + "order by i.respondedAt desc")
    List<Interest> findByStatusInvolving(@Param("userId") Long userId, @Param("status") InterestStatus status);

    @Query("select i from Interest i where i.senderId = :userId or i.receiverId = :userId")
    List<Interest> findAllInvolving(@Param("userId") Long userId);

    long countByStatus(InterestStatus status);
}
