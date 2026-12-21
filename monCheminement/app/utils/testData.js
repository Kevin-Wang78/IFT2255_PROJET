import {CLE_PLANIFICATION, CLE_COURS_REUSSIS, CLE_PROGRAMME_ID} from "./browserStorage.js"

const coursReussis = ["IFT1015", "IFT1025", "IFT1400", "IFT1600", "MAT1978", "IFT1005", "IFT2015"];
const programmeId = "117510"

export default function initializeTestData() {
    window.localStorage.setItem(CLE_COURS_REUSSIS, JSON.stringify(coursReussis));
    window.localStorage.setItem(CLE_PROGRAMME_ID, JSON.stringify(programmeId));
    window.localStorage.setItem(CLE_PLANIFICATION, JSON.stringify(planifications));
}


const planifications = [
    {
        session: "H27",
        sessionDesc: "2027-Hiver",
        estConfirme: false,
        coursChoisis: [
            {
                id: "H27IFT1005A",
                groupeName: "A",
                courseId: "IFT1005",
                courseName: "Design et développement Web",
                credits: 3,
                professeurs: "Roy,Sébastien"
            },
            {
                id: "H27IFT1025A",
                groupeName: "A",
                courseId: "IFT1025",
                courseName: "Programmation 2",
                credits: 3,
                professeurs: "Famelis,Michalis"

            }
        ]
    }
]