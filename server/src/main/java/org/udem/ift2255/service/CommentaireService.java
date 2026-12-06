package org.udem.ift2255.service;

import org.udem.ift2255.DTO.CommentDTO;
import org.udem.ift2255.Exceptions.DatabaseException;
import org.udem.ift2255.model.Commentaire;
import org.udem.ift2255.model.CoursEvalue;
import org.udem.ift2255.repository.CommentaireRepository;
import org.udem.ift2255.repository.CoursEvalueRepository;

import java.util.List;

public class CommentaireService {

    final CommentaireRepository commentaireRepository;
    final CoursEvalueRepository coursEvalueRepository;
    final PlanificationService planificationService;
    public CommentaireService(CommentaireRepository commentaireRepository, CoursEvalueRepository coursEvalueRepository) {
        this.commentaireRepository = commentaireRepository;
        this.coursEvalueRepository = coursEvalueRepository;
        this.planificationService = new PlanificationService();
    }

    public CommentDTO createComment(CommentDTO commentDTO) throws DatabaseException {
        try {
            validateCommentDTO(commentDTO);
            // verify cours exits
            if (!planificationService.coursExists(commentDTO.courseCode())) {
                throw new IllegalArgumentException("Le cours spécifié n'existe pas.");
            }

            Commentaire commentaire = new Commentaire(
                    commentDTO.courseCode(),
                    commentDTO.rating(),
                    commentDTO.hours()
            );
            Commentaire saved = commentaireRepository.create(commentaire);
            createOrUpdateCoursEvalue(saved);

//            CoursEvalue coursEvalue = coursEvalueRepository.findByCours(commentDTO.courseCode());
//            if (coursEvalue != null) {
//                // calculate new averages
//                double totalDifficulte = coursEvalue.getDifficulteMoyenne() * coursEvalue.getCommentaireCount() + commentDTO.rating();
//                double totalHeures = coursEvalue.getHeuresConsacresMoyenne() * coursEvalue.getCommentaireCount() + commentDTO.hours();
//                int newCount = coursEvalue.getCommentaireCount() + 1;
//                coursEvalue.setDifficulteMoyenne(totalDifficulte / newCount);
//                coursEvalue.setHeuresConsacresMoyenne(totalHeures / newCount);
//                coursEvalue.setCommentaireCount(newCount);
//                coursEvalueRepository.update(coursEvalue);
//            } else {
//                CoursEvalue newCoursEvalue = new CoursEvalue(commentDTO.courseCode());
//                newCoursEvalue.setCommentaireCount(1);
//                newCoursEvalue.setDifficulteMoyenne(commentDTO.rating());
//                newCoursEvalue.setHeuresConsacresMoyenne(commentDTO.hours());
//                coursEvalueRepository.create(newCoursEvalue);
//            }
            return CommentDTO.toDTO(saved);

        } catch (IllegalArgumentException e) {
            System.err.println("Validation error: " + e.getMessage());
            throw e;
        } catch (DatabaseException e) {
            System.err.println("Database error: " + e.getMessage());
            throw e;
        }
    }

    public void modifyComment(CommentDTO commentDTO) throws DatabaseException {
        validateCommentDTO(commentDTO);
        Commentaire commentaire = CommentDTO.toEntity(commentDTO);
        try {
            commentaireRepository.modifier(commentaire);
            createOrUpdateCoursEvalue(commentaire);
        } catch (DatabaseException e) {
            System.err.println("Database error: " + e.getMessage());
            throw e;
        }
    }

    // find evaluated cours by list of course codes, integrate with courses for courses planning
    public List<CoursEvalue> getEvaluatedCourses(List<String> courseCodes) {
        return coursEvalueRepository.getCourseRating(courseCodes);
    }

    private void createOrUpdateCoursEvalue(Commentaire commentaire) throws DatabaseException {
        CoursEvalue coursEvalue = coursEvalueRepository.findByCours(commentaire.getCours());
        if (coursEvalue != null) {
            // calculate new averages
            double totalDifficulte = coursEvalue.getDifficulteMoyenne() * coursEvalue.getCommentaireCount() + commentaire.getDifficulte();
            double totalHeures = coursEvalue.getHeuresConsacresMoyenne() * coursEvalue.getCommentaireCount() + commentaire.getHeuresConsacres();
            int newCount = coursEvalue.getCommentaireCount() + 1;
            coursEvalue.setDifficulteMoyenne(totalDifficulte / newCount);
            coursEvalue.setHeuresConsacresMoyenne(totalHeures / newCount);
            coursEvalue.setCommentaireCount(newCount);
            coursEvalueRepository.update(coursEvalue);
        } else {
            CoursEvalue newCoursEvalue = new CoursEvalue(commentaire.getCours());
            newCoursEvalue.setCommentaireCount(1);
            newCoursEvalue.setDifficulteMoyenne(commentaire.getDifficulte());
            newCoursEvalue.setHeuresConsacresMoyenne(commentaire.getHeuresConsacres());
            coursEvalueRepository.create(newCoursEvalue);
        }
    }
    // validation
    private void validateCommentDTO(CommentDTO commentDTO) {
        if (commentDTO.rating() < 1 || commentDTO.rating() > 5) {
            throw new IllegalArgumentException("Le niveau de la difficulté doit être entre 1 et 5.");
        }
        if (commentDTO.hours() < 0) {
            throw new IllegalArgumentException("Les heures consacrées doivent être non négatives.");
        }
    }
}
