package org.udem.ift2255;
import io.github.cdimascio.dotenv.Dotenv;
import org.jdbi.v3.core.Jdbi;
import org.udem.ift2255.config.ConfigLoader;
import org.udem.ift2255.controller.CommentaireController;
import org.udem.ift2255.controller.CatalogueCoursController;
import org.udem.ift2255.service.CatalogueCoursService;
import org.udem.ift2255.controller.PlanificationController;
import org.udem.ift2255.controller.SearchController;
import org.udem.ift2255.controller.UtilisateurController;

import com.fasterxml.jackson.annotation.JsonInclude;

import io.javalin.Javalin;
import static io.javalin.apibuilder.ApiBuilder.get;
import static io.javalin.apibuilder.ApiBuilder.delete;
import static io.javalin.apibuilder.ApiBuilder.path;
import static io.javalin.apibuilder.ApiBuilder.post;
import static org.udem.ift2255.config.SchemaConfig.initSchema;

import io.javalin.json.JavalinJackson3;
import org.udem.ift2255.repository.CommentaireRepository;
import org.udem.ift2255.repository.CoursEvalueRepository;
import org.udem.ift2255.service.CommentaireService;
import org.udem.ift2255.service.PlanificationService;
import org.udem.ift2255.service.PlanifiumClient;

// Pour faire run le backend, juste faire run le Main dans Main.java
public class Main {
    static void main() {

        Dotenv dotenv = Dotenv.configure().ignoreIfMissing().load();
        String dataPath = dotenv.get("DATA_PATH");
        if (dataPath == null || dataPath.isEmpty()) {
            throw new RuntimeException("DATA_PATH is not set in the .env file");
        }
        String dburl = "jdbc:sqlite:" + dataPath;
        Jdbi jdbi = Jdbi.create(dburl);

        initSchema(jdbi);

        CommentaireRepository commentaireRepository = new CommentaireRepository(jdbi);
        CoursEvalueRepository coursEvalueRepository = new CoursEvalueRepository(jdbi);
        CatalogueCoursService catalogue = new CatalogueCoursService(new PlanifiumClient());
        CatalogueCoursController catalogueController = new CatalogueCoursController(catalogue);
        CommentaireService commentaireService = new CommentaireService(jdbi, commentaireRepository, coursEvalueRepository, catalogue);
        CommentaireController commentaireController = new CommentaireController(commentaireService);

        PlanificationController planificationController = new PlanificationController( new PlanificationService(commentaireService));
        UtilisateurController utilisateurController = new UtilisateurController();
        SearchController searchController = new SearchController();


        String baseUrl = ConfigLoader.API_URL;
        IO.print(baseUrl);
        String appUrl = ConfigLoader.CLIENT_APP_URL;
        IO.print(appUrl);

        var app = Javalin.create(config -> {
            config.routes.get("/", ctx -> ctx.result("Hello ift2255"));
            config.routes.get("/cours/{code}", catalogueController::chercherCours);

            config.routes.apiBuilder(() -> {
                path("/planification", () -> {
                    path("/programs", () -> {
                        get(planificationController::getAllPrograms);
                    });
                    post(planificationController::createPlannification);
                    path("/session/next10", () -> {
                        get(planificationController::getNext10Sessions);
                    });
                    path("/session/generate", () -> {
                        get(planificationController::generateSession);
                    });
                    path("/schedules", () -> {
                        post(planificationController::getScheduleList);
                    });
                    path("/program/{programId}", () -> {
                        get(planificationController::getProgramDetail);
                    });
                    path("/eligibility", () -> {
                        post(planificationController::checkEligibility);
                    });
                });
            });

            config.routes.apiBuilder(() -> {
                path("/user", () -> {
                    path("/addTranscript", () -> {
                        post(utilisateurController::addTranscript);
                    });
                    path("/getTranscript", () -> {
                        get(utilisateurController::getTranscript);
                    });
                    path("/uploadTranscript", () -> {
                        post(utilisateurController::uploadTranscript);
                    });

                });
            });

            config.routes.apiBuilder(() -> {
                path("/comments", () -> {
                    post(commentaireController::createComments);
                    path("/{id}", () -> delete(commentaireController::supprimerCommentaire));
                    path("/modify", () -> {
                        post(commentaireController::modifyComments);
                    });
                });

            });


            config.bundledPlugins.enableCors(cors -> {
                cors.addRule(it -> {
                    it.allowHost(appUrl);
                    it.allowCredentials = true;
                });
            });

            config.jsonMapper(new JavalinJackson3().updateMapper(mapper -> {
                mapper.changeDefaultPropertyInclusion(incl -> incl
                        .withValueInclusion(JsonInclude.Include.NON_NULL)
                        .withContentInclusion(JsonInclude.Include.NON_NULL)
                );
            }));

        }).start(7070);
    }
}
