// Webhook WhatsApp : vérification Meta, signature, taille, idempotence, files. Aucun appel réseau hors 127.0.0.1, aucun LLM.
import { request } from "node:http";
import { describe, expect, it } from "vitest";
import { signatureValide, TEXTE_NON_TEXTE } from "../../src/whatsapp/serveur";
import { charge, demarrer, NUMERO, SECRET, signer, texte } from "./aide";

describe("GET /webhook : vérification Meta", () => {
  it("bon jeton : 200 et le challenge", async () => {
    const s = await demarrer();
    const r = await fetch(`${s.base}?hub.mode=subscribe&hub.verify_token=test-verify&hub.challenge=1234`);
    expect([r.status, await r.text()]).toEqual([200, "1234"]);
  });

  it("jeton faux, jeton absent ou mode faux : 403", async () => {
    const s = await demarrer();
    for (const q of ["hub.mode=subscribe&hub.verify_token=faux&hub.challenge=1", "hub.mode=subscribe&hub.challenge=1", "hub.mode=autre&hub.verify_token=test-verify&hub.challenge=1"])
      expect((await fetch(`${s.base}?${q}`)).status).toBe(403);
  });

  it("autre chemin : 404", async () => {
    const s = await demarrer();
    expect((await fetch(s.base.replace("/webhook", "/autre"))).status).toBe(404);
  });
});

describe("POST /webhook : signature et corps", () => {
  it("signatureValide : bonne, fausse, mauvais préfixe, longueur fausse, absente", () => {
    const c = Buffer.from("{}");
    expect(signatureValide(c, signer("{}"), SECRET)).toBe(true);
    expect(signatureValide(c, signer("{}", "autre-secret"), SECRET)).toBe(false);
    expect(signatureValide(c, signer("{}").replace("sha256=", "sha1="), SECRET)).toBe(false);
    expect(signatureValide(c, "sha256=abcd", SECRET)).toBe(false);
    expect(signatureValide(c, "sha256=zz", SECRET)).toBe(false);
    expect(signatureValide(c, undefined, SECRET)).toBe(false);
  });

  it("signature fausse : 401, rien n'est traité", async () => {
    const s = await demarrer();
    const corps = charge(texte("wamid.1", "salut"));
    expect((await s.poster(corps, signer(corps, "autre-secret"))).status).toBe(401);
    await s.attendre();
    expect([s.appels, s.envois]).toEqual([[], []]);
  });

  it("signature absente : 401", async () => {
    const s = await demarrer();
    expect((await s.poster(charge(texte("wamid.1", "salut")), null)).status).toBe(401);
    expect(s.appels).toEqual([]);
  });

  it("corps modifié après signature : 401", async () => {
    const s = await demarrer();
    const corps = charge(texte("wamid.1", "salut"));
    expect((await s.poster(corps.replace("salut", "salux"), signer(corps))).status).toBe(401);
  });

  it("corps trop gros : 413, rien n'est traité", async () => {
    const s = await demarrer({ maxOctets: 1000 });
    const corps = charge(texte("wamid.1", "x".repeat(2000)));
    expect((await s.poster(corps)).status).toBe(413);
    await s.attendre();
    expect(s.appels).toEqual([]);
  });

  it("corps trop gros sans content-length (envoi par morceaux) : 413", async () => {
    const s = await demarrer({ maxOctets: 1000 });
    const statut = await new Promise<number | undefined>((ok, ko) => {
      const req = request(s.base, { method: "POST", headers: { "transfer-encoding": "chunked" } }, (r) => ok(r.statusCode));
      req.on("error", ko);
      for (let i = 0; i < 5; i++) req.write("x".repeat(400));
      req.end();
    });
    expect(statut).toBe(413);
    expect(s.appels).toEqual([]);
  });

  it("JSON invalide mais signé : 400", async () => {
    const s = await demarrer();
    expect((await s.poster("{pas du json")).status).toBe(400);
  });

  it("forme inconnue mais signée : 200 et ignorée (Meta ne réessaie pas)", async () => {
    const s = await demarrer();
    expect((await s.poster(JSON.stringify({ object: "page", entry: [] }))).status).toBe(200);
    expect(s.journal).toContainEqual({ evt: "charge_ignoree" });
  });
});

