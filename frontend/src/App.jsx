import { useEffect, useState } from "react";

const API = "/api/billets";
const etats = { disponible: "Disponible", vendu: "Vendu", utilise: "Utilisé" };

async function appel(url, corps) {
  const options = corps && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corps) };
  const reponse = await fetch(url, options);
  const data = await reponse.json().catch(() => ({ error: "Le serveur ne répond pas" }));
  if (!reponse.ok || data.error) throw new Error(data.error);
  return data;
}

export default function App() {
  const [org, setOrg] = useState("1");
  const [billets, setBillets] = useState([]);
  const [id, setId] = useState("");
  const [evenement, setEvenement] = useState("Concert");
  const [acheteur, setAcheteur] = useState("Sara");
  const [succes, setSucces] = useState("");
  const [erreur, setErreur] = useState("");

  async function actualiser() {
    try { setBillets(await appel(`${API}?org=${org}`)); }
    catch (e) { setBillets([]); setErreur(e.message); }
  }
  useEffect(() => { actualiser(); }, [org]);

  async function agir(url, corps, texte) {
    setSucces(""); setErreur("");
    try { await appel(url, corps); setSucces(texte); await actualiser(); }
    catch (e) { setErreur(e.message); }
  }
  function creer(e) {
    e.preventDefault();
    agir(API, { id, evenement }, `Billet ${id} créé par Org1.`);
    setId("");
  }
  function changer(nouvelle) {
    setErreur(""); setSucces(""); setOrg(nouvelle);
  }
  const compter = etat => billets.filter(b => b.etat === etat).length;

  return <div className="page">
    <header className="hero">
      <div className="hero-inner">
        <div>
          <span className="tag">Hyperledger Fabric</span>
          <h1>🎟️ TicketChain</h1>
          <p>La billetterie anti-fraude : un billet ne sert qu'une seule fois.</p>
        </div>
        <nav className="switch">
          <button className={org === "1" ? "on" : ""} onClick={() => changer("1")}>Org1 · Organisateur</button>
          <button className={org === "2" ? "on" : ""} onClick={() => changer("2")}>Org2 · Revendeur</button>
        </nav>
      </div>
    </header>

    <main>
      <section className="stats">
        <div className="stat"><strong>{billets.length}</strong><span>Billets</span></div>
        <div className="stat disponible"><strong>{compter("disponible")}</strong><span>Disponibles</span></div>
        <div className="stat vendu"><strong>{compter("vendu")}</strong><span>Vendus</span></div>
        <div className="stat utilise"><strong>{compter("utilise")}</strong><span>Utilisés</span></div>
      </section>

      {erreur && <div className="alert error">⛔ Refusé : {erreur}</div>}
      {succes && <div className="alert success">✅ {succes}</div>}

      {org === "1"
        ? <form className="card toolbar" onSubmit={creer}>
            <label>Numéro<input required value={id} onChange={e => setId(e.target.value)} placeholder="T4" /></label>
            <label>Événement<input required value={evenement} onChange={e => setEvenement(e.target.value)} /></label>
            <button className="primary">+ Créer le billet</button>
          </form>
        : <div className="card toolbar">
            <label>Nom de l'acheteur<input value={acheteur} onChange={e => setAcheteur(e.target.value)} /></label>
            <p>Écrivez le nom, puis cliquez sur « Vendre » sur le billet choisi.</p>
          </div>}

      <div className="title">
        <h2>Registre vu par Org{org}</h2>
        <button className="ghost" onClick={() => { setErreur(""); setSucces(""); actualiser(); }}>↻ Actualiser</button>
      </div>

      <section className="tickets">
        {billets.map(b => <article key={b.id} className={`ticket ${b.etat}`}>
          <div className="ticket-top">
            <span className="number">{b.id}</span>
            <span className="badge">{etats[b.etat] || b.etat}</span>
          </div>
          <h3>{b.evenement}</h3>
          <p>Propriétaire : <b>{b.proprietaire || "aucun"}</b></p>
          <div className="cut" />
          {org === "1"
            ? <button className="primary" onClick={() => agir(`${API}/${encodeURIComponent(b.id)}/valider`, {}, `Entrée validée pour ${b.id}.`)}>Valider l'entrée</button>
            : <button className="primary" onClick={() => agir(`${API}/${encodeURIComponent(b.id)}/vendre`, { acheteur }, `Billet ${b.id} vendu à ${acheteur}.`)}>Vendre</button>}
        </article>)}
      </section>
      {billets.length === 0 && <p className="empty">Aucun billet pour le moment.</p>}
    </main>
  </div>;
}
