package org.udem.ift2255.DTO;

import java.util.List;

public record QuerySessionCoursDTO (
    String session,
    List<String> cours,
    String programId
) {
}
