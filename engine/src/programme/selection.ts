// Choix et adaptation du modèle : knowledge/modeles/selection-et-adaptation.md (S0 à S3, A1 à A6) ;
// format et convention de durée : knowledge/modeles/README.md ; hypertrophie : knowledge/hypertrophie/volume-cibles.md (VOL-7, VOL-11, VOL-12).
import dataset from "../../../data/exercises/exercises.json";
import aiiron from "../../../data/exercises/exercices-aiiron.json";
import type { Echelle } from "../force/paliers";
import { pct } from "../force/rpe";
import { COEFS_VARIANTES } from "../force/variantes";
import { resoudreRef, type Protocoles, type Version } from "./protocoles";
import { groupe, ordreRetraitVol11, retirerSerie, seanceARetirerVol7, seriesSlot } from "./volume";

export type Jour = "lun" | "mar" | "mer" | "jeu" | "ven" | "sam" | "dim";
export const JOURS: Jour[] = ["lun", "mar", "mer", "jeu", "ven", "sam", "dim"];
export type Niveau = "debutant" | "intermediaire" | "avance";
export type Objectif = "force_generale" | "powerlifting" | "hypertrophie";
export type Role = "principal" | "assistance";

export type LigneModele = { series: number; reps: number; rpe: number };
export type SlotModele = { exercice: string; id_moteur_force: string | null; role: Role; lignes: LigneModele[]; remise_contexte: number; repos_s: number; alternatives: string[] };
export type SeanceModele = {
  id: string;
  titre: string;
  jour_relatif: number;
  type_seance: "force" | "musculation";
  duree_estimee_min: number;
  echauffement: { ref: string };
  mobilite: { ref: string };
  retour_au_calme: { ref: string };
  slots: SlotModele[];
};
export type ExerciceUtilise = { nom: string; id_moteur_force: string | null; materiel: string[]; zones: string[] };
export type Modele = {
  id: string;
  version: number;
  domaine: "force" | "hypertrophie";
  titre: string;
  statut: string;
  selection: {
    objectifs: Objectif[];
    niveaux: Niveau[];
    seances_par_semaine: number;
    duree_seance_min: { min: number; max: number };
    materiel_requis: string[];
    lieux: string[];
    zones_sollicitees_fortement: string[];
  };
  raison_choix: string;
  progression: {
    methode: string;
    applique_a: Role[];
    semaines?: { semaine: number; delta_rpe: number; delta_reps: number }[];
    plafond_rpe?: Partial<Record<Niveau, number>>;
    plancher_reps?: number;
    rpe?: { increment_par_semaine: number; plafond: Partial<Record<Niveau, Record<Role, number>>> };
  };
  deload: { planifie_apres_semaines_de_charge: Partial<Record<Niveau, number>> };
  seances: SeanceModele[];
  volume_hebdo_vise: Record<string, number>;
  exercices_utilises: Record<string, ExerciceUtilise>;
};

export type Creneau = { jour: Jour; duree_min: number; lieu: string };
/** Semaine type : créneaux et matériel par lieu (jetons du README des modèles). */
export type SemaineType = { creneaux: Creneau[]; materiel_par_lieu: Record<string, string[]> };
export type Contraintes = {
  objectif: Objectif;
  niveau: Niveau;
  restrictions?: { exercice?: string; zone?: string }[]; // zone : jeton du README (voir jetonZone)
  exercices_exclus?: string[]; // identifiant exact : catalogue ou moteur force
  version?: Version; // version préférée de l'utilisateur
};

export type SlotAdapte = SlotModele & { nom: string; remplace?: string };
export type SeanceAdaptee = Omit<SeanceModele, "slots"> & { slots: SlotAdapte[]; version: Version; creneau?: Creneau };
export type CodeAdaptation =
  | "RESTRICTION_REMPLACE"
  | "RESTRICTION_RETIRE"
  | "EXCLUSION_REMPLACE"
  | "EXCLUSION_RETIRE"
  | "REMPLACE_MATERIEL"
  | "MATERIEL_RETIRE"
  | "SEANCE_RETIREE"
  | "FREQUENCE_REDUITE"
  | "CRENEAU_LIBRE"
  | "CRENEAU_TROP_COURT"
  | "CRENEAU_SANS_MATERIEL"
  | "SEANCE_RACCOURCIE"
  | "SEANCE_PLAFONNEE"
  | "MATERIEL_SOUS_UTILISE"
  | "CRENEAU_INSUFFISANT"
  | "REPLI_NIVEAU"
  | "OBJECTIF_PROCHE";
