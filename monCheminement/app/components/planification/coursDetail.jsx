import SeanceInfo from "~/components/planification/seanceInfo.jsx";
import Button from "~/components/common/Button.jsx";


export default function CoursDetail({cours, addToPlanification, closePopup}) {
console.log("Rendering CoursDetail for cours: ", cours);
    const handleAddToPlanification = () => {
        addToPlanification(cours);
        closePopup();
    }

    return (
        <div className={"text-neutral-50"}>
            <h3>{cours.courseId} {cours.courseName}</h3>
            <div className={"text-start px-4"}>{cours.coursDescription}</div>
            <div>{cours.credits} crédits</div>
            <div>Professeur: {cours.professeurs}</div>
            <div>Groupe: {cours.groupeName}</div>
            <div className={"flex flex-row flex-wrap"}>
                {cours.seancesList && cours.seancesList.map((seance, index) => (
                    <div key={index}>
                        <SeanceInfo seance={seance}/>
                    </div>
                ))}
            </div>
            {cours.difficulty && (
                <div>
                    <div>Difficulté: {cours.difficulty} / 5</div>
                    <div>Heures de sacrifice: {cours.sacrificeHours} heures</div>
                </div>

            )}
            <div>
                <Button onClick={handleAddToPlanification} children={"Ajouter à la planification"} classNames={"btn-primary"}/>
            </div>
        </div>
    );

}