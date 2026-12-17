import { useNavigate } from "react-router";
import { useState } from "react";
import { useEffect } from "react";
// import '~/app.css';
import '/style/createTranscriptStyle.css';
import poubelle from "/style/ressources/poubelle.png";

const AddTranscript = () => {
    const navigate = useNavigate();
    const apiUrl = import.meta.env.VITE_BASE_URL;

    const [nomPrincipal, setNomPrincipal] = useState("");
    const [nomFamille, setNomFamille] = useState("");
    const [matricule, setMatricule] = useState(0)
    const [programs, setPrograms] = useState([]);
    const [cours, setCours] = useState([
        { nomCours: "", codeCours: "", note: "", credit: "" }
    ]);
    const [gpa, setGPA] = useState("");

    const [selectedId, setSelectedId] = useState("");

    // ---------------------------------FETCH--------------------------
    useEffect(()=> {
      const fetchProgrames = async () => {
        try {
            const res = await fetch(
                apiUrl + "/planification/programs"
            )

            if (!res.ok) {
                setPrograms([]);
                console.log("status: ", res.status);
            }
            
            const returnData = await res.json();
            console.log("data length: ", returnData.length);

            console.log(returnData);
            if (returnData.success){
                const progs = returnData.data;
                progs.sort((a, b) => a.id.localeCompare(b.id));
                setPrograms(progs);
            } else { 
                console.warn("success is wrong: ", returnData);
            }
        } catch (err) {
            console.error("fetch failed: ", err);
        }
      };
      fetchProgrames();
    }, []);



    // ------------------------------------STATE SETTERS---------------------------------
    function changeNomPrincipal(event) {
        setNomPrincipal(event.target.value);
    }

    function changeNomFamille(event) {
        setNomFamille(event.target.value);
    }

    function changeMatricule(event) {
        setMatricule(event.target.value);
    }

    function changeProgramme(event) {
        setSelectedId(event.target.value);
    };

    function modifierCours(index, champ, e) {
        setCours(cours.map((c, i) => 
            (i === index) ? {...c, [champ] : e.target.value} : c))
    }

    const ajouterCours = () => {
        setCours([
            ...cours,
            { nomCours: "", codeCours: "", note: "", gpa: "" }
        ]);
    };

    const supprimerCours = (indexASupprimer) => {
    setCours(cours.filter((c, index) => index !== indexASupprimer));
    };

    function changeGPA(e) {
        setGPA(e.target.value);
    }




    // -------------------------------TEST VALUES-------------------------------
    function testValues1() {
        let exNomPrincipal = "Johnny";
        let exNomFamille = "Brown";
        let exMatricule = 29403194;
        let exProgramId = "117510";
        let cours1 = {nomCours:"Introduction aux algorithmes", codeCours:"IFT2125", note:"B-", credit:"3"};
        let cours2 = {nomCours:"Informatique théorique", codeCours:"IFT2105", note:"C-", credit:"3"};
        let exGPA = "2.7"

        setNomPrincipal(exNomPrincipal);
        setNomFamille(exNomFamille);
        setMatricule(exMatricule);
        setSelectedId(exProgramId);
        setCours([cours1, cours2]);
        setGPA(exGPA);

    }

    function testValues2() {
        let exNomPrincipal = "Matthew";
        let exNomFamille = "Plain";
        let exMatricule = 82637669;
        let exProgramId = "117510";
        let cours1 = {nomCours:"Structures de données", codeCours:"IFT2015", note:"B+", credit:"3"};
        let cours2 = {nomCours:"Design Web et développement", codeCours:"IFT1005", note:"A", credit:"3"};
        let cours3 = {nomCours:"Structures discrètes", codeCours:"IFT1065", note:"C-", credit:"3"};
        let exGPA = "3.1"

        setNomPrincipal(exNomPrincipal);
        setNomFamille(exNomFamille);
        setMatricule(exMatricule);
        setSelectedId(exProgramId);
        setCours([cours1, cours2, cours3]);
        setGPA(exGPA);
    }

    // --------------------------------FORMS SUBMIT--------------------------------
    async function handleSubmit(event) {
        event.preventDefault();

        const formE1 = document.querySelector('form');
        const formData = new FormData(formE1);

        // const res = Object.fromEntries(formData);
        // const payload = JSON.stringify(res);
        
       
        //afficher contenu du data qu'on envoie
        // console.log(payload);
        // console.log(formData);
        // for (let elem of formData) {
        //     console.log(elem[0], elem[1]);
        // }

        try {
            const response = await fetch (apiUrl + "/user/addTranscript", {
            method: "POST",
            // headers : {'Content-Type' : 'application/json'},
            body: new URLSearchParams(formData),
            });  
            
            const text = await response.text();
            const data = text ? JSON.parse(text) : null;
            // console.log(data);
            if (!response.ok) {
                console.error("Server error", response.status, data);
                return;
            }

            if (!data.success) {
                console.log("Data success is false", data);
            }

            navigate("/profile/viewTranscript", {state: {profile: data.data} });
            
        } catch (err) {
            console.error(err);
        }
    }



// -----------------------------REACT COMPONENT-------------------------------
    return (
        <>
            <div id="container">
                <div id="wrapper">

                    <header className="welcomeHeader headerGrid">
                        <button className="headerButtonSingle" type="button" onClick ={() => navigate("/")}>Retour</button>
                        <h1 className="">
                            Relevé de notes
                        </h1>
                        
                        <div className="headerButtonGrid">
                            <button className="headerButton" type="button" onClick= {() => testValues1()}> 
                                Test 1
                            </button>

                            <button className="headerButton" type="button" onClick= {() => testValues2()}> 
                                Test 2
                            </button>
                        </div>
                        
                            
                    </header>

                    <main>
                        <form onSubmit={handleSubmit}>
                            <section className="infosPerso">
                                <h2>Informations personnelles</h2>

                                <section className ="gridInfosPerso">
                                    <label htmlFor="nomPrincipal">Prénom :</label>
                                    <input type="text" id="nomPrincipal" name="nomPrincipal" required pattern="[a-zA-Z].{1,}" value={nomPrincipal} onChange={changeNomPrincipal}/>

                                    <label htmlFor="nomFamille">Nom de famille :</label>
                                    <input type="text" id="nomFamille" name="nomFamille" required pattern="[a-zA-Z].{1,}" value={nomFamille} onChange={changeNomFamille}/>

                                    <label htmlFor="matricule">Matricule :</label>
                                    <input type="number" id="matricule" name="matricule" required value={matricule} onChange={changeMatricule}/>

                                    <label htmlFor="programme">Programme :</label>
                                    <select className="programList" name="program" value={selectedId} onChange={changeProgramme}>
                                        <option className="">Choisir votre programme</option>
                                        {programs.map(program => (
                                        <option key={program.id} value={program.id}>{ program.id + " - " + program.description}</option>
                                        ))}
                                    </select>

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
                                                    name={`nomCours-${index}`}
                                                    required
                                                    pattern="[a-zA-Z].{1,}"
                                                    value={c.nomCours}
                                                    onChange={(e) => modifierCours(index, "nomCours", e)}
                                                />

                                                <label htmlFor={`codeCours-${index}`}>
                                                    Code du cours :
                                                </label>
                                                <input
                                                    type="text"
                                                    id={`codeCours-${index}`}
                                                    name={`codeCours-${index}`}
                                                    required
                                                    pattern="[A-Z]{3}[0-9]{4}"
                                                    value={c.codeCours}
                                                    onChange={(e) => modifierCours(index, "codeCours", e)}
                                                />

                                                <label htmlFor={`note-${index}`}>
                                                    Résultat (lettre) :
                                                </label>
                                                <select id={`note-${index}`} className="optionSelector" name={`note-${index}`}
                                                        required value={c.note} onChange={(e) => modifierCours(index, "note", e)}>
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
                                                    name={`credit-${index}`}
                                                    step="1"
                                                    min="1"
                                                    max="6"
                                                    required
                                                    value={c.credit}
                                                    onChange={(e) => modifierCours(index, "credit", e)}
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
                                        name="gpa"
                                        step="0.10"
                                        min="0"
                                        max="4.3"
                                        required
                                        value={gpa}
                                        onChange={changeGPA}
                                    />
                                </section>

                            </section>

                            <section className="infosSoumettre">
                                <button id="bouton-dashboard"
                                type="submit">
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
