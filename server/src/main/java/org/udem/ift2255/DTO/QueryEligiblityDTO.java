package org.udem.ift2255.DTO;

import java.util.List;
public record QueryEligiblityDTO(
        List<String> courseIds,
        double gpa,
        int totalCredits,
        List<String> completedCourses,
        String programId
) {
}
