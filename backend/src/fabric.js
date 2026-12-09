// Connexion du serveur au reseau Fabric, avec l'identite d'Org1 ou d'Org2
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import grpc from "@grpc/grpc-js";
import gatewayLib from "@hyperledger/fabric-gateway";

const { connect, signers, hash } = gatewayLib;
const RESEAU = path.join(os.homedir(), "fabric-samples/test-network/organizations/peerOrganizations");
const PORTS = { 1: 7051, 2: 9051 };

const premierFichier = dossier => fs.readFileSync(path.join(dossier, fs.readdirSync(dossier)[0]));

async function avecContrat(org, action) {
  const domaine = `org${org}.example.com`;
  const base = path.join(RESEAU, domaine);
  const msp = path.join(base, "users", `Admin@${domaine}`, "msp");
  const tls = fs.readFileSync(path.join(base, "peers", `peer0.${domaine}`, "tls", "ca.crt"));

  const client = new grpc.Client(`localhost:${PORTS[org]}`, grpc.credentials.createSsl(tls), {
    "grpc.ssl_target_name_override": `peer0.${domaine}`
  });
  const gateway = connect({
    client,
    identity: { mspId: `Org${org}MSP`, credentials: premierFichier(path.join(msp, "signcerts")) },
    signer: signers.newPrivateKeySigner(crypto.createPrivateKey(premierFichier(path.join(msp, "keystore")))),
    hash: hash.sha256
  });
  try {
    const resultat = await action(gateway.getNetwork("mychannel").getContract("billets"));
    return JSON.parse(Buffer.from(resultat).toString());
  } finally {
    gateway.close();
    client.close();
  }
}

// lire = consulter sans modifier ; ecrire = transaction inscrite dans le registre
export const lire = (org, nom, ...args) => avecContrat(org, c => c.evaluateTransaction(nom, ...args));
export const ecrire = (org, nom, ...args) => avecContrat(org, c => c.submitTransaction(nom, ...args));
