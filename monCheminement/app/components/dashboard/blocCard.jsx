

import "./dashboard.css"
import "../../app.css"

export default function BlocCard({ bloc }) {

    const  isObligatoire = bloc.type.toLowerCase() === "obligatoire";
    const orientationClass = isObligatoire ? "" : "carte-orientation";
    const blocObligatoireClass =  isObligatoire ? "carte-obligatoires" : "";
    const blocName = isObligatoire? bloc.id + "(Obligatoire)": bloc.id;
    const completedCredits = bloc.completes || 0;
    const plannedCredits = bloc.plannifier || 0;
    const remainingCredits = bloc.maxCredits - completedCredits - plannedCredits ;

    return (
        <div className="carte-bloc-outer">
            <div className={`carte-bloc ${blocObligatoireClass} ${orientationClass}`}>
              <div className={"h4"}>{bloc.id}</div>
                <span>{isObligatoire ? "(Obligatoire)" : ""}</span>
                <div>Complété : <span>{completedCredits} crédits</span></div>
                <div>Planifié : <span>{plannedCredits} crédits</span></div>
                <div>À faire : <span>{remainingCredits < 0 ? 0 : remainingCredits} crédits</span></div>

                {remainingCredits < 0 && <div className={"alert-text"}>Crédits dépassés. Max: {bloc.maxCredits}</div>}
            </div>
        </div>
      );
}