// Outil programme : contrat de docs/architecture.md 4.4. Le moteur engine/src/programme choisit, adapte et calcule ; rien n'est fait par le LLM.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  chargerProtocoles,
  JOURS,
  jetonZone,
  programme as moteurProgramme,
  type Contraintes,
  type Creneau,
  type Modele,
  type Protocoles,
  type SeanceProgramme,
  type Version,
} from "../../engine/src/programme";
import type { Magasin } from "./magasin";
import type { Retour } from "./outils";
import { prescriptionBloquee } from "./sante";

const RACINE = fileURLToPath(new URL("../../", import.meta.url));
const OBJECTIFS = ["force_generale", "powerlifting", "hypertrophie"] as const;
const NIVEAUX = ["debutant", "intermediaire", "avance"] as const;
export const LIEUX = ["salle", "maison", "exterieur"] as const;
export const SEMAINES_MAX = 6; // un bloc de charge et son deload au plus par appel

/** Fiches d'échauffement, mobilité, étirements (README exclus) et modèles de semaines, lus une fois. */
let cache: { protocoles: Protocoles; modeles: Modele[] } | null = null;
export function donneesProgramme(): { protocoles: Protocoles; modeles: Modele[] } {
  if (cache) return cache;
  const fiches: Record<string, string> = {};
  for (const d of ["echauffement", "mobilite", "etirements"])
    for (const f of readdirSync(join(RACINE, "knowledge", d)))
      if (f.endsWith(".md") && f !== "README.md") fiches[f.slice(0, -3)] = readFileSync(join(RACINE, "knowledge", d, f), "utf8");
  const dossier = join(RACINE, "knowledge", "modeles");
  const modeles = readdirSync(dossier)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(dossier, f), "utf8")) as Modele);
  cache = { protocoles: chargerProtocoles(fiches), modeles };
  return cache;
}

export type ProgrammeEntree = {
  semaines?: number;
  version?: Version;
  activation?: boolean;
  surcharges?: Partial<{ creneaux: Creneau[]; objectif: Contraintes["objectif"]; niveau: Contraintes["niveau"]; equipements: string[]; exercices_exclus: string[] }>;
};
export type ProgrammeResultat = {
  modele: { id: string; version: number; titre: string; raison_choix: string };
  explication: string; // une ou deux phrases écrites par le code, sans chiffre
  adaptations: string[];
  seances: SeanceProgramme[];
  version_moteur: string;
};

const G = {
  ok: "Explique le choix en une ou deux phrases à partir de `explication`, sans rien ajouter. Les chiffres (charges, séries, durées) viennent du résultat, recopiés tels quels.",
  etalonnage: "Les exercices marqués étalonnage n'ont pas de charge : la première séance se fait au ressenti, au RPE indiqué. Dis-le simplement, sans proposer de chiffre.",
  materiel: "Les charges en kilos demandent le matériel (barre et plus petit disque) : pose la question de still_to_ask.",
  aucun:
    "Aucun modèle de semaine ne correspond à ces créneaux et ces contraintes. Dis-le simplement et propose d'ajuster les jours, la durée ou l'objectif, ou de calculer les charges d'une séance que l'utilisateur a déjà.",
  drapeau_rouge: "Signe d'alerte physique signalé aujourd'hui : aucun programme jusqu'à demain. Ne prescris rien et conseille d'en parler à un médecin avant de reprendre.",
  incomplet: "Il manque des informations pour construire le programme : pose les questions de still_to_ask, une ou deux à la fois, dans l'ordre.",
};
const NOMS: Record<string, string> = { squat: "squat", developpe_couche: "développé couché", souleve_de_terre: "soulevé de terre", developpe_militaire: "développé militaire" };

const vide = (statut: Retour<never>["statut"], extra: Partial<Retour<ProgrammeResultat>> = {}): Retour<ProgrammeResultat> => ({
  statut, resultat: null, drapeaux: [], guidance: [], still_to_ask: [], ...extra,
});
const parmi = <T extends string>(xs: readonly T[], v: unknown): T | undefined => (xs as readonly unknown[]).includes(v) ? (v as T) : undefined;

/** Créneaux du profil (clé `creneaux`), gardés seulement s'ils sont bien formés. */
function creneauxDe(v: unknown): Creneau[] | undefined {
  if (!Array.isArray(v) || !v.length) return undefined;
  const ok = v.every((c) => c && parmi(JOURS, c.jour) && Number.isFinite(c.duree_min) && c.duree_min > 0 && typeof c.lieu === "string");
  return ok ? v.map((c) => ({ jour: c.jour, duree_min: c.duree_min, lieu: c.lieu })) : undefined;
}

