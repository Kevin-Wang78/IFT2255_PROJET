package org.udem.ift2255.DTO;

import org.udem.ift2255.model.Seance;

import java.util.List;

public record SeanceDTO(
        String id,
        String typeSeance,
        String dateDebut,
        String dateFin,
        String heureDebut,
        String heureFin,
        int jourSemaine,
        String jourSemaineString,
        Integer placesDisponibles,
        String mode,
        List<LocalisationDTO> localisation
) {
    public static SeanceDTO fromEntity(Seance seance) {
        return new SeanceDTO(
                seance.getId(),
                seance.getTypeSeance().getDisplayName(),
                seance.getDateDebut().toString(),
                seance.getDateFin().toString(),
                seance.getHeureDebut().toString(),
                seance.getHeureFin().toString(),
                seance.getJourSemaine(),
                seance.getJourSemaineString(),
                seance.getPlacesDisponibles(),
                seance.getMode(),
                seance.getLocalisation() != null ? seance.getLocalisation().stream().map(LocalisationDTO::fromEntity).toList() : null
        );
    }
}

