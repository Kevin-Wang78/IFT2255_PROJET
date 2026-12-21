

// key in local storage,


// example of courses termines: ["IFT2255", "IFT2245", "IFT2240"]
export const CLE_COURS_TERMINES = "monCheminement.coursTermines";

/*  example of releve:
{   code: xxx,
    nom: xxx,
    credits: xxx,
    resultat: xxx
}; */
export const CLE_RELEVE = "monCheminement.releveLocal";
export const CLE_EVALUATIONS = "monCheminement.evaluationsOnglet";
export const CLE_COURS_REUSSIS = "monCheminement.reussisReleve";

/*
example of planification:
[
    {
        session: "H27",
        sessionDesc: "Hiver 2027",
        coursChoisis: [
            {
                id: "H27IFT1005A",
                groupeName: "A",
                courseId: "IFT1005",
                courseName: "Design et développement Web",
                credits: 3,
                professeurs: "Roy,Sébastien"
            }],
        estConfirme: false
    }
]
 */
export const CLE_PLANIFICATION = "monCheminement.planification";
export const CLE_PROGRAMME_ID = "monCheminement.programmeId";

export function getCoursTermines() {
    const data = localStorage.getItem(CLE_COURS_TERMINES);
    if (!data) return [];
    try {
        return JSON.parse(data);
    } catch (e) {
        console.error("Error parsing cours termines from local storage:", e);
        return [];
    }
}

export function getCoursReussis() {
    const data = localStorage.getItem(CLE_COURS_REUSSIS);
    if (!data) return [];
    try {
        return JSON.parse(data);
    } catch (e) {
        console.error("Error parsing cours reussis from local storage:", e);
        return [];
    }
}

export function getMesPlanifications() {
    const data = localStorage.getItem(CLE_PLANIFICATION);
    if (!data) return [];
    try {
        return JSON.parse(data);
    } catch (e) {
        console.error("Error parsing planifications from local storage:", e);
        return [];
    }
}

export function getProgramId() {
    const data = localStorage.getItem(CLE_PROGRAMME_ID);
    if (!data) return null;
    try {
        return JSON.parse(data);
    } catch (e) {
        console.error("Error parsing program ID from local storage:", e);
        return null;
    }
}

export function getMyPlanification() {
    const data = localStorage.getItem(CLE_PLANIFICATION);
    if (!data) return null;
    try {
        return JSON.parse(data);
    } catch (e) {
        console.error("Error parsing my planification from local storage:", e);
        return null;
    }
}