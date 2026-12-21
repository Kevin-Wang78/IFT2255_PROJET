package org.udem.ift2255.service;

import org.udem.ift2255.DTO.GroupeCoursDTO;
import org.udem.ift2255.DTO.ProgramBaseDTO;
import org.udem.ift2255.config.ConfigLoader;
import org.udem.ift2255.model.GroupeCours;
import org.udem.ift2255.model.Localisation;
import org.udem.ift2255.model.Seance;
import org.udem.ift2255.model.TypeSeance;

import org.udem.ift2255.utils.Semester;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.ArrayList;
import java.util.List;

import java.time.LocalDate;
import java.time.LocalTime;

public class PlanificationService {
    private final static String apiUrl = ConfigLoader.API_URL;

    public final List<ProgramBaseDTO> getProgramList() {

        String url = apiUrl + "/faculties";

        try {
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url)).build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response.body());
            List<JsonNode> resultList = mapper.convertValue(root, new TypeReference<List<JsonNode>>() {});

            List <ProgramBaseDTO> programList = new ArrayList<>();
            //iterate to extract data
            resultList.forEach(faculty -> faculty.path("departments")
                    .forEach(department -> department.path("programs")
                            .forEach(prog -> {
                                if (!prog.isNull()) {
                                    ProgramBaseDTO progdto = new ProgramBaseDTO(prog.path("id").asString(),
                                            prog.path("name").asString());
                                    programList.add(progdto);
                                }
                            })));

            return programList;
        }catch (Exception e) {
            return List.of();
        }
    }

public final List<GroupeCoursDTO> getScheduleList(List<String> cours, String session) {

    String url = apiUrl + "/schedules?courses=";
    int i=0;
    boolean loop = true;
    String coursParam = String.join(",", cours);
    url += coursParam;

    url += "&semester=" + session;

    try {
        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url)).build();

        HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
        ObjectMapper mapper = new ObjectMapper();
        JsonNode root = mapper.readTree(response.body());
        List<GroupeCours> groupeCoursList = new ArrayList<>();
        List<JsonNode> resultList = mapper.convertValue(root.path("semesters"), new TypeReference<List<JsonNode>>() {});
        resultList.forEach(semester -> semester.path("courses")
                .forEach(courses -> {
                    final String courseId = courses.path("course_id").asString();

                    String coursDescription = courses.path("description").asString();
                    final LocalDate disponibleDepuis = LocalDate.parse(courses.path("updated_at").asString());

                    if (courses.path("sections") != null) {
                        courses.path("sections").forEach(sections -> {
                            List<String> profs = new ArrayList<String>();
                            List<Seance> seanceList = new ArrayList<>();

                            final String id_section = sections.path("id").asString(); // group id

                            if (sections.path("teachers") != null) {
                                sections.path("teachers").forEach(teachers -> {
                                    profs.add(teachers.asString());
                                });
                            }

                            if (sections.path("meetings") != null){
                                sections.path("meetings").forEach(meetingsList -> {

                                    //typeSeance
                                    final TypeSeance typeSeance;
                                    switch (meetingsList.path("kind").asString()){
                                        case "TH" : typeSeance = TypeSeance.THEORIE;
                                            break;
                                        case "TP" : typeSeance = TypeSeance.PRATIQUE;
                                            break;
                                        case "LAB" : typeSeance = TypeSeance.LAB;
                                            break;
                                        default :
                                            throw new IllegalArgumentException("Type de seance inconnu");
                                    }

                                    final int jourSemaine = Integer.parseInt(meetingsList.path("weekday").asString());

                                    String jourSemaineString = meetingsList.path("weekday").asString();
                                    int placesDisponibles = meetingsList.path("capacity").asInt()
                                            - meetingsList.path("enrolled").asInt();

                                    final LocalTime heureDebut = LocalTime.parse(meetingsList.path("start_time").asString());
                                    final LocalTime heureFin = LocalTime.parse(meetingsList.path("end_time").asString());

                                    if (sections.path("periods") != null){
                                        sections.path("periods").forEach(periodsList -> {

                                            LocalDate dateDebut = LocalDate.parse(periodsList.path("start_date").asString());
                                            LocalDate dateFin = LocalDate.parse(periodsList.path("end_date").asString());
                                            final String mode = periodsList.path("mode").asString();

                                            if (periodsList.path("location") != null){
                                                JsonNode locationNode = periodsList.path("location");
                                                final String campus = locationNode.path("campus").asString();
                                                final String batiment = locationNode.path("building").asString();
                                                final String salle = locationNode.path("room").asString();

                                                Localisation localisation = new Localisation(campus, batiment, salle);
                                                seanceList.add(new Seance(id_section, typeSeance, dateDebut, dateFin, heureDebut, heureFin
                                                        ,jourSemaine, jourSemaineString, placesDisponibles, mode, localisation));
                                            }//location
                                        });
                                    }//periods
                                });
                            }//meetings

                            if (sections.path("exams") != null){
                                sections.path("exams").forEach(examsList -> {
                                    final TypeSeance typeSeance;
                                    switch (examsList.path("kind").asString()) {
                                        case "intra" : typeSeance = TypeSeance.INTRA;
                                            break;
                                        case "final" : typeSeance = TypeSeance.FINAL;
                                            break;
                                        default :
                                            throw new IllegalArgumentException("Type de seance inconnu");
                                    }

                                    final LocalDate date = LocalDate.parse(examsList.path("date").asString());
                                    final LocalTime heureDebut = LocalTime.parse(examsList.path("start_time").asString());
                                    final LocalTime heureFin = LocalTime.parse(examsList.path("end_time").asString());
                                    final String mode = examsList.path("mode").asString();
                                    final int jourSemaine = date.getDayOfWeek().getValue();

                                    if (examsList.path("locations") != null){
                                        examsList.path("locations").forEach(locations -> {

                                            JsonNode locationNode = locations.path("location");
                                            final String campus = locationNode.path("campus").asString();
                                            final String batiment = locationNode.path("building").asString();
                                            final String salle = locationNode.path("room").asString();
                                            Localisation localisation = new Localisation(campus, batiment, salle);
                                            seanceList.add(new Seance(id_section, typeSeance, date, date, heureDebut, heureFin
                                                    ,jourSemaine, Semester.getJourDeSemaineShortDesc(jourSemaine), null, mode,localisation));

                                        });
                                    }//locations
                                });

                            }//exams
                            //ajouter le groupeCours dans la liste de groupeCours
                            groupeCoursList.add(new GroupeCours(id_section, courseId, coursDescription, session, profs, seanceList, disponibleDepuis));
                        });
                    }//sections
                }));//courses
        return groupeCoursList.stream().map(GroupeCoursDTO::fromEntity).toList();
    } catch (Exception e){
        IO.println("Erreur lors de la récupération des horaires : " + e.getMessage());
        return List.of();
    }

}//fin getScheduleList

    public boolean coursExists(String s) {
        String url = apiUrl + "/courses/" + s + "?include_schedule=false";

        HttpClient client = HttpClient.newHttpClient();
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url)).build();

        try {
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            return response.statusCode() == 200;
        } catch (Exception e) {
            return false;
        }
    }
}
