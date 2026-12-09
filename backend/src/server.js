import express from "express";
import cors from "cors";
import { lire, ecrire } from "./fabric.js";

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// Execute une demande et renvoie le refus du chaincode s'il y en a un
const route = traitement => async (req, res) => {
  try {
    res.json(await traitement(req));
  } catch (e) {
    console.error(e);
    const detail = e.details?.[0]?.message || e.message;
    res.status(400).json({ error: detail.replace(/^.*chaincode response \d+, /, "") });
  }
};

// Consultation depuis Org1 ou Org2
app.get("/api/billets", route(req => lire(req.query.org === "2" ? 2 : 1, "lister")));

// Org1 = organisateur, Org2 = revendeur
app.post("/api/billets", route(req => ecrire(1, "creer", String(req.body.id), String(req.body.evenement))));
app.post("/api/billets/:id/vendre", route(req => ecrire(2, "vendre", req.params.id, String(req.body.acheteur))));
app.post("/api/billets/:id/valider", route(req => ecrire(1, "valider", req.params.id)));

app.listen(4000, "0.0.0.0", () => console.log("API demarree : http://localhost:4000"));