export type Adaptation = {
  code: CodeAdaptation;
  points: number;
  detail: string; // écrit par le code
  seance?: string;
  jour?: Jour;
  exercice?: string; // nom
  alternative?: string; // nom
  zone?: string;
  materiel?: string[];
  mouvements?: string[];
};
export type CodeElimination = "E1" | "E2" | "E3" | "E4" | "E5";
export type Candidat = {
  modele: Modele;
  elimine: CodeElimination | null;
  note: number;
  seances: SeanceAdaptee[];
  adaptations: Adaptation[];
  N: number; // créneaux utiles
  touches: number; // slots remplacés ou retirés (A1)
  repli: Niveau | null;
};

// S3 : points (choix produit, à valider par Pierrot)
const P = { seance: 30, libre: 10, repli: 25, objectif: 15, materiel: 5, restriction: 10, principal: 20, assistance: 10, sous_utilise: 20 };
const SALLE_BARRE = ["barre", "disques", "rack", "banc"]; // S3, MATERIEL_SOUS_UTILISE
export const PLAFOND_SEANCE_MIN = 75; // README des modèles, règle 8 (choix produit de Pierrot, 06/12/2026)
// A6 : points par étape
const P6 = { courte: 1, repos: 1, serie_assistance: 1, serie_principal: 3, principal_retire: 10, insuffisant: 30 };
const REPOS_ASSISTANCE_MAX = 60; // A6, étape 2
const SERIES_PLANCHER = 2; // A6, étapes 3 et 5 ; VOL-11
const REPLI: Partial<Record<Niveau, Niveau>> = { avance: "intermediaire", intermediaire: "debutant" }; // E2, jamais vers le haut
export const BASES = ["squat", "developpe_couche", "souleve_de_terre", "developpe_militaire"];

/** S0 : mouvement d'un identifiant du moteur force (chaîne des bases de variantes.ts jusqu'à l'un des quatre). */
export function mouvement(id: string | null): string | null {
  for (let x = id, i = 0; x !== null && i < 5; i++) {
    if (BASES.includes(x)) return x;
    x = COEFS_VARIANTES[x]?.base ?? null;
  }
  return null;
}

// README, durée estimée : catégorie de charge lue dans le champ materiel du catalogue
const MATERIEL_CATALOGUE = new Map<string, string>([...dataset.exercises, ...aiiron.exercises].map((e) => [e.id, e.materiel]));
const AVEC_BARRE = new Set(["barbell", "ez barbell", "smith machine"]);
const POIDS_DU_CORPS = new Set(["body weight", "band"]);
export function typeCharge(exercice: string): "barre" | "sans_barre" | "poids_du_corps" {
  const m = MATERIEL_CATALOGUE.get(exercice);
  if (m === undefined) throw new Error(`Exercice absent du catalogue : ${exercice}`);
  return AVEC_BARRE.has(m) ? "barre" : POIDS_DU_CORPS.has(m) ? "poids_du_corps" : "sans_barre";
}

// README, durée estimée (secondes) : paliers R6 sans filtrage [avec barre, sans barre] ; VOL-12 : règle courte M2 selon les reps
const PALIERS_S: Record<Echelle, [number, number]> = { leger: [282, 212], modere: [350, 280], lourd: [504, 434], tres_lourd: [598, 528] };
const M2_S = (reps: number) => (reps <= 6 ? 182 : reps <= 12 ? 198 : 122);
const ECH_F5_S = 120; // chaque slot principal après le premier (force)
const S_PAR_REP = 4; // R6
export const echelle = (I: number): Echelle => (I >= 0.9 ? "tres_lourd" : I >= 0.8 ? "lourd" : I >= 0.7 ? "modere" : "leger");

