package org.udem.ift2255.service;

import org.udem.ift2255.DTO.GroupeCoursDTO;
import org.udem.ift2255.DTO.PrerequisiteDTO;
import org.udem.ift2255.DTO.ProgramBaseDTO;
import org.udem.ift2255.DTO.ProgramDetailDTO;
import org.udem.ift2255.config.ConfigLoader;
import org.udem.ift2255.model.*;

import org.udem.ift2255.utils.Semester;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.*;

import java.time.LocalDate;
import java.time.LocalTime;

public class PlanificationService {
    private final static String apiUrl = ConfigLoader.API_URL;
    private final  CommentaireService commentaireService;

    private final String MANDITORY_SEGMENT_ID = "segment 01"; // segment obligatoire pour tous les programmes


    public PlanificationService(CommentaireService commentaireService) {
        this.commentaireService = commentaireService;
    }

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

    public final List<GroupeCoursDTO> getScheduleList(List<String> completedCours, String session, String programId) {
        List<String> programCourses = getCourseCodesOfProgram(programId);
        programCourses = programCourses.stream().filter(course -> !completedCours.contains(course)).toList();

        List<String> test = new ArrayList<>();
        test.add("IFT1025");
        test.add("MAT1400");
        test.add("IFT1005");
        test.add("IFT2035");
        test.add("IFT2015");
        test.add("IFT2105");
        test.add("IFT2025");
        test.add("IFT2905");
        test.add("MAT1600");
        test.add("MAT1978");
        test.add("IFT1227");
        test.add("IFT1215");

        String url = apiUrl + "/courses?limit=300&skip=0&logicop=and&courses_sigle=";
//        String url = apiUrl + "/schedules?courses=";
        int i=0;
        boolean loop = true;
        String coursParam = String.join(",", test);
//    String coursParam = String.join(",", programCourses);
        url += coursParam;

        url += "&include_schedule=true&schedule_semester=" + session + "&response_level=reg";
//        url += "&semester=" + session;

        List<CoursEvalue> evaluatedCourses = commentaireService.getCommentList(programCourses);
//        IO.println("Cours évalués pour le programme " + programId + ":");
//        evaluatedCourses.forEach(c -> {
//            IO.println("Cours évalué : " + c.getCours() + ", difficulté = " + c.getDifficulteMoyenne() + ", heures consacrées = " + c.getHeuresConsacresMoyenne());
//        });

        try {
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url)).build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response.body());
            List<GroupeCours> groupeCoursList = new ArrayList<>();
            List<JsonNode> resultList = mapper.convertValue(root, new TypeReference<List<JsonNode>>() {});
