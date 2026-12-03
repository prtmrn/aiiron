// Configuration du serveur WhatsApp : variables d'environnement (noms dans docs/whatsapp.md), jamais de valeur dans le repo.
import { API_BASE_DEFAUT } from "./envoi";

const REQUISES = ["WHATSAPP_VERIFY_TOKEN", "WHATSAPP_APP_SECRET", "WHATSAPP_ACCESS_TOKEN", "WHATSAPP_PHONE_NUMBER_ID"] as const;

/** Lève une erreur qui nomme les variables manquantes, sans jamais afficher de valeur. */
export function lireConfig(env: NodeJS.ProcessEnv = process.env) {
  const manquantes = REQUISES.filter((k) => !env[k]);
  if (manquantes.length) throw new Error(`Variables d'environnement manquantes : ${manquantes.join(", ")}. Voir docs/whatsapp.md.`);
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("PORT invalide.");
  return {
    port,
    verifyToken: env.WHATSAPP_VERIFY_TOKEN!,
    appSecret: env.WHATSAPP_APP_SECRET!,
    accessToken: env.WHATSAPP_ACCESS_TOKEN!,
    phoneNumberId: env.WHATSAPP_PHONE_NUMBER_ID!,
    base: env.WHATSAPP_API_BASE || API_BASE_DEFAUT,
  };
}
