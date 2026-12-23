package org.udem.ift2255.controller;

import io.javalin.http.Context;
import org.junit.jupiter.api.Test;
import org.udem.ift2255.DTO.*;
import org.udem.ift2255.model.*;
import org.udem.ift2255.service.CommentaireService;
import org.udem.ift2255.service.PlanificationService;

import org.udem.ift2255.utils.ResultResponse;
import org.udem.ift2255.utils.Semester;

import java.util.ArrayList;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

class PlanificationControllerTest {

    private final Context ctx = mock(Context.class, RETURNS_SELF);
    private final CommentaireService commentaireService = mock(CommentaireService.class);
    private final PlanificationService planificationService = mock(PlanificationService.class);
    private final PlanificationController planificationController = new PlanificationController(planificationService);
    private final Semester semesterMock = mock(Semester.class);


    @Test
    void testGetAllProgramsSuccess() {
        // arrange
        List<ProgramBaseDTO> programs = new ArrayList<>();
        programs.add(new ProgramBaseDTO("111111", "Program 1"));
        programs.add(new ProgramBaseDTO("222222", "Program 2"));
        when(planificationService.getProgramList()).thenReturn(programs);

        // act
        planificationController.getAllPrograms(ctx);

        // assert
        verify(ctx).status(200);
        verify(ctx).json(any(ResultResponse.class));
        verify(ctx).json(argThat(result -> {
            ResultResponse<List<ProgramBaseDTO>> res = (ResultResponse<List<ProgramBaseDTO>>) result;
            IO.println("res.getData() = " + res.getData());
            return res.isSuccess() && res.getData().size() == 2;
        }));
    }

    @Test
    void testGetScheduleListSuccess() {
        // arrange
        List<GroupeCoursDTO> liste = new ArrayList<>();

        liste.add(new GroupeCoursDTO("id1", "name1", "courseid1", "coursename1", "desc1", 3, "session1", null, null, null, 1.0, 1.0));
        liste.add(new GroupeCoursDTO("id1", "name1", "courseid1", "coursename1", "desc1", 3, "session1", null, null, null, 1.0, 1.0));

        List<String> cours = new ArrayList<>();
        cours.add("IFT1111");
        cours.add("IFT2222");
        cours.add("MAT1111");

        QuerySessionCoursDTO reqCours = new QuerySessionCoursDTO("H23", cours, "111111");
        when(ctx.bodyAsClass(QuerySessionCoursDTO.class)).thenReturn(reqCours);
        when(planificationService.getScheduleList(reqCours.cours(), reqCours.session(), reqCours.programId())).thenReturn(liste);

        // act
        planificationController.getScheduleList(ctx);

        // assert
        verify(ctx).status(200);
        verify(ctx).json(any(ResultResponse.class));
        verify(ctx).json(argThat(result -> {
            ResultResponse<List<GroupeCoursDTO>> res = (ResultResponse<List<GroupeCoursDTO>>) result;
            IO.println("res.getData() = " + res.getData());
            return res.isSuccess(); 
        }));
    }

    @Test
    void testGetNext10SessionsSuccess() {
        // arrange
        // act
        planificationController.getNext10Sessions(ctx);

        // assert
        verify(ctx).status(200);
        verify(ctx).json(any(ResultResponse.class));
        verify(ctx).json(argThat(result -> {
            ResultResponse<List<SessionDTO>> res = (ResultResponse<List<SessionDTO>>) result;
            IO.println("res.getData() = " + res.getData());
            return res.isSuccess() && res.getData().size() == 10;
        }));
    }

    @Test
    void testGetProgramDetail() {
        // arrange
        List<CoursBref> coursBref = new ArrayList<>();
        coursBref.add(new CoursBref("", 0));

        List<Bloc> blocs = new ArrayList<>();
        blocs.add(new Bloc("", "", "", 1, 0, coursBref));

        List<Orientation> orientation = new ArrayList<>();
        orientation.add(new Orientation());

        Programme program = new Programme("", "", blocs, orientation);

        ProgramDetailDTO programs = ProgramDetailDTO.fromEntity(program);

        String programId = "";

        when(ctx.pathParam("programId")).thenReturn(programId);
        when(planificationService.getProgramDetail(programId)).thenReturn(programs);

        // act
        planificationController.getProgramDetail(ctx);

        // assert
        verify(ctx).status(200);
        verify(ctx).json(any(ResultResponse.class));
        verify(ctx).json(argThat(result -> {
            ResultResponse<ProgramDetailDTO> res = (ResultResponse<ProgramDetailDTO>) result;
            IO.println("res.getData() = " + res.getData());
            return res.isSuccess();
        }));
    }

    @Test
    void testCheckEligibilitySuccess() {
        // arrange
        QueryEligiblityDTO query = new QueryEligiblityDTO(List.of("IFT2222", "IFT3333"),4.2, 12,
                List.of("IFT1111", "MAT1111"), "111111");
        when(ctx.bodyAsClass(QueryEligiblityDTO.class)).thenReturn(query);

        // act
        planificationController.checkEligibility(ctx);

        // assert
        verify(ctx).status(200);
        verify(ctx).json(argThat(result -> {
            ResultResponse<List<String>> res = (ResultResponse<List<String>>) result;
            return res.isSuccess();
        }));
    }

    @Test
    void testCheckEligibilityFail_illegal_argument() {
        // arrange
        QueryEligiblityDTO query = new QueryEligiblityDTO(List.of(),3.5, 6,
                List.of("IFT1111", "MAT1111"), "111111");
        when(ctx.bodyAsClass(QueryEligiblityDTO.class)).thenReturn(query);

        // act
        planificationController.checkEligibility(ctx);

        // assert
        verify(ctx).status(400);
        verify(ctx).json(argThat(result -> {
            ResultResponse<List<String>> res = (ResultResponse<List<String>>) result;
            return !res.isSuccess() && res.getMessage().contains("Validation error: " );
        }));

    }
}