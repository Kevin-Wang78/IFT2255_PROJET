package org.udem.ift2255.DTO;

import java.util.ArrayList;

import org.udem.ift2255.model.Cours;
import org.udem.ift2255.model.ReleveNotes;

public record ProfileDTO (String nomPrincipal, String nomFamille, String id, String programme, ArrayList<Cours> coursSuivis, ArrayList<String> noteObtenues, float gpa){
    
    public static ProfileDTO createProfile(String nomPrincipal, String nomFamille, String id, String programme, ArrayList<Cours> coursSuivis, ArrayList<String> noteObtenues, float gpa) {
        if (nomPrincipal == null || nomFamille == null || id == null || programme == null || coursSuivis == null || noteObtenues == null) {
            System.out.println("Invalid profile data: one or more fields are null");
            return null;
        }

        if (coursSuivis.size() != noteObtenues.size()) {
            System.err.println("Mauvais format pour releve de notes");
            return null;
        }
        ProfileDTO profile = new ProfileDTO(nomPrincipal, nomFamille, id, programme, coursSuivis, noteObtenues, gpa);
        ReleveNotes.createInstance(ProfileDTO.toEntity(profile));

        return profile;
    }

    public static ReleveNotes toEntity(ProfileDTO profile) {
        if (profile == null) {
            System.err.println("Cannot convert null profile to releve de notes");
            return null;
        }
        
        return ReleveNotes.createProfile(profile.nomPrincipal(), profile.nomFamille(), profile.id(), profile.programme(), profile.coursSuivis(), profile.noteObtenues(), profile.gpa());
    }

    public static ProfileDTO toDTO(ReleveNotes releve){
        if (releve == null){
            System.err.println("Cannot convert null releve to profileDTO");
            return null;
        }

        return new ProfileDTO(releve.getNomPrincipal(), releve.getNomFamille(), releve.getId(), releve.getProgramme(), releve.getCours(), releve.getNotes(), releve.getGpa());
    }

    public static ProfileDTO getInstance(){
        System.out.println("instanced");
        return toDTO(ReleveNotes.getInstance());
    }

    public String getNomPrincipal() {
        return nomPrincipal;
    }

}
