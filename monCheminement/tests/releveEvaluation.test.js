import test from "node:test";
import assert from "node:assert/strict";
import { chargerReleve, enregistrerReleve, creerEvaluation, envoyerEvaluation,
    modifierEvaluation, supprimerEvaluation } from "../app/components/ratingCourse/ratingApi.js";

const base = "http://localhost:7070";
const profil = {nomPrincipal:"Test", nomFamille:"Exemple", id:"00000001", programme:"117510", gpa:0};
const cours = {code:"IFT2255", nom:"Génie logiciel", credit:3};
const ancien = {code:"IFT1025", nom:"Programmation", credits:3, resultat:"E"};
const nouveau = {code:"IFT2255", resultat:"B+"};
const ok = data => Response.json({success:true,data});

test("getTranscript associe chaque cours à sa propre note, même en cas d’échec", async () => {
    const data = {...profil, cours:[cours,{code:ancien.code,nom:ancien.nom,credit:3}],notes:["B+","E"]};
    const resultat = await chargerReleve(base, async url => {
        assert.equal(url,base+"/user/getTranscript");
        return ok(data);
    });
    assert.deepEqual(resultat.cours,[{...nouveau,nom:cours.nom,credits:3},ancien]);
});
test("profil vide au démarrage du serveur", async () => {
    const resultat = await chargerReleve(base,async () => ok({id:"",gpa:0}));
    assert.equal(resultat,null);
});
test("relevé incomplet refusé sans remplacer les données", async () => {
    const lire = () => chargerReleve(base,async () => ok({...profil,cours:[cours],notes:[]}));
    await assert.rejects(lire,/incomplet/);
});
test("ajout conserve les anciens cours, le matricule, les notes et le GPA", async () => {
    const appels = [];
    const api = async (url,options) => {
        appels.push({url,...options});
        return ok(options.method === "POST" ? profil : {...cours,credits:3});
    };
    const liste = await enregistrerReleve(base,profil,[ancien],[nouveau],api);
    assert.equal(liste.length,2);
    assert.deepEqual(appels.map(a=>a.url),[base+"/cours/IFT2255",base+"/user/addTranscript"]);
    assert.equal(appels[1].method,"POST");
    assert.deepEqual(Object.fromEntries(appels[1].body),{
        nomPrincipal:"Test", nomFamille:"Exemple", matricule:"00000001", program:"117510", gpa:"0",
        "codeCours-0":"IFT1025","nomCours-0":"Programmation","credit-0":"3","note-0":"E",
        "codeCours-1":"IFT2255","nomCours-1":"Génie logiciel","credit-1":"3","note-1":"B+"
    });
});
test("doublon normalisé bloqué avant le réseau", async () => {
    let appels = 0;
    const ajouter = () => enregistrerReleve(base,profil,[ancien],[{code:"ift 1025",resultat:"A"}],async()=>appels++);
    await assert.rejects(ajouter,/déjà/);
    assert.equal(appels,0);
});
test("aucun POST si le catalogue ne trouve pas le cours", async () => {
    const appels = [];
    const api = async url => {
        appels.push(url);
        return Response.json({success:false,message:"Cours introuvable"},{status:404});
    };
    await assert.rejects(enregistrerReleve(base,profil,[],[nouveau],api),/introuvable/);
    assert.deepEqual(appels,[base+"/cours/IFT2255"]);
});
test("un refus du serveur après la vérification est signalé", async () => {
    const api = async (url,options) => options.method === "POST"
        ? Response.json({success:false,message:"Refus"},{status:400}) : ok({...cours,credits:3});
    await assert.rejects(enregistrerReleve(base,profil,[],[nouveau],api),/Refus/);
});
test("création, modification et suppression utilisent le même identifiant serveur", async () => {
    const appels = [];
    const api = async (url,options) => {
        appels.push([url,options.method,options.body && JSON.parse(options.body)]);
        return ok([{id:81}]);
    };
    const note = creerEvaluation(cours.code,4,6);
    const {id} = await envoyerEvaluation(base,note,api);
    const modifiee = await modifierEvaluation(base,id,{...note,rating:2},api);
    await supprimerEvaluation(base,modifiee.id,cours.code,api);
    assert.deepEqual(appels,[
        [base+"/comments","POST",[note]],
        [base+"/comments/modify","POST",[{...note,id:81,rating:2}]],
        [base+"/comments/81?courseCode=IFT2255","DELETE",undefined]
    ]);
});
