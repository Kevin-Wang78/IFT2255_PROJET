import { useLocation, useNavigate } from "react-router";
import { useEffect } from "react";
import { useState } from "react";
import '/style/createTranscriptStyle.css';

export default function viewTranscript() {
    const state = useLocation().state;
    const navigate = useNavigate();

    const apiUrl = import.meta.env.VITE_BASE_URL;

    const [releve, setReleve] = useState("");
    const [releveExiste, setReleveExiste] = useState(false);

    useEffect ( () => {
        const fetchReleve = async () => {
            try {
                const res = await fetch(
                    apiUrl + "/user/getTranscript"
                );

                if (!res.ok){
                    setReleve(null);
                    console.log("releve existe : " + releveExiste);
                } else {
                    setReleveExiste(true);
                }
                
                const returnData = await res.json();
                // console.log("viewTranscript :", returnData);

                const releveData = returnData.data;
                setReleve(releveData);

            } catch (err) {
                console.error("fetch failed: ", err);
            }
        };
        fetchReleve();
    }, []);


    function downloadTranscript() {
        if (releve==null) {
            console.log("Rien à télécharger");
        }

        let contentReleve = JSON.stringify(releve, null, 2);
        let filename="releve.json";
        let type = "application/json";

        downloadBlob(contentReleve, filename, type);
    }

    function downloadBlob(content, filename, type){
        const blob = new Blob([content], { type });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();

        URL.revokeObjectURL(url);
    }


    
    if (!releve) {
        //opened with no data, sends user back to main menu
        // console.log("it gave me this one, releve doesnt exist");
        return (
            <>
                <div id="container">
                    <div id="wrapper">
                        <header className="welcomeHeader headerGrid">
                            <button className="headerButtonSingle" type="button" onClick ={() => navigate(-1)}> Retour</button>
                            <h1 className=""> Relevé de notes </h1>
                                {/* <div>
                                    <button className="headerButtonSingle" type="button" onClick = {() => navigate("/profile/addTranscript")}> Modifier</button>
                                    <button className="headerButtonSingle" type="button" onClick = {() => downloadTranscript(profile)}> Télécharger</button>
                                </div> */}
                            <div></div>
                        </header>

                        <main className="fullHeight viewInfosPerso">
                            
                            <p>Pas de relevé de notes enregistré.</p>
                            <p>Veuillez en créer un ou en importer un.</p>
                            <button className="headerButtonSingle" type="button" onClick = {() => navigate("/")}>Main menu</button>
                        </main>
                    </div>
                </div>
            </>
        )

    } else {

        try {
        // console.log ("profile is: ",releve);
        

        return (
            <>
                <div id="container">
                    <div id="wrapper">

                        <header className="welcomeHeader headerGrid">
                            <button className="headerButtonSingle" type="button" onClick ={() => navigate("/")}> Retour</button>
                            <h1 className=""> Relevé de notes </h1>
                            <div className="headerButtonGrid">
                                <button className="headerButtonSingle" type="button" onClick = {() => navigate("/profile/addTranscript")}> Modifier</button>
                                <button className="headerButtonSingle" type="button" onClick = {downloadTranscript}> Télécharger</button>
                            </div>
                        </header>

                        <main>
                            <div className="transcriptContainer">
                                <div className="viewTop">
                                    <h2>Informations personnelles</h2>

                                    <section className="gridInfosPerso viewInfosPerso">
                                        <p>Prénom : </p><p>{releve.nomPrincipal}</p>
                                        <p>Nom de famille : </p><p>{releve.nomFamille}</p>
                                        <p>Matricule : </p><p>{releve.id}</p>
                                        <p>Programme : </p><p>{releve.programme}</p>
                                        <p>GPA : </p><p>{releve.gpa}</p>
                                    </section>      
                                </div>
                                  
                                <div className="viewBottom">

                                    <h2>Informations sur les cours</h2>
                                    <section className="infosCours">
                                        
                                        {releve.cours.map((cours, index) => (
                                            <div key={index} className="viewCours">
                                                <h3>Cours {index + 1}</h3>

                                                <section className="viewInfosCours">
                                                    <p>Nom du cours : </p><p>{cours.nom}</p>
                                                    <p>Code du cours : </p><p>{cours.code}</p>
                                                    <p>Crédit(s) : </p><p>{cours.credit}</p>

                                                    <p>Note : </p><p>{releve.notes[index]}</p>
                                                </section>
                                            </div>
                                        ))}


                                    </section>
                                </div>
                            </div>

                            <section className="infosSoumettre transcriptContinueButton">
                                <button id="bouton-dashboard" 
                                        type="button"
                                        onClick={() => navigate("/dashboard")}>
                                    Confirmer et continuer 
                                </button>
                            </section>
                        </main>

                    </div>
                </div>
            </>
            
        )  
        

        } catch (err) {
            console.log("Error in getting courses from releve in viewTranscript", err);
            return null;
        }   
    }
};
