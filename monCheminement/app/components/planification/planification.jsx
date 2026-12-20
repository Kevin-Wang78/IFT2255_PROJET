import SearchBox from "~/components/planification/searchBox.jsx";
import Button from "~/components/common/Button.jsx";
import {useEffect, useState} from "react";
import CoursesList from "~/components/planification/coursesList.jsx";
import "./planification.css"

export default function Planification({}) {
    const session = "27H";
    const baseUrl = import.meta.env.VITE_BASE_URL;
    const [selectedSession, setSelectedSession] = useState(session);
    const [coursList, setCoursList] = useState([]);
    const [filteredCourses, setFilteredCourses] = useState([]);

    const getProgramId = () => {
        return localStorage.getItem("programId") || "117500";
    }

    const handleSearch = (searchTerm) => {
        if (searchTerm && searchTerm.trim().length > 4) {
            // Logic to filter coursList based on searchTerm
            const filteredCourses = coursList.filter(cours =>
                cours.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                cours.code.toLowerCase().includes(searchTerm.toLowerCase())
            );
            setFilteredCourses(filteredCourses);
        }
    }

    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const programId = getProgramId();
                if (!programId) {
                    console.error("Program ID not found in local storage"); // todo: add router protection
                    return;
                }
                const response = await fetch(`${baseUrl}/planification/schedules/?programId=${programId}&session=${selectedSession}`);
                const data = await response.json();
                setCoursList(data);
                setFilteredCourses(data); // Initialize filteredCourses with the full list
            } catch (error) {
                console.error("Error fetching cours:", error);
            }
        }
        // fetchCourses();
    }, [selectedSession]);

    const handleChangeSession = () => {
        // Logic to change the session
    }

    const handleAddToPlanification = (cours) => {
        // Logic to add cours to planification
    }

    return (
        <div id="planning-box">
            <div id="planning-header">
                <h3>Planification pour session {selectedSession}</h3>
                <Button onClick={handleChangeSession} children={"Changer de session"} classNames={"btn-primary"} />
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