package org.udem.ift2255.DTO;

import java.util.ArrayList;

import org.udem.ift2255.model.Cours;
import org.udem.ift2255.model.ReleveNotes;

public record ProfileDTO (String nomPrincipal, String nomFamille, String id, String programme, ArrayList<Cours> cours, ArrayList<String> notes, float gpa){
    
    public static ProfileDTO createProfile(String nomPrincipal, String nomFamille, String id, String programme, ArrayList<Cours> cours, ArrayList<String> notes, float gpa) {
        if (nomPrincipal == null || nomFamille == null || id == null || programme == null || cours == null || notes == null) {
            System.out.println("Invalid profile data: one or more fields are null");
            return null;
        }

        if (cours.size() != notes.size()) {
            System.err.println("Mauvais format pour releve de notes");
            return null;
        }
        ProfileDTO profile = new ProfileDTO(nomPrincipal, nomFamille, id, programme, cours, notes, gpa);
        ReleveNotes.createInstance(ProfileDTO.toEntity(profile));

        return profile;
    }

    public static ReleveNotes toEntity(ProfileDTO profile) {
        if (profile == null) {
            System.err.println("Cannot convert null profile to releve de notes");
            return null;
        }
        
        return ReleveNotes.createProfile(profile.nomPrincipal(), profile.nomFamille(), profile.id(), profile.programme(), profile.cours(), profile.notes(), profile.gpa());
    }

    public static ProfileDTO toDTO(ReleveNotes releve){
        if (releve == null){
            System.err.println("Cannot convert null releve to profileDTO");
            return null;
        }

        return ProfileDTO.createProfile(releve.getNomPrincipal(), releve.getNomFamille(), releve.getId(), releve.getProgramme(), releve.getCours(), releve.getNotes(), releve.getGpa());
    }

    public static ProfileDTO getInstance(){
        // System.out.println("instanced");
        return toDTO(ReleveNotes.getInstance());
    }

    public String getNomPrincipal() {
        return nomPrincipal;
    }

}
