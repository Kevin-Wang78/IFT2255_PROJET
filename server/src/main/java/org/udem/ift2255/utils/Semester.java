package org.udem.ift2255.utils;
import org.udem.ift2255.DTO.SessionDTO;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Scanner;

public class Semester {
    private String[] cours;
    private int credits;
    private int[] heuresCours;
    private int tempsHebdoHorsCours;
    private int tempsTotalRequis;
    private String[] sessions;


    private static final char[] TYPE_SESSION = {'H', 'E', 'A'};
    private static final String[] JOUR_DE_SEMAINE_SHORT_DESC = {
            "Lu",
            "Ma",
            "Me",
            "Je",
            "Ve",
            "Sa",
            "Di"
    };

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

    public static List<SessionDTO> get10Sessions() {
        LocalDate today = LocalDate.now();
        List<SessionDTO> sessions = new ArrayList<>();
        // next 10 sessions
        int startingSessionTypeIndex = getStartingSessionTypeIndex(today);
        for (int i = startingSessionTypeIndex; i < startingSessionTypeIndex + 10; i++) {
            int year = today.getYear() + (i / 3);
            char type = TYPE_SESSION[i % 3];
            String shortFormat = getYearShortFormat(year);
            String code = TYPE_SESSION[i % 3] +shortFormat ;
            String description = year + "-" + getSessionDescription(type);
            sessions.add(new SessionDTO(code, description));
        }
        return sessions;
    }

    public static SessionDTO generateSession(int year, String sessionType) {
        if (sessionType.trim().isEmpty() || sessionType.length() != 1) {
            return null;
        }

        if (year < 2000 || year > 2100) {
            return null;
        }

        for (char type : TYPE_SESSION) {
            if (type == sessionType.charAt(0)) {
                String shortFormat = getYearShortFormat(year);
                String code = shortFormat + type;
                String description = year + "-" + getSessionDescription(type);
                return new SessionDTO(code, description);
            }
        }
        return null;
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

    public static String getYearShortFormat(int year) {
        String shortFormat = String.valueOf(year).substring(2, 4);
        return shortFormat;
    }

    public static String getSessionDescription(char type) {
        switch (type) {
            case 'H': return "Hiver";
            case 'E': return "Été";
            case 'A': return "Automne";
            default: return "Inconnu";
        }
    }
    public static int getStartingSessionTypeIndex(LocalDate today) {
        int month = today.getMonthValue();
        if (month >= 1 && month <= 4) {
            return 0; // Hiver
        } else if (month >= 5 && month <= 8) {
            return 1; // Été
        } else {
            return 2; // Automne
        }
    }

    public static String getJourDeSemaineShortDesc(int jourSemaine) {
        if (jourSemaine < 1 || jourSemaine > 7) {
            throw new IllegalArgumentException("Le jour de la semaine doit être compris entre 1 et 7.");
        }
        return JOUR_DE_SEMAINE_SHORT_DESC[jourSemaine - 1];
    }
}