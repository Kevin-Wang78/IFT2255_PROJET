package org.udem.ift2255.model;

public class ReleveNotes {
    private String codeCours;
    private float note;

    public ReleveNotes(String codeCours, float note) {
        this.codeCours = codeCours;
        this.note = note;
    }

    float[] tableauPoints = {0.0, 0.5, 1.0, 1.3, 1.7, 2.0, 2.3, 2.7, 3.0, 3.3, 3.7, 4.0, 4.3};
    String[] tableauNotes = {"F", "E", "D", "D+", "C-", "C", "C+", "B-", "B", "B+", "A-", "A", "A+"};

    public String ConvertirEnLitterale() {
        for (int k = 0; k < tableauPoints.length; k++) {
            if (note == tableauPoints[k]) {
                return tableauNotes[k];
            }
            else {
                continue;
            }
        }
    }

    public float ConvertirNumerique(String note) {
        for (int indice = 0; indice < tableauNotes.length; indice++) {
            if (note == tableauNotes[indice]) {
                return tableauPoints[indice];
            }
            else {
                continue;
            }
        }
    }
}