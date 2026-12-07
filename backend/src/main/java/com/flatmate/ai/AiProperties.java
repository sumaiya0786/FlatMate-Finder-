package com.flatmate.ai;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.ai")
public record AiProperties(
        String apiKey,
        String model,
        String baseUrl,
        int timeoutSeconds,
        int maxTokens,
        int explanationCacheMinutes,
        RateLimit rateLimit) {

    public record RateLimit(int requests, int windowSeconds) {
    }
}
