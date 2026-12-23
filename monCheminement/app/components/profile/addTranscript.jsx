import { CLE_PROGRAMME_ID } from "../../utils/browserStorage.js";
import { useNavigate, useSearchParams } from "react-router";
import { useEffect, useRef, useState } from "react";
import { chargerReleve, enregistrerReleve, verifierCours, normaliserCode, conserverReleve } from "../ratingCourse/ratingApi.js";

import '/style/createTranscriptStyle.css';
import './transcriptCatalogue.css';
import poubelle from "/style/ressources/poubelle.png";

const notes = ["A+","A","A-","B+","B","B-","C+","C","C-","D+","D","E","F"];
const vide = () => ({nomCours:"", codeCours:"", credit:"", note:""});


export default function AddTranscript() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const demandeAjout = params.get("ajout") === "1";
    const [ajout, setAjout] = useState(false);
    const verrou = useRef(false);
    const [cours,setCours] = useState([vide()]);
    const [existant,setExistant] = useState([]);
    const [charge,setCharge] = useState(false);
    const [erreur,setErreur] = useState("");
    const [busy,setBusy] = useState(false);

    const apiUrl = import.meta.env.VITE_BASE_URL;

    const [nomPrincipal, setNomPrincipal] = useState("");
    const [nomFamille, setNomFamille] = useState("");
    const [matricule, setMatricule] = useState("")
    const [programs, setPrograms] = useState([]);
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
            // console.log("data length: ", returnData.length);

            // console.log(returnData);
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

    useEffect(() => {
        let actif = true;
        setCharge(false);
        setErreur("");
        async function fetchReleve() {
            try {
                const releve = await chargerReleve(apiUrl);
                if (!actif) return;

                // Sans relevé, afficher le formulaire complet.
                if (releve === null) {
                    loadInformation({}, false);
                } else {
                    loadInformation(releve, demandeAjout && Boolean(releve.id));
                }
                setCharge(true);
            } catch (err) {
                if (actif) setErreur(err.message + " Rechargez la page pour réessayer.");
            }
        }

        fetchReleve();
        return () => { actif = false; };
    }, [demandeAjout]);

    function loadInformation(releve, ajouter) {
        setNomPrincipal(releve.nomPrincipal ?? "");
        setNomFamille(releve.nomFamille ?? "");
        setMatricule(releve.id ?? "");
        setSelectedId(releve.programme ?? "");
        setGPA(releve.gpa ?? "");
        setAjout(ajouter);

        const anciens = releve.cours ?? [];
        setExistant(anciens);

        // En mode ajout, garder les anciens cours en dehors du formulaire.
        if (ajouter || anciens.length === 0) {
            setCours([vide()]);
            return;
        }

        const lignes = [];
        for (const cours of anciens) {
            lignes.push({
                nomCours: cours.nom,
                codeCours: cours.code,
                credit: cours.credits,
                note: cours.resultat
            });
        }
        setCours(lignes);
    }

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

    function modifierCours(index, valeurs) {
        const lignes = [...cours];
        lignes[index] = { ...lignes[index], ...valeurs };
        setCours(lignes);
    }

    function changeGPA(e) {
        setGPA(e.target.value);
    }

    async function verifier(index) {
        if (verrou.current) return;
        verrou.current = true;
        setBusy(true);
        setErreur("");
        try {
            const code = normaliserCode(cours[index].codeCours);
            const doublon = cours.some((c, i) => i !== index && normaliserCode(c.codeCours) === code);
            const dejaDansReleve = ajout && existant.some(c => c.code === code);
            if (doublon || dejaDansReleve) {
                throw new Error("Ce cours figure déjà dans le relevé.");
            }
            const data = await verifierCours(apiUrl, code);
            modifierCours(index, {codeCours:code, nomCours:data.nom, credit:data.credits, verifie:true});
        } catch (e) {
            modifierCours(index, {verifie:false, nomCours:"", credit:""});
            setErreur(e.message);
        } finally {
            verrou.current = false;
            setBusy(false);
        }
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

        if (verrou.current || !charge || (ajout && !cours.length)) return;
        verrou.current = true;
        setBusy(true);
        setErreur("");
        try {
            const profil = {
                nomPrincipal, nomFamille, id: matricule, programme: selectedId, gpa
            };
            const lignes = cours.map(c => ({ code: c.codeCours, resultat: c.note }));
            const anciens = ajout ? existant : [];
            const liste = await enregistrerReleve(apiUrl, profil, anciens, lignes);
            // Le tableau de bord et la planification lisent encore ces listes.
            try {
                conserverReleve(liste, sessionStorage, localStorage);
                localStorage.setItem(CLE_PROGRAMME_ID, JSON.stringify(selectedId));
            } catch {
                window.alert("Relevé enregistré sur le serveur. Le stockage local du tableau de bord est indisponible.");
            }
            navigate(ajout ? "/dashboard/rateCourse" : "/dashboard");
        } catch (e) {
            setErreur(e.message);
        } finally {
            verrou.current = false;
            setBusy(false);
        }
    }

