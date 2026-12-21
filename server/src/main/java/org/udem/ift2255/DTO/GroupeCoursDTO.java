package org.udem.ift2255.DTO;

import org.udem.ift2255.model.GroupeCours;

import java.util.List;

public record GroupeCoursDTO (
        String id,
        String groupeName,
        String courseId,
        String courseName,
        String coursDescription,
        int credits,
        String session,
        String professeurs,
        String disponibleDepuis,
        List<SeanceDTO> seancesList,
        Double difficulty,
        Double sacrificeHours
){
    // convert entities to DTOs
    public static GroupeCoursDTO fromEntity(GroupeCours groupeCours) {
        String professeurs = String.join(", ", groupeCours.getProfesseurs());
        List<SeanceDTO> seancesList = groupeCours.getSeances().stream().map(SeanceDTO::fromEntity).toList();
        return new GroupeCoursDTO(
                groupeCours.getId(),
                groupeCours.getGroupeName(),
                groupeCours.getCourseId(),
                groupeCours.getCourseName(),
                groupeCours.getCoursDescription(),
                groupeCours.getCredits(),
                groupeCours.getSession(),
                professeurs,
                groupeCours.getDisponibleDepuis().toString(),
                seancesList,
                groupeCours.getDifficulty(),
                groupeCours.getSacrificeHours()
        );
    }
}
