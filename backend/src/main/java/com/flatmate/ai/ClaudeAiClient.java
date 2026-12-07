
package com.flatmate.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

/** Gemini API implementation of AiClient. */
@Slf4j
@Component
public class ClaudeAiClient implements AiClient {

    private final AiProperties props;
    private final ObjectMapper objectMapper;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(5))
            .build();

    public ClaudeAiClient(AiProperties props, ObjectMapper objectMapper) {
        this.props = props;
        this.objectMapper = objectMapper;
    }

    @Override
    public boolean isAvailable() {
        return props.apiKey() != null && !props.apiKey().isBlank();
    }

    @Override
    public String complete(String systemPrompt, String userPrompt) {
        if (!isAvailable()) {
            throw new AiUnavailableException("Gemini API key is not configured");
        }

        try {
            String url = props.baseUrl() + "/" + props.model() + ":generateContent";

            HttpRequest request = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(props.timeoutSeconds()))
                    .header("x-goog-api-key", props.apiKey())
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(
                            buildBody(systemPrompt, userPrompt)))
                    .build();

            HttpResponse<String> response = httpClient.send(
                    request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                log.warn("Gemini API returned HTTP {}", response.statusCode());
                throw new AiUnavailableException(
                        "Gemini API returned HTTP " + response.statusCode());
            }

            return extractText(response.body());

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new AiUnavailableException("Gemini request interrupted", e);
        } catch (IOException e) {
            throw new AiUnavailableException(
                    "Gemini request failed: " + e.getClass().getSimpleName(), e);
        }
    }

    private String buildBody(String systemPrompt, String userPrompt)
            throws IOException {

        ObjectNode body = objectMapper.createObjectNode();

        ObjectNode system = body.putObject("systemInstruction");
        system.putArray("parts")
                .addObject()
                .put("text", systemPrompt);

        ArrayNode contents = body.putArray("contents");
        contents.addObject()
                .putArray("parts")
                .addObject()
                .put("text", userPrompt);

        body.putObject("generationConfig")
                .put("maxOutputTokens", props.maxTokens());

        return objectMapper.writeValueAsString(body);
    }

    private String extractText(String responseBody) throws IOException {
        JsonNode root = objectMapper.readTree(responseBody);
        StringBuilder result = new StringBuilder();

        for (JsonNode part : root.path("candidates")
                .path(0).path("content").path("parts")) {
            if (part.hasNonNull("text")) {
                result.append(part.path("text").asText());
            }
        }

        String text = result.toString().trim();

        if (text.isEmpty()) {
            throw new AiUnavailableException("Gemini returned an empty reply");
        }

        return text;
    }
}
