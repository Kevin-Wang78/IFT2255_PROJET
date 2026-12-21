package org.udem.ift2255.repository;

import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.Handle;
import org.udem.ift2255.model.Commentaire;
import org.udem.ift2255.model.CoursEvalue;

import java.util.List;

public class CoursEvalueRepository {

    final Jdbi jdbi;
    public CoursEvalueRepository(Jdbi jdbi) {
        this.jdbi = jdbi;
    }

    public CoursEvalue findByCours(String cours) {
        return jdbi.withHandle(handle ->
                handle.createQuery("SELECT * FROM cours_evalue WHERE cours = :cours")
                        .bind("cours", cours)
                        .mapToBean(CoursEvalue.class)
                        .findOne()
                        .orElse(null)
        );
    }

    public CoursEvalue create(CoursEvalue coursEvalue) {
        return jdbi.withHandle(handle -> {
                    long id = handle.createUpdate(
                                    "INSERT INTO cours_evalue (cours, difficulteMoyenne, heuresConsacresMoyenne, commentaireCount) " +
                                            "VALUES (:cours, :difficulteMoyenne, :heuresConsacresMoyenne, :commentaireCount)")
                            .bind("cours", coursEvalue.getCours())
                            .bind("difficulteMoyenne", coursEvalue.getDifficulteMoyenne())
                            .bind("heuresConsacresMoyenne", coursEvalue.getHeuresConsacresMoyenne())
                            .bind("commentaireCount", coursEvalue.getCommentaireCount())
                            .executeAndReturnGeneratedKeys()
                            .mapTo(Long.class)
                            .one();

                    coursEvalue.setId(id);
                    return coursEvalue;
                }
        );
    }

    public CoursEvalue update(CoursEvalue coursEvalue) {
        return jdbi.withHandle(handle -> {
            handle.createUpdate(
                            "UPDATE cours_evalue SET difficulteMoyenne = :difficulteMoyenne, " +
                                    "heuresConsacresMoyenne = :heuresConsacresMoyenne, " +
                                    "commentaireCount = :commentaireCount WHERE cours = :cours")
                    .bind("cours", coursEvalue.getCours())
                    .bind("difficulteMoyenne", coursEvalue.getDifficulteMoyenne())
                    .bind("heuresConsacresMoyenne", coursEvalue.getHeuresConsacresMoyenne())
                    .bind("commentaireCount", coursEvalue.getCommentaireCount())
                    .execute();
            return coursEvalue;
        });
    }

    public List<CoursEvalue> getCourseRating(List<String> courseCodes) {
        if (courseCodes == null || courseCodes.isEmpty()) {
            return List.of();
        }

        return jdbi.withHandle(handle ->
                handle.createQuery("SELECT * FROM cours_evalue WHERE cours IN (<courseCodes>)")
                        .bindList("courseCodes", courseCodes)
                        .mapToBean(CoursEvalue.class)
                        .list()
        );

    }
    // Les évaluations individuelles constituent la source de vérité des moyennes.
    public void recalculer(Handle handle, String cours) {
        handle.createUpdate("""
            INSERT INTO cours_evalue (cours, difficulteMoyenne, heuresConsacresMoyenne, commentaireCount)
            SELECT cours, AVG(difficulte), AVG(heuresConsacres), COUNT(*)
            FROM commentaire WHERE cours = :cours GROUP BY cours
            ON CONFLICT(cours) DO UPDATE SET
              difficulteMoyenne = excluded.difficulteMoyenne,
              heuresConsacresMoyenne = excluded.heuresConsacresMoyenne,
              commentaireCount = excluded.commentaireCount
            """).bind("cours", cours).execute();
        handle.createUpdate("DELETE FROM cours_evalue WHERE cours = :cours AND NOT EXISTS (SELECT 1 FROM commentaire WHERE cours = :cours)")
                .bind("cours", cours).execute();
    }

    public List<CoursEvalue> getCommentList(List<String> courseCodes) {
        if (courseCodes == null || courseCodes.isEmpty()) {
            return List.of();
        }

        return jdbi.withHandle(handle ->
                handle.createQuery("SELECT cours, difficulteMoyenne, heuresConsacresMoyenne" +
                                " FROM cours_evalue WHERE cours IN (<courseCodes>)")
                        .bindList("courseCodes", courseCodes)
                        .mapToBean(CoursEvalue.class)
                        .list()
        );
    }
}
