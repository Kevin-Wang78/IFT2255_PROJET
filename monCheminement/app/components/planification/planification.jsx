import SearchBox from "~/components/planification/searchBox.jsx";
import {useEffect, useState} from "react";
import CoursesList from "~/components/planification/coursesList.jsx";
import "./planification.css"
import {getCoursReussis, getProgramId} from "~/utils/browserStorage.js";
import DropdownList from "~/components/common/dropdownList.jsx";
import MessageBox from "~/components/common/messageBox.jsx";
import {faAngleDown} from "@fortawesome/free-solid-svg-icons";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import initializeTestData from "~/utils/testData.js";
import {useLocation} from "react-router";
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
    const [errorMessage, setErrorMessage] = useState("");
    const [errorVisible, setErrorVisible] = useState(false);
    const [selectedCourses, setSelectedCourses] = useState([]);

    useEffect(() => {
        initializeTestData();
    }, []);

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
                    throw new Error(data.message);
                }
                if (data.success) {
                    setCoursList(data.data);
                    setFilteredCourses(data.data); // Initialize filteredCourses with the full list
                }
            } catch (error) {
                console.error(error, error.message);
                setErrorMessage(error.message || "Erreur lors de la récupération des cours.");
                setErrorVisible(true);
                setTimeout(() => setErrorVisible(false), 5000); // Hide error after 5 seconds
            }
        }
        if (selectedSession) {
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

    const handleAddToPlanification = (cours) => {
        setSelectedCourses(prevCourses => [...prevCourses, cours]);
    }

    return (
        <div id="planning-box">
            {errorVisible && <MessageBox errorMessage={errorMessage} isErrorMessage={true} onClose={() => setErrorVisible(false)}/>}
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
                    <div id="block-view"></div>
                    <div id="schedual-view"> not sure to keep</div>
                    <div id="planning-summary"></div>
                </div>

            </div>

        </div>
    )
}