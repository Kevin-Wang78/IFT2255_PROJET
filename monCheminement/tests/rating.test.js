import test from "node:test";
import assert from "node:assert/strict";
import { creerEvaluation, envoyerEvaluation } from "../app/components/ratingCourse/ratingApi.js";

test("évaluation valide et normalisation du code", () => {
    const evaluation = creerEvaluation(" ift 2255 ", 4, "6");
    assert.deepEqual(evaluation, { courseCode: "IFT2255", rating: 4, hours: 6 });
});
test("bornes 1 et 5, zéro heure", () => {
    assert.equal(creerEvaluation("IFT2255", 1, "0").rating, 1);
    assert.equal(creerEvaluation("IFT2255", 5, "0").hours, 0);
});
test("difficulté invalide", () => {
    for (const note of [0, 6, 2.5]) assert.throws(() => creerEvaluation("IFT2255", note, "6"), /difficulté/);
});
test("heures invalides", () => {
    for (const heures of ["", "-1", "2.5", "abc", "2147483648"]) assert.throws(() => creerEvaluation("IFT2255", 4, heures), /heures/);
});
test("code invalide", () => {
    assert.throws(() => creerEvaluation("", 4, "6"), /code de cours/);
});
test("POST au backend : tableau JSON et réponse 201", async () => {
    const evaluation = creerEvaluation("IFT2255", 4, "6");
    const retour = { id: 12, ...evaluation };
    const fakeFetch = async (url, options) => {
        assert.equal(url, "http://localhost:7070/comments");
        assert.equal(options.method, "POST");
        assert.equal(options.headers["Content-Type"], "application/json");
        assert.deepEqual(JSON.parse(options.body), [evaluation]);
        return { ok: true, status: 201, json: async () => ({ success: true, data: [retour] }) };
    };
    assert.deepEqual(await envoyerEvaluation("http://localhost:7070/", evaluation, fakeFetch), retour);
});
test("erreur métier du backend", async () => {
    const fakeFetch = async () => ({ ok: false, status: 400, json: async () => ({ success: false, message: "Cours inexistant" }) });
    await assert.rejects(envoyerEvaluation("http://localhost:7070", {}, fakeFetch), /Cours inexistant/);
});
test("backend inaccessible", async () => {
    const fakeFetch = async () => { throw new Error("offline"); };
    await assert.rejects(envoyerEvaluation("http://localhost:7070", {}, fakeFetch), /Impossible de joindre/);
});
test("configuration absente et réponse mal formée", async () => {
    await assert.rejects(envoyerEvaluation(undefined, {}, async () => { throw new Error("ne doit pas appeler"); }), /VITE_BASE_URL/);
    const fakeFetch = async () => ({ ok: true, status: 201, json: async () => ({ success: true }) });
    await assert.rejects(envoyerEvaluation("http://localhost:7070", {}, fakeFetch), /pas retourné/);
});

import { preparerReleve, lireReleve, CLE_RELEVE, CLE_COURS_TERMINES } from "../app/components/ratingCourse/ratingApi.js";
const entree = {code:" ift 2255 ",nom:" Génie logiciel ",credits:"3",resultat:"A"};
test("conserver cours, crédits et résultat distinct de la difficulté", () => {
    assert.deepEqual(preparerReleve([entree]), [{code:"IFT2255",nom:"Génie logiciel",credits:3,resultat:"A"}]);
});
test("refuser les doublons après normalisation", () => {
    assert.throws(() => preparerReleve([entree,{...entree,code:"IFT2255"}]), /double/);
});
test("recharger le relevé et respecter un relevé vide", () => {
    const storage = new Map([[CLE_RELEVE,JSON.stringify(preparerReleve([entree]))],[CLE_COURS_TERMINES,'["BIO1803"]']]);
    const api = {getItem:k=>storage.get(k)??null};
    assert.equal(lireReleve(api)[0].nom,"Génie logiciel");
    storage.set(CLE_RELEVE,"[]"); assert.deepEqual(lireReleve(api),[]);
    storage.delete(CLE_RELEVE); assert.deepEqual(lireReleve(api),[{code:"BIO1803"}]);
});
test("refuser les crédits et résultats invalides", () => {
    assert.throws(() => preparerReleve([{...entree,credits:-1}]), /informations/);
    assert.throws(() => preparerReleve([{...entree,resultat:"5"}]), /informations/);
});

