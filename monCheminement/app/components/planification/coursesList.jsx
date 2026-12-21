import CoursInfoBref from "~/components/planification/coursInfoBref.jsx";


export default function coursesList({coursList, handleAddToPlanification}) {
    return (
        <div>
            {
            coursList && coursList.map((cours) => (
                <CoursInfoBref key={cours.id} cours={cours} addToPlanification={handleAddToPlanification} />
            ))
            }
        </div>
    )
}