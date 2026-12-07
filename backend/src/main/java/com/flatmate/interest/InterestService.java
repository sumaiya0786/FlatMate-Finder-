package com.flatmate.interest;

import com.flatmate.common.exception.BadRequestException;
import com.flatmate.common.exception.ConflictException;
import com.flatmate.common.exception.ForbiddenException;
import com.flatmate.common.exception.NotFoundException;
import com.flatmate.profile.Profile;
import com.flatmate.profile.ProfileMapper;
import com.flatmate.profile.ProfileRepository;
import com.flatmate.profile.ProfileSummary;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class InterestService {

    private final InterestRepository interestRepository;
    private final ShortlistRepository shortlistRepository;
    private final ProfileRepository profileRepository;
    private final BlockRepository blockRepository;
    private final AccessGuard accessGuard;

    @Transactional
    public InterestResponse send(Long senderId, Long receiverId) {
        accessGuard.requireInteractable(senderId, receiverId);
        requireCompleteProfile(senderId, "Complete your profile before sending interests");
        Profile receiver = requireCompleteProfile(receiverId, null);

        Interest reverse = interestRepository.findBySenderIdAndReceiverId(receiverId, senderId).orElse(null);
        if (reverse != null) {
            if (reverse.getStatus() != InterestStatus.PENDING) {
                throw new ConflictException("An interest between you two has already been answered");
            }
            // They already asked for you: sending interest back completes the connection.
            return toResponse(senderId, accept(reverse), ProfileMapper.toSummary(receiver));
        }
        if (interestRepository.findBySenderIdAndReceiverId(senderId, receiverId).isPresent()) {
            throw new ConflictException("You have already sent an interest to this user");
        }

        Interest interest = new Interest();
        interest.setSenderId(senderId);
        interest.setReceiverId(receiverId);
        interestRepository.save(interest);
        log.info("Interest sent from user id={} to user id={}", senderId, receiverId);
        return toResponse(senderId, interest, ProfileMapper.toSummary(receiver));
    }

    @Transactional
    public InterestResponse respond(Long userId, Long interestId, boolean accept) {
        Interest interest = interestRepository.findById(interestId)
                .filter(i -> i.involves(userId))
                .orElseThrow(() -> new NotFoundException("Interest not found"));
        if (!interest.getReceiverId().equals(userId)) {
            throw new ForbiddenException("Only the person who received the interest can respond to it");
        }
        if (interest.getStatus() != InterestStatus.PENDING) {
            throw new ConflictException("This interest has already been answered");
        }
        accessGuard.requireInteractable(userId, interest.getSenderId());

        if (accept) {
            accept(interest);
        } else {
            interest.setStatus(InterestStatus.REJECTED);
            interest.setRespondedAt(Instant.now());
        }
        Profile sender = profileRepository.findByUserId(interest.getSenderId())
                .orElseThrow(() -> new NotFoundException("Profile not found"));
        return toResponse(userId, interest, ProfileMapper.toSummary(sender));
    }

    @Transactional(readOnly = true)
    public List<InterestResponse> sent(Long userId) {
        return toResponses(userId, interestRepository.findBySenderIdOrderByCreatedAtDesc(userId));
    }

    @Transactional(readOnly = true)
    public List<InterestResponse> received(Long userId) {
        return toResponses(userId, interestRepository.findByReceiverIdOrderByCreatedAtDesc(userId));
    }

    /** Accepted interests in either direction: the people this user is allowed to chat with. */
    @Transactional(readOnly = true)
    public List<InterestResponse> connections(Long userId) {
        return toResponses(userId, interestRepository.findByStatusInvolving(userId, InterestStatus.ACCEPTED));
    }

    @Transactional
    public void addToShortlist(Long userId, Long targetId) {
        accessGuard.requireInteractable(userId, targetId);
        requireCompleteProfile(targetId, null);
        if (!shortlistRepository.existsByUserIdAndSavedUserId(userId, targetId)) {
            Shortlist entry = new Shortlist();
            entry.setUserId(userId);
            entry.setSavedUserId(targetId);
            shortlistRepository.save(entry);
        }
    }

    @Transactional
    public void removeFromShortlist(Long userId, Long targetId) {
        shortlistRepository.deleteEntry(userId, targetId);
    }

    @Transactional(readOnly = true)
    public List<ProfileSummary> shortlist(Long userId) {
        List<Long> savedIds = shortlistRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(Shortlist::getSavedUserId)
                .toList();
        Map<Long, ProfileSummary> profiles = summariesByUserId(savedIds);
        Set<Long> blocked = new HashSet<>(blockRepository.findBlockedEitherWay(userId));
        return savedIds.stream()
                .filter(id -> !blocked.contains(id) && profiles.containsKey(id))
                .map(profiles::get)
                .toList();
    }

    private Interest accept(Interest interest) {
        interest.setStatus(InterestStatus.ACCEPTED);
        interest.setRespondedAt(Instant.now());
        return interest;
    }

    /** A missing profile is the caller's problem when {@code message} is given, otherwise the user "does not exist". */
    private Profile requireCompleteProfile(Long userId, String message) {
        Profile profile = profileRepository.findByUserId(userId).filter(Profile::basicsComplete).orElse(null);
        if (profile == null) {
            throw message == null ? new NotFoundException("User not found") : new BadRequestException(message);
        }
        return profile;
    }

    private List<InterestResponse> toResponses(Long userId, List<Interest> interests) {
        if (interests.isEmpty()) {
            return List.of();
        }
        List<Long> otherIds = interests.stream().map(i -> i.otherParty(userId)).toList();
        Map<Long, ProfileSummary> profiles = summariesByUserId(otherIds);
        Set<Long> blocked = new HashSet<>(blockRepository.findBlockedEitherWay(userId));
        return interests.stream()
                .filter(i -> {
                    Long other = i.otherParty(userId);
                    return !blocked.contains(other) && profiles.containsKey(other);
                })
                .map(i -> toResponse(userId, i, profiles.get(i.otherParty(userId))))
                .toList();
    }

    private Map<Long, ProfileSummary> summariesByUserId(List<Long> userIds) {
        return profileRepository.findByUserIdIn(userIds).stream()
                .collect(Collectors.toMap(Profile::getUserId, ProfileMapper::toSummary, (a, b) -> a,
                        LinkedHashMap::new));
    }

    private static InterestResponse toResponse(Long userId, Interest interest, ProfileSummary other) {
        InterestResponse.Direction direction = interest.getSenderId().equals(userId)
                ? InterestResponse.Direction.SENT
                : InterestResponse.Direction.RECEIVED;
        return new InterestResponse(interest.getId(), interest.getStatus(), direction, interest.getCreatedAt(),
                interest.getRespondedAt(), other);
    }
}
