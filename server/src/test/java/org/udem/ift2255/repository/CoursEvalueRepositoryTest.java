package org.udem.ift2255.repository;

import org.jdbi.v3.core.Handle;
import org.jdbi.v3.core.HandleCallback;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.result.ResultBearing;
import org.jdbi.v3.core.result.ResultIterable;
import org.jdbi.v3.core.statement.Query;
import org.jdbi.v3.core.statement.Update;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.udem.ift2255.model.CoursEvalue;

import java.util.Optional;

import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

class CoursEvalueRepositoryTest {

    private CoursEvalueRepository coursEvalueRepository;
    Jdbi jdbi = mock(Jdbi.class);
    Handle handle = mock(Handle.class);
    Update update = mock(Update.class);
    Query query = mock(Query.class);
    ResultBearing resultBearing = mock(ResultBearing.class);
    ResultIterable<Long> resultIterable = mock(ResultIterable.class);
    @SuppressWarnings("unchecked")
    private final ResultIterable<CoursEvalue> iterable = mock(ResultIterable.class);

    @BeforeEach
    void setUp() {
        coursEvalueRepository = new CoursEvalueRepository(jdbi);
    }

    @Test
    void findByCours() {
        // arrange
        CoursEvalue expected = new CoursEvalue();
        when(jdbi.withHandle(any())).thenAnswer(invocation -> {
            HandleCallback<CoursEvalue, RuntimeException> callback = invocation.getArgument(0);
            return callback.withHandle(handle);
        });
        when(handle.createQuery("SELECT * FROM cours_evalue WHERE cours = :cours")).thenReturn(query);
        when(query.bind("cours", "IFT2255")).thenReturn(query);
        when(query.mapToBean(CoursEvalue.class)).thenReturn(iterable);
        when(iterable.findOne()).thenReturn(Optional.of(expected));

        // act
        CoursEvalue actual = coursEvalueRepository.findByCours("IFT2255");

        // assert
        assertSame(expected, actual);
        verify(query).bind("cours", "IFT2255");

    }

    @Test
    void create() {
        // // arrange
        // CoursEvalue cours = new CoursEvalue();
        // cours.setCours("IFT1111");
        // cours.setDifficulteMoyenne(3.5);
        // cours.setHeuresConsacresMoyenne(12.2);
        // cours.setCommentaireCount(3);

        // long generatedId = 1L;

        // when(jdbi.withHandle(any())).thenAnswer(invocation -> {
        //     HandleCallback<CoursEvalue, RuntimeException> callback = invocation.getArgument(0);
        //     return callback.withHandle(handle);
        // });

        // when(handle.createUpdate("UPDATE cours_evalue SET difficulteMoyenne = :difficulteMoyenne, " +
        //                             "heuresConsacresMoyenne = :heuresConsacresMoyenne, " +
        //                             "commentaireCount = :commentaireCount WHERE cours = :cours")).thenReturn(update);
        // when(update.bind("cours", anyString())).thenReturn(update);
        // when(update.bind("difficulteMoyenne", anyString())).thenReturn(update);
        // when(update.bind("heuresConsacresMoyenne", anyDouble())).thenReturn(update);
        // when(update.bind("commentaireCount", anyInt())).thenReturn(update);
       
        // when(update.executeAndReturnGeneratedKeys()).thenReturn(resultBearing);
        // when(resultBearing.mapTo(Long.class)).thenReturn(resultIterable);
        // when(resultIterable.one()).thenReturn(generatedId);

        // // act
        // CoursEvalue actual = coursEvalueRepository.update(cours);

        // // assert
        // assertNotNull(actual);
        // assertSame(cours, actual);
        // assertEquals(generatedId, actual.getId());
    }

    @Test
    void update() {
    }

    @Test
    void getCourseRating() {
        // arrange
        List<CoursEvalue> expected = new ArrayList<>();
        expected.add(new CoursEvalue());
        expected.add(new CoursEvalue());
        expected.add(new CoursEvalue());
        expected.add(new CoursEvalue());

        List<String> courseCodes = new ArrayList<>();
        courseCodes.add("IFT1111");
        courseCodes.add("IFT2222");
        courseCodes.add("IFT3333");
        courseCodes.add("IFT4444");

        when(jdbi.withHandle(any())).thenAnswer(invocation -> {
            HandleCallback<CoursEvalue, RuntimeException> callback = invocation.getArgument(0);
            return callback.withHandle(handle);
        });

        when(handle.createQuery("SELECT * FROM cours_evalue WHERE cours IN (<courseCodes>)")).thenReturn(query);
        when(query.bindList("courseCodes", courseCodes)).thenReturn(query);
        when(query.mapToBean(CoursEvalue.class)).thenReturn(iterable);
        when(iterable.list()).thenReturn(expected);

        // act
        List<CoursEvalue> actual = coursEvalueRepository.getCourseRating(courseCodes);

        // assert
        assertEquals(expected, actual);
        assertEquals(4, actual.size());
    }

