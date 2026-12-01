package org.udem.ift2255.utils;
import java.util.Scanner;

public class Semester {
    private String[] cours;
    private int credits;
    private int[] heuresCours;
    private int tempsHebdoHorsCours;
    private int tempsTotalRequis;
    private String[] sessions;

    public String[] getCours() {
        return cours;
    }

    public int getCredits() {
        return credits;
    }

    public int[] getHeuresCours() {
        return heuresCours;
    }

    public int saisirTempsHebdoHorsCours() {
        Scanner scanner = new Scanner(System.in);
        System.out.print("Entrez le temps hebdomadaire nécessaire sans tenir compte des cours: ");
        setTempsHebdoHorsCours(scanner.nextInt());
        return tempsHebdoHorsCours;
    }

    public int getTempsHebdoHorsCours() {
        return tempsHebdoHorsCours;
    }

    public int calculerTempsTotalRequis() {
        int nombretempsTotalRequis = 0;
        for (int index = 0; index < heuresCours.length; index += 1) {
            nombretempsTotalRequis += heuresCours[index];
        }
        tempsTotalRequis = nombretempsTotalRequis;
        return tempsTotalRequis;
    }

    public int getTempsTotalRequis() {
        return tempsTotalRequis;
    }

    public String[] getSessions() {
        String[] typeSession = {"A", "H", "E"};
        String[] sessions = new String[3];
        for (int i = 0; i < 3; i++) {
            if (i == 0) {
                sessions[i] = "26" + typeSession[i];
            }
            else {
                sessions[i] = "27" + typeSession[i];
            }   
        }
        return sessions;
    } 

    public void setCours(String[] cours) {
        this.cours = cours;
    }

    public void setCredits(int credits) {
        this.credits = credits;
    }

    public void setHeuresCours(int[] heuresCours) {
        this.heuresCours = heuresCours;
    }

    public void setTempsHebdoHorsCours(int tempsHebdoHorsCours) {
        this.tempsHebdoHorsCours = tempsHebdoHorsCours;
    }

    public void setTempsTotalRequis(int tempsTotalRequis) {
        this.tempsTotalRequis = tempsTotalRequis;
    }

    public void setSessions(String[] sessions){
        this.sessions = sessions;
    }
}