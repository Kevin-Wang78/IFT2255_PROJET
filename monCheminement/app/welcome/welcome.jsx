import { useEffect, useState } from "react";
import { useNavigate } from "react-router";

export function Welcome() {

  const apiUrl = import.meta.env.VITE_BASE_URL;
  
  const [selection, setSelection] = useState("");
  const navigate = useNavigate();

  const [error, setError] = useState("");

  async function handleTranscript(e){
    const file = e.target.files[0];
    if (!file) return;
    setError("");

    if (!file.name.endsWith(".json")) {
      return setError("File must be .json");
    }

    if (file.size > 1_000_000) {
      return setError("File > 1MB, TOO LARGE");
    }

    try {
      JSON.parse(await file.text());
    } catch {
      return setError("not valid JSON file");
    }

    const formData = new FormData();
    formData.append("file", file);
    // console.log(formData);
    try {
      const res = await fetch(
        apiUrl + "/user/uploadTranscript", {
        method : "POST",
        body : formData,
      });

      const text = await res.text();
      const data = text ? JSON.parse(text) : null;

      if (!res.ok || !data?.success){
        setError(data?.message ?? "Transcript rejected");
        return;
      }


      // console.log("Accepted:", data.data);
      navigate("/profile/viewTranscript");
    } catch (err) {
      setError("server not reached");
    }
  }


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
                  <div className="forme-groupe">
                    <label htmlFor="document">Téléversez votre releve de notes</label>
                    <input className="forme-telechargement" type="file" id="document" accept=".json,application/json" onChange={handleTranscript}/> 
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
         </main>
        </div>
      </div>
    </>
  );
}
