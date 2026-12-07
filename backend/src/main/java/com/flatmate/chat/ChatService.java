package com.flatmate.chat;

import com.flatmate.ai.AiService;
import com.flatmate.common.exception.ForbiddenException;
import com.flatmate.common.exception.NotFoundException;
import com.flatmate.interest.AccessGuard;
import com.flatmate.interest.Interest;
import com.flatmate.interest.InterestRepository;
import com.flatmate.interest.InterestStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/** Chat is only open between two users whose interest was accepted and who have not blocked each other. */
@Service
@RequiredArgsConstructor
public class ChatService {

    private static final int PAGE_SIZE = 100;
    static final String HIDDEN_TEXT = "This message was hidden because it may break our community guidelines.";

    private final MessageRepository messageRepository;
    private final InterestRepository interestRepository;
    private final AccessGuard accessGuard;
    private final AiService aiService;

    /**
     * Without {@code afterId} returns the latest messages; with it, only newer ones. Messages from the other
     * person are marked as read.
     */
    @Transactional
    public List<MessageResponse> list(Long userId, Long interestId, Long afterId) {
        requireChatAccess(userId, interestId);
        messageRepository.markRead(interestId, userId, Instant.now());

        List<Message> messages;
        if (afterId == null) {
            messages = new ArrayList<>(messageRepository.findByInterestId(
                    interestId, PageRequest.of(0, PAGE_SIZE, Sort.by(Sort.Direction.DESC, "id"))));
            Collections.reverse(messages);
        } else {
            messages = messageRepository.findByInterestIdAndIdGreaterThanOrderByIdAsc(
                    interestId, afterId, PageRequest.of(0, PAGE_SIZE));
        }
        return messages.stream().map(m -> toResponse(userId, m)).toList();
    }

    @Transactional
    public MessageResponse send(Long userId, Long interestId, String content) {
        requireChatAccess(userId, interestId);
        String text = content.trim();
        Message message = new Message();
        message.setInterestId(interestId);
        message.setSenderId(userId);
        message.setContent(text);
        message.setFlagged(aiService.moderate(userId, text).flagged());
        messageRepository.save(message);
        return toResponse(userId, message);
    }

    private void requireChatAccess(Long userId, Long interestId) {
        Interest interest = interestRepository.findById(interestId)
                .filter(i -> i.involves(userId))
                .orElseThrow(() -> new NotFoundException("Conversation not found"));
        if (interest.getStatus() != InterestStatus.ACCEPTED) {
            throw new ForbiddenException("Chat opens once both of you have accepted the interest");
        }
        accessGuard.requireInteractable(userId, interest.otherParty(userId));
    }

    private static MessageResponse toResponse(Long userId, Message m) {
        boolean mine = m.getSenderId().equals(userId);
        String content = m.isFlagged() && !mine ? HIDDEN_TEXT : m.getContent();
        return new MessageResponse(m.getId(), m.getSenderId(), mine, content, m.isFlagged(), m.getCreatedAt(),
                m.getReadAt());
    }
}
