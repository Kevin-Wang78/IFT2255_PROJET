// Les champs correspondent exactement au CommentDTO du backend Java.
import {CLE_COURS_TERMINES, CLE_RELEVE, CLE_EVALUATIONS, CLE_COURS_REUSSIS} from "../../utils/browserStorage.js";

export function normaliserCode(code) {
    return String(code ?? "").trim().toUpperCase().replace(/\s+/g, "");
}

export function creerEvaluation(code, rating, hours) {
    const courseCode = normaliserCode(code);
    if (!/^[A-Z]{3}\d{4}[A-Z]?$/.test(courseCode)) {
        throw new Error("Entrez un code de cours valide (ex. IFT2255).");
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new Error("Sélectionnez une difficulté entre 1 et 5.");
    }
    if (String(hours ?? "").trim() === "" || !Number.isInteger(Number(hours)) || Number(hours) < 0 || Number(hours) > 2147483647) {
        throw new Error("Entrez un nombre entier d'heures positif ou nul.");
    }
    return { courseCode, rating, hours: Number(hours) };
}

export async function envoyerEvaluation(apiUrl, evaluation, fetcher = fetch) {
    if (!apiUrl) {
        throw new Error("Adresse du serveur manquante : configurez VITE_BASE_URL.");
    }
    let response;
    try {
        response = await fetcher(apiUrl.trim().replace(/\/+$/, "") + "/comments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify([evaluation])
        });
    } catch {
        throw new Error("Impossible de joindre le serveur. Vérifiez le backend avant de réessayer.");
    }
    let result;
    try {
        result = await response.json();
    } catch {
        throw new Error("Réponse inattendue du serveur (HTTP " + response.status + ").");
    }
    if (!response.ok || result?.success !== true) {
        throw new Error(result?.message || "L'évaluation n'a pas été acceptée (HTTP " + response.status + ").");
    }
    if (!Array.isArray(result.data) || !Number.isSafeInteger(result.data[0]?.id) || result.data[0].id <= 0) {
        throw new Error("Le serveur n'a pas retourné l'évaluation enregistrée. Vérifiez avant de réessayer.");
    }
    return result.data[0];
}

// Sigles des cours suivis, conservés localement sans identité ni résultat scolaire.
export function preparerReleve(liste) {
    if (!Array.isArray(liste)) throw new Error("Relevé invalide.");
    const codes = new Set();
    return liste.map(c => {
        const code = normaliserCode(c.code);
        const nom = String(c.nom ?? "").trim();
        const credits = Number(c.credits);
        const resultat = String(c.resultat ?? "");
        if (!/^[A-Z]{3}\d{4}[A-Z]?$/.test(code)) throw new Error("Code de cours invalide : " + code);
        if (codes.has(code)) throw new Error("Cours en double : " + code);
        if (!nom || String(c.credits ?? "").trim() === "" || !Number.isFinite(credits) || credits < 0 || !["A+","A","A-","B+","B","B-","C+","C","C-","D+","D","E","F"].includes(resultat)) throw new Error("Vérifiez les informations de " + code + ".");
        codes.add(code);
        return { code, nom, credits, resultat };
    });
}
// Lire les anciens formats sans effacer le relevé ou les évaluations.
export function lireReleve(stockage, stockageLocal = stockage) {
    for (const source of [stockageLocal, stockage]) {
        const brut = source.getItem(CLE_RELEVE);
        if (brut === null) continue;
        try {
            const liste = JSON.parse(brut);
            if (!Array.isArray(liste)) continue;
            const cours = new Map();
            for (const c of liste) {
                const code = normaliserCode(typeof c === "string" ? c : c?.code);
                if (!/^[A-Z]{3}\d{4}[A-Z]?$/.test(code)) continue;
                let ligne = {code};
                try { ligne = preparerReleve([{...c, code}])[0]; }
                catch {
                    const resultat = String(c?.resultat ?? "").trim().toUpperCase();
                    if (["A+","A","A-","B+","B","B-","C+","C","C-","D+","D","E","F"].includes(resultat)) ligne.resultat = resultat;
                }
                if (!cours.has(code) || ligne.nom) cours.set(code, ligne);
            }
            if (cours.size || liste.length === 0) return [...cours.values()];
        } catch { /* Essayer l'autre stockage ou l'ancien format. */ }
    }
    for (const source of [stockageLocal, stockage]) {
        try {
            const codes = JSON.parse(source.getItem(CLE_COURS_TERMINES) ?? "null");
            if (Array.isArray(codes)) return [...new Set(codes.map(normaliserCode))].filter(c => /^[A-Z]{3}\d{4}[A-Z]?$/.test(c)).map(code => ({code}));
        } catch { /* Une ancienne valeur illisible ne bloque pas la page. */ }
    }
    return [];
}

