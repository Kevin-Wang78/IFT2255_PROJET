import { useEffect, useState } from "react";
import ReleveNotes from "./ReleveNotes";
import { useNavigate } from "react-router";

export function Welcome() {
  
  const [selection, setSelection] = useState("");
  const navigate = useNavigate();

  return (
    <>
      <div id="container">
        <div id="wrapper">
          <header className="welcomeHeader">
            <h1 className="">Bienvenue à Mon cheminement !</h1>
            <h2 className="">Planificateur pour vos études </h2>
          </header>

          <nav></nav>
          
          <main className="introduction">
            <div className="profilePickGrid">

              <section className="leftSection">
                <h2>J'ai déjà un profile</h2>
                
                <button type="file" onClick={() => setSelection(selection === "televersement" ? "" : "televersement")}>
                  <p>Téléverser votre relevé de notes</p>
                </button>

                {selection === "televersement" && (
                  <div class="forme-groupe">
                    <label htmlFor="document">Téléversez votre releve de notes</label>
                    <input className="forme-telechargement" type="file" id="document" accept=".json"/>
                    {/* Besoin d'une methode qui verifie que le releve de notes est good 
                    navigate to dashboard */}
                  </div>  
                )}
                
              </section>
                
              <section className="rightSection">
                <h2>Créer un profile</h2>

                {/* navigate permet de changer de page  */} 
                <button onClick={() => navigate("/profile/addTranscript")}>
                  Entrez votre relevé de notes
                </button>
              </section>

            </div>






            <button onClick={() => setSelection(selection === "anneeAdmission" ? "" : "anneeAdmission")}>
              Année d'admission
            </button>






      
          </main>
        </div>
      </div>
    </>
  );
}
