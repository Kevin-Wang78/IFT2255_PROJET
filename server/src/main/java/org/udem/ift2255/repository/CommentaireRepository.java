package org.udem.ift2255.repository;

import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.Handle;
import org.udem.ift2255.Exceptions.DatabaseException;
import org.udem.ift2255.model.Commentaire;

import java.time.LocalDateTime;
import java.util.List;

public class CommentaireRepository {
    private final Jdbi jdbi;

    public CommentaireRepository(Jdbi jdbi) {
        this.jdbi = jdbi;
    }

    public Commentaire create(Commentaire commentaire) throws DatabaseException {
        try { return jdbi.withHandle(handle -> create(handle, commentaire)); }
        catch (Exception e) { throw new DatabaseException("Erreur lors de la création du commentaire", e); }
    }

    public Commentaire create(Handle handle, Commentaire commentaire) {
        long id = handle.createUpdate("INSERT INTO commentaire (cours, difficulte, heuresConsacres) VALUES (?, ?, ?)")
                .bind(0, commentaire.getCours()).bind(1, commentaire.getDifficulte())
                .bind(2, commentaire.getHeuresConsacres()).executeAndReturnGeneratedKeys("id")
                .mapTo(Long.class).one();
        commentaire.setId(id);
        return commentaire;
    }

    public void modifier(Commentaire commentaire) throws DatabaseException {
        try { jdbi.useHandle(handle -> modifier(handle, commentaire)); }
        catch (Exception e) { throw new DatabaseException("Erreur lors de la modification du commentaire", e); }
    }

    public void modifier(Handle handle, Commentaire commentaire) {
        int n = handle.createUpdate("UPDATE commentaire SET difficulte = ?, heuresConsacres = ?, lastModifiedDate = CURRENT_TIMESTAMP WHERE id = ? AND cours = ?")
                .bind(0, commentaire.getDifficulte()).bind(1, commentaire.getHeuresConsacres())
                .bind(2, commentaire.getId()).bind(3, commentaire.getCours()).execute();
        if (n != 1) throw new java.util.NoSuchElementException("Évaluation introuvable.");
    }

    public void supprimer(Handle handle, long id, String cours) {
        int n = handle.createUpdate("DELETE FROM commentaire WHERE id = ? AND cours = ?")
                .bind(0, id).bind(1, cours).execute();
        if (n != 1) throw new java.util.NoSuchElementException("Évaluation introuvable.");
    }
}
