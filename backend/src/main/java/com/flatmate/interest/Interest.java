package com.flatmate.interest;

import com.flatmate.common.AuditedEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@Entity
@Table(name = "interests")
public class Interest extends AuditedEntity {

    @Column(name = "sender_id", nullable = false, updatable = false)
    private Long senderId;

    @Column(name = "receiver_id", nullable = false, updatable = false)
    private Long receiverId;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private InterestStatus status = InterestStatus.PENDING;

    @Column(name = "responded_at")
    private Instant respondedAt;

    public boolean involves(Long userId) {
        return senderId.equals(userId) || receiverId.equals(userId);
    }

    public Long otherParty(Long userId) {
        return senderId.equals(userId) ? receiverId : senderId;
    }
}
