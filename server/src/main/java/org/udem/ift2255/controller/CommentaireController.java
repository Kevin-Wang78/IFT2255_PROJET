package org.udem.ift2255.controller;

import io.javalin.http.Context;
import io.javalin.validation.ValidationException;
import org.udem.ift2255.DTO.CommentDTO;
import org.udem.ift2255.Exceptions.DatabaseException;
import org.udem.ift2255.service.CommentaireService;
import org.udem.ift2255.utils.ResultResponse;

import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;
import org.udem.ift2255.service.PlanificationException;

public class CommentaireController {

    final CommentaireService commentaireService;

    public CommentaireController(CommentaireService commentaireService) {
        this.commentaireService = commentaireService;
    }

    public void createComments(Context ctx) {
        ResultResponse <List<CommentDTO>> result = new ResultResponse<>();
        try {
            CommentDTO[] commentDTOs = ctx.bodyValidator(CommentDTO[].class)
                    .check(list -> list != null && list.length > 0, "La liste de commentaires ne peut pas être vide.")
                    .get();

            List<CommentDTO> comments = new ArrayList<>();
            for (Object obj : commentDTOs) {
                if (!(obj instanceof CommentDTO)) {
                    throw new IllegalArgumentException("Tous les éléments de la liste doivent être des objets CommentDTO.");
                }
                CommentDTO commentDTO = (CommentDTO) obj;
                CommentDTO savedComment = commentaireService.createComment(commentDTO);
                comments.add(savedComment);
            }
            result.setSuccess(true);
            result.setData(comments);
            ctx.status(201).json(result);
        } catch (PlanificationException e) {
            result.setSuccess(false);
            result.setMessage(e.getMessage());
            ctx.status(e.status()).json(result);
        } catch (ValidationException e) {
            result.setSuccess(false);
            result.setMessage("Erreur de validation : " + e.getErrors());
            ctx.status(400).json(result);
        } catch (DatabaseException e) {
            result.setSuccess(false);
            result.setMessage("Erreur lors de la création des commentaires : " + e.getMessage());
            ctx.status(500).json(result);
        } catch (IllegalArgumentException e) {
            result.setSuccess(false);
            result.setMessage("Erreur de validation : " + e.getMessage());
            ctx.status(400).json(result);
        } catch (Exception e) {
            result.setSuccess(false);
            result.setMessage("Erreur interne du serveur : " + e.getMessage());
            ctx.status(500).json(result);
        }
    }

    public void modifyComments(Context ctx) {
        try {
            CommentDTO[] commentDTOs = ctx.bodyValidator(CommentDTO[].class)
                    .check(list -> list != null && list.length > 0, "La liste de commentaires ne peut pas être vide.")
                    .get();

            for (Object obj : commentDTOs) {
                if (!(obj instanceof CommentDTO)) {
                    throw new IllegalArgumentException("Tous les éléments de la liste doivent être des objets CommentDTO.");
                }
                CommentDTO commentDTO = (CommentDTO) obj;
                commentaireService.modifyComment(commentDTO);
            }
            ctx.status(200).json("Commentaires modifiés avec succès.");

        } catch (NoSuchElementException e) {
            ctx.status(404).json(e.getMessage());
        } catch (ValidationException e) {
            ctx.status(400).json(e.getErrors());
        } catch (DatabaseException e) {
            ctx.status(500).json("Erreur lors de la modification des commentaires : " + e.getMessage());
        } catch (IllegalArgumentException e) {
            ctx.status(400).json("Erreur de validation : " + e.getMessage());
        } catch (Exception e) {
            ctx.status(500).json("Erreur interne du serveur : " + e.getMessage());
        }
    }

    public void supprimerCommentaire(Context ctx) {
        ResultResponse<String> result = new ResultResponse<>();
        try {
            commentaireService.supprimerCommentaire(Long.parseLong(ctx.pathParam("id")), ctx.queryParam("courseCode"));
            result.setSuccess(true);
            result.setMessage("Évaluation supprimée.");
            ctx.status(200).json(result);
        } catch (NoSuchElementException e) {
            result.setSuccess(false); result.setMessage(e.getMessage()); ctx.status(404).json(result);
        } catch (IllegalArgumentException e) {
            result.setSuccess(false); result.setMessage(e.getMessage()); ctx.status(400).json(result);
        } catch (DatabaseException e) {
            result.setSuccess(false); result.setMessage(e.getMessage()); ctx.status(500).json(result);
        }
    }
}