const dureeVersion = (p: Protocoles, ref: string, v: Version) => 60 * (resoudreRef(p, `${ref.split("#")[0]}#versions.${v}.duree_min`) as number);
export const dureeTravail = (sl: SlotModele) => sl.lignes.reduce((a, l) => a + l.series * (l.reps * S_PAR_REP + sl.repos_s), 0);

/**
 * Durée d'une séance en secondes (README « Durée estimée », VOL-12 en musculation). paliersReels : durée des paliers de chaque slot (par rang) calculés
 * avec la charge réelle (moteur force) ; à défaut, convention sans e1RM.
 */
export function dureeSeance(s: SeanceAdaptee, p: Protocoles, paliersReels: (number | undefined)[] = []): number {
  let t = dureeVersion(p, s.echauffement.ref, s.version) + dureeVersion(p, s.retour_au_calme.ref, s.version);
  const groupes = new Set<string>();
  let principaux = 0;
  for (const [i, sl] of s.slots.entries()) {
    t += dureeTravail(sl);
    const I = pct(sl.lignes[0].reps, sl.lignes[0].rpe) ?? 0;
    const tc = typeCharge(sl.exercice);
    const col = tc === "barre" ? 0 : 1;
    const reel = paliersReels[i];
    if (s.type_seance === "force") {
      if (sl.role === "principal" && principaux++ > 0) t += ECH_F5_S;
      const e = sl.role === "principal" && I < 0.8 ? "lourd" : echelle(I); // principal : « Lourd » au minimum
      if (tc !== "poids_du_corps") t += reel ?? PALIERS_S[e][col];
    } else {
      const g = groupe(sl.exercice);
      const premier = g === null || !groupes.has(g); // groupe inconnu : traité comme premier (paliers.ts)
      if (g !== null) groupes.add(g);
      if (tc !== "poids_du_corps") t += reel ?? (I >= 0.8 ? PALIERS_S[echelle(I)][col] : premier ? M2_S(sl.lignes[0].reps) : 0);
    }
  }
  return t;
}

/** README : plancher = échauffement court + préparation et 2 séries des principaux + retour au calme court, sans assistance. */
export function plancherSeance(s: SeanceAdaptee, p: Protocoles): number {
  const principaux = s.slots
    .filter((sl) => sl.role === "principal")
    .map((sl) => {
      const lignes: LigneModele[] = [];
      for (const l of sl.lignes) if (seriesSlot({ lignes }) < SERIES_PLANCHER) lignes.push({ ...l, series: Math.min(l.series, SERIES_PLANCHER - seriesSlot({ lignes })) });
      return { ...sl, lignes };
    });
  return dureeSeance({ ...s, version: "courte", slots: principaux }, p);
}

// ---------- A6 : durée trop longue pour le créneau ----------

type Duree = (s: SeanceAdaptee) => number;

