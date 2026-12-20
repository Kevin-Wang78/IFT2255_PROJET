package org.udem.ift2255.DTO;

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
        LocalisationDTO localisation
) {
    public static SeanceDTO fromEntity(org.udem.ift2255.model.Seance seance) {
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
                new LocalisationDTO(
                        seance.getLocalisation().getCampus(),
                        seance.getLocalisation().getBatiment(),
                        seance.getLocalisation().getSalle()
                )
        );
    }
}
