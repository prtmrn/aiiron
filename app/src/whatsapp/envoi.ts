// Envoi d'un message texte par la WhatsApp Cloud API (POST /{phone-number-id}/messages).
import type { Envoyer } from "./serveur";

// Version de la Graph API, épinglée ; à relever sur developers.facebook.com avant la mise en ligne (docs/whatsapp.md)
export const VERSION_GRAPH = "v24.0";
export const API_BASE_DEFAUT = `https://graph.facebook.com/${VERSION_GRAPH}`;
const ESSAIS = 3;
const DELAI_MS = 10_000;

export type ConfigEnvoi = {
  base: string;
  phoneNumberId: string;
  accessToken: string;
  essais?: number;
  attente?: (ms: number) => Promise<void>;
};

/** Le message d'erreur ne contient que le statut HTTP : ni texte, ni numéro. */
export class ErreurEnvoi extends Error {
  constructor(readonly statut: number) {
    super(`envoi WhatsApp refusé (HTTP ${statut})`);
    this.name = "ErreurEnvoi";
  }
}

const pause = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** Réessaie seulement sur 429 et 5xx, avec un délai qui double ; une erreur réseau n'est pas réessayée (risque de doublon). */
export function creerEnvoi(c: ConfigEnvoi): Envoyer {
  const essais = c.essais ?? ESSAIS;
  const attente = c.attente ?? pause;
  return async (to, body) => {
    for (let essai = 1; ; essai++) {
      const r = await fetch(`${c.base}/${c.phoneNumberId}/messages`, {
        method: "POST",
        headers: { authorization: `Bearer ${c.accessToken}`, "content-type": "application/json" },
        body: JSON.stringify({ messaging_product: "whatsapp", recipient_type: "individual", to, type: "text", text: { body, preview_url: false } }),
        signal: AbortSignal.timeout(DELAI_MS),
      });
      await r.body?.cancel();
      if (r.ok) return;
      if (!(r.status === 429 || r.status >= 500) || essai >= essais) throw new ErreurEnvoi(r.status);
      await attente(500 * 2 ** (essai - 1));
    }
  };
}
