package com.aryanmouli.airaware;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

/**
 * POST /api/coach: plain words indoor air and ventilation coach.
 * Calls Gemini (gemini-3.5-flash-lite) server side when GEMINI_API_KEY
 * is set; otherwise returns a clearly labelled demo answer.
 * Copyright (c) 2026 Aryanmouli Cherupalli. MIT License.
 */
@RestController
@CrossOrigin(origins = "*")
public class CoachController {

    public record CoachRequest(
            @NotBlank @Size(max = 32) String kind,
            @Size(max = 80) String roomName,
            @Size(max = 32) String roomType,
            Integer sizeSqm,
            Integer people,
            Integer windows,
            @Size(max = 32) String ventilation,
            @Size(max = 32) String activity,
            @Size(max = 32) String feel,
            Integer occupiedMin,
            @Size(max = 2000) String note) {}

    public record CoachResponse(String message, List<String> tips, String source) {}

    private final GeminiCoach gemini;

    public CoachController(GeminiCoach gemini) {
        this.gemini = gemini;
    }

    @GetMapping("/api/health")
    public Map<String, String> health() {
        return Map.of("status", "ok", "app", "AirAware", "coach", gemini.live() ? "live" : "demo");
    }

    @PostMapping("/api/coach")
    public ResponseEntity<CoachResponse> coach(@Valid @RequestBody CoachRequest req) {
        String kind = req.kind() == null ? "plan" : req.kind().trim().toLowerCase();
        if (!kind.equals("plan") && !kind.equals("message") && !kind.equals("checklist")) {
            return ResponseEntity.badRequest()
                    .body(new CoachResponse("kind must be plan, message or checklist.", List.of(), "demo"));
        }
        return ResponseEntity.ok(gemini.answer(kind, req));
    }
}