// Un cours complet déjà enregistré peut être affiché comme vérifié ; la banque
// sera interrogée à nouveau au moment de sauvegarder le relevé.
export function restaurerLignesReleve(liste) {
    return liste.map((c, id) => {
        const ligne = {id, code:c.code, nom:"", credits:"", resultat:c.resultat??"", verifie:false, erreur:""};
        try { return {...ligne, ...preparerReleve([c])[0], verifie:true}; }
        catch { return {...ligne, erreur:"Vérifiez ce cours et complétez son résultat scolaire."}; }
    });
}

export function lireEvaluations(stockage, stockageLocal = stockage) {
    for (const source of [stockageLocal, stockage]) {
        try {
            const brut = source.getItem(CLE_EVALUATIONS);
            if (brut === null) continue;
            const saved = JSON.parse(brut);
            if (!saved || typeof saved !== "object" || Array.isArray(saved)) continue;
            return Object.fromEntries(Object.entries(saved).filter(([code,e]) =>
                /^[A-Z]{3}\d{4}[A-Z]?$/.test(code) && Number.isSafeInteger(e?.id) && e.id>0 &&
                Number.isInteger(e.rating) && e.rating>=1 && e.rating<=5 && Number.isInteger(e.hours) && e.hours>=0));
        } catch { /* Essayer l'autre stockage. */ }
    }
    return {};
}

// Les cours et résultats restent dans ce navigateur, sans nom ni matricule.

export function resultatReussi(resultat) {
    return ["D","D+","C-","C","C+","B-","B","B+","A-","A","A+"].includes(resultat);
}
export function conserverReleve(releve, onglet, navigateur) {
    const liste = preparerReleve(releve);
    const codes = liste.map(c => c.code);
    navigateur.setItem(CLE_RELEVE, JSON.stringify(liste));
    onglet.setItem(CLE_RELEVE, JSON.stringify(liste));
    onglet.setItem(CLE_COURS_TERMINES, JSON.stringify(codes));
    navigateur.setItem(CLE_COURS_TERMINES, JSON.stringify(codes));
    navigateur.setItem(CLE_COURS_REUSSIS, JSON.stringify(liste.filter(c => resultatReussi(c.resultat)).map(c => c.code)));
}

// Consultation du catalogue avant toute sauvegarde du relevé.
export async function verifierCours(apiUrl, code, fetcher = fetch) {
    code = normaliserCode(code);
    if (!/^[A-Z]{3}\d{4}[A-Z]?$/.test(code)) throw new Error("Code de cours invalide : " + code);
    const data = await requete(apiUrl, "/cours/" + encodeURIComponent(code), {}, fetcher);
    const c = data?.data;
    if (data?.success !== true || c?.code !== code || typeof c.nom !== "string" || !c.nom.trim() || typeof c.credits !== "number" || !Number.isFinite(c.credits) || c.credits < 0)
        throw new Error("Informations du catalogue incomplètes : " + code);
    return c;
}
// Lire les réponses JSON et fournir un diagnostic HTTP si le serveur envoie du texte.
export class ErreurAPI extends Error {
    constructor(message, statut, evaluationIntrouvable = false) {
        super(message);
        this.name = "ErreurAPI";
        this.statut = statut;
        this.evaluationIntrouvable = evaluationIntrouvable;
    }
}
const confirmationLegacy = "Commentaires modifiés avec succès.";
async function requete(apiUrl, path, options, fetcher) {
    if (!apiUrl) throw new Error("Adresse du serveur manquante : configurez VITE_BASE_URL.");
    let response;
    try { response = await fetcher(apiUrl.trim().replace(/\/+$/, "") + path, options); }
    catch { throw new Error("Impossible de joindre le serveur."); }
    let data, texte = "", jsonValide = false;
    try {
        if (typeof response.text === "function") {
            texte = await response.text();
            data = JSON.parse(texte);
        } else { data = await response.json(); }
        jsonValide = true;
    } catch { /* Certains serveurs ou anciennes routes répondent en texte. */ }
    if (!jsonValide && response.ok && path === "/comments/modify" && texte.trim() === confirmationLegacy) return confirmationLegacy;
    const message = typeof data === "string" ? data : data?.message;
    if (!response.ok || data?.success === false) {
        // Une 404 de route (HTML/texte générique) ne prouve pas que l'évaluation est absente.
        const absente = response.status === 404 && jsonValide && message === "Évaluation introuvable.";
        const detail = message || (!jsonValide && texte.trim() && !/<[a-z!/]/i.test(texte) ? texte.trim().slice(0,200) : "Réponse inattendue du serveur");
        throw new ErreurAPI(`${detail} (HTTP ${response.status}).`, response.status, absente);
    }
    if (!jsonValide) throw new ErreurAPI(`Réponse inattendue du serveur (HTTP ${response.status}).`, response.status);
    return data;
}
export async function verifierReleve(apiUrl, liste, fetcher = fetch) {
    const codes = liste.map(c => normaliserCode(c.code));
    if (new Set(codes).size !== codes.length) throw new Error("Cours en double dans le relevé.");
    // Toutes les réponses doivent être valides avant de retourner le nouveau relevé.
    const resultats = [];
    for (const c of liste) {
        const catalogue = await verifierCours(apiUrl, c.code, fetcher);
        resultats.push({...catalogue, resultat: c.resultat});
    }
    return preparerReleve(resultats);
}
export function fusionnerReleve(existant, ajout) {
    return preparerReleve([...existant, ...ajout]);
}
function verifierId(id) {
    if (!Number.isSafeInteger(id) || id <= 0) throw new Error("Identifiant d'évaluation manquant.");
}
export async function modifierEvaluation(apiUrl, id, evaluation, fetcher = fetch) {
    verifierId(id);
    const data = await requete(apiUrl, "/comments/modify", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify([{id,...evaluation}])},fetcher);
    if (data !== confirmationLegacy && data?.success !== true) throw new Error("Modification non confirmée.");
    return {id,...evaluation};
}
export async function supprimerEvaluation(apiUrl, id, code, fetcher = fetch) {
    verifierId(id);
    const data = await requete(apiUrl, `/comments/${id}?courseCode=${encodeURIComponent(normaliserCode(code))}`,{method:"DELETE"},fetcher);
    if (data?.success !== true) throw new Error("Suppression non confirmée.");
}