/** A6 (force) ou VOL-11 (hypertrophie, S5 point 1) : retraits dans l'ordre jusqu'à tenir dans min(créneau ; 75 min). Modifie la séance. */
export function ajusterAuCreneau(s: SeanceAdaptee, semaine: SeanceAdaptee[], domaine: Modele["domaine"], niveau: Niveau, duree: Duree): Adaptation[] {
  const plafonnee = s.creneau!.duree_min > PLAFOND_SEANCE_MIN;
  const limite = Math.min(s.creneau!.duree_min, PLAFOND_SEANCE_MIN) * 60;
  const ok = () => duree(s) <= limite;
  if (ok()) return [];
  const avant = new Map(s.slots.map((sl) => [sl, seriesSlot(sl)]));
  const notes: string[] = [];
  let pts = 0;
  if (s.version === "standard") {
    s.version = "courte";
    pts += P6.courte;
    notes.push("échauffement et retour au calme en version courte");
  }
  const tours = (filtre: (sl: SlotAdapte) => boolean, points: number) => {
    for (let encore = true; encore && !ok(); ) {
      encore = false;
      for (let i = s.slots.length - 1; i >= 0 && !ok(); i--)
        if (filtre(s.slots[i]) && seriesSlot(s.slots[i]) > SERIES_PLANCHER) {
          retirerSerie(s.slots[i]);
          pts += points;
          encore = true;
        }
    }
  };
  if (domaine === "hypertrophie") {
    const ordre = ordreRetraitVol11(s, semaine, niveau);
    while (!ok()) {
      const n = ordre.next();
      if (n.done) break;
      retirerSerie(n.value);
      pts += n.value.role === "principal" ? P6.serie_principal : P6.serie_assistance;
    }
  } else {
    const assistance = (sl: SlotAdapte) => sl.role === "assistance";
    const lents = s.slots.filter((sl) => assistance(sl) && sl.repos_s > REPOS_ASSISTANCE_MAX);
    if (!ok() && lents.length) {
      lents.forEach((sl) => (sl.repos_s = REPOS_ASSISTANCE_MAX));
      pts += P6.repos;
      notes.push(`repos de l'assistance ramenés à ${REPOS_ASSISTANCE_MAX} s`);
    }
    tours(assistance, P6.serie_assistance);
    for (let i = s.slots.length - 1; i >= 0 && !ok(); i--)
      if (assistance(s.slots[i])) {
        pts += seriesSlot(s.slots[i]);
        notes.push(`${s.slots[i].nom} retiré`);
        s.slots.splice(i, 1);
      }
    tours((sl) => sl.role === "principal", P6.serie_principal);
    const principaux = s.slots.filter((sl) => sl.role === "principal");
    const dernier = principaux[principaux.length - 1];
    const ailleurs = (sl: SlotAdapte) =>
      semaine.some((x) => x !== s && x.slots.some((y) => y.role === "principal" && mouvement(y.id_moteur_force) !== null && mouvement(y.id_moteur_force) === mouvement(sl.id_moteur_force)));
    if (!ok() && principaux.length > 1 && ailleurs(dernier)) {
      s.slots.splice(s.slots.indexOf(dernier), 1);
      pts += P6.principal_retire;
      notes.push(`${dernier.nom} retiré (travaillé dans une autre séance)`);
    }
  }
  for (const [sl, n] of avant) if (s.slots.includes(sl) && seriesSlot(sl) !== n) notes.push(`${sl.nom} : ${n} → ${seriesSlot(sl)} séries`);
  const jour = s.creneau!.jour;
  const out: Adaptation[] = [{ code: plafonnee ? "SEANCE_PLAFONNEE" : "SEANCE_RACCOURCIE", points: pts, seance: s.id, jour, detail: `${s.titre} (${jour}) : ${notes.join(" ; ")}` }];
  // étape 7 : seul le dépassement du créneau coûte des points ; au-delà du plafond mais dans le créneau, séance gardée sans point
  if (duree(s) > s.creneau!.duree_min * 60) out.push({ code: "CRENEAU_INSUFFISANT", points: P6.insuffisant, seance: s.id, jour, detail: `${s.titre} (${jour}) : dépasse encore le créneau de ${s.creneau!.duree_min} min` });
  return out;
}

// ---------- S1 à S3 ----------

const inclus = (a: string[], b: string[]) => a.every((x) => b.includes(x));

/** A4 : S' créneaux parmi les utiles (plus courte suite de jours consécutifs, moins de paires, plus de durée, plus tôt). */
export function choisirCreneaux(utiles: Creneau[], k: number): Creneau[] {
  const combos: Creneau[][] = [];
  const rec = (i: number, pris: Creneau[]) => {
    if (pris.length === k) return void combos.push(pris);
    for (let j = i; j < utiles.length; j++) rec(j + 1, [...pris, utiles[j]]);
  };
  rec(0, []);
  const cle = (c: Creneau[]) => {
    const j = c.map((x) => JOURS.indexOf(x.jour));
    let suite = 1;
    let max = 1;
    let paires = 0;
    for (let i = 1; i < j.length; i++) {
      const consecutif = j[i] - j[i - 1] <= 1;
      paires += consecutif ? 1 : 0;
      suite = consecutif ? suite + 1 : 1;
      max = Math.max(max, suite);
    }
    return [max, paires, -c.reduce((a, x) => a + x.duree_min, 0), ...j];
  };
  const comparer = (a: number[], b: number[]) => a.findIndex((x, i) => x !== b[i]);
  return combos.reduce((m, c) => {
    const [a, b] = [cle(c), cle(m)];
    const i = comparer(a, b);
    return i >= 0 && a[i] < b[i] ? c : m;
  });
}

