'use strict';
const { Contract } = require('fabric-contract-api');

class Billets extends Contract {
  verifierOrg(ctx, org) {
    if (ctx.clientIdentity.getMSPID() !== org) throw new Error(`Action reservee a ${org}`);
  }

  async enregistrer(ctx, billet) {
    const texte = JSON.stringify(billet);
    await ctx.stub.putState(billet.id, Buffer.from(texte));
    return texte;
  }

  async consulter(ctx, id) {
    const data = await ctx.stub.getState(id);
    if (!data || data.length === 0) throw new Error(`Billet ${id} introuvable`);
    return data.toString();
  }

  // Retourne tous les billets (utilise par l'application)
  async lister(ctx) {
    const billets = [];
    const it = await ctx.stub.getStateByRange('', '');
    let r = await it.next();
    while (!r.done) {
      billets.push(JSON.parse(Buffer.from(r.value.value).toString()));
      r = await it.next();
    }
    await it.close();
    return JSON.stringify(billets);
  }

  async creer(ctx, id, evenement) {
    this.verifierOrg(ctx, 'Org1MSP');
    const data = await ctx.stub.getState(id);
    if (data && data.length > 0) throw new Error(`Billet ${id} existe deja`);
    return this.enregistrer(ctx, { id, evenement, proprietaire: '', etat: 'disponible' });
  }

  async vendre(ctx, id, acheteur) {
    this.verifierOrg(ctx, 'Org2MSP');
    const billet = JSON.parse(await this.consulter(ctx, id));
    if (billet.etat !== 'disponible') throw new Error(`Vente refusee : billet ${billet.etat}`);
    billet.proprietaire = acheteur;
    billet.etat = 'vendu';
    return this.enregistrer(ctx, billet);
  }

  async valider(ctx, id) {
    this.verifierOrg(ctx, 'Org1MSP');
    const billet = JSON.parse(await this.consulter(ctx, id));
    if (billet.etat !== 'vendu') throw new Error(`Entree refusee : billet ${billet.etat}`);
    billet.etat = 'utilise';
    return this.enregistrer(ctx, billet);
  }
}

module.exports.contracts = [Billets];
