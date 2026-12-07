package com.flatmate.chat;

import java.time.Instant;

/**
 * A chat message. A flagged message is shown in full to its sender, so they know it was caught, and
 * replaced by a placeholder for the recipient.
 */
public record MessageResponse(Long id, Long senderId, boolean mine, String content, boolean flagged,
                              Instant createdAt, Instant readAt) {
}