/** A3 : séance à retirer (le moins de mouvements uniques, puis de mouvements de base, puis la dernière). */
export function seanceARetirerA3(seances: SeanceAdaptee[]): number {
  const mv = (s: SeanceAdaptee) => s.slots.filter((sl) => sl.role === "principal").map((sl) => mouvement(sl.id_moteur_force));
  const cles = seances.map((s, i) => {
    const autres = new Set(seances.filter((_, j) => j !== i).flatMap(mv));
    return [mv(s).filter((m) => m !== null && !autres.has(m)).length, s.slots.filter((sl) => sl.role === "principal" && BASES.includes(sl.id_moteur_force ?? "")).length];
  });
  return cles.reduce((m, c, i) => (c[0] < cles[m][0] || (c[0] === cles[m][0] && c[1] <= cles[m][1]) ? i : m), 0);
}

const restrictionsDe = (m: Modele, c: Contraintes) => {
  const r = c.restrictions ?? [];
  const exercices = new Set(r.flatMap((x) => (x.exercice ? [x.exercice] : [])));
  const mvts = new Set([...exercices].map((e) => mouvement(m.exercices_utilises[e]?.id_moteur_force ?? e)).filter((x) => x !== null));
  return { zones: new Set(r.flatMap((x) => (x.zone ? [x.zone] : []))), exercices, mvts };
};

