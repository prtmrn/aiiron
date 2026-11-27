// Chargeur des protocoles (docs/architecture.md, P6) : un bloc ```json par fiche de knowledge/echauffement, mobilite, etirements.
// Pur : l'appelant lit les fichiers et passe le texte markdown (id de fiche = nom du fichier).
export type Version = "standard" | "courte";
export type Protocoles = Record<string, unknown>;
export type ItemMobilite = { ex: string; nom_fr: string; series?: number; reps?: number; duree_s?: number; par_cote?: boolean; intensite?: string };

const BLOC = /```json[ \t]*\n([\s\S]*?)\n```/g;

/** Le bloc JSON dont le champ id est celui de la fiche ; erreur s'il est absent, en double, ou si un bloc est illisible. */
export function extraireProtocole(id: string, markdown: string): Record<string, unknown> {
  const blocs = [...markdown.matchAll(BLOC)].map(([, json], i) => {
    try {
      return JSON.parse(json) as Record<string, unknown>;
    } catch (e) {
      throw new Error(`${id} : bloc JSON n° ${i + 1} illisible (${(e as Error).message})`);
    }
  });
  const trouves = blocs.filter((b) => b !== null && typeof b === "object" && b.id === id);
  if (trouves.length !== 1) throw new Error(`${id} : ${trouves.length} bloc JSON avec "id": "${id}" (1 attendu)`);
  return trouves[0];
}

export const chargerProtocoles = (fiches: Record<string, string>): Protocoles =>
  Object.fromEntries(Object.entries(fiches).map(([id, md]) => [id, extraireProtocole(id, md)]));

/**
 * « fiche#chemin.pointé » (ex. mobilite-musculation#avant.full). Version courte : une liste « avant » devient « avant-courte »
 * (README des modèles : la version est choisie par l'adaptation, pas par le modèle).
 */
export function resoudreRef(p: Protocoles, ref: string, version: Version = "standard"): unknown {
  const [id, chemin] = ref.split("#");
  if (!Object.hasOwn(p, id)) throw new Error(`Protocole inconnu : ${id}`);
  const cles = chemin ? chemin.split(".") : [];
  if (version === "courte" && cles[0] === "avant") cles[0] = "avant-courte";
  let x: unknown = p[id];
  for (const c of cles) {
    if (x === null || typeof x !== "object" || !Object.hasOwn(x, c)) throw new Error(`Référence introuvable : ${ref}`);
    x = (x as Record<string, unknown>)[c];
  }
  return x;
}

/** Liste { module, ex } d'une fiche de mobilité → items avec le dosage de leur module dans mobilite-modules (MOB-1). */
export function itemsMobilite(p: Protocoles, liste: unknown): ItemMobilite[] {
  if (!Array.isArray(liste)) throw new Error("Liste de mobilité attendue");
  return liste.map(({ module, ex }: { module: string; ex: string }) => {
    const items = resoudreRef(p, `mobilite-modules#modules.${module}.items`) as ItemMobilite[];
    const item = items.find((i) => i.ex === ex);
    if (!item) throw new Error(`Exercice ${ex} absent du module ${module} (mobilite-modules)`);
    return item;
  });
}
