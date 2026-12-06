package org.udem.ift2255.repository;

import org.jdbi.v3.core.Jdbi;
import org.udem.ift2255.Exceptions.DatabaseException;
import org.udem.ift2255.model.Commentaire;

import java.time.LocalDateTime;

public class CommentaireRepository {
    private final Jdbi jdbi;

    public CommentaireRepository(Jdbi jdbi) {
        this.jdbi = jdbi;
    }

    public Commentaire create(Commentaire commentaire) throws DatabaseException {
        try {
            return jdbi.withHandle(handle -> {
                Long id =  handle.createUpdate("INSERT INTO commentaire (cours, difficulte, heuresConsacres, creationDate) VALUES (?, ?, ?, ?)")
                    .bind(0, commentaire.getCours())
                    .bind(1, commentaire.getDifficulte())
                    .bind(2, commentaire.getHeuresConsacres())
                    .bind(3, commentaire.getCreationDate())
                    .executeAndReturnGeneratedKeys("id")
                    .mapTo(Long.class)
                    .one();
                commentaire.setId(id);
                return commentaire;
            });
        } catch (Exception e) {
            throw new DatabaseException("Erreur lors de la création du commentaire : " + e.getMessage(), e);
        }
    }

    public void modifier(Commentaire commentaire) throws DatabaseException {
        try {
            LocalDateTime now = LocalDateTime.now();
            jdbi.useHandle(handle -> {
                int rowsUpdated = handle.createUpdate("UPDATE commentaire SET difficulte = ?, heuresConsacres = ?, lastModifiedDate = ? WHERE id = ? AND cours = ?")
                        .bind(0, commentaire.getDifficulte())
                        .bind(1, commentaire.getHeuresConsacres())
                        .bind(2, now)
                        .bind(3, commentaire.getId())
                        .bind(4, commentaire.getCours())
                        .execute();
                if (rowsUpdated == 0) {
                    throw new IllegalStateException("Commentaire not found with id: " + commentaire.getId());
                }
            });
        } catch (Exception e) {
            throw new DatabaseException("Erreur lors de la modification du commentaire : " + e.getMessage(), e);
        }
    }
}



