import SearchBox from "~/components/planification/searchBox.jsx";
import {useEffect, useState} from "react";
import CoursesList from "~/components/planification/coursesList.jsx";
import "./planification.css"
import {
    getAverageGPA,
    getCoursReussis, getPlanificationForSession,
    getProgramId,
    getTotalCredits,
    saveOnePlanification
} from "~/utils/browserStorage.js";
import DropdownList from "~/components/common/dropdownList.jsx";
import MessageBox from "~/components/common/messageBox.jsx";
import {faAngleDown} from "@fortawesome/free-solid-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import initializeTestData from "~/utils/testData.js";
import {useLocation} from "react-router";
import DetailOfBlocks from "~/components/dashboard/detailOfBlocks.jsx";
import PlannificationResume from "~/components/planification/plannificationResume.jsx";
export default function Planification({session}) {

    const location = useLocation();
    const sessionInLocation = location.state?.session;

    if (sessionInLocation) {
        session = sessionInLocation;
    }

    const baseUrl = import.meta.env.VITE_BASE_URL;
    const [sessionList, setSessionList] = useState([]);
    const [selectedSession, setSelectedSession] = useState(null);
    const [coursList, setCoursList] = useState([]);
    const [filteredCourses, setFilteredCourses] = useState([]);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [infoMessage, setInfoMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [errorVisible, setErrorVisible] = useState(false);
    const [selectedCourses, setSelectedCourses] = useState([]);
    const [summaryOfPlanification, setSummaryOfPlanification] = useState({
        plannedCourses: [],
        plannedCredits: 0
    });

    // useEffect(() => {
    //     initializeTestData();
    // }, []);

    useEffect(() => {
        const getSessionList = async () => {
            try {
                const res = await fetch(`${baseUrl}/planification/session/next10`);
                if (!res.ok) {
                    throw new Error(`HTTP error! status: ${res.status}`);
                }
                const data = await res.json();
                if (data && data.data && data.data.length > 0) {
                    setSessionList(data.data);
                    if (session) {
                        // verify if the provided session exists in the fetched session list
                        const sessionExists = data.data.some(s => s.code === session);
                        if (!sessionExists) {
                            console.warn(`Provided session ${session} does not exist in the fetched session list.`);
                        }
                        setSelectedSession(session);
                    } else {
                        setSelectedSession(data.data[1].code);
                    }
                }
            } catch (error) {
                console.error("Error fetching session list:", error);
            }
        }
            getSessionList();
    }, []);

    useEffect(() => {
        const fetchCourses = async () => {
            try {

                const reqBody = {
                    cours: getCoursReussis(),
                    session: selectedSession,
                    programId: getProgramId()
                };
                const res = await fetch(`${baseUrl}/planification/schedules`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(reqBody)
                });
                const data = await res.json();
                if (!res.ok) {
                    setErrorMessage(data.message || "Erreur lors de la récupération des cours.");
                    setErrorVisible(true);
                    setTimeout(() => setErrorVisible(false), 5000); // Hide error after 5 seconds
                    return;
                }
                if (data.success) {
                    setCoursList(data.data);
                    displayAlreadyPlannedCourses(data.data);
                }
            } catch (error) {
                console.error(error, error.message);
                setErrorMessage(error.message || "Erreur lors de la récupération des cours.");
                setErrorVisible(true);
                setTimeout(() => setErrorVisible(false), 5000); // Hide error after 5 seconds
            }
        }

        // in courseslist
        const displayAlreadyPlannedCourses = (fetchedCourses) => {
            const existingPlanification = getPlanificationForSession(selectedSession);
            if (existingPlanification) {
                setSelectedCourses(existingPlanification.coursChoisis);
                console.log("save existingPlanification.coursChoisis to selectedCourses:", existingPlanification.coursChoisis);
                setSummaryOfPlanification(getSummaryOfPlanification(existingPlanification.coursChoisis));

                fetchedCourses = fetchedCourses.map(course => {
                    const isAlreadyPlanned = existingPlanification.coursChoisis.some(plannedCourse =>
                        plannedCourse.courseId + " (" + plannedCourse.groupeName + ")" === course.courseId + " (" + course.groupeName + ")");
                    return isAlreadyPlanned ? {...course, isAdded: true} : course;
                });
            } else {
                console.log("No existing planification found for session:", selectedSession);
                setSelectedCourses([]);
                setSummaryOfPlanification(getSummaryOfPlanification([]));
            }

            setFilteredCourses(fetchedCourses);
        }
        if (selectedSession) {
            console.log("fetch courses")
            fetchCourses();
        }
    }, [selectedSession]);

    const getSessionDescription = (sessionCode) => {
        const sessionObj = sessionList.find(session => session.code === sessionCode);
        return sessionObj ? sessionObj.description : "";
    }

    const handleSearch = (searchTerm) => {
        if (searchTerm && searchTerm.trim().length >= 2) {
            const filteredCourses = coursList.filter(cours =>
                cours.courseId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                cours.courseName.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredCourses(filteredCourses);
        } else {
            setFilteredCourses(coursList);
        }
    }

    const handleChangeSession = (selectedSession) => {
        setSelectedSession(selectedSession);
        closeDropdown();
    }

    const openDropdown = () => {
        setIsDropdownOpen(true);
    }
    const closeDropdown = () => {
        setIsDropdownOpen(false);
    }

    const handleAddToPlanification = (cours, isAdd) => {
        let selected = selectedCourses.filter(c => c.courseId + " (" + c.groupeName + ")" !== cours.courseId + " (" + cours.groupeName + ")");

        if (isAdd) {
            selected = [...selected, cours];
        }
        setSelectedCourses(selected);

        setSummaryOfPlanification(getSummaryOfPlanification(selected));
    }

    const HandleCheckEligibility = async (selectedCourses) => {

        const actionBody = {
            courseIds: selectedCourses.map(course => course.courseId),
            gpa: getAverageGPA(),
            totalCredits: getTotalCredits(),
            completedCourses: getCoursReussis(),
            programId: getProgramId()
        }

        try {
            const res = await fetch(`${baseUrl}/planification/eligibility`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(actionBody)
            });
            const data = await res.json();
            if (res.ok) {
                // get the error message
                const errMessageObj = getPrerequisitesErrorMessage(data.data);

                if (errMessageObj.isError) {
                    setErrorVisible(true);
                    setErrorMessage(errMessageObj.message);
                } else {
                    setInfoMessage("Tous les cours sont éligibles. Sauvegarde de la planification...");
                    savePlanification();
                    setTimeout(() => setInfoMessage(""), 5000); // Clear info message after 5 seconds
                }
            }
        } catch (error) {
            console.error("Error checking eligibility:", error);
        }
    }

    const getSummaryOfPlanification = (selectedCourses) => {
        if (!selectedCourses || selectedCourses.length === 0) {
            return {
                plannedCourses: [],
                plannedCredits: 0
            };
        }
        const summaryOfPlanification = {
            plannedCourses: selectedCourses.map(course => course.courseId + " (" + course.groupeName + ")"),
            plannedCredits: selectedCourses.reduce((sum, course) => sum + course.credits, 0)
        };

        return summaryOfPlanification;
    }

    const confirmPlanification = async () => {
        await HandleCheckEligibility(selectedCourses);
    }

    const savePlanification = () => {
        const existingPlanification = getPlanificationForSession(selectedSession);
        console.log("existingPlanification:", existingPlanification);
        if (existingPlanification) {
            const nonConflictingCourses = existingPlanification.coursChoisis.filter(existingCourse =>
                !selectedCourses.some(newCourse => newCourse.courseId + newCourse.groupeName === existingCourse.courseId + existingCourse.groupeName)
            );

            console.log("nonConflictingCourses:", nonConflictingCourses);

            const selectedCoursesToAdd = selectedCourses.map(course => ({
                id: course.id,
                groupeName: course.groupeName,
                courseId: course.courseId,
                courseName: course.courseName,
                credits: course.credits,
                professeurs: course.professeurs
            }));
            const updatedPlanification = {
                ...existingPlanification,
                coursChoisis: [...nonConflictingCourses, ...selectedCoursesToAdd],
                estConfirme: true
            };
            saveOnePlanification(updatedPlanification);
        } else {
            const planification = {
                session: selectedSession,
                sessionDesc: getSessionDescription(selectedSession),
                coursChoisis: selectedCourses.map(course => ({
                    id: course.id,
                    groupeName: course.groupeName,
                    courseId: course.courseId,
                    courseName: course.courseName,
                    credits: course.credits,
                    professeurs: course.professeurs
                })),
                estConfirme: true
            };
            saveOnePlanification(planification);
        }
    }
    const getPrerequisitesErrorMessage = (resBody) => {
        let isError = false;
        let message = "Vous ne pouvez pas planifier les cours suivants car vous n'avez pas complété les prérequis:\n";
        resBody.forEach(prerequisite => {
            if (prerequisite.prerequisiteCourseIds.length > 0) {
                isError = true;
            }
            message += `Cours: ${prerequisite.courseId}, Prérequis manquants: ${prerequisite.prerequisiteCourseIds.join(", ")}\n`;
        });

        return {
            isError,
            message
        };
    }

    return (
        <div id="planning-box">
            {errorVisible && <MessageBox errorMessage={errorMessage} isErrorMessage={true} onClose={() => setErrorVisible(false)}/>}
            {infoMessage != "" && <MessageBox errorMessage={infoMessage} isErrorMessage={false} onClose={() => setInfoMessage("")}/>}
            <div id="planning-header">
                <div className={"flex flex-row justify-between items-center"}>
                    <h3>Planification pour session:&nbsp; </h3>
                    <div className={"flex flex-col justify-between items-start w-50 text-center"}>
                        <div className={"flex flex-row justify-between items-center w-full"} onClick={openDropdown}>
                            <h3 className={"underline py-1"} >{getSessionDescription(selectedSession)}</h3>
                            {!isDropdownOpen && (<div className={"inline hover:bg-gray-200"}><FontAwesomeIcon icon={faAngleDown} /> </div>)
                            }
                        </div>

                        <div className={isDropdownOpen ? "block" : "hidden"}>
                            <DropdownList titleText={"Select Session"} dataList={sessionList} defaultValue={selectedSession}
                                          dropdownId={"session-dropdown"} valueAttribute={"code"} textAttribute={"description"}
                                          handleDropdownSelect={handleChangeSession} />
                        </div>

                    </div>

                </div>
            </div>
            <div id="planning-main">
                <div id="planning-search">
                    <div>Cours ouverts</div>
                    <SearchBox onSearch={handleSearch} />
                    <CoursesList coursList={filteredCourses} handleAddToPlanification={handleAddToPlanification} />
                </div>
                <div id="planning-results">
                    <div id="planning-summary">
                        <PlannificationResume resumeObj={summaryOfPlanification} confirmPlanification={confirmPlanification} />
                    </div>
                    <div id="block-view">
                        <DetailOfBlocks selectedCourseCodes={selectedCourses} isPlanning={true}/>
                        {/*<DetailOfBlocks selectedCourseCodes={selectedCourses.map(course => course.courseId)} isPlanning={true}/>*/}
                    </div>
                    <div id="schedual-view"></div>
                </div>

            </div>

        </div>
    )
}