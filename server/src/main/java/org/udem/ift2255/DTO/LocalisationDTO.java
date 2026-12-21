package org.udem.ift2255.DTO;

import org.udem.ift2255.model.Localisation;

import java.util.List;

public record LocalisationDTO (
        String campus,
        String batiment,
        String salle
) {
    public static LocalisationDTO fromEntity(Localisation localisation) {
        if (localisation == null) {
            return null;
        }
        return new LocalisationDTO(
                localisation.getCampus(),
                localisation.getBatiment(),
                localisation.getSalle()
        );
    }
}
