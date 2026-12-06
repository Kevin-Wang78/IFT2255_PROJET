package org.udem.ift2255.model;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CoursEvalue {
    private long id;
    private String cours;
    private double difficulteMoyenne;
    private double heuresConsacresMoyenne;
    private int commentaireCount;

    public CoursEvalue(String cours) {
        this.cours = cours;
    }

    public CoursEvalue() {
    }
}
