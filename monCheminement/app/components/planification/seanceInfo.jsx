

export default function SeanceInfo({seance}) {
    return (
        <div className={"flex flex-col justify-between border-2 border-gray-300 rounded-lg p-2 m-2"}>
            <div>{seance.typeSeance}</div>
            <div>{seance.dateDebut} - {seance.dateFin}</div>
            <div>{seance.heureDebut} - {seance.heureFin}</div>
            <div>{seance.jourSemaineString}</div>
            {seance.placesDisponibles &&  (<div>Places disponibles: {seance.placesDisponibles}</div>)}
            {seance.localisation && seance.localisation.map(
                (localisation, index) => (
                        <div key={index}>
                            <div>{localisation.campus}</div>
                            <div>{localisation.batiment}</div>
                            <div>{localisation.salle}</div>
                        </div>
                )
            )}
            </div>
    )
}