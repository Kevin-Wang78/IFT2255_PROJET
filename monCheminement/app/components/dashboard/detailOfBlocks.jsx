export default function DetailOfBlocks() {
  return (
    <div id="detail-blocks">
      <section className="grille-complet">
        <header className="grille-header">
          <h2>Détail</h2>
          <p>Selon des blocs de programmes</p>
        </header>

        <article id="section-coursobligatoires" className="carte-bloc carte-obligatoires">
          <h3>Cours obligatoires</h3>
          <ul id="cours-obligatoires">
            <li>Complété : <span>xxx crédits</span></li>
            <li>Planifié : <span>xxx crédits</span></li>
            <li>À faire : <span>xxx crédits</span></li>
          </ul>
        </article>

        <article id="section-blocA" className="carte-bloc carte-bloc-a">
          <h3>Bloc a</h3>
          <ul id="bloc-a">
            <li>Complété : <span>xxx crédits</span></li>
            <li>Planifié : <span>xxx crédits</span></li>
            <li>À faire : <span>xxx crédits</span></li>
            <li>Max : <span>xxx crédits</span></li>
          </ul>
        </article>

        <article id="section-blocB" className="carte-bloc carte-bloc-b">
          <h3>Bloc b</h3>
          <ul id="bloc-b">
            <li>Complété : <span>xxx crédits</span></li>
            <li>Planifié : <span>xxx crédits</span></li>
            <li>À faire : <span>xxx crédits</span></li>
            <li>Max : <span>xxx crédits</span></li>
          </ul>
        </article>

        <article id="section-autresBlocs" className="carte-bloc carte-autres">
          <h3>Autre blocs</h3>
        </article>

        <article id="section-stage" className="carte-bloc carte-stage">
          <h3>Stage</h3>
          <p>À faire</p>
        </article>
      </section>
    </div>
  );
}