/// <reference types="vite/client" />
// Lecture des fiches et des modèles pour les tests (l'engine reste sans I/O : c'est l'appelant qui lit les fichiers).
// Lecture par Vite (texte brut), sans dépendre des types Node, comme test/evals.
const md = import.meta.glob<string>(
  ["../../../knowledge/echauffement/*.md", "../../../knowledge/mobilite/*.md", "../../../knowledge/etirements/*.md", "!**/README.md"],
  { query: "?raw", import: "default", eager: true },
);
const json = import.meta.glob<unknown>("../../../knowledge/modeles/*.json", { import: "default", eager: true });

/** id de fiche (nom du fichier sans .md, README exclus) → texte markdown. */
export const lireFiches = (): Record<string, string> => Object.fromEntries(Object.entries(md).map(([c, t]) => [c.split("/").pop()!.slice(0, -3), t]));

/** Modèles de knowledge/modeles/*.json, triés par id. */
export const lireModeles = <T>(): T[] => Object.keys(json).sort().map((c) => structuredClone(json[c]) as T);
