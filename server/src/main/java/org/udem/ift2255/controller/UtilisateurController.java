package org.udem.ift2255.controller;

import io.javalin.http.Context;
import io.javalin.http.UploadedFile;
import org.udem.ift2255.DTO.ProgramBaseDTO;
import org.udem.ift2255.DTO.ProfileDTO;
import org.udem.ift2255.service.UtilisateurService;
import org.udem.ift2255.utils.ResultResponse;
import org.udem.ift2255.model.Cours;
import org.udem.ift2255.model.ReleveNotes;

import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.JsonNode;

import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

public class UtilisateurController {

    UtilisateurService utilisateurService = new UtilisateurService();
    
    public final void addTranscript(Context ctx) {
        ResultResponse<ProfileDTO> result = new ResultResponse<>();
        // System.out.println("form params: " + ctx.formParamMap());
        try {
            String nomPrincipal = ctx.formParam("nomPrincipal");
            String nomFamille = ctx.formParam("nomFamille");
            String matricule = ctx.formParam("matricule");

            String program = ctx.formParam("program");
            Float gpa = Float.parseFloat(ctx.formParam("gpa"));

            boolean repeat = (ctx.formParam("codeCours-0") != null);
            int i=0;
            ArrayList<Cours> cours = new ArrayList<>();
            ArrayList<String> notes = new ArrayList<>();

            while (repeat) {

                String nomCours = ctx.formParam("nomCours-"+i);
                String codeCours = ctx.formParam("codeCours-"+i);
                String note = ctx.formParam("note-"+i);
                int credit = Integer.parseInt(ctx.formParam("credit-"+i));

                cours.add(new Cours(codeCours, nomCours, credit));
                notes.add(note);
                
                if ((ctx.formParam("codeCours-"+(i+1))) == null) {
                    repeat = false;
                }
                i++;
            }

            ProfileDTO profile = ProfileDTO.createProfile(nomPrincipal, nomFamille, matricule, program, cours, notes, gpa);
        
            if (!(profile == null)) {
                result.setSuccess(true);
                result.setData(profile);
                ctx.json(result);
                ctx.status(200);
            } else {
                result.setSuccess(false);
                result.setMessage("Releve de notes invalide");
                ctx.json(result);
                ctx.status(400);
            }

        } catch (Exception err) {
            err.printStackTrace();
            result.setSuccess(false);
            result.setMessage("Error configurating releve de notes");
            ctx.json(result);
            ctx.status(400);
        }
    }

    public final void getTranscript(Context ctx) {
        ReleveNotes releve = ReleveNotes.getInstance();
        ResultResponse<ReleveNotes> result = new ResultResponse<>();

        if (!(releve == null)){
            result.setSuccess(true);
            result.setData(releve);
            ctx.json(result);
            ctx.status(200);
        } else {
            //ne veut que dire qu'il n'y a pas d'instance de releve cree.
            result.setSuccess(false);
            result.setData(null);
            ctx.json(result);
            ctx.status(200);
        }
    }

    public final void uploadTranscript(Context ctx) {
        ResultResponse<ProfileDTO> result = new ResultResponse<ProfileDTO>();

        try {
            UploadedFile file = ctx.uploadedFile("file");
            if (file == null) throw new IllegalArgumentException("No file received");
            if (file.size() > 1_000_000) throw new IllegalArgumentException("File too large");

            String json = new String(file.content().readAllBytes(), StandardCharsets.UTF_8);
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(json);

            String nomPrincipal = root.path("nomPrincipal").asString();
            String nomFamille = root.path("nomFamille").asString();
            String matricule = root.path("id").asString();
            String program = root.path("programme").asString();
            float gpa = root.path("gpa").asFloat();

            ArrayList<Cours> cours = new ArrayList<>();
            for (JsonNode c : root.path("cours")){
                cours.add(new Cours(
                    c.path("code").asString(),
                    c.path("nom").asString(),
                    c.path("credit").asInt()));
            }

            ArrayList<String> notes = new ArrayList<>();
            for (JsonNode n : root.path("notes")){
                notes.add(n.asString());
            }

            ProfileDTO profile = ProfileDTO.createProfile(nomPrincipal, nomFamille, matricule, program, cours, notes, gpa);

            // System.out.println(profile);
            validate(profile);

            if (profile != null){
                result.setSuccess(true);
                result.setData(profile);
                ctx.json(result);
                ctx.status(200);
            } else {
                result.setSuccess(false);
                result.setMessage("Releve de notes invalide");
                ctx.json(result);
                ctx.status(400);
            }

        } catch (Exception err) {
            err.printStackTrace();
            result.setSuccess(false);
            result.setMessage(err.getMessage());
            ctx.status(400);
            ctx.json(result);
        }
    }

    private void validate(ProfileDTO profile){
        if (profile.nomPrincipal() == null || profile.nomPrincipal().isBlank()){
            throw new IllegalArgumentException("Nom principal est vide");
        }

        if (profile.nomFamille() == null || profile.nomFamille().isBlank()){
            throw new IllegalArgumentException("Nom famille est vide");
        }

        if (profile.id() == null || profile.id().isBlank()){
            throw new IllegalArgumentException("Matricule est vide");
        }

        if (profile.programme() == null || profile.programme().isBlank()){
            throw new IllegalArgumentException("Programme est vide");
        }

        if (profile.gpa() < 0 || profile.gpa() > 4.3f){
            throw new IllegalArgumentException("Gpa est incorrect");
        }

        if (profile.cours() != null){
            for (Cours cours : profile.cours()){
                if (cours.getCode() == null || cours.getCode().isBlank() || cours.getCredit() <= 0){
                    throw new IllegalArgumentException("Cours invalide : " + cours.getCode());
                }
            }    
        }
        

    }
}
