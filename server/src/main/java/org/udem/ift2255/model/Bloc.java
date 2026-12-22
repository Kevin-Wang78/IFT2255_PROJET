package org.udem.ift2255.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
public class Bloc {
    private String id;
    private String nom;
    private String type;
    private int maxCredits;
    private int minCredits;
    private List<CoursBref> cours;

    public Bloc(String id, String nom, String type, int maxCredits, int minCredits, List<CoursBref> cours) {
        this.id = id;
        this.nom = nom;
        this.type = type;
        this.maxCredits = maxCredits;
        this.minCredits = minCredits;
        this.cours = cours;
    }

}