//            List<JsonNode> resultList = mapper.convertValue(root.path("semesters"), new TypeReference<List<JsonNode>>() {});
            resultList.forEach(course -> {
                String courseId = course.path("id").asString();
                int credits = course.path("credits").asInt();
                String courseName = course.path("name").asString();
                String coursDescription = course.path("description").asString();
                if (course.path("schedules") != null) {
                    course.path("schedules").forEach(schedule -> {

                        final LocalDate disponibleDepuis = LocalDate.parse(schedule.path("updated_at").asString());

                        if (schedule.path("sections") != null) {
                            schedule.path("sections").forEach(sections -> {
                                List<String> profs = new ArrayList<String>();
                                List<Seance> seanceList = new ArrayList<>();

                                final String id_section = sections.path("id").asString(); // group id
                                String groupName = sections.path("name").asString();

                                if (sections.path("teachers") != null) {
                                    sections.path("teachers").forEach(teachers -> {
                                        profs.add(teachers.asString());
                                    });
                                }
                                int placesDisponibles = sections.path("capacity").asInt()
                                        - sections.path("enrolled").asInt();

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

                                        String jourSemaineString = Semester.getJourDeSemaineShortDesc(jourSemaine);


                                        final LocalTime heureDebut = LocalTime.parse(meetingsList.path("start_time").asString());
                                        final LocalTime heureFin = LocalTime.parse(meetingsList.path("end_time").asString());

                                        if (meetingsList.path("periods") != null){
                                            meetingsList.path("periods").forEach(periodsList -> {

                                                LocalDate dateDebut = LocalDate.parse(periodsList.path("start_date").asString());
                                                LocalDate dateFin = LocalDate.parse(periodsList.path("end_date").asString());
                                                final String mode = periodsList.path("mode").asString();

                                                JsonNode locationNode = periodsList.path("location");
                                                if (locationNode.isObject()){
                                                    final String campus = locationNode.path("campus").asString();
                                                    final String batiment = locationNode.path("building").asString();
                                                    final String salle = locationNode.path("room").asString();

                                                    Localisation localisation = new Localisation(campus, batiment, salle);
                                                    seanceList.add(new Seance(id_section, typeSeance, dateDebut, dateFin, heureDebut, heureFin
                                                            ,jourSemaine, jourSemaineString, placesDisponibles, mode, List.of(localisation)));
                                                } else {
                                                    seanceList.add(new Seance(id_section, typeSeance, dateDebut, dateFin, heureDebut, heureFin
                                                            ,jourSemaine, jourSemaineString, placesDisponibles, mode, null));
                                                }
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
                                        List<Localisation> localisationList = new ArrayList<>();

                                        if (examsList.path("locations") != null){
                                            examsList.path("locations").forEach(locations -> {

                                                if (locations.isObject()) {
                                                    final String campus = locations.path("campus").asString();
                                                    final String batiment = locations.path("building").asString();
                                                    final String salle = locations.path("room").asString();
                                                    Localisation localisation = new Localisation(campus, batiment, salle);
                                                    localisationList.add(localisation);
                                                }
                                            });

                                            seanceList.add(new Seance(id_section, typeSeance, date, date, heureDebut, heureFin
                                                    ,jourSemaine, Semester.getJourDeSemaineShortDesc(jourSemaine), null, mode,localisationList));
                                        } else {
                                            seanceList.add(new Seance(id_section, typeSeance, date, date, heureDebut, heureFin
                                                    ,jourSemaine, Semester.getJourDeSemaineShortDesc(jourSemaine), null, mode,null));
                                        }
                                    });

                                }//exams

                                Double difficulty = null;
                                Double sacrificeHours = null;
                                CoursEvalue coursEvalue = evaluatedCourses.stream().filter(c -> c.getCours().equals(courseId)).findFirst().orElse(null);
                                if (coursEvalue != null) {
                                    IO.println("Cours évalué trouvé pour " + courseId + ": difficulté = " + coursEvalue.getDifficulteMoyenne() + ", heures consacrées = " + coursEvalue.getHeuresConsacresMoyenne());
                                    difficulty = Math.round(coursEvalue.getDifficulteMoyenne() * 10.0) / 10.0;
                                    sacrificeHours = Math.round(coursEvalue.getHeuresConsacresMoyenne() * 10.0) / 10.0;
                                    IO.println("Valeurs arrondies pour " + courseId + ": difficulté = " + difficulty + ", heures consacrées = " + sacrificeHours);
                                }

                                seanceList.sort((s1, s2) -> s1.getDateDebut().compareTo(s2.getDateDebut()));
                                groupeCoursList.add(new GroupeCours(id_section,groupName,courseId, courseName, coursDescription, credits, session, profs, seanceList, disponibleDepuis, difficulty, sacrificeHours));
                            });
                        }//sections
                    });
                }
            });//courses
            // check difficulty and sacrificeHours values for debugging
