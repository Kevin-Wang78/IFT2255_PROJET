export default function News() {
  return (
    <div className="news-wrapper flex-1">
      <section className="news-card" style={{ alignItems: "flex-start" }}>
        <h2>Nouvelles &amp; À faire</h2>
        <h3><b>Stages</b></h3>
        <h3><b>Stage 01</b></h3>
        <ul style={{ listStyleType: "disc", paddingLeft: "30px", textAlign: "left" }}>
          <li>Stage chez TD Canada</li>
          <li>Stage proposant différents types de postes dépendamment de vos intérêts.</li>
          <li>Date de début: 1re août</li>
          <li>Date de fin: 23 décembre</li>
          <li>Lieu: Montréal, Québec, Canada</li>
          <li>Rémunération: 20$/h</li>
        </ul>
        <button
          type="button"
          onClick={() => alert("Vous avez postulé !")}
          style={{
            backgroundColor: "#00C0FF",
            color: "black",
            padding: "10px 20px",
            border: "2px solid black",
            borderRadius: "5px",
            cursor: "pointer"
          }}
        >
        Postuler
        </button>
        <h3><b>Stage 02</b></h3>
        <ul style={{ listStyleType: "disc", paddingLeft: "30px", textAlign: "left" }}>
          <li>Stage chez MJ King</li>
          <li>Stage proposant différents types de postes selon vos connaissances.</li>
          <li>Date de début: 1re août</li>
          <li>Date de fin: 15 décembre</li>
          <li>Lieu: Los Angeles, California, États-Unis</li>
          <li>Rémunération: 25$/h</li>
        </ul>
        <button
          type="button"
          onClick={() => alert("Vous avez postulé !")}
          style={{
            backgroundColor: "#00C0FF",
            color: "black",
            padding: "10px 20px",
            border: "2px solid black",
            borderRadius: "5px",
            cursor: "pointer"
          }}
        >
        Postuler
        </button>
        <h3><b>Calendrier scolaire</b></h3>
        <label htmlFor="dateEvenement">Date</label>
        <input
            type="date"
            id="dateEvenement"
            name="dateEvenement"
        />
        
      </section>
    </div>
  );
}
