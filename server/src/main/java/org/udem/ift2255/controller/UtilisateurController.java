package org.udem.ift2255.controller;

import io.javalin.http.Context;
import org.udem.ift2255.DTO.ProgramBaseDTO;
import org.udem.ift2255.DTO.ProfileDTO;
import org.udem.ift2255.service.UtilisateurService;
import org.udem.ift2255.utils.ResultResponse;
import org.udem.ift2255.model.Cours;
import org.udem.ift2255.model.ReleveNotes;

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
            // result.setSuccess(false);
            ctx.json(result);
        }
    }
}
