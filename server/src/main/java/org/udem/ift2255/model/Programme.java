package org.udem.ift2255.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Setter
@Getter
@NoArgsConstructor
public class Programme {
    private String id;
    private String nom;
//    private int creditsExiges;
    private List<Bloc> blocsObligatoire;
    private List<Orientation> orientations;

    public Programme(String id, String nom, List<Bloc> blocsObligatoire, List<Orientation> orientations) {
        this.id = id;
        this.nom = nom;
        this.blocsObligatoire = blocsObligatoire;
        this.orientations = orientations;
    }

    public int calculateTotalCredits() {
        int totalCredits = 0;
        for (Bloc bloc : blocsObligatoire) {
            totalCredits += bloc.getMinCredits();
        }
        return totalCredits;
    }
}