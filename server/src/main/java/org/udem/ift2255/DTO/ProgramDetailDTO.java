package org.udem.ift2255.DTO;

import org.udem.ift2255.model.Bloc;
import org.udem.ift2255.model.Faculte;
import org.udem.ift2255.model.Orientation;
import org.udem.ift2255.model.Programme;

public record ProgramDetailDTO(
        String id,
        String nom,
        BlocDTO[] blocsObligatoire,
        OrientationDTO[] orientations,
        int minCredits
) {
    public static ProgramDetailDTO fromEntity(Programme programme) {
        BlocDTO[] blocsObligatoire = new BlocDTO[programme.getBlocsObligatoire().size()];
        for (int i = 0; i < programme.getBlocsObligatoire().size(); i++) {
            blocsObligatoire[i] = BlocDTO.fromEntity(programme.getBlocsObligatoire().get(i));
        }

        OrientationDTO[] orientations = new OrientationDTO[programme.getOrientations().size()];
        for (int i = 0; i < programme.getOrientations().size(); i++) {
            orientations[i] = OrientationDTO.fromEntity(programme.getOrientations().get(i));
        }

        return new ProgramDetailDTO(
                programme.getId(),
                programme.getNom(),
                blocsObligatoire,
                orientations,
                programme.calculateTotalCredits()
        );
    }
}
