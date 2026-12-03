// Aides des tests WhatsApp : charges signées et serveur sur 127.0.0.1, port éphémère. Valeurs factices.
import { createHmac } from "node:crypto";
import type { AddressInfo } from "node:net";
import { afterEach } from "vitest";
import { creerServeurWhatsApp, type ConfigServeur } from "../../src/whatsapp/serveur";

export const SECRET = "test-secret";
export const NUMERO = "15550000000";
export const signer = (corps: string, secret = SECRET) => `sha256=${createHmac("sha256", secret).update(corps).digest("hex")}`;
export const charge = (...messages: object[]) =>
  JSON.stringify({ object: "whatsapp_business_account", entry: [{ id: "0", changes: [{ field: "messages", value: { messaging_product: "whatsapp", messages } }] }] });
export const texte = (id: string, body: string, from = NUMERO) => ({ from, id, timestamp: "0", type: "text", text: { body } });

const fermer: (() => void)[] = [];
afterEach(() => fermer.splice(0).forEach((f) => f()));

export async function demarrer(c: Partial<ConfigServeur> = {}) {
  const envois: [string, string][] = [];
  const journal: Record<string, unknown>[] = [];
  const appels: [string, string, string][] = [];
  const s = creerServeurWhatsApp({
    verifyToken: "test-verify",
    appSecret: SECRET,
    traiter: async (exp, t, id) => (appels.push([exp, t, id]), [`écho : ${t}`]),
    envoyer: async (a, t) => void envois.push([a, t]),
    journal: (e) => journal.push(e),
    ...c,
  });
  await new Promise<void>((r) => s.serveur.listen(0, "127.0.0.1", r));
  fermer.push(() => s.serveur.close());
  const base = `http://127.0.0.1:${(s.serveur.address() as AddressInfo).port}/webhook`;
  const poster = (corps: string, entete: string | null = signer(corps)) =>
    fetch(base, { method: "POST", body: corps, headers: { "content-type": "application/json", ...(entete && { "x-hub-signature-256": entete }) } });
  return { ...s, base, poster, envois, journal, appels };
}

