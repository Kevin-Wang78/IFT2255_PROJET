package org.udem.ift2255.model;

import lombok.Getter;

import java.time.LocalDate;
import java.util.List;

@Getter
public class GroupeCours {
    private String id;
    private String groupeName;
    private String courseId;
    private String courseName;
    private String coursDescription;
    private int credits;
    private String session;
    private List<String> professeurs;
    private List<Seance> seances;
    private LocalDate disponibleDepuis;
    private Double difficulty;
    private Double sacrificeHours;

    public GroupeCours(String id, String groupeName, String courseId, String courseName,
                       String coursDescription, int credits, String session, List<String> professeurs,
                       List<Seance> seances, LocalDate disponibleDepuis,
                       Double difficulty, Double sacrificeHours
        ) {
        this.id = id;
        this.groupeName = groupeName;
        this.courseId = courseId;
        this.courseName = courseName;
        this.coursDescription = coursDescription;
        this.credits = credits;
        this.session = session;
        this.professeurs = professeurs;
        this.seances = seances;
        this.disponibleDepuis = disponibleDepuis;
        this.difficulty = difficulty;
        this.sacrificeHours = sacrificeHours;
    }


}