package com.flatmate.ai;

import com.flatmate.common.exception.TooManyRequestsException;
import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;

/** Fixed-window, in-memory limit on AI calls per user. Counters expire on their own. */
@Component
public class AiRateLimiter {

    private final Cache<Long, AtomicInteger> windows;
    private final int limit;

    public AiRateLimiter(AiProperties props) {
        this.limit = props.rateLimit().requests();
        this.windows = Caffeine.newBuilder()
                .expireAfterWrite(Duration.ofSeconds(props.rateLimit().windowSeconds()))
                .maximumSize(100_000)
                .build();
    }

    public boolean tryAcquire(Long userId) {
        return windows.get(userId, id -> new AtomicInteger()).incrementAndGet() <= limit;
    }

    public void acquire(Long userId) {
        if (!tryAcquire(userId)) {
            throw new TooManyRequestsException("You are using AI features too quickly. Please wait a minute and try again.");
        }
    }
}
