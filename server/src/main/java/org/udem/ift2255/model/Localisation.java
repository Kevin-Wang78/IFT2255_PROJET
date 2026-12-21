package org.udem.ift2255.model;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@NoArgsConstructor
@Setter
@Getter
public class Localisation {
    private String campus;
    private String batiment;
    private String salle;

    public Localisation(String campus, String batiment, String salle) {
        this.campus = campus;
        this.batiment = batiment;
        this.salle = salle;
    }
}