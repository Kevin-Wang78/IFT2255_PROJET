package org.udem.ift2255.model;

public enum TypeSeance {
    THEORIE("Théorie"),
    PRATIQUE("Pratique"),
    INTRA("Intra"),
    FINAL("Final"),
    LAB("Laboratoire");

    private final String displayName;

    TypeSeance(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}