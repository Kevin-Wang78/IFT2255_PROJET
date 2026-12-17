import { useLocation, useNavigate } from "react-router";
import { useEffect } from "react";
import { useState } from "react";
import '/style/createTranscriptStyle.css';

export default function viewTranscript() {
    const state = useLocation().state;
    const navigate = useNavigate();

    const [backValue, setBackValue] = useState(false);
    
    useEffect( () => {
        //gets sent back here
        if (backValue) {
            navigate("/");
        } else {
            setBackValue(false);
        }
    }, backValue);


    function downloadTranscript(p) {

    }


    
    if (!state?.profile && !backValue) {
        //opened with no data, sends user back to addTranscript
        //backValue is used to prevent infinite loop in useEffect
        // console.log('sent back');
        setBackValue(true);
        return null;
    } else {




        try {
        const profile = state?.profile;
        console.log ("here: ",profile);



        return (
            <>
                <div id="container">
                    <div id="wrapper">

                        <header className="welcomeHeader headerGrid">
                            <button className="headerButtonSingle" type="button" onClick ={() => navigate("/")}> Retour</button>
                            <h1 className=""> Relevé de notes </h1>
                            <button className="headerButtonSingle" type="button" onClick = {() => downloadTranscript(profile)}> Télécharger</button>
                        </header>

                        <main>
                            <div className="transcriptContainer">
                                <div className="viewTop">
                                    <h2>Informations personnelles</h2>

                                    <section className="gridInfosPerso viewInfosPerso">
                                        <p>Prénom : </p><p>{profile.nomPrincipal}</p>
                                        <p>Nom de famille : </p><p>{profile.nomFamille}</p>
                                        <p>Matricule : </p><p>{profile.id}</p>
                                        <p>Programme : </p><p>{profile.programme}</p>
                                        <p>GPA : </p><p>{profile.gpa}</p>
                                    </section>      
                                </div>
                                  
                                <div className="viewBottom">

                                    <h2>Informations sur les cours</h2>
                                    <section className="infosCours">
                                        {profile.coursSuivis.map((cours, index) => (
                                            <div key={index} className="viewCours">
                                                <h3>Cours {index + 1}</h3>

                                                <section className="viewInfosCours">
                                                    <p>Nom du cours : </p><p>{cours.nom}</p>
                                                    <p>Code du cours : </p><p>{cours.code}</p>
                                                    <p>Crédit(s) : </p><p>{cours.credit}</p>

                                                    <p>Note : </p><p>{profile.noteObtenues[index]}</p>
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
            console.log("Sent back due to transcript being null"
                           +"\nFollow the process of making a transcript" 
                            +"from the main menu page\n");
            return null;
        }   
    }
};
