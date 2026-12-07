package com.flatmate.ai;

/**
 * The only seam to an LLM provider. Implement this interface to swap providers; {@link AiService} knows
 * nothing about HTTP, models or API keys.
 */
public interface AiClient {

    /** False when the provider is not configured (for example, no API key), so callers can skip it cheaply. */
    boolean isAvailable();

    /**
     * Sends one prompt and returns the model's text reply.
     *
     * @throws AiUnavailableException on timeout, network error, rejected request or empty reply
     */
    String complete(String systemPrompt, String userPrompt);
}
