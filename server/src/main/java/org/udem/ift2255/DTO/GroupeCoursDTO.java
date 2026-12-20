package org.udem.ift2255.DTO;

import java.util.List;

public record GroupeCoursDTO (
        String id,
        String course_id,
        String coursDescription,
        String session,
        String professeurs,
        String seances,
        String disponibleDepuis,
        List<SeanceDTO> seancesList
){
    // convert entities to DTOs
    public static GroupeCoursDTO fromEntity(org.udem.ift2255.model.GroupeCours groupeCours) {
        String professeurs = String.join(", ", groupeCours.getProfesseurs());
        String seances = String.join(", ", groupeCours.getSeances().stream().map(seance -> seance.getId()).toList());
        List<SeanceDTO> seancesList = groupeCours.getSeances().stream().map(SeanceDTO::fromEntity).toList();
        return new GroupeCoursDTO(
                groupeCours.getId(),
                groupeCours.getCourse_id(),
                groupeCours.getCoursDescription(),
                groupeCours.getSession(),
                professeurs,
                seances,
                groupeCours.getDisponibleDepuis().toString(),
                seancesList
        );
    }
}
