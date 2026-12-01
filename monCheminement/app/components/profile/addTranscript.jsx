import { useNavigate } from "react-router";
import { useState } from "react";
// import '~/app.css';
import '/style/createTranscriptStyle.css';
import poubelle from "/style/ressources/poubelle.png";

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


    function validation () {
        //check for inputs, litterals only, numbers only,

    }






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
                                    <input type="text" id="nomPrincipal" className="nomPrincipal" required/>

                                    <label htmlFor="nomFamille">Nom de famille :</label>
                                    <input type="text" id="nomFamille" className="nomFamille" required/>

                                    <label htmlFor="matricule">Matricule :</label>
                                    <input type="text" id="matricule" className="matricule" required/>

                                    <label htmlFor="programme">Programme :</label>
                                    <input type="text" id="programme" className="programme" required/>
                                </section>
                            </section>
                            
                            <section className="infosCours">
                                <h2>Informations sur les cours</h2>


                                {cours.map((c, index) => (
                                    <div key={index}>
                                        <h3>Cours {index + 1}</h3>

                                        <section className="gridInfosCoursEtPoubelle">

                                            <section className="gridInfosCours">
                                                <label htmlFor={`nomCours-${index}`}>
                                                    Nom du cours :
                                                </label>
                                                <input
                                                    type="text"
                                                    id={`nomCours-${index}`}
                                                    required
                                                />

                                                <label htmlFor={`codeCours-${index}`}>
                                                    Code du cours :
                                                </label>
                                                <input
                                                    type="text"
                                                    id={`codeCours-${index}`}
                                                    required
                                                />

                                                <label htmlFor={`note-${index}`}>
                                                    Résultat (lettre) :
                                                </label>
                                                <select id={`note-${index}`} className required>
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
                                                    required
                                                />

                                            </section>

                                            <button id="supprimer" className="supprimer" type ="button" onClick={() => supprimerCours(index)} >
                                                <img src={poubelle} 
                                                    alt="image pour supprimer un cours du releve de notes"   
                                                    />

                                            </button>
                                        </section>
                                    </div>
                                ))}

                                <section className="ajouterCours">
                                    <button id="bouton-ajouterCours" type="button" onClick={ajouterCours}>
                                        + Ajouter un cours
                                    </button>
                                </section>
                                
                                <section className="gpa">
                                    <label htmlFor="gpa">Résultat (GPA) :</label>
                                    <input
                                        type="number"
                                        id="gpa"
                                        nameClass ="gpa"
                                        step="0.10"
                                        min="0"
                                        max="4.3"
                                        required
                                    />
                                </section>

                            </section>

                            <section className="infosSoumettre">
                                <button id="bouton-dashboard"
                                type="submit"
                                // onClick = {() => alert("allo")}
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
