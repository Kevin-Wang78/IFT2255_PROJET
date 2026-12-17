package org.udem.ift2255.service;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.net.http.*;
import java.time.Duration;
import tools.jackson.databind.*;
import org.udem.ift2255.config.ConfigLoader;

public class PlanifiumClient {
    private final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(8)).build();
    private final ObjectMapper mapper = new ObjectMapper();
    public static String encode(String value) { return URLEncoder.encode(value, StandardCharsets.UTF_8); }
    public JsonNode get(String path) { return request(path, null); }
    public JsonNode post(String path, Object body) { return request(path, body); }
    private JsonNode request(String path, Object body) {
        try {
            var builder = HttpRequest.newBuilder(URI.create(ConfigLoader.API_URL + path)).timeout(Duration.ofSeconds(20));
            if (body != null) builder.header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(mapper.writeValueAsString(body)));
            var response = client.send(builder.build(), HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 404 && path.startsWith("/courses/"))
                throw new PlanificationException(404, "Cours introuvable dans Planifium.");
            if (response.statusCode() != 200) throw new PlanificationException(503, "Planifium n'a pas pu traiter la demande (HTTP " + response.statusCode() + "). Réessayez.");
            return mapper.readTree(response.body());
        } catch (PlanificationException e) { throw e; }
        catch (InterruptedException e) { Thread.currentThread().interrupt(); throw new PlanificationException(503, "Requête Planifium interrompue."); }
        catch (Exception e) { throw new PlanificationException(503, "Planifium est indisponible. Réessayez plus tard."); }
    }
}
