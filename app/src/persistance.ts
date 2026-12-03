// Persistance locale du magasin (profil, références, réalisé, prescrit, état de crise) dans un fichier JSON hors git (app/local/).
// node:sqlite est encore expérimental sur Node 24 : un fichier JSON écrit de façon atomique suffit pour un seul utilisateur fictif.
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { creerMagasin, type Contexte, type Magasin } from "./magasin";

export const FICHIER_LOCAL = fileURLToPath(new URL("../local/magasin.json", import.meta.url));
const VERSION = 1;

/** Magasin du fichier s'il existe, sinon magasin neuf depuis le contexte. Un fichier illisible arrête tout : il n'est jamais écrasé. */
export function chargerMagasin(chemin: string, contexte: Contexte = {}): Magasin {
  if (!existsSync(chemin)) return creerMagasin(contexte);
  let d: { version?: number; magasin?: Partial<Magasin> };
  try {
    d = JSON.parse(readFileSync(chemin, "utf8"));
  } catch {
    throw new Error(`${chemin} illisible : corrige-le ou déplace-le, rien n'est écrasé.`);
  }
  if (d.version !== VERSION || typeof d.magasin !== "object" || d.magasin === null)
    throw new Error(`${chemin} : format inconnu (version ${d.version}), rien n'est écrasé.`);
  return { ...creerMagasin(), ...d.magasin, historique: [] }; // champs ajoutés depuis l'écriture : valeurs neuves
}

/** Écriture atomique (fichier temporaire puis renommage), lisible par le seul propriétaire. L'historique brut n'est pas écrit. */
export function sauverMagasin(m: Magasin, chemin: string): void {
  mkdirSync(dirname(chemin), { recursive: true, mode: 0o700 });
  const { historique: _, ...reste } = m;
  const tmp = `${chemin}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify({ version: VERSION, magasin: reste }, null, 1), { mode: 0o600 });
  renameSync(tmp, chemin);
}
