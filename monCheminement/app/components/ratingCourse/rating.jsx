
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { CLE_EVALUATIONS, chargerReleve, lireEvaluations, creerEvaluation, envoyerEvaluation, modifierEvaluation, supprimerEvaluation } from "./ratingApi.js";
import "./rating.css";

export default function Rating() {
    const apiUrl = import.meta.env.VITE_BASE_URL;
    const [cours, setCours] = useState([]);
    const [evaluations, setEvaluations] = useState({});
    const [code, setCode] = useState("");
    const [difficulte, setDifficulte] = useState(0);
    const [heures, setHeures] = useState("");
    const [commentaire, setCommentaire] = useState("");
    const [erreur, setErreur] = useState("");
    const [message, setMessage] = useState("");
    const [referenceAbsente, setReferenceAbsente] = useState("");
    const [charge, setCharge] = useState(false);
    const [enCours, setEnCours] = useState(false);
    const verrou = useRef(false);

    useEffect(() => {
        let actif = true;
        async function fetchReleve() {
            try {
                const releve = await chargerReleve(apiUrl);
                if (!actif) return;
                if (releve) setCours(releve.cours);
            } catch (err) {
                if (actif) setErreur(err.message);
            } finally {
                if (actif) setCharge(true);
            }
        }

        fetchReleve();
        try {
            setEvaluations(lireEvaluations(sessionStorage, localStorage));
        } catch {
            setErreur("Le navigateur bloque la lecture des évaluations locales.");
        }
        return () => { actif = false; };
    }, []);

    function ouvrir(c) {
        setCode(c);
        setDifficulte(evaluations[c]?.rating ?? 0);
        setHeures(evaluations[c] ? String(evaluations[c].hours) : "");
        setCommentaire("");
        setErreur("");
        setMessage("");
        setReferenceAbsente("");
    }

    async function soumettre(event) {
        event.preventDefault();
        if (verrou.current) return;

        setErreur("");
        setMessage("");
        setReferenceAbsente("");

        let evaluation;

        try {
            if (!cours.some(c => c.code === code)) {
                throw new Error("Choisissez un cours du relevé.");
            }
            evaluation = creerEvaluation(code, difficulte, heures);
        } catch (e) {
            setErreur(e.message);
            return;
        }

        verrou.current = true;
        setEnCours(true);

        try {
            const ancienne = evaluations[code];

            let retour;
            if (ancienne) {
                retour = await modifierEvaluation(apiUrl, ancienne.id, evaluation);
            } else {
                retour = await envoyerEvaluation(apiUrl, evaluation);
            }

            const liste = {
                ...evaluations,
                [code]: {
                    rating: evaluation.rating,
                    hours: evaluation.hours,
                    id: retour.id
                }
            };

            setEvaluations(liste);
            setCode("");

            setMessage(`Évaluation de ${evaluation.courseCode} enregistrée.`);

            try {
                localStorage.setItem(CLE_EVALUATIONS, JSON.stringify(liste));
                sessionStorage.setItem(CLE_EVALUATIONS, JSON.stringify(liste));
            } catch {
                setMessage(`Évaluation de ${evaluation.courseCode} enregistrée sur le serveur, mais le navigateur ne peut pas conserver sa confirmation.`);
            }
        } catch (e) {
            setErreur(e.message);
            if (e.evaluationIntrouvable) setReferenceAbsente(code);
        } finally {
            verrou.current = false;
            setEnCours(false);
        }
    }

    async function enlever(c) {
        if (verrou.current || !window.confirm(`Enlever votre évaluation de ${c} ?`)) return;

        verrou.current = true;
        setEnCours(true);
        setErreur("");
        setMessage("");
        setReferenceAbsente("");

        try {
            await supprimerEvaluation(
                apiUrl,
                evaluations[c].id,
                c
            );

            const liste = { ...evaluations };
            delete liste[c];

            setEvaluations(liste);
            if (code === c) setCode("");

            setMessage(`Évaluation de ${c} supprimée.`);

            try {
                localStorage.setItem(CLE_EVALUATIONS, JSON.stringify(liste));
                sessionStorage.setItem(CLE_EVALUATIONS, JSON.stringify(liste));
            } catch {
                setMessage("Évaluation supprimée sur le serveur, mais le navigateur n'a pas pu actualiser sa confirmation.");
            }
        } catch (e) {
            setErreur(e.message);
            if (e.evaluationIntrouvable) setReferenceAbsente(c);
        } finally {
            verrou.current = false;
            setEnCours(false);
        }
    }

    function retirerReference(c) {
        if (!window.confirm("Cette évaluation est introuvable dans la base actuelle. Retirer uniquement sa référence de ce navigateur ?")) return;

        const liste = { ...evaluations };
        delete liste[c];

        try {
            localStorage.setItem(CLE_EVALUATIONS, JSON.stringify(liste));
            sessionStorage.setItem(CLE_EVALUATIONS, JSON.stringify(liste));
        } catch {
            setErreur("Impossible de mettre à jour le stockage du navigateur.");
            return;
        }

        setEvaluations(liste);
        setReferenceAbsente("");
        setCode("");
        setErreur("");
        setMessage("Référence locale retirée. Vous pouvez évaluer ce cours à nouveau. Aucune autre donnée n’a été supprimée.");
    }

    return (
        <div className="evaluation-page">
            <h1>Mes cours déjà suivis</h1>

            <div className="evaluation-liens">
                <Link className="evaluation-bouton btn-primary" to={cours.length ? "/profile/addTranscript?ajout=1" : "/profile/addTranscript"}>
                    + Ajouter d’autres cours suivis
                </Link>
                <Link to="/dashboard">
                    Continuer vers le tableau de bord
                </Link>
            </div>

            {!charge && <p role="status">Chargement…</p>}

            {charge && !erreur && !cours.length && (
                <p>
                    Aucun cours dans le relevé.{" "}
                    <Link to="/profile/addTranscript">Ajouter mes cours</Link>.
                </p>
            )}

            {erreur && <p role="alert" className="evaluation-erreur">{erreur}</p>}
            {message && <p role="status" className="evaluation-succes">{message}</p>}

            {cours.map(c => (
                <article key={c.code} className="evaluation-carte">
                    <div className="evaluation-entete">
                        <div>
                            <h2>{c.code}{c.nom && ` — ${c.nom}`}</h2>
                            {c.credits != null && (
                                <p>{c.credits} crédit(s) · Résultat scolaire : {c.resultat}</p>
                            )}
                        </div>

                        {evaluations[c.code] ? (
                            <div className="evaluation-commandes">
                                <p>Évalué : {evaluations[c.code].rating}/5 · {evaluations[c.code].hours} h/semaine</p>
                                <button type="button" disabled={enCours} onClick={() => ouvrir(c.code)}>
                                    Modifier mon évaluation
                                </button>
                                <button type="button" disabled={enCours} onClick={() => enlever(c.code)}>
                                    Enlever mon évaluation
                                </button>
                            </div>
                        ) : (
                            <button type="button" disabled={enCours} onClick={() => ouvrir(c.code)}>
                                Noter le cours
                            </button>
                        )}
                    </div>

                    {referenceAbsente === c.code && (
                        <div role="alert">
                            <p>Cette évaluation n'existe plus dans la base de données actuelle.</p>
                            <button type="button" disabled={enCours} onClick={() => retirerReference(c.code)}>
                                Retirer uniquement la référence locale
                            </button>
                        </div>
                    )}

                    {code === c.code && (
                        <form className="evaluation-form" onSubmit={soumettre}>
                            <fieldset disabled={enCours}>
                                <legend>Évaluation de {c.code}</legend>

                                <fieldset className="evaluation-difficulte">
                                    <legend>Niveau de difficulté</legend>

                                    <div className="evaluation-cercles">
                                        {[1, 2, 3, 4, 5].map(n => (
                                            <label className="evaluation-cercle" key={n}>
                                                <input
                                                    type="radio"
                                                    name="difficulte"
                                                    value={n}
                                                    checked={difficulte === n}
                                                    onChange={() => setDifficulte(n)}
                                                    aria-label={`${n} sur 5`}
                                                    required
                                                />
                                                <strong aria-hidden="true" className={n === difficulte ? "active" : ""}>
                                                    {n}
                                                </strong>
                                            </label>
                                        ))}
                                    </div>

                                    <p>{difficulte}/5 — 1 : très facile, 5 : très difficile</p>
                                </fieldset>

                                <label htmlFor="evaluation-heures">
                                    Heures consacrées par semaine
                                </label>
                                <input
                                    id="evaluation-heures"
                                    type="number"
                                    min="0"
                                    max="2147483647"
                                    step="1"
                                    required
                                    value={heures}
                                    onChange={e => setHeures(e.target.value)}
                                />

                                <label htmlFor="evaluation-commentaire">
                                    Commentaires supplémentaires
                                </label>
                                <textarea
                                    id="evaluation-commentaire"
                                    rows="7"
                                    placeholder="Écrivez vos commentaires sur ce cours..."
                                    value={commentaire}
                                    onChange={e => setCommentaire(e.target.value)}
                                    style={{
                                        width: "100%",
                                        minHeight: "150px",
                                        resize: "vertical",
                                        boxSizing: "border-box"
                                    }}
                                />

                                <div className="evaluation-actions">
                                    <button type="button" onClick={() => ouvrir("")}>
                                        Annuler
                                    </button>
                                    <button type="submit">
                                        {enCours ? "Enregistrement…" : "Confirmer"}
                                    </button>
                                </div>
                            </fieldset>
                        </form>
                    )}
                </article>
            ))}
        </div>
    );
}


