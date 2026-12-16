// Les champs correspondent exactement au CommentDTO du backend Java.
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
        response = await fetcher(apiUrl.replace(/\/+$/, "") + "/comments", {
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
export const CLE_COURS_TERMINES = "monCheminement.coursTermines";

// Les résultats scolaires ne sont jamais envoyés à l'API d'évaluation.
export const CLE_RELEVE = "monCheminement.releveLocal";
export const CLE_EVALUATIONS = "monCheminement.evaluationsOnglet";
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
export function lireReleve(stockage, stockageLocal = stockage) {
    const brut = stockageLocal.getItem(CLE_RELEVE) ?? stockage.getItem(CLE_RELEVE);
    if (brut !== null) return preparerReleve(JSON.parse(brut));
    // Compatibilité avec la première version du formulaire (codes seulement).
    const codes = JSON.parse(stockageLocal.getItem(CLE_COURS_TERMINES) ?? stockage.getItem(CLE_COURS_TERMINES) ?? "[]");
    return Array.isArray(codes) ? [...new Set(codes.map(normaliserCode))].filter(c => /^[A-Z]{3}\d{4}[A-Z]?$/.test(c)).map(code => ({code})) : [];
}

// Les cours et résultats restent dans ce navigateur, sans nom ni matricule.
export const CLE_COURS_REUSSIS = "monCheminement.reussisReleve";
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
async function requete(apiUrl, path, options, fetcher) {
    if (!apiUrl) throw new Error("Adresse du serveur manquante : configurez VITE_BASE_URL.");
    let response;
    try { response = await fetcher(apiUrl.replace(/\/+$/, "") + path, options); }
    catch { throw new Error("Impossible de joindre le serveur."); }
    let data;
    try { data = await response.json(); } catch { throw new Error("Réponse inattendue du serveur."); }
    if (!response.ok || data?.success === false) throw new Error(typeof data === "string" ? data : data?.message || `Erreur HTTP ${response.status}`);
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
    if (typeof data !== "string" && data?.success !== true) throw new Error("Modification non confirmée.");
    return {id,...evaluation};
}
export async function supprimerEvaluation(apiUrl, id, code, fetcher = fetch) {
    verifierId(id);
    const data = await requete(apiUrl, `/comments/${id}?courseCode=${encodeURIComponent(normaliserCode(code))}`,{method:"DELETE"},fetcher);
    if (data?.success !== true) throw new Error("Suppression non confirmée.");
}
