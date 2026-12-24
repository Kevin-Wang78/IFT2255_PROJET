

import "./dashboard.css"
import "../../app.css"

export default function BlocCard({ bloc, isPlanning }) {

    const  isObligatoire = bloc.type.toLowerCase() === "obligatoire";
    const orientationClass = isObligatoire ? "" : "carte-orientation";
    const blocObligatoireClass =  isObligatoire ? "carte-obligatoires" : "";
    const blocName = isObligatoire? bloc.id + "(Obligatoire)": bloc.id;
    const completedCredits = bloc.completes || 0;
    const plannedCredits = bloc.plannifier || 0;
    const remainingCredits = bloc.maxCredits - completedCredits - plannedCredits ;

    // if (bloc.id == "Bloc 01A")
    //     console.log("Rendering BlocCard for bloc: ", bloc, " completedCredits: ", completedCredits, " plannedCredits: ", plannedCredits, " remainingCredits: ", remainingCredits);

    return (
        <div className="carte-bloc-outer">
            <div className={`carte-bloc ${blocObligatoireClass} ${orientationClass}`}>
                <div className={"flex flex-col min-h-20 justify-start items-center"}>
                    <div className={"h4"}>{bloc.id}</div>
                    <span>{isObligatoire ? "(Obligatoire)" : ""}</span>
                    <span className={"text-xs"}>{bloc.nom}</span>
                </div>
                <div className={"text-xs"}>Complété : <span>{completedCredits} crédits</span></div>
                <div className={"text-xs"}>Planifié : <span className={isPlanning ? "text-blue-500" : ""}>{plannedCredits} crédits</span></div>
                <div className={"text-xs"}>À faire : <span>{remainingCredits < 0 ? 0 : remainingCredits} crédits</span></div>

                {remainingCredits < 0 && <div className={"alert-text text-xs"}>Crédits dépassés. Max: {bloc.maxCredits}</div>}
            </div>
        </div>
      );
}