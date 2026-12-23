package org.udem.ift2255.controller;

import io.javalin.http.Context;
import org.junit.jupiter.api.Test;
import org.udem.ift2255.DTO.ProgramBaseDTO;
import org.udem.ift2255.DTO.QueryEligiblityDTO;
import org.udem.ift2255.service.CommentaireService;
import org.udem.ift2255.service.PlanificationService;

import org.udem.ift2255.utils.ResultResponse;

import java.util.ArrayList;
import java.util.List;

import static org.mockito.Mockito.*;

class PlanificationControllerTest {

    private final Context ctx = mock(Context.class, RETURNS_SELF);
    private final CommentaireService commentaireService = mock(CommentaireService.class);
    private final PlanificationService planificationService = mock(PlanificationService.class);
    private final PlanificationController planificationController = new PlanificationController(planificationService);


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
    }

    @Test
    void testGetNext10SessionsSuccess() {
    }

    @Test
    void testGetProgramDetail() {
    }

    @Test
    void testCheckEligibilitySuccess() {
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