import {conserverReleve,CLE_COURS_REUSSIS} from "../app/components/ratingCourse/ratingApi.js";
test("les sigles suivis persistent même si le cours est échoué, les réussites sont distinctes",()=>{
    const memoire=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
    const onglet=memoire(), navigateur=memoire();
    conserverReleve([entree,{...entree,code:"BIO1803",resultat:"F"}],onglet,navigateur);
    assert.deepEqual(JSON.parse(navigateur.getItem(CLE_COURS_TERMINES)),["IFT2255","BIO1803"]);
    assert.deepEqual(JSON.parse(navigateur.getItem(CLE_COURS_REUSSIS)),["IFT2255"]);
    assert.deepEqual(lireReleve(memoire(),navigateur).map(c=>c.code),["IFT2255","BIO1803"]);
    assert.equal(JSON.parse(navigateur.getItem(CLE_RELEVE))[1].resultat,"F");
});

import {resultatReussi} from "../app/components/ratingCourse/ratingApi.js";
test("seuil D inclus : D et D+ réussis, E et F échoués",()=>{
    for (const note of ["D","D+","C-","A+"]) assert.equal(resultatReussi(note),true);
    for (const note of ["E","F",undefined]) assert.equal(resultatReussi(note),false);
});

import {verifierCours, verifierReleve, fusionnerReleve, modifierEvaluation, supprimerEvaluation} from "../app/components/ratingCourse/ratingApi.js";
const base = "http://localhost:7070";
const coursCatalogue = {code:"IFT2255",nom:"Génie logiciel",credits:3};
const reponse = (data, status=200) => ({ok:status<400,status,json:async()=>data});
test("catalogue : informations officielles plutôt que champs saisis", async()=>{
    const fake = async url=>{assert.equal(url,base+"/cours/IFT2255");return reponse({success:true,data:coursCatalogue});};
    assert.deepEqual(await verifierReleve(base,[{...entree,nom:"FAUX",credits:99}],fake),[{...coursCatalogue,resultat:"A"}]);
});
test("catalogue : cours inexistant refusé",async()=>{
    await assert.rejects(verifierCours(base,"ZZZ9999",async()=>reponse({success:false,message:"Cours introuvable"},404)),/introuvable/);
});
test("catalogue : panne et réponse incomplète refusées",async()=>{
    await assert.rejects(verifierCours(base,"IFT2255",async()=>{throw Error("offline");}),/Impossible/);
    await assert.rejects(verifierCours(base,"IFT2255",async()=>reponse({success:true,data:{code:"IFT2255"}})),/incomplètes/);
});
test("relevé : une ligne invalide bloque le lot entier",async()=>{
    let appels=0;
    const fake=async()=>++appels===1?reponse({success:true,data:coursCatalogue}):reponse({success:false,message:"Cours introuvable"},404);
    await assert.rejects(verifierReleve(base,[entree,{code:"ZZZ9999",resultat:"D"}],fake),/introuvable/);
    assert.equal(appels,2);
});
test("ajout de cours : conservation des anciens résultats, refus doublons",()=>{
    const a=preparerReleve([entree]);const b=[{...coursCatalogue,code:"BIO1803",resultat:"F"}];
    assert.deepEqual(fusionnerReleve(a,b).map(c=>[c.code,c.resultat]),[["IFT2255","A"],["BIO1803","F"]]);
    assert.throws(()=>fusionnerReleve(a,a),/double/);
});
test("modifier : réutiliser le même identifiant et la route existante",async()=>{
    const e=creerEvaluation("IFT2255",2,4);
    const fake=async(url,options)=>{assert.equal(url,base+"/comments/modify");assert.equal(options.method,"POST");assert.deepEqual(JSON.parse(options.body),[{id:12,...e}]);return reponse("Commentaires modifiés avec succès.");};
    assert.deepEqual(await modifierEvaluation(base,12,e,fake),{id:12,...e});
});
test("supprimer : requête DELETE et confirmation du serveur",async()=>{
    const fake=async(url,options)=>{assert.equal(url,base+"/comments/12?courseCode=IFT2255");assert.equal(options.method,"DELETE");return reponse({success:true});};
    await supprimerEvaluation(base,12,"IFT2255",fake);
});
test("modifier ou supprimer : échec sans confirmation",async()=>{
    const fake=async()=>reponse({success:false,message:"Évaluation introuvable"},404);
    await assert.rejects(modifierEvaluation(base,12,creerEvaluation("IFT2255",3,6),fake),/introuvable/);
    await assert.rejects(supprimerEvaluation(base,12,"IFT2255",fake),/introuvable/);
    await assert.rejects(supprimerEvaluation(base,undefined,"IFT2255",fake),/Identifiant/);
});