export { CLE_COURS_TERMINES, CLE_RELEVE, CLE_EVALUATIONS, CLE_COURS_REUSSIS };

// Les cours et les résultats du serveur sont dans le même ordre.
export async function chargerReleve(apiUrl, fetcher = fetch) {
    const reponse = await requete(apiUrl, "/user/getTranscript", { cache: "no-store" }, fetcher);
    if (!reponse || !reponse.success || !reponse.data) {
        throw new Error("Relevé indisponible.");
    }

    const releve = reponse.data;
    if (!releve.id && releve.cours == null) return null;

    if (!Array.isArray(releve.cours) || !Array.isArray(releve.notes)
        || releve.cours.length !== releve.notes.length) {
        throw new Error("Relevé incomplet. Vérifiez les cours et les résultats.");
    }

    const lignes = [];
    for (let i = 0; i < releve.cours.length; i++) {
        const cours = releve.cours[i];
        lignes.push({
            code: normaliserCode(cours.code),
            nom: cours.nom,
            credits: cours.credit,
            resultat: releve.notes[i]
        });
    }
    return { ...releve, cours: lignes };
}

function verifierProfil(profil) {
    const champs = [profil.nomPrincipal, profil.nomFamille, profil.id, profil.programme, profil.gpa];
    for (const champ of champs) {
        if (champ == null || String(champ).trim() === "") {
            throw new Error("Complétez les informations personnelles et le GPA.");
        }
    }

    const gpa = Number(profil.gpa);
    if (!Number.isFinite(gpa) || gpa < 0 || gpa > 4.3) {
        throw new Error("Le GPA doit être compris entre 0 et 4,3.");
    }
}

// UtilisateurController lit les champs numérotés à partir de zéro.
function preparerFormulaire(profil, liste) {
    const formulaire = new URLSearchParams();
    formulaire.set("nomPrincipal", profil.nomPrincipal);
    formulaire.set("nomFamille", profil.nomFamille);
    formulaire.set("matricule", profil.id);
    formulaire.set("program", profil.programme);
    formulaire.set("gpa", profil.gpa);

    for (let i = 0; i < liste.length; i++) {
        const cours = liste[i];
        if (!Number.isInteger(cours.credits)) {
            throw new Error("Le serveur exige des crédits entiers pour " + cours.code);
        }
        formulaire.set("nomCours-" + i, cours.nom);
        formulaire.set("codeCours-" + i, cours.code);
        formulaire.set("credit-" + i, cours.credits);
        formulaire.set("note-" + i, cours.resultat);
    }
    return formulaire;
}

export async function enregistrerReleve(apiUrl, profil, anciens, nouveaux, fetcher = fetch) {
    verifierProfil(profil);

    const codes = [];
    for (const cours of anciens.concat(nouveaux)) {
        const code = normaliserCode(cours.code);
        if (codes.includes(code)) {
            throw new Error("Ce cours figure déjà dans le relevé.");
        }
        codes.push(code);
    }

    const verifies = await verifierReleve(apiUrl, nouveaux, fetcher);
    const liste = fusionnerReleve(anciens, verifies);
    const formulaire = preparerFormulaire(profil, liste);
    const reponse = await requete(apiUrl, "/user/addTranscript", {
        method: "POST",
        body: formulaire
    }, fetcher);

    if (!reponse || reponse.success !== true) {
        throw new Error("Enregistrement du relevé non confirmé.");
    }
    return liste;
}
