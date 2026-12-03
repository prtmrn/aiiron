// Serveur WhatsApp : npm run whatsapp (variables dans docs/whatsapp.md). Numéro de test seulement : voir « Avant la mise en ligne ».
import { creerAgent } from "../agent";
import { traiterMessage } from "../chaine";
import { creerClassifieur } from "../crise/classifieur";
import { creerMagasin, type Magasin } from "../magasin";
import { lireConfig } from "./config";
import { creerEnvoi } from "./envoi";
import { creerServeurWhatsApp } from "./serveur";

let config, agent, classifieur;
try {
  config = lireConfig();
  agent = creerAgent();
  classifieur = creerClassifieur();
} catch (err) {
  console.error((err as Error).message);
  process.exit(1);
}

// shortcut: un magasin vierge en mémoire par expéditeur, perdu au redémarrage (état de crise compris) ; à remplacer par la persistance (bloc 3) avant tout utilisateur réel
const magasins = new Map<string, Magasin>();
const { serveur } = creerServeurWhatsApp({
  verifyToken: config.verifyToken,
  appSecret: config.appSecret,
  envoyer: creerEnvoi(config),
  traiter: async (expediteur, texte, wamid) => {
    if (!magasins.has(expediteur)) magasins.set(expediteur, creerMagasin());
    const r = await traiterMessage(magasins.get(expediteur)!, texte, { agent, classifieur, idMessage: wamid });
    return [r.reponse];
  },
});
serveur.listen(config.port, () => console.log(JSON.stringify({ evt: "demarre", port: config.port })));
