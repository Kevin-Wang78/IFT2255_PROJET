


// should return a brief info about the cours,
// like the name, the code, the description, and the credits
export default function CoursInfoBref({cours, addToPlanification}) {

    const handleMouseEnter = () => {
        // Logic to show popup with more info about the cours
    }

    const handleMouseLeave = () => {
        // Logic to hide popup
        // close popup
    }
    // if hover time for more than 1 seconds, show a popup with more info about the cours
    return (
        <div onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave}>
            <div>
                <div>{cours.code}</div>
                <div>{cours.credits}</div>
            </div>
            <div>{cours.name}</div>
            <div>
                <div>
                    <span>Difficulté</span>
                    {cours.rating} / 5
                </div>
                <div>
                    <Button onClick={addToPlanification} children={"Ajouter"} classNames={"btn-primary"} />
                </div>
            </div>
        </div>
    )
}