// Serveur WhatsApp : npm run whatsapp (variables dans docs/whatsapp.md). Numéro de test seulement : voir « Avant la mise en ligne ».
import { creerAgent } from "../agent";
import { traiterMessage } from "../chaine";
import { creerClassifieur } from "../crise/classifieur";
import { createHmac } from "node:crypto";
import { dirname, join } from "node:path";
import { type Magasin } from "../magasin";
import { chargerMagasin, FICHIER_LOCAL, sauverMagasin } from "../persistance";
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

// Un fichier par expéditeur (app/local/whatsapp/), nommé par HMAC : le numéro n'apparaît jamais en clair.
// shortcut: le nom dépend de WHATSAPP_APP_SECRET (le changer orpheline les fichiers) et le stockage est local ; passer à une base chiffrée avant la bêta
const fichier = (exp: string) => join(dirname(FICHIER_LOCAL), "whatsapp", `${createHmac("sha256", config.appSecret).update(exp).digest("hex").slice(0, 32)}.json`);
const magasins = new Map<string, Magasin>();
const { serveur } = creerServeurWhatsApp({
  verifyToken: config.verifyToken,
  appSecret: config.appSecret,
  envoyer: creerEnvoi(config),
  traiter: async (expediteur, texte, wamid) => {
    if (!magasins.has(expediteur)) magasins.set(expediteur, chargerMagasin(fichier(expediteur)));
    const m = magasins.get(expediteur)!;
    try {
      return [(await traiterMessage(m, texte, { agent, classifieur, idMessage: wamid })).reponse];
    } finally {
      sauverMagasin(m, fichier(expediteur)); // même en erreur : un état de crise posé survit au redémarrage
    }
  },
});
serveur.listen(config.port, () => console.log(JSON.stringify({ evt: "demarre", port: config.port })));
