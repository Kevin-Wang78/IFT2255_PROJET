import Button from "~/components/common/Button.jsx";


export default function PlannificationResume({resumeObj, confirmPlanification}) {
    return (
        <div className={"flex flex-col justify-between items-center"}>
            <div className={"flex flex-row justify-start text-start w-full"}>
                <div>Cours planifiés: </div><div className={"pl-2 flex-1"}>{resumeObj.plannedCourses.join(", ")}</div>
            </div>

            <div className={"flex flex-row justify-between items-center w-full gap-2"}>
                <div><span>Crédits planifié: {resumeObj.plannedCredits}</span></div>
                <Button onClick={confirmPlanification} children={"Confirmer"} classNames="btn-confirm"/>
            </div>
        </div>
    )
}