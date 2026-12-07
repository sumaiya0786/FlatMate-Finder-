
package com.flatmate.auth;

import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class OAuthLoginTicketService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final long TICKET_VALIDITY_SECONDS = 120;

    private final ConcurrentHashMap<String, Ticket> tickets = new ConcurrentHashMap<>();

    public String create(AuthResponse authResponse) {
        cleanupExpired();

        byte[] bytes = new byte[32];
        RANDOM.nextBytes(bytes);

        String code = Base64.getUrlEncoder()
                .withoutPadding()
                .encodeToString(bytes);

        tickets.put(code, new Ticket(
                authResponse,
                Instant.now().plusSeconds(TICKET_VALIDITY_SECONDS)
        ));

        return code;
    }

    public AuthResponse consume(String code) {
        if (code == null || code.isBlank()) {
            return null;
        }

        Ticket ticket = tickets.remove(code);

        if (ticket == null || ticket.expiresAt().isBefore(Instant.now())) {
            return null;
        }

        return ticket.authResponse();
    }

    private void cleanupExpired() {
        Instant now = Instant.now();

        tickets.entrySet().removeIf(entry ->
                entry.getValue().expiresAt().isBefore(now)
        );
    }

    private record Ticket(AuthResponse authResponse, Instant expiresAt) {
    }
}
