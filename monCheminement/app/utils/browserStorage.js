

// key in local storage,

export const CLE_ORIENTATION = "monCheminement.orientation"; // a string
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

export const getOrientation = () => {
    const data = localStorage.getItem(CLE_ORIENTATION);
    if (!data) return null;
    try {
        return data;
    } catch (e) {
        console.error("Error parsing orientation from local storage:", e);
        return null;
    }
}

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

export function getPlannedCourses() {

    const planification = getMyPlanification();
    if (!planification) return [];

    const confirmedPlanification = planification.filter(p => p.estConfirme);
    if (confirmedPlanification.length === 0) return [];

    const courses = confirmedPlanification.flatMap(p => p.coursChoisis);
    return courses;
}

export function getPlanificationForSession(session) {
    const planification = getMyPlanification();
    if (!planification) return null;

    const planificationForSession = planification.find(p => p.session === session);
    return planificationForSession || null;
}

export function saveOnePlanification(planification) {
    try {
        console.log("Saving planification:", planification);
        const planifications = getMesPlanifications();
        const index = planifications.findIndex(p => p.session === planification.session);
        if (index !== -1) {
            planifications[index] = planification;
        } else {
            planifications.push(planification);
        }
        localStorage.setItem(CLE_PLANIFICATION, JSON.stringify(planifications));
    } catch (e) {
        console.error("Error saving one planification to local storage:", e);
    }
}

export function getAverageGPA() {
    try {
        // todo : calculate average GPA from local storage, based on the grades in the transcript (releve)
        return 2.5; // test only
    } catch (e) {
        console.error("Error calculating average GPA from local storage:", e);
        return null;
    }
}

export function getTotalCredits() {
    try {
        const coursTermines = getCoursTermines();
        const totalCredits = coursTermines.reduce((total, cours) => {
            const credits = parseFloat(cours.credits);
            return total + (isNaN(credits) ? 0 : credits);
        }, 0);

        return totalCredits ;
    } catch (e) {
        console.error("Error calculating total credits from local storage:", e);
        return 0;
    }
}