/** Profil + surcharges → entrée du moteur. Champs manquants : still_to_ask dans l'ordre de 4.4. */
export function programme(e: ProgrammeEntree, m: Magasin): Retour<ProgrammeResultat> {
  if (prescriptionBloquee(m)) return vide("refuse", { guidance: [G.drapeau_rouge] });
  const s = e.surcharges ?? {};
  const objectif = s.objectif ?? parmi(OBJECTIFS, m.profil.objectif);
  const niveau = s.niveau ?? parmi(NIVEAUX, m.profil.niveau);
  const creneaux = s.creneaux ?? creneauxDe(m.profil.creneaux);
  const equipements = s.equipements ?? (Array.isArray(m.profil.equipements) ? m.profil.equipements : undefined);
  const manque = [
    !objectif && { cle: "objectif", question: "Tu vises plutôt la force, le powerlifting ou la prise de muscle ?" },
    !niveau && { cle: "niveau", question: "Tu t'entraînes en musculation depuis combien de temps, et régulièrement ?" },
    !creneaux && { cle: "creneaux", question: "Quels jours tu peux t'entraîner, combien de temps à chaque fois, et où ?" },
    !equipements && { cle: "equipements", question: "Tu as quel matériel là où tu t'entraînes : barre, rack, banc, haltères, machines… ?" },
  ].filter((x) => x !== false);
  if (manque.length) return vide("incomplet", { guidance: [G.incomplet], still_to_ask: manque });

  // shortcut: le même matériel vaut pour tous les lieux des créneaux ; une clé par lieu le jour où le profil la porte
  const materiel_par_lieu = Object.fromEntries(creneaux!.map((c) => [c.lieu, equipements!]));
  const restrictions = (m.profil.restrictions ?? []).flatMap((r) => {
    const zone = r.zone ? jetonZone(r.zone) : null;
    return r.exercice || zone ? [{ ...(r.exercice ? { exercice: r.exercice } : {}), ...(zone ? { zone } : {}) }] : [];
  });
  const c: Contraintes = {
    objectif: objectif!,
    niveau: niveau!,
    restrictions,
    exercices_exclus: s.exercices_exclus ?? (Array.isArray(m.profil.exercices_exclus) ? (m.profil.exercices_exclus as string[]) : []),
    ...(e.version ? { version: e.version } : {}),
  };
  const { protocoles, modeles } = donneesProgramme();
  const n = Math.min(SEMAINES_MAX, Math.max(1, Math.trunc(e.semaines ?? 1)));
  const options = { materiel: m.profil.materiel, ...(e.activation === false ? { activation: false } : {}) };
  // shortcut: le bloc commence en semaine 1 ; la semaine en cours du bloc sera lue dans le prescrit stocké (P7)
  const sorties = Array.from({ length: n }, (_, i) => moteurProgramme({ creneaux: creneaux!, materiel_par_lieu }, c, modeles, m.references, protocoles, { ...options, semaine: i + 1 }));
  const r = sorties[0];
  if (r.statut === "aucun_modele" || !r.modele) return vide("indisponible", { guidance: [G.aucun] });

  const guidance = [G.ok];
  const still_to_ask: Retour<never>["still_to_ask"] = r.manque.e1rm.map((ex) => ({
    cle: `1rm_ou_serie_a_fond.${ex}`,
    question: `Tu te souviens d'une série récente au ${NOMS[ex] ?? ex.replace(/_/g, " ")} : charge et nombre de reps, à fond ou presque ?`,
  }));
  if (r.manque.e1rm.length) guidance.push(G.etalonnage);
  if (r.manque.materiel) {
    guidance.push(G.materiel);
    still_to_ask.push({ cle: "materiel", question: "Tu t'entraînes avec quelle barre, et quel est ton plus petit disque ?" });
  }
  const prescrit_le = new Date().toISOString();
  m.prescrit = sorties.flatMap((x) => x.seances.map((seance) => ({ prescrit_le, modele_id: r.modele!.id, modele_version: r.modele!.version, version_moteur: r.version_moteur, seance })));
  return {
    statut: "ok",
    resultat: {
      modele: { id: r.modele.id, version: r.modele.version, titre: r.modele.titre, raison_choix: r.modele.raison_choix },
      explication: r.explication!,
      adaptations: r.adaptations.map((a) => a.detail),
      seances: sorties.flatMap((x) => x.seances),
      version_moteur: r.version_moteur,
    },
    drapeaux: [],
    guidance,
    still_to_ask,
  };
}
