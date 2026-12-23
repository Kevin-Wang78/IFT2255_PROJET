package org.udem.ift2255.repository;

import org.jdbi.v3.core.Handle;
import org.jdbi.v3.core.HandleCallback;
import org.jdbi.v3.core.Jdbi;
import org.jdbi.v3.core.result.ResultIterable;
import org.jdbi.v3.core.statement.Query;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.udem.ift2255.model.CoursEvalue;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CoursEvalueRepositoryTest {

    private CoursEvalueRepository coursEvalueRepository;
    Jdbi jdbi = mock(Jdbi.class);
    Handle handle = mock(Handle.class);
    Query query = mock(Query.class);
    @SuppressWarnings("unchecked")
    private final ResultIterable<CoursEvalue> iterable = mock(ResultIterable.class);

    @BeforeEach
    void setUp() {
        coursEvalueRepository = new CoursEvalueRepository(jdbi);
    }

    @Test
    void findByCours() {
        CoursEvalue expected = new CoursEvalue();
        when(jdbi.withHandle(any())).thenAnswer(invocation -> {
            HandleCallback<CoursEvalue, RuntimeException> callback = invocation.getArgument(0);
            return callback.withHandle(handle);
        });
        when(handle.createQuery("SELECT * FROM cours_evalue WHERE cours = :cours")).thenReturn(query);
        when(query.bind("cours", "IFT2255")).thenReturn(query);
        when(query.mapToBean(CoursEvalue.class)).thenReturn(iterable);
        when(iterable.findOne()).thenReturn(Optional.of(expected));

        CoursEvalue actual = coursEvalueRepository.findByCours("IFT2255");

        assertSame(expected, actual);
        verify(query).bind("cours", "IFT2255");

    }

    @Test
    void create() {
    }

    @Test
    void update() {
    }

    @Test
    void getCourseRating() {
    }

    @Test
    void recalculer() {
    }

    @Test
    void getCommentList() {
    }
}