package org.udem.ift2255.controller;

import io.javalin.http.Context;
import org.jetbrains.annotations.NotNull;
import org.udem.ift2255.DTO.*;
import org.udem.ift2255.model.Commentaire;
import org.udem.ift2255.model.GroupeCours;
import org.udem.ift2255.service.CommentaireService;
import org.udem.ift2255.service.PlanificationService;
import org.udem.ift2255.utils.ResultResponse;
import org.udem.ift2255.utils.Semester;

import java.util.ArrayList;
import java.util.List;

public class PlanificationController {
    private final PlanificationService planificationService;

    public PlanificationController(PlanificationService planificationService) {
        this.planificationService = planificationService;
//        this.planificationService = new PlanificationService(commentaireService);
    }

    public final void getAllPrograms(Context ctx) {
        List<ProgramBaseDTO> returnList = planificationService.getProgramList();
        ResultResponse<List<ProgramBaseDTO>> result = new ResultResponse<>();

        if (!returnList.isEmpty()) {
            result.setSuccess(true);
            result.setData(returnList);
            ctx.json(result);
            ctx.status(200);
        } else {
            result.setSuccess(false);
            result.setMessage("Programs not found");
            ctx.json(result);
            ctx.status(404);
        }

    }

    public final void getScheduleList(Context ctx) {
        ResultResponse<List<GroupeCoursDTO>> result = new ResultResponse<>();
        try {
            QuerySessionCoursDTO reqCours = ctx.bodyAsClass(QuerySessionCoursDTO.class);
            if (reqCours == null
                    || reqCours.session() == null || reqCours.session().trim().isEmpty()
                    || reqCours.cours() == null || reqCours.cours().isEmpty()
                    || reqCours.programId() == null || reqCours.programId().trim().isEmpty()) {
                throw new IllegalArgumentException("Invalid request body: session, cours, and programId are required.");
            }
            List<GroupeCoursDTO> returnList = planificationService.getScheduleList(reqCours.cours(), reqCours.session(), reqCours.programId());

            result.setSuccess(true);
            result.setData(returnList);
            ctx.json(result);
            ctx.status(200);
        } catch (IllegalArgumentException e) {
            result.setSuccess(false);
            result.setMessage("Erreur de validation : " + e.getMessage());
            ctx.status(400).json(result);
        } catch (Exception e) {
            result.setSuccess(false);
            result.setMessage("Erreur interne du serveur : " + e.getMessage());
            ctx.status(500).json(result);
        }
    }

    public final void createPlannification(Context ctx) {
        ctx.result("planification created");
    }

    public void getNext10Sessions(Context ctx) {
        List<SessionDTO> returnList = Semester.get10Sessions();
        ResultResponse<List<SessionDTO>> result = new ResultResponse<>();

        if (!returnList.isEmpty()) {
            result.setSuccess(true);
            result.setData(returnList);
            ctx.json(result);
            ctx.status(200);
        } else {
            result.setSuccess(false);
            result.setMessage("Sessions not found");
            ctx.json(result);
            ctx.status(404);
        }
    }

    public void generateSession(Context ctx) {
        ResultResponse<SessionDTO> result = new ResultResponse<>();
        try {
            String yearParam = ctx.queryParam("year");
            String sessionTypeParam = ctx.queryParam("sessionType");
            SessionDTO session = Semester.generateSession(Integer.parseInt(yearParam), sessionTypeParam);

            if (session != null) {
                result.setSuccess(true);
                result.setData(session);
                ctx.json(result);
                ctx.status(200);
            } else {
                result.setSuccess(false);
                result.setMessage("Invalid year or session type");
                ctx.json(result);
                ctx.status(400);
            }
        } catch (Exception e) {
            result.setSuccess(false);
            result.setMessage("Error generating session: " + e.getMessage());
            ctx.status(400);
        }
    }

    public void getProgramDetail(Context ctx) {
        ResultResponse<ProgramDetailDTO> result = new ResultResponse<>();
        try {
            String programId = ctx.pathParam("programId");
            ProgramDetailDTO program = planificationService.getProgramDetail(programId);

            if (program != null) {
                result.setSuccess(true);
                result.setData(program);
                ctx.json(result);
                ctx.status(200);
            } else {
                result.setSuccess(false);
                result.setMessage("Program not found");
                ctx.json(result);
                ctx.status(404);
            }
        } catch (Exception e) {
            result.setSuccess(false);
            result.setMessage("Error retrieving program: " + e.getMessage());
            ctx.status(500).json(result);
        }
    }

    public void checkEligibility(@NotNull Context ctx) {
    ResultResponse  <List<PrerequisiteDTO>> result = new ResultResponse<>();

        try {
            // from body
            QueryEligiblityDTO requestBody = ctx.bodyAsClass(QueryEligiblityDTO.class);
            if (requestBody == null
                    || requestBody.courseIds() == null || requestBody.courseIds().isEmpty()
                    || requestBody.gpa() < 0
                    || requestBody.totalCredits() < 0
                    || requestBody.completedCourses() == null
                    || requestBody.programId() == null
                    || requestBody.programId().trim().isEmpty()
            ) {
                throw new IllegalArgumentException("Invalid request body: GPA, totalCredits, completedCourses, and programId are required.");
            }
            List<PrerequisiteDTO> eligibleCourses = planificationService.checkEligibilities(
                    requestBody.courseIds(),
                    requestBody.gpa(), requestBody.totalCredits(),
                    requestBody.completedCourses(), requestBody.programId()
            );
            result.setSuccess(true);
            result.setData(eligibleCourses);
            ctx.json(result);
            ctx.status(200);
        } catch (IllegalArgumentException e) {
            result.setSuccess(false);
            result.setMessage("Validation error: " + e.getMessage());
            ctx.status(400).json(result);
            }
        catch (Exception e) {
            result.setSuccess(false);
            result.setMessage("Error checking eligibility: " + e.getMessage());
            ctx.status(500).json(result);
        }
    }
}
