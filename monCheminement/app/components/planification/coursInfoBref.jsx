
import Button from "~/components/common/button.jsx";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faEye, faPlus} from "@fortawesome/free-solid-svg-icons";
import Popup from "~/components/common/Popup.jsx";
import CoursDetail from "~/components/planification/coursDetail.jsx";
import {useState} from "react";

export default function CoursInfoBref({cours, addToPlanification}) {

    const [isDetailVisible, setIsDetailVisible] = useState(false);
    const handleAddToPlanification = () => {
        addToPlanification(cours);
    }
    const handleReadMore = () => {
        setIsDetailVisible(true);
    }

    const handleClosePopup = () => {
        console.log("Closing popup for cours: ", cours);
        setIsDetailVisible(false);
    }
    // if hover time for more than 1 seconds, show a popup with more info about the cours
    return (
        <div className={"flex flex-col justify-between border-2 border-gray-300 rounded-lg p-2 m-2 hover:bg-neutral-100 transition-shadow duration-300"}>
            <div className={"flex flex-row justify-between items-center px-2"}>
                <div>{cours.courseId}</div>
                <div>Crédits: {cours.credits}</div>
            </div>
            <div>{cours.courseName}</div>
            <div>
                {cours.difficulty && <div>Difficulté: {cours.difficulty} / 5</div>}

            </div>
            <div className={"flex flex-row justify-between items-center px-2"}>
                <div>Groupe: {cours.groupeName}</div>
                <div className={"flex flex-row gap-3"}>
                    <div className={"action-icon-button"} onClick={handleReadMore}><FontAwesomeIcon icon={faEye}  /></div>
                    <div className={"action-icon-button"} onClick={handleAddToPlanification}><FontAwesomeIcon icon={faPlus} /></div>
                </div>
            </div>
            <Popup
                isOpen={isDetailVisible}
                content={<CoursDetail cours={cours} addToPlanification={handleAddToPlanification}
                                      closePopup={handleClosePopup}/>}
                closePopup={handleClosePopup}
            />
        </div>
    )
}