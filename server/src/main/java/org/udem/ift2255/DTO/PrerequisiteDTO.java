package org.udem.ift2255.DTO;

import java.util.List;

public record PrerequisiteDTO (
        String courseId,
        List<String> prerequisiteCourseIds
){
}
