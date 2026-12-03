// Webhook WhatsApp Cloud API (docs/whatsapp.md, docs/architecture.md 1 étapes 1 à 3 et 8.1).
// Aucun contenu de message ni numéro dans les journaux (RGPD art. 9) : au plus un hash tronqué de l'expéditeur.
import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";
import { z } from "zod";

/** Renvoie les messages à envoyer à l'expéditeur, dans l'ordre. */
export type Traiter = (expediteur: string, texte: string, wamid: string) => Promise<string[]>;
export type Envoyer = (destinataire: string, texte: string) => Promise<void>;
export type Journal = (evenement: Record<string, unknown>) => void;

export type ConfigServeur = {
  verifyToken: string;
  appSecret: string;
  traiter: Traiter;
  envoyer: Envoyer;
  journal?: Journal;
  maxOctets?: number;
};

// brouillon, à valider par expert-ia (voix d'aiiron)
export const TEXTE_NON_TEXTE = "Pour l'instant, je ne lis que les messages texte. Tu peux m'écrire ce que tu voulais me dire ?";
// réactions (emoji sur un message) et événements système : aucune réponse
const IGNORES = new Set(["reaction", "system"]);
const MAX_OCTETS = 1024 * 1024;
const MAX_WAMID = 10_000;

const Message = z.object({ from: z.string().min(1), id: z.string().min(1), type: z.string(), text: z.object({ body: z.string() }).optional() });
const Charge = z.object({
  object: z.literal("whatsapp_business_account"),
  entry: z.array(z.object({ changes: z.array(z.object({ value: z.object({ messages: z.array(Message).optional() }) })) })),
});

const egal = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

export function signatureValide(corps: Buffer, entete: string | undefined, secret: string): boolean {
  if (!entete?.startsWith("sha256=")) return false;
  return egal(Buffer.from(entete.slice(7), "hex"), createHmac("sha256", secret).update(corps).digest());
}

export function creerServeurWhatsApp(c: ConfigServeur): { serveur: Server; attendre: () => Promise<void> } {
  const journal = c.journal ?? ((e) => console.log(JSON.stringify(e)));
  const maxOctets = c.maxOctets ?? MAX_OCTETS;
  // HMAC avec le secret de l'app : non réversible sans le secret, contrairement à un hash simple du numéro
  const hash = (exp: string) => createHmac("sha256", c.appSecret).update(exp).digest("hex").slice(0, 10);

  // shortcut: idempotence en mémoire, perdue au redémarrage ; à passer en Postgres avant la bêta
  const vus = new Set<string>();
  const dejaVu = (wamid: string) => {
    if (vus.has(wamid)) return true;
    vus.add(wamid);
    if (vus.size > MAX_WAMID) vus.delete(vus.values().next().value!);
    return false;
  };

  // une file par expéditeur : ses messages sont traités et répondus dans l'ordre d'arrivée
  const files = new Map<string, Promise<void>>();
  const enFile = (exp: string, tache: () => Promise<void>) => {
    const suite = (files.get(exp) ?? Promise.resolve()).then(tache).catch((err: Error) => journal({ evt: "echec", exp: hash(exp), erreur: err.name, statut: (err as { statut?: number }).statut }));
    files.set(exp, suite);
    void suite.then(() => files.get(exp) === suite && files.delete(exp));
  };
  const attendre = async () => {
    while (files.size) await Promise.all(files.values());
  };

  const recevoir = (m: z.infer<typeof Message>) => {
    if (dejaVu(m.id)) return journal({ evt: "doublon", exp: hash(m.from) });
    if (IGNORES.has(m.type)) return journal({ evt: "ignore", type: m.type, exp: hash(m.from) });
    journal({ evt: "recu", type: m.type, exp: hash(m.from) });
    enFile(m.from, async () => {
      const reponses = m.type === "text" && m.text ? await c.traiter(m.from, m.text.body, m.id) : [TEXTE_NON_TEXTE];
      for (const r of reponses) await c.envoyer(m.from, r);
      journal({ evt: "repondu", exp: hash(m.from), messages: reponses.length });
    });
  };

  const fin = (res: ServerResponse, statut: number, corps = "") => res.writeHead(statut, { "content-type": "text/plain" }).end(corps);

  const post = (req: IncomingMessage, res: ServerResponse) => {
    if (Number(req.headers["content-length"] ?? 0) > maxOctets) return fin(res.setHeader("connection", "close"), 413);
    const morceaux: Buffer[] = [];
    let taille = 0;
    req.on("data", (m: Buffer) => {
      if (taille > maxOctets) return;
      taille += m.length;
      if (taille > maxOctets) {
        fin(res.setHeader("connection", "close"), 413);
        req.destroy();
      } else morceaux.push(m);
    });
    req.on("end", () => {
      if (taille > maxOctets) return;
      const corps = Buffer.concat(morceaux);
      if (!signatureValide(corps, req.headers["x-hub-signature-256"] as string | undefined, c.appSecret)) {
        journal({ evt: "signature_refusee" });
        return fin(res, 401);
      }
      let json: unknown;
      try {
        json = JSON.parse(corps.toString("utf8"));
      } catch {
        return fin(res, 400);
      }
      const charge = Charge.safeParse(json);
      // signé par Meta mais de forme inconnue : 200, sinon Meta réessaie pendant 7 jours pour rien
      if (!charge.success) journal({ evt: "charge_ignoree" });
      else for (const e of charge.data.entry) for (const ch of e.changes) for (const m of ch.value.messages ?? []) recevoir(m);
      // les statuts (sent, delivered, read) n'ont pas de champ messages : rien à faire
      fin(res, 200);
    });
  };

  const serveur = createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    if (url.pathname !== "/webhook") return fin(res, 404);
    if (req.method === "GET") {
      const p = url.searchParams;
      const ok = p.get("hub.mode") === "subscribe" && egal(Buffer.from(p.get("hub.verify_token") ?? ""), Buffer.from(c.verifyToken));
      return ok ? fin(res, 200, p.get("hub.challenge") ?? "") : fin(res, 403);
    }
    if (req.method === "POST") return post(req, res);
    fin(res, 405);
  });
  return { serveur, attendre };
}
