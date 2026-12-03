// Envoi WhatsApp et bout en bout contre un faux serveur Graph API local (127.0.0.1, port éphémère). Aucun appel à Meta ni à un LLM.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { afterEach, describe, expect, it } from "vitest";
import { lireConfig } from "../../src/whatsapp/config";
import { API_BASE_DEFAUT, creerEnvoi, VERSION_GRAPH } from "../../src/whatsapp/envoi";
import { TEXTE_NON_TEXTE } from "../../src/whatsapp/serveur";
import { charge, demarrer, NUMERO, texte } from "./aide";

type Requete = { methode?: string; chemin?: string; auth?: string; corps: Record<string, unknown> };
const fermer: (() => void)[] = [];
afterEach(() => fermer.splice(0).forEach((f) => f()));

/** Faux Graph API : répond avec les statuts donnés, dans l'ordre, puis 200. */
async function fauxGraph(statuts: number[] = []) {
  const recues: Requete[] = [];
  const s = createServer((req, res) => {
    let corps = "";
    req.on("data", (m) => (corps += m));
    req.on("end", () => {
      recues.push({ methode: req.method, chemin: req.url, auth: req.headers.authorization, corps: JSON.parse(corps) });
      const statut = statuts.shift() ?? 200;
      res.writeHead(statut, { "content-type": "application/json" }).end(statut === 200 ? '{"messages":[{"id":"wamid.sortant"}]}' : '{"error":{}}');
    });
  });
  await new Promise<void>((r) => s.listen(0, "127.0.0.1", r));
  fermer.push(() => s.close());
  return { recues, base: `http://127.0.0.1:${(s.address() as AddressInfo).port}/v-test` };
}

const attentes: number[] = [];
const envoiVers = (base: string, essais?: number) =>
  creerEnvoi({ base, phoneNumberId: "123456789", accessToken: "test-token", essais, attente: async (ms) => void attentes.push(ms) });

describe("envoi", () => {
  it("POST /{phone-number-id}/messages, Bearer, corps texte WhatsApp", async () => {
    const g = await fauxGraph();
    await envoiVers(g.base)(NUMERO, "Salut !");
    expect(g.recues).toEqual([
      {
        methode: "POST",
        chemin: "/v-test/123456789/messages",
        auth: "Bearer test-token",
        corps: { messaging_product: "whatsapp", recipient_type: "individual", to: NUMERO, type: "text", text: { body: "Salut !", preview_url: false } },
      },
    ]);
  });

  it("429 puis succès : deux requêtes, aucune erreur", async () => {
    const g = await fauxGraph([429]);
    attentes.length = 0;
    await envoiVers(g.base)(NUMERO, "Salut !");
    expect(g.recues).toHaveLength(2);
    expect(attentes).toEqual([500]);
  });

  it("5xx persistant : essais bornés puis erreur qui ne donne que le statut", async () => {
    const g = await fauxGraph([503, 500, 502, 500]);
    attentes.length = 0;
    const e = await envoiVers(g.base)(NUMERO, "Salut !").catch((x) => x);
    expect(g.recues).toHaveLength(3);
    expect(attentes).toEqual([500, 1000]);
    expect(e).toMatchObject({ name: "ErreurEnvoi", statut: 502 });
    expect(String(e.message)).not.toMatch(/Salut|15550000000/);
  });

  it("400 : pas de nouvel essai", async () => {
    const g = await fauxGraph([400]);
    await expect(envoiVers(g.base)(NUMERO, "x")).rejects.toMatchObject({ statut: 400 });
    expect(g.recues).toHaveLength(1);
  });
});

describe("bout en bout : webhook signé → traiter simulé → faux Graph", () => {
  it("message texte : la réponse de traiter arrive sur le faux Graph", async () => {
    const g = await fauxGraph();
    const s = await demarrer({ envoyer: envoiVers(g.base), traiter: async (_e, t) => [`Bien reçu : ${t}`, "Deuxième message"] });
    expect((await s.poster(charge(texte("wamid.1", "salut")))).status).toBe(200);
    await s.attendre();
    expect(g.recues.map((r) => [r.corps.to, (r.corps.text as { body: string }).body])).toEqual([
      [NUMERO, "Bien reçu : salut"],
      [NUMERO, "Deuxième message"],
    ]);
  });

  it("429 puis succès : la réponse finit par partir", async () => {
    const g = await fauxGraph([429]);
    const s = await demarrer({ envoyer: envoiVers(g.base) });
    await s.poster(charge(texte("wamid.1", "salut")));
    await s.attendre();
    expect(g.recues).toHaveLength(2);
    expect(s.journal).toContainEqual(expect.objectContaining({ evt: "repondu" }));
  });

  it("échec définitif de l'envoi : journalisé avec le statut seul", async () => {
    const g = await fauxGraph([500, 500, 500]);
    const s = await demarrer({ envoyer: envoiVers(g.base) });
    await s.poster(charge(texte("wamid.1", "salut")));
    await s.attendre();
    expect(s.journal).toContainEqual(expect.objectContaining({ evt: "echec", erreur: "ErreurEnvoi", statut: 500 }));
  });

  it("message non texte : texte fixe sur le faux Graph", async () => {
    const g = await fauxGraph();
    const s = await demarrer({ envoyer: envoiVers(g.base) });
    await s.poster(charge({ from: NUMERO, id: "wamid.2", type: "audio", audio: { id: "media.1" } }));
    await s.attendre();
    expect(g.recues.map((r) => (r.corps.text as { body: string }).body)).toEqual([TEXTE_NON_TEXTE]);
  });
});

describe("configuration", () => {
  const complet = { WHATSAPP_VERIFY_TOKEN: "test-verify", WHATSAPP_APP_SECRET: "test-secret", WHATSAPP_ACCESS_TOKEN: "test-token", WHATSAPP_PHONE_NUMBER_ID: "123456789" };

  it("variables manquantes : erreur qui les nomme, sans valeur", () => {
    expect(() => lireConfig({ WHATSAPP_APP_SECRET: "test-secret" })).toThrow(/WHATSAPP_VERIFY_TOKEN, WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID/);
    expect(() => lireConfig({ WHATSAPP_APP_SECRET: "test-secret" })).not.toThrow(/test-secret/);
  });

  it("valeurs par défaut : port 3000, Graph API officielle à la version épinglée", () => {
    expect(lireConfig(complet)).toMatchObject({ port: 3000, base: `https://graph.facebook.com/${VERSION_GRAPH}` });
    expect(API_BASE_DEFAUT).toMatch(/^https:\/\/graph\.facebook\.com\/v\d+\.0$/);
    expect(lireConfig({ ...complet, PORT: "8080", WHATSAPP_API_BASE: "http://127.0.0.1:1/v-test" })).toMatchObject({ port: 8080, base: "http://127.0.0.1:1/v-test" });
    expect(() => lireConfig({ ...complet, PORT: "abc" })).toThrow(/PORT/);
  });
});
