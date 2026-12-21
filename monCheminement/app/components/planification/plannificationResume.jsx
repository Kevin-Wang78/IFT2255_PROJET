

export default function PlannificationResume({resumeObj, confirmPlanification}) {
    return (
        <div>
            <div>
                <Button onClick={confirmPlanification} children={"Confirmer"} classNames="btn-confirm"/>
            </div>
        </div>
    )
}