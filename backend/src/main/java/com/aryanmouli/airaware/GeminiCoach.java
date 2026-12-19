package com.aryanmouli.airaware;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

/**
 * Gemini caller for the AirAware coach. The key comes only from the
 * GEMINI_API_KEY environment variable and never leaves the server.
 * Without a key, or on any upstream failure, a labelled demo answer
 * is returned so the app always works.
 * Copyright (c) 2026 Aryanmouli Cherupalli. MIT License.
 */
@Service
public class GeminiCoach {

    static final String MODEL = "gemini-3.5-flash-lite";
    static final String BASE = "https://generativelanguage.googleapis.com/v1beta/openai/";
    static final String DISCLAIMER =
            "General guidance only. AirAware is not a medical device and not medical advice, "
            + "and its figures are estimates, not measurements. A real CO2 monitor beats an estimate.";

    private final String apiKey;
    private final ObjectMapper mapper = new ObjectMapper();
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();

    public GeminiCoach() {
        String k = System.getenv("GEMINI_API_KEY");
        this.apiKey = k == null ? "" : k.trim();
    }

    GeminiCoach(String apiKey) {
        this.apiKey = apiKey == null ? "" : apiKey.trim();
    }

    public boolean live() {
        return !apiKey.isEmpty();
    }

    public CoachController.CoachResponse answer(String kind, CoachController.CoachRequest req) {
        if (live()) {
            try {
                String text = callGemini(kind, req);
                if (text != null && !text.isBlank()) {
                    return new CoachController.CoachResponse(text.trim(), List.of(DISCLAIMER), "live");
                }
            } catch (Exception ignored) {
                // Fall through to the labelled demo answer.
            }
        }
        return demo(kind, req);
    }

    String roomSummary(CoachController.CoachRequest req) {
        String name = req.roomName() == null || req.roomName().isBlank() ? "the room" : req.roomName().trim();
        return name
                + " (" + orDefault(req.roomType(), "room") + ", about " + orDefault(req.sizeSqm(), 20)
                + " square metres, " + orDefault(req.people(), 2) + " people, "
                + orDefault(req.windows(), 1) + " windows, ventilation " + orDefault(req.ventilation(), "closed")
                + ", activity " + orDefault(req.activity(), "none")
                + ", air feels " + orDefault(req.feel(), "fine")
                + ", occupied " + orDefault(req.occupiedMin(), 60) + " minutes)";
    }

    private static String orDefault(String v, String fallback) {
        return v == null || v.isBlank() ? fallback : v.trim();
    }

    private static int orDefault(Integer v, int fallback) {
        return v == null ? fallback : v;
    }

    String prompt(String kind, CoachController.CoachRequest req) {
        String task = switch (kind) {
            case "message" -> "Draft a friendly short message asking everyone in the room for a fresh air reset: windows open, a two minute break, and thanks.";
            case "checklist" -> "Write a short room checklist for fresher air in this room, one item per line, practical and cheap.";
            default -> "Explain in plain words how fresh this room air likely is and give a simple action plan: open window minutes, fan moves, breaks, and what to change first.";
        };
        String note = req.note() == null ? "" : req.note().trim();
        return "You are the AirAware indoor air and ventilation coach for homes, classrooms and small offices. " + task
                + " Room: " + roomSummary(req) + ". Details: " + (note.isBlank() ? "none given" : note)
                + " Keep it under 180 words, calm and practical. Make no medical claims and never present estimates as measurements. End with: " + DISCLAIMER;
    }

    private String callGemini(String kind, CoachController.CoachRequest req) throws Exception {
        Map<String, Object> body = Map.of(
                "model", MODEL,
                "messages", List.of(Map.of("role", "user", "content", prompt(kind, req))));
        HttpRequest httpReq = HttpRequest.newBuilder()
                .uri(URI.create(BASE + "chat/completions"))
                .timeout(Duration.ofSeconds(30))
                .header("Content-Type", "application/json")
                .header("Authorization", "Bearer " + apiKey)
                .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(body)))
                .build();
        HttpResponse<String> res = http.send(httpReq, HttpResponse.BodyHandlers.ofString());
        if (res.statusCode() < 200 || res.statusCode() >= 300) return null;
        JsonNode root = mapper.readTree(res.body());
        JsonNode content = root.path("choices").path(0).path("message").path("content");
        return content.isTextual() ? content.asText() : null;
    }

    CoachController.CoachResponse demo(String kind, CoachController.CoachRequest req) {
        String room = roomSummary(req);
        String note = req.note() == null ? "" : req.note().trim();
        String detail = note.isBlank() ? "" : " Details noted: " + note;
        String message = switch (kind) {
            case "message" -> "Hi everyone, quick fresh air reset for " + room
                    + ". Let us open the windows wide for 15 minutes and take a two minute break."
                    + detail + " We will all think better after it. Thank you.";
            case "checklist" -> "Room checklist for " + room
                    + ": windows open wide for a short burst, fan blowing out of a window, "
                    + "door open for a cross breeze, fresh air break every hour, bins emptied."
                    + detail + " " + DISCLAIMER;
            default -> "For " + room + ": open windows wide for about 15 minutes, point a fan out of a window, "
                    + "and take a two minute fresh air break every 40 to 60 minutes."
                    + detail + " " + DISCLAIMER;
        };
        return new CoachController.CoachResponse(message, List.of(DISCLAIMER), "demo");
    }
}
