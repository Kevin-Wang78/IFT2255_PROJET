
import Button from "~/components/common/Button.jsx";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faEye, faPlus, faTrash} from "@fortawesome/free-solid-svg-icons";
import Popup from "~/components/common/Popup.jsx";
import CoursDetail from "~/components/planification/coursDetail.jsx";
import {useState} from "react";

export default function CoursInfoBref({cours, addToPlanification}) {
    const baseClasses = "flex flex-col justify-between border-2 rounded-lg p-2 m-2 hover:bg-neutral-100 transition-shadow duration-300";
    const normalClasses = " border-gray-300";
    const addedClasses = " border-blue-500 bg-blue-100";
    const [isAdded, setIsAdded] = useState(cours.isAdded || false);
    const [isDetailVisible, setIsDetailVisible] = useState(false);
    const handleAddToPlanification = () => {
        addToPlanification(cours, true);
        setIsAdded(true);
    }
    const handleRemoveFromPlanification = () => {
        addToPlanification(cours, false);
        setIsAdded(false);
    }
    const handleReadMore = () => {
        setIsDetailVisible(true);
    }

    const handleClosePopup = () => {
        console.log("Closing popup for cours: ", cours);
        setIsDetailVisible(false);
    }

    return (
        <div className={`${baseClasses} ${isAdded ? addedClasses : normalClasses}`}>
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
                    {!isAdded && <div className={"action-icon-button"} onClick={handleAddToPlanification}><FontAwesomeIcon icon={faPlus} /></div>}
                    {isAdded && <div className={"action-icon-button"} onClick={handleRemoveFromPlanification}><FontAwesomeIcon icon={faTrash} /> </div>}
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