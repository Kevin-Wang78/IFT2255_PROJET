package org.udem.ift2255.model;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.Date;

@Getter
@Setter
public class Commentaire {
    private long id;
    private String cours;
    private int difficulte;
    private int heuresConsacres;
    private LocalDateTime creationDate;
    private LocalDateTime lastModifiedDate;


    public Commentaire(String cours, int difficulte, int heuresConsacres) {
        this.cours = cours;
        this.difficulte = difficulte;
        this.heuresConsacres = heuresConsacres;
        this.creationDate = LocalDateTime.now();
    }

    public Commentaire() {
        this.creationDate = LocalDateTime.now();
    }

}