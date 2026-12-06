package org.udem.ift2255.DTO;

import org.udem.ift2255.model.Commentaire;

public record CommentDTO(
        Long id,
        String courseCode,
        int rating,
        int hours
) {

    public static CommentDTO toDTO(Commentaire commentaire) {
        return new CommentDTO(
                commentaire.getId(),
                commentaire.getCours(),
                commentaire.getDifficulte(),
                commentaire.getHeuresConsacres()
        );
    }

    public static Commentaire toEntity(CommentDTO commentDTO) {
        Commentaire commentaire = new Commentaire(
                commentDTO.courseCode(),
                commentDTO.rating(),
                commentDTO.hours()
        );
        commentaire.setId(commentDTO.id());
        return commentaire;
    }
}
