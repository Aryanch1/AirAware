package com.aryanmouli.airaware;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;

/** Copyright (c) 2026 Aryanmouli Cherupalli. MIT License. */
class CoachControllerTest {

    private final CoachController controller = new CoachController(new GeminiCoach(""));

    private CoachController.CoachRequest req(String kind) {
        return new CoachController.CoachRequest(
                kind, "Classroom 4", "classroom", 45, 28, 3, "closed", "none", "stuffy", 90, "");
    }

    @Test
    void demoFallbackWithoutKey() {
        var res = controller.coach(req("plan"));
        assertEquals(HttpStatus.OK, res.getStatusCode());
        assertEquals("demo", res.getBody().source());
        assertTrue(res.getBody().message().contains("Classroom 4"));
        assertTrue(res.getBody().message().contains("not medical advice"));
    }

    @Test
    void messageDraftAsksForFreshAir() {
        var res = controller.coach(req("message"));
        assertTrue(res.getBody().message().contains("fresh air reset"));
    }

    @Test
    void checklistMentionsFan() {
        var res = controller.coach(req("checklist"));
        assertTrue(res.getBody().message().contains("fan"));
    }

    @Test
    void invalidKindRejected() {
        var res = controller.coach(req("bogus"));
        assertEquals(HttpStatus.BAD_REQUEST, res.getStatusCode());
    }

    @Test
    void healthReportsDemoWithoutKey() {
        assertEquals("demo", controller.health().get("coach"));
        assertEquals("ok", controller.health().get("status"));
        assertEquals("AirAware", controller.health().get("app"));
    }

    @Test
    void promptCarriesDisclaimerAndRoom() {
        String p = new GeminiCoach("").prompt("plan", req("plan"));
        assertTrue(p.contains("not a medical device"));
        assertTrue(p.contains("Classroom 4"));
        assertTrue(p.contains("no medical claims"));
    }
}
