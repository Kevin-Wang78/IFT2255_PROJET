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
    function changer(id,values) {setCours(old=>old.map(c=>c.id===id?{...c,...values}:c));}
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
    return <div id="container"><div id="wrapper" className="transcript-catalogue">
        <header className="welcomeHeader"><h1>{ajout?"Ajouter des cours suivis":"Relevé de notes"}</h1></header>
        <main><form onSubmit={soumettreReleve}>
            {!ajout && <section className="infosPerso"><h2>Informations personnelles</h2><section className="gridInfosPerso">
                <label htmlFor="nomPrincipal">Prénom :</label><input id="nomPrincipal" required={!existant.length} disabled={busy}/>
                <label htmlFor="nomFamille">Nom de famille :</label><input id="nomFamille" required={!existant.length} disabled={busy}/>
                <label htmlFor="matricule">Matricule :</label><input id="matricule" required={!existant.length} disabled={busy}/>
                <label htmlFor="programme">Programme :</label><input id="programme" required={!existant.length} disabled={busy}/>
            </section></section>}
            <section className="infosCours"><h2>Informations sur les cours</h2>
                {ajout && <p>{existant.length} cours déjà dans le relevé.</p>}
                {!ajout && existant.length>0 && <p>Relevé récupéré. Les cours déjà enregistrés seront revérifiés avant la sauvegarde.</p>}
                {ajout && restaurerLignesReleve(existant).some(c=>!c.verifie) && <p className="transcript-erreur">Votre ancien relevé doit être complété. <button type="button" disabled={busy} onClick={()=>navigate("/profile/addTranscript")}>Compléter mon relevé</button></p>}
                {cours.map((c,i)=><div key={c.id}><h3>Cours {i+1}</h3>
                    <section className="gridInfosCoursEtPoubelle"><section className="gridInfosCours">
                        <label htmlFor={`codeCours-${c.id}`}>Code du cours :</label>
                        <div className="verification-code"><input id={`codeCours-${c.id}`} value={c.code} required disabled={busy} onChange={e=>changer(c.id,{code:e.target.value,nom:"",credits:"",verifie:false,erreur:""})} placeholder="IFT2255"/><button type="button" disabled={busy||!c.code.trim()} onClick={()=>verifier(c)}>Vérifier</button></div>
                        <label htmlFor={`nomCours-${c.id}`}>Nom du cours :</label><input id={`nomCours-${c.id}`} value={c.nom} readOnly placeholder="Récupéré du catalogue"/>
                        <label htmlFor={`credit-${c.id}`}>Crédit(s) :</label><input id={`credit-${c.id}`} value={c.credits} readOnly/>
                        <label htmlFor={`note-${c.id}`}>Résultat (lettre) :</label><select id={`note-${c.id}`} value={c.resultat} required disabled={busy||!c.verifie} onChange={e=>changer(c.id,{resultat:e.target.value})}><option value="">Choisir une note</option>{notes.map(n=><option key={n}>{n}</option>)}</select>
                        {c.erreur && <p className="transcript-erreur" role="alert">{c.erreur}</p>}
                        {c.verifie && <p className="transcript-valide" role="status">Cours trouvé dans la banque.</p>}
                    </section><button className="supprimer" type="button" disabled={busy} onClick={()=>setCours(old=>old.filter(x=>x.id!==c.id))}><img src={poubelle} alt="Retirer ce cours"/></button></section>
                </div>)}
                <section className="ajouterCours"><button id="bouton-ajouterCours" type="button" disabled={busy||cours.some(c=>!c.verifie||!c.resultat)} onClick={()=>{const id=prochainId.current++;setCours(old=>[...old,vide(id)]);}}>+ Ajouter un cours</button></section>
                {!ajout && <section className="gpa"><label htmlFor="gpa">Résultat (GPA) :</label><input type="number" id="gpa" step="0.01" min="0" max="4.3" required={!existant.length} disabled={busy}/></section>}
            </section>
            {erreur && <p className="transcript-erreur" role="alert">{erreur}</p>}
            {busy && <p role="status">Vérification du catalogue…</p>}
            <section className="infosSoumettre"><button id="bouton-dashboard" type="submit" disabled={!charge||busy||cours.some(c=>!c.verifie||!c.resultat)||(ajout&&(!cours.length||restaurerLignesReleve(existant).some(c=>!c.verifie)))}>Continuer</button>
            {ajout && <button className="transcript-retour" type="button" disabled={busy} onClick={()=>navigate("/dashboard/rateCourse")}>Annuler</button>}</section>
        </form></main>
    </div></div>;
}
