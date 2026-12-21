import Button from "~/components/common/Button.jsx";
import {useState} from "react";


export default function MyPlanificationCard({ planification, confirmPlanification, modifyPlanification }) {

    const [isConfirmed, setIsConfirmed] = useState(planification?.estConfirme || false);
    if (planification === null) {
        return (
            <div className="my-planification-card">
                <p>Pas de planification.</p>
            </div>
        );
    }

    const calculateTotalCredits = () => {
        if (!planification || !planification.coursChoisis) return 0;
        return planification.coursChoisis.reduce((total, cours) => total + (cours.credits || 0), 0);
    }

    const handleModifyPlanification = () => {
        if (modifyPlanification) {
            modifyPlanification(planification.session);
        }
    }

    const handleConfirmPlanification = () => {
        if (confirmPlanification) {
            confirmPlanification(planification.session);
        }
        setIsConfirmed(true);
    }

    return (
        <div className="my-planification-card">
            <h3>{planification.sessionDesc}</h3>
            <p>Total crédits: {calculateTotalCredits()}</p>
            <ul>
                {planification.coursChoisis.map((cours, index) => (
                    <li key={index}>
                        {cours.courseId} - {cours.credits} crédits
                    </li>
                ))}
            </ul>
            {isConfirmed
                ? (<Button children={"Modifier"} classNames={"btn-primary"} onClick={handleModifyPlanification}/>)
                : (<Button children={"Confirmer"} classNames={"btn-primary"} onClick={handleConfirmPlanification}/>)
            }
        </div>
    );
}