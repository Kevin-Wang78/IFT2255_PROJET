package org.udem.ift2255.controller;

import io.javalin.http.Context;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;
import org.udem.ift2255.DTO.*;
import org.udem.ift2255.model.*;
import io.javalin.http.UploadedFile;
import org.udem.ift2255.service.UtilisateurService;
import org.udem.ift2255.utils.ResultResponse;
import org.udem.ift2255.utils.Semester;

import tools.jackson.databind.ObjectMapper;
import tools.jackson.databind.JsonNode;

import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;


import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

class UtilisateurControlleurTest {

    private final Context ctx = mock(Context.class, RETURNS_SELF);
    private final UtilisateurController utilisateurControlleur = new UtilisateurController();
    private final UploadedFile file = mock(UploadedFile.class);

    @Test
    void TestAddTranscriptSuccess() {
        // arrange
        when(ctx.formParam("nomPrincipal")).thenReturn("prenom");
        when(ctx.formParam("nomFamille")).thenReturn("nom");
        when(ctx.formParam("matricule")).thenReturn("matriculeNumber");
        when(ctx.formParam("program")).thenReturn("111111");
        when(ctx.formParam("gpa")).thenReturn("4.0");

        when(ctx.formParam("codeCours-0")).thenReturn("IFT1111");
        when(ctx.formParam("nomCours-0")).thenReturn("IFT1111");
        when(ctx.formParam("note-0")).thenReturn("IFT1111");
        when(ctx.formParam("credit-0")).thenReturn("3");

        when(ctx.formParam("codeCours-1")).thenReturn(null);

        // act
        utilisateurControlleur.addTranscript(ctx);

        // assert
        verify(ctx).status(200);
        verify(ctx).json(any(ResultResponse.class));
        verify(ctx).json(argThat(result -> {
            ResultResponse<ProfileDTO> res = (ResultResponse<ProfileDTO>) result;
            IO.println("res.getData() = " + res.getData());
            return res.isSuccess();
        }));
    }

    @Test
    void TestGetTranscriptSuccess() {
        // arrange
        // act
        utilisateurControlleur.getTranscript(ctx);

        // assert
        verify(ctx).status(200);
        verify(ctx).json(any(ResultResponse.class));
        verify(ctx).json(argThat(result -> {
            ResultResponse<ReleveNotes> res = (ResultResponse<ReleveNotes>) result;
            IO.println("res.getData() = " + res.getData());
            return res.isSuccess();
        }));

    }

    @Test
    void TestUploadTranscriptSuccess() {
        // arrange
        String json = """
            {
                "nomPrincipal": "John",
                "nomFamille": "Brook",
                "id": "11111111",
                "programme": "111111",
                "gpa": 4.0,
                "cours": [
                    {
                        "code": "IFT1111",
                        "nom": "Introduction informatique",
                        "credit": 3
                    },
                    {
                        "code": "IFT2222",
                        "nom": "Genie Logiciel",
                        "credit": 3
                    }
                ],
                "notes": ["A", "B"]
            }
            """;

        byte[] fileContent = json.getBytes(StandardCharsets.UTF_8);
        

        // act
        when(ctx.uploadedFile("file")).thenReturn(file);
        when(file.size()).thenReturn((long) fileContent.length);
        when(file.content()).thenReturn(new ByteArrayInputStream(fileContent));
        utilisateurControlleur.uploadTranscript(ctx);

        // assert
        verify(ctx).status(200);
        verify(ctx).json(any(ResultResponse.class));
        verify(ctx).json(argThat(result -> {
            ResultResponse<ReleveNotes> res = (ResultResponse<ReleveNotes>) result;
            IO.println("res.getData() = " + res.getData());
            return res.isSuccess();
        }));
    }

    @Test
    void TestUploadTranscriptFailNoFile() {
        // arrange
        when(ctx.uploadedFile("file")).thenReturn(null);

        // act
        utilisateurControlleur.uploadTranscript(ctx);

        // assert
        verify(ctx).status(400);
        verify(ctx).json(any(ResultResponse.class));
        verify(ctx).json(argThat(result -> {
            ResultResponse<ReleveNotes> res = (ResultResponse<ReleveNotes>) result;
            IO.println("res.getData() = " + res.getData());
            return !res.isSuccess();
        }));
    }

    
}