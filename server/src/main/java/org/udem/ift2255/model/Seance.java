package org.udem.ift2255.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class Seance {
    private String id;
    private TypeSeance typeSeance;
    private LocalDate dateDebut;
    private LocalDate dateFin;
    private LocalTime heureDebut;
    private LocalTime heureFin;
    private int jourSemaine;
    private String jourSemaineString;
    private Integer placesDisponibles;
    private String mode;
    private List<Localisation> localisation;

    public Seance(String GroupID, TypeSeance typeSeance, LocalDate dateDebut, LocalDate dateFin,
                  LocalTime heureDebut, LocalTime heureFin, int jourSemaine, String jourSemaineString, Integer placesDisponibles,
                  String mode, List<Localisation> localisation) {
        this.id = GroupID + "-" + typeSeance + "-" + dateDebut.toString();
        this.typeSeance = typeSeance;
        this.dateDebut = dateDebut;
        this.dateFin = dateFin;
        this.heureDebut = heureDebut;
        this.heureFin = heureFin;
        this.jourSemaine = jourSemaine;
        this.jourSemaineString = jourSemaineString;
        this.placesDisponibles = placesDisponibles;
        this.mode = mode;
        this.localisation = localisation;
    }
}
