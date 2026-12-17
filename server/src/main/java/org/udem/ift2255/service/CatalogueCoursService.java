package org.udem.ift2255.service;

import java.util.Map;
import tools.jackson.databind.JsonNode;

public class CatalogueCoursService {
    private final PlanifiumClient api;
    public CatalogueCoursService(PlanifiumClient api) { this.api = api; }

    public Map<String,Object> chercherCours(String code) {
        if (code == null || !code.matches("[A-Z]{3}[0-9]{4}[A-Z]?"))
            throw new PlanificationException(400, "Code de cours invalide.");
        JsonNode cours = api.get("/courses/" + code + "?include_schedule=false&response_level=full");
        if (!code.equals(cours.path("id").asString()) || !cours.path("credits").isNumber()
                || cours.path("name").asString().isBlank())
            throw new PlanificationException(503, "Réponse du catalogue incomplète.");
        return Map.of("code", code, "nom", cours.path("name").asString(), "credits", cours.path("credits").asDouble());
    }
}