import {restaurerLignesReleve, lireEvaluations, CLE_EVALUATIONS} from "../app/components/ratingCourse/ratingApi.js";
const mem = values => {const m=new Map(Object.entries(values));return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test("relevé déjà sauvegardé : boutons non bloqués après réouverture",()=>{
    const local=mem({[CLE_RELEVE]:JSON.stringify(preparerReleve([entree]))});
    const lignes=restaurerLignesReleve(lireReleve(mem({}),local));
    assert.equal(lignes[0].verifie,true);
    assert.equal(lignes[0].resultat,"A");
    assert.equal(lignes.some(c=>!c.verifie||!c.resultat),false);
});
test("ancien relevé partiel : préserver le sigle et la note et demander une vérification",()=>{
    const local=mem({[CLE_RELEVE]:JSON.stringify([{code:"ift2255",resultat:"D"},{code:"BIO1803"},entree,{code:"MAT1400",resultat:"F"}])});
    const lignes=restaurerLignesReleve(lireReleve(mem({}),local));
    assert.equal(lignes.length,3); assert.equal(lignes[0].verifie,true);
    assert.equal(lignes[1].verifie,false); assert.equal(lignes[2].resultat,"F");
    assert.equal(lignes[2].verifie,false);
});
test("JSON local illisible : récupérer le relevé de l'onglet sans effacer les données",()=>{
    const local=mem({[CLE_RELEVE]:"{illisible"});
    const onglet=mem({[CLE_RELEVE]:JSON.stringify(preparerReleve([entree]))});
    assert.equal(lireReleve(onglet,local)[0].code,"IFT2255");
    assert.equal(local.getItem(CLE_RELEVE),"{illisible");
});
test("ancien format de codes seul récupéré après JSON invalide",()=>{
    const local=mem({[CLE_RELEVE]:"null",[CLE_COURS_TERMINES]:'["IFT2255"]'});
    assert.deepEqual(lireReleve(mem({}),local),[{code:"IFT2255"}]);
});
test("ancienne évaluation illisible n'empêche pas de récupérer celles de l'onglet",()=>{
    const local=mem({[CLE_EVALUATIONS]:"{"});
    const saved={IFT2255:{id:7,rating:3,hours:6}};
    assert.deepEqual(lireEvaluations(mem({[CLE_EVALUATIONS]:JSON.stringify(saved)}),local),saved);
});
test("évaluations : une référence invalide ne masque pas une référence valide",()=>{
    const saved={IFT2255:{id:7,rating:3,hours:6},BIO1803:{rating:5,hours:6}};
    assert.deepEqual(lireEvaluations(mem({[CLE_EVALUATIONS]:JSON.stringify(saved)})),{IFT2255:saved.IFT2255});
});
test("modification : vrai objet Response avec enveloppe JSON uniforme",async()=>{
    const e=creerEvaluation("IFT2255",4,6);
    assert.deepEqual(await modifierEvaluation(base,7,e,async()=>new Response(JSON.stringify({success:true,data:[{id:7,...e}]}),{status:200})),{id:7,...e});
});
test("modification : ancienne réponse texte exacte acceptée",async()=>{
    const e=creerEvaluation("IFT2255",4,6);
    assert.deepEqual(await modifierEvaluation(base,7,e,async()=>new Response("Commentaires modifiés avec succès.",{status:200})),{id:7,...e});
});
test("suppression : vraie réponse JSON de succès",async()=>{
    await supprimerEvaluation(base,7,"IFT2255",async()=>new Response(JSON.stringify({success:true,message:"Évaluation supprimée."}),{status:200}));
});
test("HTTP 404 métier : distinguer une évaluation absente d'une route absente",async()=>{
    const absente=async()=>new Response(JSON.stringify({success:false,message:"Évaluation introuvable."}),{status:404});
    const route=async()=>new Response("Not Found",{status:404});
    await assert.rejects(supprimerEvaluation(base,7,"IFT2255",absente),e=>e.statut===404&&e.evaluationIntrouvable===true);
    await assert.rejects(supprimerEvaluation(base,7,"IFT2255",route),e=>e.statut===404&&!e.evaluationIntrouvable);
});
test("HTTP 500 non JSON : afficher le statut sans annoncer une suppression",async()=>{
    await assert.rejects(supprimerEvaluation(base,7,"IFT2255",async()=>new Response("Internal Server Error",{status:500})),/HTTP 500/);
});
test("réponse HTML 200 : ne pas annoncer un succès",async()=>{
    await assert.rejects(modifierEvaluation(base,7,creerEvaluation("IFT2255",4,6),async()=>new Response("<html>page</html>",{status:200})),/HTTP 200/);
});
test("cours précédemment vérifié : nouvelle vérification obligatoire avant sauvegarde",async()=>{
    const lignes=restaurerLignesReleve(preparerReleve([entree]));
    assert.equal(lignes[0].verifie,true);
    await assert.rejects(verifierReleve(base,lignes,async()=>reponse({success:false,message:"Cours introuvable"},404)),/introuvable/);
});
