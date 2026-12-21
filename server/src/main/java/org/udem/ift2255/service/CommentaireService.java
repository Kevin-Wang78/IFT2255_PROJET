package org.udem.ift2255.service;

import org.jdbi.v3.core.Jdbi;
import org.udem.ift2255.DTO.CommentDTO;
import org.udem.ift2255.Exceptions.DatabaseException;
import org.udem.ift2255.model.Commentaire;
import org.udem.ift2255.model.CoursEvalue;
import org.udem.ift2255.repository.CommentaireRepository;
import org.udem.ift2255.repository.CoursEvalueRepository;
import java.util.List;
import java.util.NoSuchElementException;

public class CommentaireService {
    final Jdbi jdbi;
    final CommentaireRepository commentaireRepository;
    final CoursEvalueRepository coursEvalueRepository;
    final CatalogueCoursService catalogue;

    public CommentaireService(Jdbi jdbi, CommentaireRepository commentaireRepository,
            CoursEvalueRepository coursEvalueRepository, CatalogueCoursService catalogue) {
        this.jdbi = jdbi;
        this.commentaireRepository = commentaireRepository;
        this.coursEvalueRepository = coursEvalueRepository;
        this.catalogue = catalogue;
    }

    public CommentDTO createComment(CommentDTO dto) throws DatabaseException {
        validateCommentDTO(dto);
        catalogue.chercherCours(dto.courseCode());
        try {
            return jdbi.inTransaction(handle -> {
                Commentaire saved = commentaireRepository.create(handle,
                        new Commentaire(dto.courseCode(), dto.rating(), dto.hours()));
                coursEvalueRepository.recalculer(handle, dto.courseCode());
                return CommentDTO.toDTO(saved);
            });
        } catch (RuntimeException e) { throw new DatabaseException("Création impossible.", e); }
    }

    public void modifyComment(CommentDTO dto) throws DatabaseException {
        validateCommentDTO(dto);
        if (dto.id() == null || dto.id() <= 0) throw new IllegalArgumentException("Identifiant invalide.");
        try {
            jdbi.useTransaction(handle -> {
                commentaireRepository.modifier(handle, CommentDTO.toEntity(dto));
                coursEvalueRepository.recalculer(handle, dto.courseCode());
            });
        } catch (NoSuchElementException e) { throw e; }
        catch (RuntimeException e) { throw new DatabaseException("Modification impossible.", e); }
    }

    public void supprimerCommentaire(long id, String cours) throws DatabaseException {
        if (id <= 0) throw new IllegalArgumentException("Identifiant invalide.");
        validerCode(cours);
        try {
            jdbi.useTransaction(handle -> {
                commentaireRepository.supprimer(handle, id, cours);
                coursEvalueRepository.recalculer(handle, cours);
            });
        } catch (NoSuchElementException e) { throw e; }
        catch (RuntimeException e) { throw new DatabaseException("Suppression impossible.", e); }
    }

    public List<CoursEvalue> getCommentList(List<String> courseCodes) {
        return coursEvalueRepository.getCommentList(courseCodes);
    }


    public List<CoursEvalue> getEvaluatedCourses(List<String> courseCodes) {
        return coursEvalueRepository.getCourseRating(courseCodes);
    }
    private void validerCode(String code) {
        if (code == null || !code.matches("[A-Z]{3}[0-9]{4}[A-Z]?"))
            throw new IllegalArgumentException("Code de cours invalide.");
    }
    private void validateCommentDTO(CommentDTO dto) {
        if (dto == null) throw new IllegalArgumentException("Évaluation manquante.");
        validerCode(dto.courseCode());
        if (dto.rating() < 1 || dto.rating() > 5) throw new IllegalArgumentException("La difficulté doit être entre 1 et 5.");
        if (dto.hours() < 0) throw new IllegalArgumentException("Les heures doivent être non négatives.");
    }
}
