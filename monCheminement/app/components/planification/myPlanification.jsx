import {getMyPlanification, saveOnePlanification} from "~/utils/browserStorage.js";
import {useEffect, useState} from "react";
import MyPlanificationCard from "~/components/planification/myPlanificcationCard.jsx";
import Button from "~/components/common/Button.jsx";
import {useNavigate} from "react-router";
import "./planification.css"



export default function MyPlanification () {

    const [planifications, setPlanifications] = useState(null);

    useEffect(() => {
        setPlanifications(getMyPlanification());
        // calculate total credits and total hours based on planification data
    }, []);

    const navigate = useNavigate();
    const goToCreatePlanification = () => {
        // Implement navigation to the planification creation page
        navigate("/dashboard/planification/");
    }

    const confirmPlanification = (session) => {
        const planifications = getMyPlanification();
        if (!planifications) return;
        const updatedPlanifications = planifications.map(planification => {
            if (planification.session === session) {
                return {...planification, estConfirme: true};
            }
            return planification;
        });
        setPlanifications(updatedPlanifications);
        // saveOnePlanification(updatedPlanifications);
        localStorage.setItem("monCheminement.planification", JSON.stringify(updatedPlanifications));
    }

    const modifyPlanification = (session) => {
        navigate("/dashboard/planification/", { state: { session: session } });
    }

    return (
        <div className={"h-full w-full"}>
            <div className={"flex flex-row flex-wrap"}>
                {planifications && planifications.length > 0 && (
                    planifications.map((planification, index) => (
                        <MyPlanificationCard key={index} planification={planification}
                                             confirmPlanification={confirmPlanification}
                                             modifyPlanification={modifyPlanification} />
                    ))
                )}
            </div>

            {(!planifications || planifications.length === 0) && (
                <div className={"flex flex-col items-center justify-center gap-10"}>
                    <h3>Aucune planification trouvé.</h3>
                    <Button children={"Créer une planification"} onClick={goToCreatePlanification} classNames={"btn-primary"} />
                </div>
            )}
        </div>
    )
}