/** S2 puis S3 pour un modèle : adapté d'abord, noté ensuite (convention de durée sans e1RM). */
export function adapter(m: Modele, sem: SemaineType, c: Contraintes, p: Protocoles): Candidat {
  const ad: Adaptation[] = [];
  const base = { modele: m, note: 0, seances: [] as SeanceAdaptee[], adaptations: ad, N: 0, touches: 0, repli: null as Niveau | null };
  const elimine = (code: CodeElimination): Candidat => ({ ...base, elimine: code });
  // E1, E2
  if (m.domaine !== (c.objectif === "hypertrophie" ? "hypertrophie" : "force")) return elimine("E1");
  if (!m.selection.niveaux.includes(c.niveau)) {
    const bas = REPLI[c.niveau];
    if (!bas || !m.selection.niveaux.includes(bas)) return elimine("E2");
    base.repli = bas;
    ad.push({ code: "REPLI_NIVEAU", points: P.repli, detail: `modèle prévu pour le niveau ${bas}, progression réglée pour le niveau ${c.niveau}` });
  }
  if (!m.selection.objectifs.includes(c.objectif)) ad.push({ code: "OBJECTIF_PROCHE", points: P.objectif, detail: `modèle prévu pour : ${m.selection.objectifs.join(", ")}` });

  // S0 : créneaux utiles
  const creneaux = [...sem.creneaux].sort((a, b) => JOURS.indexOf(a.jour) - JOURS.indexOf(b.jour));
  const matLieu = (cr: Creneau) => sem.materiel_par_lieu[cr.lieu] ?? [];
  if (!creneaux.some((cr) => inclus(m.selection.materiel_requis, matLieu(cr)))) return elimine("E3");
  const utiles = creneaux.filter((cr) => {
    if (cr.duree_min < m.selection.duree_seance_min.min) ad.push({ code: "CRENEAU_TROP_COURT", points: 0, jour: cr.jour, detail: `${cr.jour} : ${cr.duree_min} min, trop court pour ce modèle` });
    else if (!inclus(m.selection.materiel_requis, matLieu(cr))) ad.push({ code: "CRENEAU_SANS_MATERIEL", points: 0, jour: cr.jour, detail: `${cr.jour} (${cr.lieu}) : matériel requis absent` });
    else return true;
    return false;
  });
  if (!utiles.length) return elimine("E4"); // N = 0 : aucun créneau assez long (sinon A1 verrait un matériel vide et retirerait tout)
  // shortcut: A1 se fait avant le placement, donc sur le matériel commun à tous les lieux des créneaux utiles ; à affiner si un utilisateur a deux lieux
  const materiel = utiles.map(matLieu).reduce((a, b) => a.filter((x) => b.includes(x)), utiles.length ? matLieu(utiles[0]) : []);
  if (m.domaine === "force" && !m.selection.materiel_requis.includes("barre") && inclus(SALLE_BARRE, materiel))
    ad.push({ code: "MATERIEL_SOUS_UTILISE", points: P.sous_utilise, detail: "modèle sans barre alors que la barre, les disques, le rack et le banc sont disponibles" });

  // A1
  const r = restrictionsDe(m, c);
  const exclus = new Set(c.exercices_exclus ?? []);
  const motif = (ex: string, id: string | null) => {
    const e = m.exercices_utilises[ex];
    if (!e) throw new Error(`${m.id} : ${ex} absent de exercices_utilises`);
    if (r.exercices.has(ex) || (id !== null && r.exercices.has(id)) || r.mvts.has(mouvement(id) ?? "") || e.zones.some((z) => r.zones.has(z))) return "restriction";
    if (exclus.has(ex) || (id !== null && exclus.has(id))) return "exclusion";
    return inclus(e.materiel, materiel) ? null : "materiel";
  };
  let principaux = 0;
  let principauxRetires = 0;
  let seances: SeanceAdaptee[] = m.seances.map((s) => ({
    ...s,
    version: c.version ?? "standard",
    slots: s.slots.flatMap((sl): SlotAdapte[] => {
      const nom = m.exercices_utilises[sl.exercice].nom;
      if (sl.role === "principal") principaux++;
      const pourquoi = motif(sl.exercice, sl.id_moteur_force);
      if (!pourquoi) return [{ ...structuredClone(sl), nom }];
      base.touches++;
      const zone = m.exercices_utilises[sl.exercice].zones.find((z) => r.zones.has(z));
      const alt = sl.alternatives.find((a) => motif(a, m.exercices_utilises[a].id_moteur_force) === null);
      const code = { restriction: "RESTRICTION", exclusion: "EXCLUSION", materiel: "MATERIEL" }[pourquoi];
      if (alt) {
        const e = m.exercices_utilises[alt];
        ad.push({
          code: pourquoi === "materiel" ? "REMPLACE_MATERIEL" : (`${code}_REMPLACE` as CodeAdaptation),
          points: pourquoi === "materiel" ? P.materiel : P.restriction,
          seance: s.id,
          exercice: nom,
          alternative: e.nom,
          ...(zone && { zone }),
          ...(pourquoi === "materiel" && { materiel: m.exercices_utilises[sl.exercice].materiel.filter((x) => !materiel.includes(x)) }),
          detail: `${s.titre} : ${e.nom} à la place de ${nom} (${pourquoi})`,
        });
        return [{ ...structuredClone(sl), exercice: alt, id_moteur_force: e.id_moteur_force, nom: e.nom, remplace: sl.exercice }];
      }
      if (sl.role === "principal") principauxRetires++;
      ad.push({
        code: `${code}_RETIRE` as CodeAdaptation,
        points: sl.role === "principal" ? P.principal : P.assistance,
        seance: s.id,
        exercice: nom,
        ...(zone && { zone }),
        detail: `${s.titre} : ${nom} retiré (${pourquoi}, aucune alternative possible)`,
      });
      return [];
    }),
  }));
  // A2
  seances = seances.filter((s) => {
    if (s.slots.some((sl) => sl.role === "principal")) return true;
    ad.push({ code: "SEANCE_RETIREE", points: P.seance, seance: s.id, detail: `séance ${s.titre} retirée : plus aucun mouvement principal` });
    return false;
  });
  // E5, E4
  if (2 * principauxRetires > principaux) return elimine("E5");
  base.N = utiles.length;
  if (seances.length < 2 || base.N < seances.length - 1) return elimine("E4");
  // A3
  if (base.N === seances.length - 1) {
    const i = m.domaine === "hypertrophie" ? seanceARetirerVol7(seances, base.repli ?? c.niveau) : seanceARetirerA3(seances);
    const [s] = seances.splice(i, 1);
    ad.push({ code: "SEANCE_RETIREE", points: P.seance, seance: s.id, detail: `séance ${s.titre} retirée : un créneau de moins que le modèle` });
    const expo = new Map<string, number>();
    for (const x of seances) for (const sl of x.slots) if (sl.role === "principal" && mouvement(sl.id_moteur_force)) expo.set(mouvement(sl.id_moteur_force)!, (expo.get(mouvement(sl.id_moteur_force)!) ?? 0) + 1);
    const rares = [...expo].filter(([, n]) => n < 2).map(([mv]) => mv);
    if (rares.length) ad.push({ code: "FREQUENCE_REDUITE", points: 0, mouvements: rares, detail: `une seule fois par semaine : ${rares.join(", ")}` });
    if (seances.length < 2) return elimine("E4"); // ACSM 2026 : au moins 2 séances par semaine
  }
  // A4
  let retenus = utiles;
  if (base.N > seances.length) {
    retenus = choisirCreneaux(utiles, seances.length);
    for (const cr of utiles.filter((x) => !retenus.includes(x))) ad.push({ code: "CRENEAU_LIBRE", points: P.libre, jour: cr.jour, detail: `${cr.jour} libre : routine de mobilité possible` });
  }
  // A5 et A6 : la rotation qui coûte le moins de points ; égalité → sans rotation
  let meilleur: { seances: SeanceAdaptee[]; ad: Adaptation[]; pts: number } | null = null;
  for (let k = 0; k < seances.length; k++) {
    const essai = [...seances.slice(k), ...seances.slice(0, k)].map((s, i) => ({ ...structuredClone(s), creneau: retenus[i] }));
    const a6 = essai.flatMap((s) => ajusterAuCreneau(s, essai, m.domaine, base.repli ?? c.niveau, (x) => dureeSeance(x, p)));
    const pts = a6.reduce((t, a) => t + a.points, 0);
    if (!meilleur || pts < meilleur.pts) meilleur = { seances: essai, ad: a6, pts };
  }
  ad.push(...meilleur!.ad);
  return { ...base, elimine: null, seances: meilleur!.seances, note: ad.reduce((t, a) => t + a.points, 0) };
}