    @Test
    void getCourseRatingFailIsNull() {
        // arrange
        List<String> coursesCode = null;

        // act
        List<CoursEvalue> actual = coursEvalueRepository.getCourseRating(coursesCode);

        // assert
        assertSame(List.of(), actual);
    }

    @Test
    void getCourseRatingFailIsEmpty() {
        // arrange
        List<String> coursesCode = new ArrayList<>();

        // act
        List<CoursEvalue> actual = coursEvalueRepository.getCourseRating(coursesCode);

        // assert
        assertTrue(actual.isEmpty());
    }

    // @Test
    // void recalculer() {
    //     // arrange
    //     List<CoursEvalue> expected = new ArrayList<>();
    //     expected.add(new CoursEvalue());
    //     expected.add(new CoursEvalue());
    //     expected.add(new CoursEvalue());
    //     expected.add(new CoursEvalue());

    //     List<String> courseCodes = new ArrayList<>();
    //     courseCodes.add("IFT1111");
    //     courseCodes.add("IFT2222");
    //     courseCodes.add("IFT3333");
    //     courseCodes.add("IFT4444");

    //     when(jdbi.withHandle(any())).thenAnswer(invocation -> {
    //         HandleCallback<CoursEvalue, RuntimeException> callback = invocation.getArgument(0);
    //         return callback.withHandle(handle);
    //     });

    //     when(handle.createQuery("SELECT cours, difficulteMoyenne, heuresConsacresMoyenne" +
    //                                 " FROM cours_evalue WHERE cours IN (<courseCodes>)")
    //     ).thenReturn(query);
    //     when(query.bindList("courseCodes", courseCodes)).thenReturn(query);
    //     when(query.mapToBean(CoursEvalue.class)).thenReturn(iterable);
    //     when(iterable.list()).thenReturn(expected);

    //     // act
    //     List<CoursEvalue> actual = coursEvalueRepository.getCommentList(courseCodes);

    //     // assert
    //     assertEquals(expected, actual);
    //     assertEquals(2, actual.size());
    // }

    @Test
    void getCommentListSuccess() {
        // arrange
        List<CoursEvalue> expected = new ArrayList<>();
        expected.add(new CoursEvalue());
        expected.add(new CoursEvalue());

        List<String> courseCodes = new ArrayList<>();
        courseCodes.add("IFT1111");
        courseCodes.add("IFT2222");

        when(jdbi.withHandle(any())).thenAnswer(invocation -> {
            HandleCallback<CoursEvalue, RuntimeException> callback = invocation.getArgument(0);
            return callback.withHandle(handle);
        });

        when(handle.createQuery("SELECT cours, difficulteMoyenne, heuresConsacresMoyenne" +
                                    " FROM cours_evalue WHERE cours IN (<courseCodes>)")
        ).thenReturn(query);
        when(query.bindList("courseCodes", courseCodes)).thenReturn(query);
        when(query.mapToBean(CoursEvalue.class)).thenReturn(iterable);
        when(iterable.list()).thenReturn(expected);

        // act
        List<CoursEvalue> actual = coursEvalueRepository.getCommentList(courseCodes);

        // assert
        assertEquals(expected, actual);
        assertEquals(2, actual.size());
    }

    @Test
    void getCommentListFailIsNull() {
        // arrange
        List<String> coursesCode = null;

        // act
        List<CoursEvalue> actual = coursEvalueRepository.getCommentList(coursesCode);

        // assert
        assertSame(List.of(), actual);
    }

    @Test
    void getCommentListFailIsEmpty() {
        // arrange
        List<String> coursesCode = new ArrayList<>();

        // act
        List<CoursEvalue> actual = coursEvalueRepository.getCommentList(coursesCode);

        // assert
        assertTrue(actual.isEmpty());
    }
}