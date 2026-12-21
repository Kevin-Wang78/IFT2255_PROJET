import {CLE_PLANIFICATION, CLE_COURS_REUSSIS, CLE_PROGRAMME_ID} from "./browserStorage.js"

const coursReussis = ["IFT1015", "IFT1025", "IFT1400", "IFT1600", "MAT1978", "IFT1005", "IFT2015"];
const programmeId = "117510"

export default function initializeTestData() {
    window.localStorage.setItem(CLE_COURS_REUSSIS, JSON.stringify(coursReussis));
    window.localStorage.setItem(CLE_PROGRAMME_ID, JSON.stringify(programmeId));
}