//            groupeCoursList.forEach(g -> {
//                IO.println("GroupeCours: " + g.getId() + ", difficulté = " + g.getDifficulty() + ", heures consacrées = " + g.getSacrificeHours());
//            });
            return groupeCoursList.stream().map(GroupeCoursDTO::fromEntity).toList();
        } catch (Exception e){
            IO.println("Erreur lors de la récupération des horaires : " + e.getMessage());
            return List.of();
        }

    }//fin getScheduleList

    public final List<String> getCourseCodesOfProgram(String programId) {
        String url = apiUrl + "/programs/" + programId + "?response_level=reg&include_courses_detail=false";

        try {
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url)).build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response.body());
            List<JsonNode> resultList = mapper.convertValue(root.path("segments"), new TypeReference<List<JsonNode>>() {});

            HashSet<String> courseList = new HashSet<>();
            resultList.forEach(segment -> {
                if (!segment.isNull()) {
                    segment.path("blocs").forEach(bloc -> {
                        if (!bloc.isNull()) {
                            bloc.path("courses").forEach(courseCode -> {
                                if (!courseCode.isNull()) {
                                    courseList.add(courseCode.asString());
                                }
                            });
                        }
                    });

                }
            });
            return new ArrayList<>(courseList);
        } catch (Exception e) {
            return List.of();
        }
    }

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

    public ProgramDetailDTO getProgramDetail(String programId) {
        String url = apiUrl + "/programs/" + programId + "?response_level=full&include_courses_detail=true";

        try {
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url)).build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response.body());

            String id = root.path("id").asString();
            String name = root.path("name").asString();
            List<JsonNode> segments = mapper.convertValue(root.path("segments"), new TypeReference<List<JsonNode>>() {});
            List<JsonNode> paths = mapper.convertValue(root.path("paths"), new TypeReference<List<JsonNode>>() {});
            List<JsonNode> courses = mapper.convertValue(root.path("courses"), new TypeReference<List<JsonNode>>() {});


            List<CoursBref> coursList = new ArrayList<>();
            List<String> courseCodesList = new ArrayList<>();
            courses.forEach(course -> {
                if (course.isObject()) {
                    String courseId = course.path("id").asString();
                    int credits = course.path("credits").asInt();
                    coursList.add(new CoursBref(courseId, credits));
                } else {
                    courseCodesList.add(course.asString());
                }
            });

            if (coursList.isEmpty() && !courseCodesList.isEmpty()) {
                // query again to get course details for the missing courses
                List<Map<String, Integer>> courseCreditsList = getCourseCredits(courseCodesList);
                courseCreditsList.forEach(courseCreditsMap -> {
                    courseCreditsMap.forEach((courseId, credits) -> {
                        coursList.add(new CoursBref(courseId, credits));
                    });
                });
            }

            Map<String, List<String>> pathMap = new HashMap<>();
            paths.forEach(path -> {
                if (!path.isNull()) {
                    String title = path.path("title").asString();
                    List<String> segmentIds = new ArrayList<>();
                    path.path("segments").forEach(segment -> {
                        if (!segment.isNull()) {
                            segmentIds.add(segment.asString());
                        }
                    });
                    pathMap.put(title, segmentIds);
                }
            });


            Map<String, List<Bloc>> segmentMap = new HashMap<>();
            segments.forEach(segment -> {
                if (!segment.isNull()) {
                    String segmentId = segment.path("id").asString();
                    List<JsonNode> blocs = mapper.convertValue(segment.path("blocs"), new TypeReference<List<JsonNode>>() {});
                    List<Bloc> blocListForSegment = new ArrayList<>();
                    blocs.forEach(bloc -> {
                        if (!bloc.isNull()) {
                            String blocId = bloc.path("id").asString();
                            String blocName = bloc.path("name").asString();
                            String blocType = bloc.path("type").asString();
                            int maxCredits = bloc.path("max").asInt();
                            int minCredits = bloc.path("min").asInt();
                            List<String> courseCodes = new ArrayList<>();
                            bloc.path("courses").forEach(courseCode -> {
                                if (!courseCode.isNull()) {
                                    courseCodes.add(courseCode.asString());
                                }
                            });
                            List<CoursBref> coursListForBloc = new ArrayList<>();
                            courseCodes.forEach(courseCode -> {
                                CoursBref cours = coursList.stream().filter(c -> c.getCode().equals(courseCode)).findFirst().orElse(null);
                                if (cours != null) {
                                    coursListForBloc.add(cours);
                                }
                            });
                            Bloc blocObj = new Bloc(blocId, blocName, blocType, maxCredits, minCredits, coursListForBloc);
                            blocListForSegment.add(blocObj);
                        }
                    });
                    segmentMap.put(segmentId, blocListForSegment);
                }
            });


            // assemble the final Programme object
            List<Bloc> blocsObligatoire = new ArrayList<>();
            List<Orientation> orientationList = new ArrayList<>();

            // bloc obligatoire
            segmentMap.keySet().forEach(segmentId -> {
                if (segmentId.equals(MANDITORY_SEGMENT_ID)) {
                    blocsObligatoire.addAll(segmentMap.get(segmentId));
                }
            });
            segmentMap.remove(MANDITORY_SEGMENT_ID);

            // orientations
            pathMap.keySet().forEach(title -> {
                List<String> segmentIds = pathMap.get(title);
                List<Bloc> blocListForOrientation = new ArrayList<>();
                segmentIds.forEach(segmentId -> {
                    if (segmentMap.containsKey(segmentId)) {
                        blocListForOrientation.addAll(segmentMap.get(segmentId));
                    }
                });
                Orientation orientation = new Orientation();
                orientation.setNom(title);
                orientation.setBlocs(blocListForOrientation);
                orientationList.add(orientation);
            });

            Programme programme = new Programme(id, name,
                    blocsObligatoire, orientationList);

            return ProgramDetailDTO.fromEntity(programme);
        } catch (Exception e) {
            return null;
        }
    }

    private List<Map<String, Integer>> getCourseCredits(List<String> coursesCodes) {

       String url = apiUrl + "/courses?limit=500&skip=0&logicop=and&courses_sigle=" + String.join("%2C%20", coursesCodes) + "&include_schedule=false&response_level=min";

        try {
            HttpClient client = HttpClient.newHttpClient();
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url)).build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response.body());
            List<JsonNode> resultList = mapper.convertValue(root, new TypeReference<List<JsonNode>>() {});

            List<Map<String, Integer>> courseCreditsList = new ArrayList<>();
            resultList.forEach(course -> {
                if (!course.isNull()) {
                    String courseId = course.path("id").asString();
                    int credits = course.path("credits").asInt();
                    Map<String, Integer> courseCreditsMap = new HashMap<>();
                    courseCreditsMap.put(courseId, credits);
                    courseCreditsList.add(courseCreditsMap);
                }
            });
            return courseCreditsList;
        } catch (Exception e) {
            return List.of();
        }
    }

    public List<String> checkEligibility(String coursesId,
                                         double gpa,
                                         int totalCredits,
                                         List<String> completedCourses,
                                         String programId) {
        String url = apiUrl + "/courses/" + coursesId + "/eligibility";

        try {
            HttpClient client = HttpClient.newHttpClient();
            String requestBody = String.format("""
                    {
                        "gpa": %.2f,
                        "total_credits": %d,
                        "completed_courses": %s,
                        "program_id": "%s"
                    }
                    """, gpa, totalCredits, new ObjectMapper().writeValueAsString(completedCourses), programId);

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url)).POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .header("Content-Type", "application/json")
                    .build();
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response.body());

            List<JsonNode> resultList = mapper.convertValue(root.path("missing_courses"), new TypeReference<List<JsonNode>>() {});

            List<String> missingCourses = new ArrayList<>();
            resultList.forEach(course -> {
                if (!course.isNull()) {
                    missingCourses.add(course.asString());
                }
            });
            return missingCourses;
        } catch (Exception e) {
            return List.of();
        }
    }

    public List<PrerequisiteDTO> checkEligibilities(List<String> strings, double gpa, int i, List<String> strings1, String s) {
        List<PrerequisiteDTO> eligibleCourses = new ArrayList<>();
        for (String courseId : strings) {
            List<String> missingCourses = checkEligibility(courseId, gpa, i, strings1, s);
            if (!missingCourses.isEmpty()) {
                eligibleCourses.add(new PrerequisiteDTO(courseId, missingCourses));
            }
        }
        return eligibleCourses;
    }
}