describe("POST /webhook : messages", () => {
  it("texte : traiter reçoit l'expéditeur, le texte et le wamid ; la réponse part au même numéro", async () => {
    const s = await demarrer();
    expect((await s.poster(charge(texte("wamid.1", "salut")))).status).toBe(200);
    await s.attendre();
    expect(s.appels).toEqual([[NUMERO, "salut", "wamid.1"]]);
    expect(s.envois).toEqual([[NUMERO, "écho : salut"]]);
  });

  it("répond 200 sans attendre le traitement", async () => {
    let liberer!: () => void;
    const s = await demarrer({ traiter: () => new Promise((r) => (liberer = () => r(["ok"]))) });
    expect((await s.poster(charge(texte("wamid.1", "salut")))).status).toBe(200);
    expect(s.envois).toEqual([]);
    liberer();
    await s.attendre();
    expect(s.envois).toEqual([[NUMERO, "ok"]]);
  });

  it("doublon de wamid (renvoi de Meta) : un seul traitement", async () => {
    const s = await demarrer();
    const corps = charge(texte("wamid.1", "salut"));
    expect((await s.poster(corps)).status).toBe(200);
    expect((await s.poster(corps)).status).toBe(200);
    await s.attendre();
    expect(s.appels).toHaveLength(1);
    expect(s.envois).toHaveLength(1);
  });

  it("statut (sent, delivered, read) : 200, rien n'est traité ni envoyé", async () => {
    const s = await demarrer();
    const statut = JSON.stringify({
      object: "whatsapp_business_account",
      entry: [{ id: "0", changes: [{ field: "messages", value: { messaging_product: "whatsapp", statuses: [{ id: "wamid.9", status: "read", recipient_id: NUMERO }] } }] }],
    });
    expect((await s.poster(statut)).status).toBe(200);
    await s.attendre();
    expect([s.appels, s.envois]).toEqual([[], []]);
  });

  it("image : texte fixe poli, sans appeler traiter", async () => {
    const s = await demarrer();
    await s.poster(charge({ from: NUMERO, id: "wamid.2", timestamp: "0", type: "image", image: { id: "media.1" } }));
    await s.attendre();
    expect(s.appels).toEqual([]);
    expect(s.envois).toEqual([[NUMERO, TEXTE_NON_TEXTE]]);
  });

  it("réaction : ignorée, aucune réponse", async () => {
    const s = await demarrer();
    await s.poster(charge({ from: NUMERO, id: "wamid.3", timestamp: "0", type: "reaction", reaction: { message_id: "wamid.1", emoji: "x" } }));
    await s.attendre();
    expect(s.envois).toEqual([]);
  });

  it("file par expéditeur : un message lent ne passe pas après le suivant ; un autre expéditeur n'attend pas", async () => {
    const lent = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const s = await demarrer({ traiter: async (_e, t) => (await lent(t === "premier" ? 50 : 0), [t]) });
    await s.poster(charge(texte("wamid.1", "premier"), texte("wamid.2", "second"), texte("wamid.3", "autre", "15550000001")));
    await s.attendre();
    expect(s.envois).toEqual([
      ["15550000001", "autre"],
      [NUMERO, "premier"],
      [NUMERO, "second"],
    ]);
  });

  it("échec du traitement : journalisé, la file continue", async () => {
    const s = await demarrer({ traiter: async (_e, t) => (t === "boum" ? Promise.reject(new Error(t)) : [t]) });
    await s.poster(charge(texte("wamid.1", "boum"), texte("wamid.2", "suite")));
    await s.attendre();
    expect(s.envois).toEqual([[NUMERO, "suite"]]);
    expect(s.journal.some((e) => e.evt === "echec")).toBe(true);
  });

  it("journal : ni le texte ni le numéro en clair", async () => {
    const s = await demarrer({ traiter: async () => Promise.reject(new Error("douleur au genou")) });
    await s.poster(charge(texte("wamid.1", "douleur au genou"), { from: NUMERO, id: "wamid.2", type: "image" }));
    await s.poster(charge(texte("wamid.1", "douleur au genou")));
    await s.attendre();
    const tout = JSON.stringify(s.journal);
    expect(s.journal.length).toBeGreaterThan(3);
    expect(tout).not.toContain(NUMERO);
    expect(tout).not.toContain("genou");
  });
});
