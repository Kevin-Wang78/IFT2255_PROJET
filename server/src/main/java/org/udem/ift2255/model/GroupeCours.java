package org.udem.ift2255.model;

import lombok.Getter;

import java.time.LocalDate;
import java.util.List;

@Getter
public class GroupeCours {
    private String id;
    private String course_id;
    private String coursDescription;
    private String session;
    private List<String> professeurs;
    private List<Seance> seances;
    private LocalDate disponibleDepuis;

    public GroupeCours(String id, String course_id, String coursDescription, String session, List<String> professeurs, List<Seance> seances, LocalDate disponibleDepuis) {
        this.id = id;
        this.course_id = course_id;
        this.coursDescription = coursDescription;
        this.session = session;
        this.professeurs = professeurs;
        this.seances = seances;
        this.disponibleDepuis = disponibleDepuis;
    }


}