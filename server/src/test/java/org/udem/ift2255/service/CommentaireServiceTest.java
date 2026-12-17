package org.udem.ift2255.service;

import org.junit.jupiter.api.*;
import org.junit.jupiter.api.io.TempDir;
import java.nio.file.Path;
import java.util.NoSuchElementException;
import org.jdbi.v3.core.Jdbi;
import org.udem.ift2255.config.SchemaConfig;
import org.udem.ift2255.DTO.CommentDTO;
import org.udem.ift2255.repository.*;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;
import static org.junit.jupiter.api.Assertions.*;

class CommentaireServiceTest {
    @TempDir Path dossier;
    Jdbi jdbi;
    CoursEvalueRepository moyennes;
    CommentaireService service;
    @BeforeEach void preparer() {
        jdbi = Jdbi.create("jdbc:sqlite:" + dossier.resolve("test.db"));
        SchemaConfig.initSchema(jdbi);
        moyennes = new CoursEvalueRepository(jdbi);
        PlanifiumClient faux = new PlanifiumClient() {
            @Override public JsonNode get(String path) {
                if (path.contains("ZZZ9999")) throw new PlanificationException(404,"Cours introuvable");
                if (path.contains("ZZZ9998")) throw new PlanificationException(503,"Planifium indisponible");
                return new ObjectMapper().readTree("{\"id\":\"IFT2255\",\"name\":\"Génie logiciel\",\"credits\":3}");
            }
        };
        service = new CommentaireService(jdbi,new CommentaireRepository(jdbi),moyennes,new CatalogueCoursService(faux));
    }
    @Test void modificationNeComptePasDeuxFois() throws Exception {
        var a = service.createComment(new CommentDTO(null,"IFT2255",2,4));
        service.createComment(new CommentDTO(null,"IFT2255",4,8));
        service.modifyComment(new CommentDTO(a.id(),"IFT2255",5,10));
        var m = moyennes.findByCours("IFT2255");
        assertEquals(2,m.getCommentaireCount());
        assertEquals(4.5,m.getDifficulteMoyenne(),0.0001);
        assertEquals(9.0,m.getHeuresConsacresMoyenne(),0.0001);
    }
    @Test void suppressionRecalculeEtEnleveDerniereMoyenne() throws Exception {
        var a=service.createComment(new CommentDTO(null,"IFT2255",2,4));
        var b=service.createComment(new CommentDTO(null,"IFT2255",4,8));
        service.supprimerCommentaire(a.id(),"IFT2255");
        assertEquals(1,moyennes.findByCours("IFT2255").getCommentaireCount());
        assertEquals(4.0,moyennes.findByCours("IFT2255").getDifficulteMoyenne(),0.0001);
        service.supprimerCommentaire(b.id(),"IFT2255");
        assertNull(moyennes.findByCours("IFT2255"));
    }
    @Test void coursAbsentOuPanneNeSauvegardeRien() {
        assertEquals(404,assertThrows(PlanificationException.class,()->service.createComment(new CommentDTO(null,"ZZZ9999",4,6))).status());
        assertEquals(503,assertThrows(PlanificationException.class,()->service.createComment(new CommentDTO(null,"ZZZ9998",4,6))).status());
        assertEquals(0,jdbi.withHandle(h->h.createQuery("SELECT COUNT(*) FROM commentaire").mapTo(Integer.class).one()).intValue());
    }
    @Test void modificationInexistanteRefusee() {
        assertThrows(NoSuchElementException.class,()->service.modifyComment(new CommentDTO(99L,"IFT2255",4,6)));
        assertNull(moyennes.findByCours("IFT2255"));
    }
    @Test void echecMoyenneAnnuleInsertion() {
        jdbi.useHandle(h->h.execute("CREATE TRIGGER echec BEFORE INSERT ON cours_evalue BEGIN SELECT RAISE(ABORT, 'test'); END"));
        assertThrows(org.udem.ift2255.Exceptions.DatabaseException.class,()->service.createComment(new CommentDTO(null,"IFT2255",4,6)));
        assertEquals(0,jdbi.withHandle(h->h.createQuery("SELECT COUNT(*) FROM commentaire").mapTo(Integer.class).one()).intValue());
    }
}