// -----------------------------REACT COMPONENT-------------------------------
    return (
        <>
            <div id="container">
                <div id="wrapper" className="transcript-catalogue">

                    <header className="welcomeHeader headerGrid">
                        <button className="headerButtonSingle" type="button" onClick ={() => navigate("/")}>Retour</button>
                        <h1 className="">
                            {ajout?"Ajouter des cours suivis":"Relevé de notes"}
                        </h1>
                        
                        <div className="headerButtonGrid">
                            <button className="headerButton" type="button" disabled={busy || !charge || ajout} onClick= {() => testValues1()}> 
                                Test 1
                            </button>

                            <button className="headerButton" type="button" disabled={busy || !charge || ajout} onClick= {() => testValues2()}> 
                                Test 2
                            </button>
                        </div>
                        
                            
                    </header>

                    <main>
                        <form onSubmit={handleSubmit}>
                            {!ajout &&
                            <section className="infosPerso">
                                <h2>Informations personnelles</h2>

                                <section className ="gridInfosPerso">
                                    <label htmlFor="nomPrincipal">Prénom :</label>
                                    <input type="text" id="nomPrincipal" name="nomPrincipal" required disabled={busy || !charge} pattern="[a-zA-Z].{1,}" value={nomPrincipal} onChange={changeNomPrincipal}/>

                                    <label htmlFor="nomFamille">Nom de famille :</label>
                                    <input type="text" id="nomFamille" name="nomFamille" required disabled={busy || !charge} pattern="[a-zA-Z].{1,}" value={nomFamille} onChange={changeNomFamille}/>

                                    <label htmlFor="matricule">Matricule :</label>
                                    <input type="number" id="matricule" name="matricule" required disabled={busy || !charge} value={matricule} onChange={changeMatricule}/>

                                    <label htmlFor="programme">Programme :</label>
                                    <select id="programme" className="programList" name="program" value={selectedId} onChange={changeProgramme} required disabled={busy || !charge}>
                                        <option value="">Choisir votre programme</option>
                                        {selectedId && !programs.some(p => String(p.id) === String(selectedId)) &&
                                            <option value={selectedId}>{selectedId}</option>}
                                        {programs.map(program => (
                                        <option key={program.id} value={program.id}>{ program.id + " - " + program.description}</option>
                                        ))}
                                    </select>
                                </section>
                            </section>}
                            
                            <section className="infosCours">
                                <h2>Informations sur les cours</h2>

                                {ajout && <p>{existant.length} cours déjà dans le relevé.</p>}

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
                                                    value={c.nomCours}
                                                    readOnly
                                                    placeholder="Rempli après vérification"
                                                />
                                                
                                                <label htmlFor={`codeCours-${index}`}>
                                                    Code du cours :
                                                </label>
                                                <div className="verification-code">
                                                <input
                                                    type="text"
                                                    id={`codeCours-${index}`}
                                                    name={`codeCours-${index}`}
                                                    required
                                                    value={c.codeCours}
                                                    disabled={busy || !charge}
                                                    onChange={e => modifierCours(index, {
                                                        codeCours:e.target.value, nomCours:"", credit:"", verifie:false
                                                    })}
                                                    placeholder="IFT2255"
                                                />
                                                <button type="button" disabled={busy || !charge || !c.codeCours.trim()}
                                                        onClick={() => verifier(index)}>Vérifier</button>
                                                </div>

                                                <label htmlFor={`note-${index}`}>
                                                    Résultat (lettre) :
                                                </label>
                                                <select id={`note-${index}`} 
                                                        className="optionSelector" 
                                                        name={`note-${index}`}
                                                        required 
                                                        value={c.note} 
                                                        disabled={busy || !charge}
                                                        onChange={e => modifierCours(index, {note:e.target.value})}>
                                                    <option value="">Choisir une note</option>
                                                    {notes.map(n => <option key={n}>{n}</option>)}
                                                </select>

                                                <label htmlFor={`credit-${index}`}>
                                                    Crédit(s)
                                                </label>

                                                <input 
                                                    type="number"
                                                    id={`credit-${index}`}
                                                    name={`credit-${index}`}
                                                    value={c.credit}
                                                    readOnly
                                                />
                                                {c.verifie && <p className="transcript-valide" role="status">Cours trouvé dans la banque.</p>}
                                            </section>

                                            <button id="supprimer" 
                                                    className="supprimer" 
                                                    type ="button" 
                                                    disabled={busy || !charge}
                                                    onClick={() => setCours(cours.filter((_,i) => i !== index))}>
                                                <img src={poubelle} alt="Retirer ce cours"/>
                                            </button>
                                        </section>
                                    </div>
                                ))}

                                <section className="ajouterCours">
                                    <button id="bouton-ajouterCours" 
                                            type="button" 
                                            disabled={busy || !charge}
                                            onClick={() => setCours([...cours, vide()])}>
                                        + Ajouter un cours
                                    </button>
                                </section>

                                {!ajout &&
                                <section className="gpa">
                                    <label htmlFor="gpa">Résultat (GPA) :</label>
                                    <input
                                        type="number"
                                        id="gpa"
                                        className="gpa"
                                        name="gpa"
                                        step="0.01"
                                        min="0"
                                        max="4.3"
                                        required
                                        disabled={busy || !charge}
                                        value={gpa}
                                        onChange={changeGPA}
                                    />
                                </section>}  
                            </section>

                            {erreur && <p className="transcript-erreur" role="alert">{erreur}</p>}
                            {busy && <p role="status">Vérification du catalogue…</p>}

                            <section className="infosSoumettre">
                                <button
                                    id="bouton-dashboard"
                                    type="submit"
                                    disabled={busy || !charge || (ajout && !cours.length)}
                                >
                                Continuer
                                </button>
                                                    
                                {ajout && 
                                <button className="transcript-retour" 
                                        type="button" disabled={busy || !charge} 
                                        onClick={()=>navigate("/dashboard/rateCourse")}>
                                    Annuler
                                </button>}
                            </section>

                        </form>
                    </main>

                </div>
            </div>
        </>
    );
};


