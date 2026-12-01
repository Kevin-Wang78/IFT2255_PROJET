import { useNavigate } from "react-router";
import { useState } from "react";
// import '~/app.css';
import '/style/createTranscriptStyle.css';

const AddTranscript = () => {
    const navigate = useNavigate();

    const [cours, setCours] = useState([
        { nomCours: "", codeCours: "", note: "", credit: "" }
    ]);

    const ajouterCours = () => {
        setCours([
            ...cours,
            { nomCours: "", codeCours: "", note: "", gpa: "" }
        ]);
    };

    const supprimerCours = (indexASupprimer) => {
    setCours(cours.filter((c, index) => index !== indexASupprimer));
    };

    return (
        <>
            <div id="container">
                <div id="wrapper">

                    <header className="welcomeHeader">
                        <h1 className="">
                            Relevé de notes
                        </h1>
                    </header>

                    <main>
                        <form>
                            <section className="infosPerso">
                                <h2>Informations personnelles</h2>

                                <section className ="gridInfosPerso">
                                    <label htmlFor="nomPrincipal">Prénom :</label>
                                    <input type="text" id="nomPrincipal" className="nomPrincipal" />

                                    <label htmlFor="nomFamille">Nom de famille :</label>
                                    <input type="text" id="nomFamille" className="nomFamille" />

                                    <label htmlFor="matricule">Matricule :</label>
                                    <input type="text" id="matricule" className="matricule"/>

                                    <label htmlFor="programme">Programme :</label>
                                    <input type="text" id="programme" className="programme"/>
                                </section>
                            </section>
                            
                            <section className="infosCours">
                                <h2>Informations sur les cours</h2>


                                {cours.map((c, index) => (
                                    <div key={index}>
                                        <h3>Cours {index + 1}</h3>

                                        <section className="gridInfosCours">
                                            <label htmlFor={`nomCours-${index}`}>
                                                Nom du cours :
                                            </label>
                                            <input
                                                type="text"
                                                id={`nomCours-${index}`}
                                            />

                                            <label htmlFor={`codeCours-${index}`}>
                                                Code du cours :
                                            </label>
                                            <input
                                                type="text"
                                                id={`codeCours-${index}`}
                                            />

                                            <label htmlFor={`note-${index}`}>
                                                Résultat (lettre) :
                                            </label>
                                            <select id={`note-${index}`} className>
                                                <option value="">Choisir une note</option>
                                                <option value="A+">A+</option>
                                                <option value="A">A</option>
                                                <option value="A-">A-</option>
                                                <option value="B+">B+</option>
                                                <option value="B">B</option>
                                                <option value="B-">B-</option>
                                                <option value="C+">C+</option>
                                                <option value="C">C</option>
                                                <option value="C-">C-</option>
                                                <option value="D+">D+</option>
                                                <option value="D">D</option>
                                                <option value="E">E</option>
                                                <option value="F">F</option>
                                            </select>

                                            <label htmlFor={`credit-${index}`}>
                                                Crédit(s)
                                            </label>

                                            <input 
                                                type="number"
                                                id={`credit-${index}`}
                                                className={`credit-${index}`}
                                                step="1"
                                                min="1"
                                                max="6"
                                            />

                                        </section>
                                    </div>
                                ))}

                                <button id="bouton-ajouterCours" type="button" onClick={ajouterCours}>
                                    + Ajouter un cours
                                </button>
                                <br></br>

                                <label htmlFor="gpa">Résultat (GPA) :</label>
                                <input
                                    type="number"
                                    id="gpa"
                                    nameClass ="gpa"
                                    step="0.10"
                                    min="0"
                                    max="4.3"
                                />

                                
                            </section>

                            <section className="infosSoumettre">
                                <button id="bouton-dashboard"
                                type="button"
                                onClick={() => navigate("/dashboard")}
                                >
                                    Continuer
                                </button>
                            </section>
                            

                        </form>
                    </main>

                </div>
            </div>
        </>
    );
};

export default AddTranscript;
