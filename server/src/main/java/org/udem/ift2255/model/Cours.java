package org.udem.ift2255.model;

public class Cours {
    private String code;
    private String nom;
    private String description;
    private Cours[] prealables;
    private int credits;
    private float difficulteMoyenne;
    private float heuresMoyennes;
    private String[] commentaires;


    public Cours(String code, String nom, String description,
             Cours[] prealables, int credits,
             float difficulteMoyenne, float heuresMoyennes,
             String[] commentaires) {
        this.code = code;
        this.nom = nom;
        this.description = description;
        this.prealables = prealables;
        this.credits = credits;
        this.difficulteMoyenne = difficulteMoyenne;
        this.heuresMoyennes = heuresMoyennes;
        this.commentaires = commentaires;
    }

    //Cours simplifie pour releve de notes
    public Cours(String code, String nom, int credits){
        this.code = code;
        this.nom = nom;
        this.credits = credits;

        this.description = "";
        this.prealables = null;
        this.difficulteMoyenne = 0.0f;
        this.heuresMoyennes = 0.0f;
        this.commentaires = null;
    }

    public int getCredit(){
        return this.credits;
    }

    public String getCode() {
        return this.code;
    }

    public String getNom() {
        return this.nom;
    }

}