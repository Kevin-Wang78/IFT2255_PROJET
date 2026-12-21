import { useNavigate, useSearchParams } from "react-router";
import { useEffect, useRef, useState } from "react";
import { conserverReleve, lireReleve, verifierCours, verifierReleve, normaliserCode, restaurerLignesReleve } from "../ratingCourse/ratingApi.js";

import '/style/createTranscriptStyle.css';
import './transcriptCatalogue.css';
import poubelle from "/style/ressources/poubelle.png";

const notes = ["A+","A","A-","B+","B","B-","C+","C","C-","D+","D","E","F"];
const vide = id => ({id,code:"",nom:"",credits:"",resultat:"",verifie:false,erreur:""});
const base = import.meta.env.VITE_BASE_URL;

export default function AddTranscript() {
    const navigate = useNavigate();
    const [params] = useSearchParams();
    const ajout = params.get("ajout") === "1";
    const prochainId = useRef(1);
    const verrou = useRef(false);
    const [cours,setCours] = useState([vide(0)]);
    const [existant,setExistant] = useState([]);
    const [charge,setCharge] = useState(false);
    const [erreur,setErreur] = useState("");
    const [busy,setBusy] = useState(false);

    const apiUrl = import.meta.env.VITE_BASE_URL;

    const [nomPrincipal, setNomPrincipal] = useState("");
    const [nomFamille, setNomFamille] = useState("");
    const [matricule, setMatricule] = useState(0)
    const [programs, setPrograms] = useState([]);
    // const [cours, setCours] = useState([
    //     { nomCours: "", codeCours: "", note: "", credit: "" }
    // ]);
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

    useEffect( () => {
        const fetchReleve = async () => {
            try {
                const res = await fetch(
                    apiUrl + "/user/getTranscript"
                );

                if (!res.ok){
                    console.log("releve existe : " + releveExiste);
                } else {
                    const returnData = await res.json();
                    // console.log("viewTranscript :", returnData.data);
                    // setReleve(returnData.data);
                    loadInformation(returnData.data);
                }
            } catch (err) {
                console.error("fetch failed: ", err);
            }
        };
        fetchReleve();
    }, []);

    useEffect(() => {
        try {
            const anciens = lireReleve(sessionStorage,localStorage);
            setExistant(anciens);
            if (ajout || !anciens.length) {setCours([vide(0)]);prochainId.current=1;}
            if (!ajout && anciens.length) {
                setCours(restaurerLignesReleve(anciens));
                prochainId.current=anciens.length;
            }
        } catch(e) {setErreur(e.message);}
        finally {setCharge(true);}
    },[ajout]);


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

    //--------------------------FUNCTIONS----------------------------------

    function changer(id,values) {
        setCours(old=>old.map(c=>
            c.id===id?{...c,...values}:c));
    }

    async function verifier(c) {
        if (verrou.current) return;
        verrou.current=true;setBusy(true);setErreur("");
        changer(c.id,{verifie:false,nom:"",credits:"",erreur:""});
        try {
            const code=normaliserCode(c.code);
            if (cours.some(x=>x.id!==c.id&&normaliserCode(x.code)===code) || (ajout && existant.some(x=>x.code===code))) throw new Error("Ce cours figure déjà dans le relevé.");
            const data=await verifierCours(base,code);
            changer(c.id,{...data,verifie:true,erreur:""});
        } catch(e) {changer(c.id,{erreur:e.message});}
        finally {verrou.current=false;setBusy(false);}
    }


    function loadInformation(releve){
        setNomPrincipal(releve.nomPrincipal);
        setNomFamille(releve.nomFamille);
        setMatricule(releve.id);
        setSelectedId(releve.programme);

        for (let i=0 ; i<releve.cours.length ; i++){
            const rows = releve.cours.map((c, i) => ({
                nomCours: c.nom,
                codeCours : c.code,
                credit : c.credit,
                note : releve.notes[i],
            }));
            setCours(rows);
        }
        setGPA(releve.gpa);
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

    async function soumettreReleve(event) {
        event.preventDefault();
        if (verrou.current) return;
        setErreur("");
        if (cours.some(c=>!c.verifie)) {setErreur("Vérifiez chaque code de cours avant de continuer.");return;}
        if (ajout && restaurerLignesReleve(existant).some(c=>!c.verifie)) {setErreur("Ancien relevé incomplet : revenez au relevé complet pour renseigner les résultats.");return;}
        verrou.current=true;setBusy(true);
        try {
            const liste=await verifierReleve(base,ajout?[...existant,...cours]:cours);
            const releve=liste;
            conserverReleve(releve,sessionStorage,localStorage);
            navigate("/dashboard/rateCourse");
        } catch(e) {setErreur(e.message);}
        finally {verrou.current=false;setBusy(false);}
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
                            <button className="headerButton" type="button" onClick= {() => testValues1()}> 
                                Test 1
                            </button>

                            <button className="headerButton" type="button" onClick= {() => testValues2()}> 
                                Test 2
                            </button>
                        </div>
                        
                            
                    </header>

                    <main>
                        {/* <form onSubmit={soumettreReleve}> */}
                        <form onSubmit={handleSubmit}>
                            {!ajout &&
                            <section className="infosPerso">
                                <h2>Informations personnelles</h2>

                                <section className ="gridInfosPerso">
                                    <label htmlFor="nomPrincipal">Prénom :</label>
                                    <input type="text" id="nomPrincipal" name="nomPrincipal" required={!existant.length} disabled={busy} pattern="[a-zA-Z].{1,}" value={nomPrincipal} onChange={changeNomPrincipal}/>

                                    <label htmlFor="nomFamille">Nom de famille :</label>
                                    <input type="text" id="nomFamille" name="nomFamille" required={!existant.length} disabled={busy} pattern="[a-zA-Z].{1,}" value={nomFamille} onChange={changeNomFamille}/>

                                    <label htmlFor="matricule">Matricule :</label>
                                    <input type="number" id="matricule" name="matricule" required={!existant.length} disabled={busy} value={matricule} onChange={changeMatricule}/>

                                    <label htmlFor="programme">Programme :</label>
                                    <select className="programList" name="program" value={selectedId} onChange={changeProgramme} required={!existant.length} disabled={busy}>
                                        <option className="">Choisir votre programme</option>
                                        {programs.map(program => (
                                        <option key={program.id} value={program.id}>{ program.id + " - " + program.description}</option>
                                        ))}
                                    </select>
                                </section>
                            </section>}
                            
                            <section className="infosCours">
                                <h2>Informations sur les cours</h2>

                                {/* {ajout && <p>{existant.length} cours déjà dans le relevé.</p>} */}
                                {/* {!ajout && existant.length>0 && <p>Relevé récupéré. Les cours déjà enregistrés seront revérifiés avant la sauvegarde.</p>} */}
                                {ajout && restaurerLignesReleve(existant).some(c=>!c.verifie) && 
                                <p className="transcript-erreur">Votre ancien relevé doit être complété. 
                                    <button type="button" disabled={busy} onClick={()=>navigate("/profile/addTranscript")}>
                                        Compléter mon relevé
                                    </button>
                                </p>}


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
                                                <div className="verification-code">
                                                <input
                                                    type="text"
                                                    id={`codeCours-${index}`}
                                                    name={`codeCours-${index}`}
                                                    required
                                                    pattern="[A-Z]{3}[0-9]{4}"
                                                    value={c.codeCours}
                                                    disabled={busy}
                                                    onChange={(e) => {
                                                        modifierCours(index, "codeCours", e);
                                                        changer(c.id,{code:e.target.value,nom:"",credits:"",verifie:false,erreur:""})
                                                    }}
                                                    placeholder="IFT2255"
                                                />

                                                <button type="button" 
                                                        // disabled={busy||!c.code.trim()} 
                                                        onClick={()=>verifier(c)}>Vérifier</button>
                                                </div>
                                                


                                                <label htmlFor={`note-${index}`}>
                                                    Résultat (lettre) :
                                                </label>
                                                <select id={`note-${index}`} 
                                                        className="optionSelector" 
                                                        name={`note-${index}`}
                                                        required 
                                                        value={c.note} 
                                                        // disabled={busy||!c.verifie}
                                                        onChange={(e) => {
                                                                modifierCours(index, "note", e);
                                                                // changer(c.id,{resultat:e.target.value})
                                                            }}>
                                                    <option value="">Choisir une note</option>
                                                    {/* {notes.map(n=><option key={n} value={c.note}>{n}</option>)} */}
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

                                                {/* {c.erreur && <p className="transcript-erreur" role="alert">{c.erreur}</p>} */}
                                                {/* {c.verifie && <p className="transcript-valide" role="status">Cours trouvé dans la banque.</p>} */}

                                            </section>

                                            <button id="supprimer" 
                                                    className="supprimer" 
                                                    type ="button" 
                                                    // disabled={busy}
                                                    onClick={() => {
                                                        supprimerCours(index);
                                                        // setCours(old=>old.filter(x=>x.id!==c.id))
                                                        }}>
                                                <img src={poubelle} alt="Retirer ce cours"/>
                                            </button>
                                        </section>
                                    </div>
                                ))}

                                <section className="ajouterCours">
                                    <button id="bouton-ajouterCours" 
                                            type="button" 
                                            onClick={()=>{
                                                ajouterCours();
                                                const id=prochainId.current++;
                                                // setCours(old=>[...old,vide(id)]);
                                            }}
                                            // disabled={busy||cours.some(c=>!c.verifie||!c.resultat)}
                                            >
                                        + Ajouter un cours
                                    </button>
                                </section>

                                {!ajout &&
                                <section className="gpa">
                                    <label htmlFor="gpa">Résultat (GPA) :</label>
                                    <input
                                        type="number"
                                        id="gpa"
                                        nameClass ="gpa"
                                        name="gpa"
                                        step="0.01"
                                        min="0"
                                        max="4.3"
                                        required={!existant.length}
                                        disabled={busy}
                                        value={gpa}
                                        onChange={changeGPA}
                                    />
                                </section>}  
                            </section>

                            {erreur && <p className="transcript-erreur" role="alert">{erreur}</p>}
                            {busy && <p role="status">Vérification du catalogue…</p>}

                            <section className="infosSoumettre">
                                <button id="bouton-dashboard"
                                        type="submit"
                                        // disabled={!charge
                                        //             ||busy
                                        //             ||cours.some(c=>!c.verifie
                                        //             ||!c.resultat)
                                        //             ||(ajout&&(!cours.length||restaurerLignesReleve(existant).some(c=>!c.verifie)))}
                                                    >
                                    Continuer
                                </button>
                            
                                {ajout && 
                                <button className="transcript-retour" 
                                        type="button" disabled={busy} 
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

    // return <div id="container"><div id="wrapper" className="transcript-catalogue">
    //     <header className="welcomeHeader"><h1>{ajout?"Ajouter des cours suivis":"Relevé de notes"}</h1></header>
    //     <main><form onSubmit={soumettreReleve}>
    //         {!ajout && <section className="infosPerso"><h2>Informations personnelles</h2><section className="gridInfosPerso">
    //             <label htmlFor="nomPrincipal">Prénom :</label><input id="nomPrincipal" required={!existant.length} disabled={busy}/>
    //             <label htmlFor="nomFamille">Nom de famille :</label><input id="nomFamille" required={!existant.length} disabled={busy}/>
    //             <label htmlFor="matricule">Matricule :</label><input id="matricule" required={!existant.length} disabled={busy}/>
    //             <label htmlFor="programme">Programme :</label><input id="programme" required={!existant.length} disabled={busy}/>
    //         </section></section>}
    //         <section className="infosCours"><h2>Informations sur les cours</h2>
    //             {ajout && <p>{existant.length} cours déjà dans le relevé.</p>}
    //             {!ajout && existant.length>0 && <p>Relevé récupéré. Les cours déjà enregistrés seront revérifiés avant la sauvegarde.</p>}
    //             {ajout && restaurerLignesReleve(existant).some(c=>!c.verifie) && <p className="transcript-erreur">Votre ancien relevé doit être complété. <button type="button" disabled={busy} onClick={()=>navigate("/profile/addTranscript")}>Compléter mon relevé</button></p>}
    //             {cours.map((c,i)=><div key={c.id}><h3>Cours {i+1}</h3>
    //                 <section className="gridInfosCoursEtPoubelle"><section className="gridInfosCours">
    //                     <label htmlFor={`codeCours-${c.id}`}>Code du cours :</label>
    //                     <div className="verification-code"><input id={`codeCours-${c.id}`} value={c.code} required disabled={busy} onChange={e=>changer(c.id,{code:e.target.value,nom:"",credits:"",verifie:false,erreur:""})} placeholder="IFT2255"/><button type="button" disabled={busy||!c.code.trim()} onClick={()=>verifier(c)}>Vérifier</button></div>
    //                     <label htmlFor={`nomCours-${c.id}`}>Nom du cours :</label><input id={`nomCours-${c.id}`} value={c.nom} readOnly placeholder="Récupéré du catalogue"/>
    //                     <label htmlFor={`credit-${c.id}`}>Crédit(s) :</label><input id={`credit-${c.id}`} value={c.credits} readOnly/>
    //                     <label htmlFor={`note-${c.id}`}>Résultat (lettre) :</label><select id={`note-${c.id}`} value={c.resultat} required disabled={busy||!c.verifie} onChange={e=>changer(c.id,{resultat:e.target.value})}><option value="">Choisir une note</option>{notes.map(n=><option key={n}>{n}</option>)}</select>
    //                     {c.erreur && <p className="transcript-erreur" role="alert">{c.erreur}</p>}
    //                     {c.verifie && <p className="transcript-valide" role="status">Cours trouvé dans la banque.</p>}
    //                 </section><button className="supprimer" type="button" disabled={busy} onClick={()=>setCours(old=>old.filter(x=>x.id!==c.id))}><img src={poubelle} alt="Retirer ce cours"/></button></section>
    //             </div>)}
    //             <section className="ajouterCours"><button id="bouton-ajouterCours" type="button" disabled={busy||cours.some(c=>!c.verifie||!c.resultat)} onClick={()=>{const id=prochainId.current++;setCours(old=>[...old,vide(id)]);}}>+ Ajouter un cours</button></section>
    //             {!ajout && <section className="gpa"><label htmlFor="gpa">Résultat (GPA) :</label><input type="number" id="gpa" step="0.01" min="0" max="4.3" required={!existant.length} disabled={busy}/></section>}
    //             </section>
    //         {erreur && <p className="transcript-erreur" role="alert">{erreur}</p>}
    //         {busy && <p role="status">Vérification du catalogue…</p>}
    //         <section className="infosSoumettre"><button id="bouton-dashboard" type="submit" disabled={!charge||busy||cours.some(c=>!c.verifie||!c.resultat)||(ajout&&(!cours.length||restaurerLignesReleve(existant).some(c=>!c.verifie)))}>Continuer</button>
    //         {ajout && <button className="transcript-retour" type="button" disabled={busy} onClick={()=>navigate("/dashboard/rateCourse")}>Annuler</button>}</section>
    //     </form></main>
    // </div></div>;

