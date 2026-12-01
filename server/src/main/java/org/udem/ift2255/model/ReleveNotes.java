package org.udem.ift2255.model;

import java.util.HashMap;
import java.util.Set;

/**
 * Classe  qui represente le releve de notes de l'utilisateur
 */
public class ReleveNotes {
    /** l'identifiant de l'etudiant */
    private String id;
    /** programme de l'etudiant  */
    private String programme;
    /** liste des cours reussis associes a la note obtenue
     * on assume que les listes sont bien definies et respectives
     * Cles : cours
     * Valeurs : note obtenues des cours
     */
    private HashMap<Cours, Float> coursReussis;
    /** total des credits reussis par l'etudiant */
    private int credits;
    /** moyenne cumulative de l'etudiant */
    private float gpa;
    
    private float[] tableauPoints = {0.0f, 0.5f, 1.0f, 1.3f, 1.7f, 2.0f, 2.3f, 2.7f, 3.0f, 3.3f, 3.7f, 4.0f, 4.3f};
    private String[] tableauNotes = {"F", "E", "D", "D+", "C-", "C", "C+", "B-", "B", "B+", "A-", "A", "A+"};

    /**
     * Constructeur d'un releve de notes
     * @param id identifiant
     * @param programme programme
     * @param coursSuivis liste des cours suivis
     * @param noteObtenues liste des notes obtenues respectives
     * @param credits nombre de credits total
     * @param gpa gpa
     */
    public ReleveNotes(String id, String programme, Cours[] coursSuivis, Float[] noteObtenues, int credits, float gpa){
        this.id = id;
        this.programme = programme;
        this.coursReussis = buildMap(coursSuivis, noteObtenues);
        this.credits = credits;
        this.gpa = gpa;
    }

    /**
     * Construction du hashmap des cours reussis
     * @param coursSuivis liste des cours suivis
     * @param noteObtenues liste des notes obtenues respectives
     * @return hashmap des cours reussis
     */
    private HashMap<Cours, Float> buildMap(Cours[] coursSuivis, Float[] noteObtenues){
        if (coursSuivis.length != noteObtenues.length) {
            System.err.println("Erreur dans la construction de releve de notes : mauvais format de cles et valeurs");
            return null;
        }

        HashMap<Cours, Float> tempMap = new HashMap<Cours, Float>();

        //construction du hashmap en empechant les duplications
        for (int i=0 ; i<coursSuivis.length ; i++){
            if (!coursReussis.containsKey(coursSuivis[i])){
                tempMap.put(coursSuivis[i], noteObtenues[i]);
            }
        }

        return tempMap;
    }

    /**
     * Permet de savoir si un cours a ete reussi dans le releve de notes
     * @param cours cours a verifier
     * @return true si le cours est dans le releve de notes, faux sinon
     */
    public boolean contains(Cours cours){
        return this.coursReussis.containsKey(cours);
    }

    /**
     * Permet de retourner la note obtenue d'un cours
     * @param cours cours a verifier
     * @return la note obtenue du cours
     */
    public float getNote(Cours cours){
        if (this.coursReussis.isEmpty() || !contains(cours)){
            System.err.println("Le cours n'est pas dans le releve de notes");
        }
        return coursReussis.get(cours);
    }

    /**
     * Retourne un set des cours reussis
     * @return set des cours reussis
     */
    public Set<Cours> getCours(){
        return coursReussis.keySet();
    }

    /**
     * Retourne le nombre de credits accumules dans le releve de notes
     * @return le nombre de credits accumules dans le releve de notes
     */
    public int getCreditsTotal(){
        int creditsTotal = 0;

        for (Float values : coursReussis.values()){
            creditsTotal += values;
        }
        
        return creditsTotal;
    }

    /**
     * Permet d'afficher le contenu du releve de notes
     */
    public void afficher(){
        System.out.println("Id : " + this.id + ", Programme : " + this.programme + 
                            ", Crédits cumulés : " + this.credits + ", GPA : " + this.gpa);
        coursReussis.forEach ( (k, v) -> { System.out.print("[" + k + ", " + v + "]");} );
    }


    //attention la note numerique peut se situer entre deux lettres, ex: 1.9
    public String ConvertirEnLitterale(float noteNumerique) {
        for (int k = 0; k < tableauPoints.length; k++) {
            if (noteNumerique == tableauPoints[k]) {
                return tableauNotes[k];
            }
            else {
                continue;
            }
        }
        System.err.println("Valeur inconnu dans releve de notes, conversion numerique en litterale");
        return null;
    }

    public float ConvertirNumerique(String noteLitterale) {
        for (int indice = 0; indice < tableauNotes.length; indice++) {
            if (noteLitterale.equals(tableauNotes[indice])) {
                return tableauPoints[indice];
            }
            else {
                continue;
            }
        }
        System.err.println("Lettre inconnue dans releve de notes, conversion litterale en numerique");
        return Float.MIN_VALUE;
    }
}