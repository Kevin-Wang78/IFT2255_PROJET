package org.udem.ift2255.model;

import java.util.HashMap;
import java.util.Set;
import org.udem.ift2255.DTO.ProfileDTO;
import java.util.ArrayList;

/**
 * Classe  qui represente le releve de notes de l'utilisateur
 */
public class ReleveNotes {
    private static ReleveNotes instance;

    private String nomPrincipal;
    private String nomFamille;
    /** l'identifiant de l'etudiant */
    private String id;
    /** programme de l'etudiant  */
    private String programme;
    /** liste des cours reussis associes a la note obtenue
     * on assume que les listes sont bien definies et respectives
     * Cles : cours
     * Valeurs : note obtenues des cours
     */
    private HashMap<Cours, String> coursReussis;
    /** total des credits reussis par l'etudiant */
    private int credits;
    /** moyenne cumulative de l'etudiant */
    private float gpa;
    
    private float[] tableauPoints = {0.0f, 0.5f, 1.0f, 1.3f, 1.7f, 2.0f, 2.3f, 2.7f, 3.0f, 3.3f, 3.7f, 4.0f, 4.3f};
    private String[] tableauNotes = {"F", "E", "D", "D+", "C-", "C", "C+", "B-", "B", "B+", "A-", "A", "A+"};

    public static ReleveNotes getInstance() {
        if (instance == null) {
            instance = new ReleveNotes();
        }
        // System.out.println("they called me ");
        return instance;
    }

    public ReleveNotes(){
        this.nomPrincipal = "";
        this.nomFamille = "";
        this.id = "";
        this.programme = "";
        this.coursReussis = null;
        this.credits = 0;
        this.gpa = 0;
    }

    public static void createInstance(ReleveNotes releve){
        if (instance != null) {
            // System.out.print("changing releve de notes...");
        }
        
        instance = releve;
        // System.out.println("INSTANCE CREATED:");
        // instance.afficher();
    }

    /**
     * Constructeur d'un releve de notes
     * @param nomPrincipal
     * @param nomFamille
     * @param id identifiant
     * @param programme programme
     * @param coursSuivis liste des cours suivis
     * @param noteObtenues liste des notes obtenues respectives
     * @param credits nombre de credits total
     * @param gpa gpa
     */
    public ReleveNotes(String nomPrincipal, String nomFamille, String id, String programme, Cours[] coursSuivis, String[] noteObtenues, int credits, float gpa){
        this.nomPrincipal = nomPrincipal;
        this.nomFamille = nomFamille;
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
    private HashMap<Cours, String> buildMap(Cours[] coursSuivis, String[] noteObtenues){
        if (coursSuivis.length != noteObtenues.length) {
            System.err.println("Erreur dans la construction de releve de notes : mauvais format de cles et valeurs");
            return null;
        }

        if (coursSuivis.length == 0) {
            System.err.println("Liste de cours suivis est vide");
        }

        if (noteObtenues.length == 0) {
            System.err.println("Liste des notes obtenues est vide");
        }

        HashMap<Cours, String> tempMap = new HashMap<Cours, String>();

        //construction du hashmap en empechant les duplications
        for (int i=0 ; i<coursSuivis.length ; i++){
            if (!tempMap.containsKey(coursSuivis[i])){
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
    public String getNote(Cours cours){
        if (this.coursReussis.isEmpty() || !contains(cours)){
            System.err.println("Le cours n'est pas dans le releve de notes");
        }
        return coursReussis.get(cours);
    }

    /**
     * Retourne un set des cours reussis
     * @return set des cours reussis
     */
    public Set<Cours> getCoursSet(){

        if (coursReussis != null ) {
            return coursReussis.keySet();
        }
        return null;
    }

    /**
     * Retourne le nombre de credits accumules dans le releve de notes
     * @return le nombre de credits accumules dans le releve de notes
     */
    public int getCreditsTotal(){
        int creditsTotal = 0;

        if (instance != null && getCoursSet() != null){
            for (Cours cours : getCoursSet()){
                creditsTotal += cours.getCredit();
            }
        }
        

        return creditsTotal;
    }

    /**
     * Permet d'afficher le contenu du releve de notes
     */
    public void afficher(){
        System.out.println("Prénom : " + this.nomPrincipal + ", Nom : "+this.nomFamille + 
                            "Id : " + this.id + ", Programme : " + this.programme + 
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

    public static ReleveNotes createProfile(String nomPrincipal, String nomFamille, String id, String programme, Cours[] coursSuivis, String[] noteObtenues, int credits, float gpa) {
        return new ReleveNotes(nomPrincipal, nomFamille, id, programme, coursSuivis, noteObtenues, credits, gpa);
    }

    public static ReleveNotes createProfile(String nomPrincipal, String nomFamille, String id, String programme, ArrayList<Cours> coursSuivis, ArrayList<String> noteObtenues, float gpa) {
        if (coursSuivis.size() != noteObtenues.size()){
            System.err.println("Mauvais format pour releve de notes");
        }

        Cours[] cours = new Cours[coursSuivis.size()];
        String[] notes = new String[noteObtenues.size()];
        int credits = 0;

        for (int i=0 ; i<coursSuivis.size() ; i++){
            cours[i] = coursSuivis.get(i);
            notes[i] = noteObtenues.get(i);
            credits += coursSuivis.get(i).getCredit();
        }

        return createProfile(nomPrincipal, nomFamille, id, programme, cours, notes, credits, gpa);
    }


    public String getNomPrincipal() {
        return nomPrincipal;
    }

    public String getNomFamille() {
        return nomFamille;
    }

    public String getId() {
        return id;
    }

    public String getProgramme() {
        return programme;
    }

    public ArrayList<Cours> getCours() {
        if (instance == null){
            System.err.println("releve de notes introuvable, aucun cours");
            return null;
            }    
        
        if (!(instance.getCoursSet() == null)) {
            ArrayList<Cours> liste = new ArrayList<>();
            for (Cours c : instance.getCoursSet()){
                liste.add(c);
            }
            return liste;
        }
        return null;
    }

    public ArrayList<String> getNotes(){

        if (instance == null){
            System.err.println("releve notes introuvable, aucune notes");
            return null;
        }    
        
        
        
        if (instance.getCoursSet() != null){
            ArrayList<String> liste = new ArrayList<>();
            for (Cours c : instance.getCoursSet()){
                liste.add(getNote(c));
            }
            return liste;
        }
        return null;
    }

    public float getGpa() {
        return gpa;
    }
}