/** S3 : tri des candidats (note, puis N = S, puis le moins de slots touchés, puis l'id). */
export function trierCandidats(cs: Candidat[]): Candidat[] {
  return cs
    .filter((x) => x.elimine === null)
    .sort(
      (a, b) =>
        a.note - b.note ||
        Number(b.N === b.modele.selection.seances_par_semaine) - Number(a.N === a.modele.selection.seances_par_semaine) ||
        a.touches - b.touches ||
        a.modele.id.localeCompare(b.modele.id),
    );
}

// Zones du README des modèles : jeton → forme dite (mot entier, accents retirés), possessif et pronom pour les phrases de S4
export const ZONES: Record<string, { motif: RegExp; dit: string; pronom: "le" | "la" }> = {
  genou: { motif: /\bgenoux?\b/, dit: "ton genou", pronom: "le" },
  hanche: { motif: /\bhanches?\b/, dit: "ta hanche", pronom: "la" },
  bas_du_dos: { motif: /\b(bas du dos|lombaires?)\b/, dit: "ton bas du dos", pronom: "le" },
  epaule: { motif: /\bepaules?\b/, dit: "ton épaule", pronom: "la" },
  coude: { motif: /\bcoudes?\b/, dit: "ton coude", pronom: "le" },
  poignet: { motif: /\bpoignets?\b/, dit: "ton poignet", pronom: "le" },
  cheville: { motif: /\bchevilles?\b/, dit: "ta cheville", pronom: "la" },
  nuque: { motif: /\b(nuque|cou)\b/, dit: "ta nuque", pronom: "la" },
};

/** Zone dite (« genou droit », « bas du dos ») → jeton ; null si aucune zone du README n'y figure comme mot entier. */
export function jetonZone(dite: string): string | null {
  const t = dite.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/_/g, " ");
  return Object.keys(ZONES).find((z) => ZONES[z].motif.test(t)) ?? null;
}
