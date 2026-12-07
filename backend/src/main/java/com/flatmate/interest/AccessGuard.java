package com.flatmate.interest;

import com.flatmate.auth.UserRepository;
import com.flatmate.auth.UserStatus;
import com.flatmate.common.exception.BadRequestException;
import com.flatmate.common.exception.NotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

/** Decides whether one user may see or interact with another. */
@Component
@RequiredArgsConstructor
public class AccessGuard {

    private final UserRepository userRepository;
    private final BlockRepository blockRepository;

    /**
     * The target must exist, be active and not be blocked in either direction. A blocked or blocking user
     * is reported as "not found" so that blocking does not reveal itself.
     */
    public void requireInteractable(Long viewerId, Long targetId) {
        if (viewerId.equals(targetId)) {
            throw new BadRequestException("You cannot do this with your own profile");
        }
        boolean active = userRepository.findById(targetId)
                .map(user -> user.getStatus() == UserStatus.ACTIVE)
                .orElse(false);
        if (!active || blockRepository.existsBetween(viewerId, targetId)) {
            throw new NotFoundException("User not found");
        }
    }
}
