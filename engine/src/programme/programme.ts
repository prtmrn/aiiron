// Programme d'une semaine (docs/architecture.md 4.4 et P8) : semaine type + contraintes → modèle choisi, adapté, séances complètes
// (skill seance-complete). Charges par le moteur force, volume par le moteur volume, protocoles par le chargeur P6. Sans I/O.
import type { Materiel } from "../force/arrondi";
import { chargeLigne } from "../force/charge";
import { corrigerDeload, validerDeload, type Semaine } from "../force/deload";
import { DEPUIS_SOL, echauffementSeance, type Echelle, type PaliersSortie } from "../force/paliers";
import type { Drapeau } from "../force/types";
import { e1rmEffectif, e1rmExercice } from "../force/variantes";
import { schemaExercice } from "../force/schemas";
import { pct } from "../force/rpe";
import { compterVolume } from "../volume/comptage";
import { donneesVolume } from "../volume/donnees";
import { itemsMobilite, resoudreRef, type ItemMobilite, type Protocoles, type Version } from "./protocoles";
import {
  adapter,
  ajusterAuCreneau,
  BASES,
  dureeSeance,
  dureeTravail,
  echelle,
  mouvement,
  trierCandidats,
  typeCharge,
  ZONES,
  type Adaptation,
  type CodeElimination,
  type Contraintes,
  type Jour,
  type LigneModele,
  type Modele,
  type Niveau,
  type SeanceAdaptee,
  type SemaineType,
  type SlotAdapte,
} from "./selection";
import { controleVolume, groupe, plafonnerSeance, type DrapeauVolumeSemaine } from "./volume";

export const VERSION_PROGRAMME = "programme-2"; // stockée avec chaque séance prescrite (P7) ; à changer à chaque changement de règle

export type OptionsProgramme = {
  semaine?: number; // semaine du bloc, 1 = première après un deload ; la semaine qui suit les semaines de charge est le deload
  activation?: boolean; // false : activation retirée (ECH-F3, supprimable)
  materiel?: Materiel; // matériel du moteur force pour l'arrondi des charges (profil)
};

export type LigneProgramme = { series: number; reps: number; rpe: number; charge_kg: number | null; drapeaux: Drapeau[] };
export type PalierProgramme = { exercice: string; charge_kg: number; reps: number; repos_s: number; repos_affiche: string };
export type ItemPreparation =
  | { nature: "mobilite_dynamique"; avant: string; items: ItemMobilite[] }
  | { nature: "activation"; supprimable: true; items: ItemMobilite[] }
  | { nature: "montee_en_charge"; avant: string; regle: "R2" | "M2" | "ECH-H4"; echelle?: Echelle; charge_travail_kg: number | null; paliers: PalierProgramme[] | null };
export type SeanceProgramme = {
  semaine: number;
  deload: boolean;
  jour: Jour;
  lieu: string;
  seance_id: string;
  titre: string;
  type_seance: "force" | "musculation";
  version: Version;
  duree_estimee_min: number;
  duree_creneau_min: number;
  blocs: [
    { type: "echauffement_general"; duree_min: number; items: (ItemMobilite & { duree_affichee?: string })[] },
    { type: "preparation_specifique"; duree_min: number; items: ItemPreparation[] },
    {
      type: "corps";
      duree_min: null;
      items: { exercice: string; nom: string; id_moteur_force: string | null; role: string; remplace?: string; etalonnage: boolean; repos_s: number; repos_affiche: string; lignes: LigneProgramme[] }[];
    },
    { type: "retour_au_calme"; duree_min: number; items: { nature: string; facultatif?: boolean; items: (ItemMobilite & { groupe?: string })[] }[] },
  ];
};
export type SortieProgramme = {
  statut: "ok" | "aucun_modele";
  candidats: { id: string; note: number | null; elimine: CodeElimination | null }[];
  modele: { id: string; version: number; titre: string; statut: string; raison_choix: string } | null;
  explication: string | null; // S4 : une ou deux phrases, sans chiffre
  adaptations: Adaptation[];
  seances: SeanceProgramme[];
  volume: { par_muscle: Record<string, number>; drapeaux: DrapeauVolumeSemaine[] };
  deload_valide: boolean | null; // semaine de deload : validerDeload sans violation
  manque: { e1rm: string[]; materiel: boolean }; // still_to_ask : données de charge des mouvements principaux
  version_moteur: string;
};

export const reposAffiche = (s: number) => (s % 60 === 0 ? `${s / 60} min` : `${s} s`);
const niveauDe = <T>(r: Partial<Record<Niveau, T>> | undefined, ...niveaux: (Niveau | null)[]): T | undefined => niveaux.map((n) => n && r?.[n]).find((x) => x !== undefined) ?? undefined;

/** Lignes de la semaine wk (1 = semaine de départ) : vague de RPE (README, Progression) ou double progression (VOL-8). */
function lignesDeLaSemaine(m: Modele, sl: SlotAdapte, wk: number, niveaux: (Niveau | null)[]): LigneModele[] {
  const pr = m.progression;
  if (!pr.applique_a.includes(sl.role)) return sl.lignes.map((l) => ({ ...l }));
  if (pr.methode === "vague_rpe") {
    const d = pr.semaines!.find((x) => x.semaine === wk) ?? pr.semaines![pr.semaines!.length - 1];
    const plafond = niveauDe(pr.plafond_rpe, ...niveaux) ?? Infinity;
    return sl.lignes.map((l) => ({ series: l.series, reps: Math.max(l.reps + d.delta_reps, pr.plancher_reps ?? 1), rpe: Math.min(l.rpe + d.delta_rpe, plafond) }));
  }
  if (pr.methode === "double_progression") {
    const plafond = niveauDe(pr.rpe!.plafond, ...niveaux)?.[sl.role] ?? Infinity;
    return sl.lignes.map((l) => ({ ...l, rpe: Math.min(l.rpe + pr.rpe!.increment_par_semaine * (wk - 1), plafond) }));
  }
  throw new Error(`${m.id} : méthode de progression inconnue (${pr.methode})`);
}

type Charges = { lignes: LigneProgramme[]; e1rm: number | null };
const cleSlot = (s: SeanceAdaptee, i: number) => `${s.id}#${i}`; // une même entrée du catalogue peut revenir dans plusieurs séances

/** Mouvement d'un slot pour choisir mobilité et étirements : moteur force, sinon schéma R5 du catalogue, sinon schéma de l'exercice remplacé (A1). */
const SCHEMA_VERS_MOUVEMENT: Record<string, string> = { squat: "squat", charniere: "souleve_de_terre", poussee_horizontale: "developpe_couche", poussee_verticale: "developpe_militaire" };
const parSchema = (ex: string | undefined) => (ex ? SCHEMA_VERS_MOUVEMENT[schemaExercice(ex) ?? ""] : undefined);
const mouvementSlot = (sl: SlotAdapte) => mouvement(sl.id_moteur_force) ?? parSchema(sl.exercice) ?? parSchema(sl.remplace) ?? null;

type Etape = { bloc: string; nature: string; duree_min: number | null; si?: Record<string, string[]>; supprimable?: boolean; facultatif?: boolean; ref?: string; items?: ItemMobilite[]; nb_groupes?: number };

/** Séance avec les lignes de la semaine (progression ou deload) et leurs charges. */
const projeter = (s: SeanceAdaptee, ch: Map<string, Charges>): SeanceAdaptee => ({ ...s, slots: s.slots.map((sl, i) => ({ ...sl, lignes: ch.get(cleSlot(s, i))!.lignes })) });

/** Paliers par rang de slot, avec les charges calculées par le moteur force (undefined : slot sans charge). */
function paliersDe(s: SeanceAdaptee, ch: Map<string, Charges>, materiel: Materiel | undefined): (PaliersSortie | undefined)[] {
  const avecCharge = s.slots.map((sl, i) => ({ sl, i, c: ch.get(cleSlot(s, i))! })).filter((x) => x.c.lignes[0].charge_kg !== null);
  // shortcut: les slots sans charge (machines, étalonnage) ne passent pas par echauffementSeance, R5 et M1 les ignorent ; aucun modèle actuel n'en met avant un slot chargé du même schéma
  const sorties = echauffementSeance(
    s.type_seance,
    avecCharge.map(({ sl, c }) => ({
      exercice: sl.exercice,
      chargeTravail: c.lignes[0].charge_kg!,
      e1rm: c.e1rm,
      reps: c.lignes[0].reps,
      rpe: c.lignes[0].rpe,
      materiel: materiel!,
      depuisSol: DEPUIS_SOL.has(sl.id_moteur_force ?? ""),
    })),
  );
  const out: (PaliersSortie | undefined)[] = s.slots.map(() => undefined);
  avecCharge.forEach(({ i }, k) => (out[i] = sorties[k]));
  return out;
}

const dureeAvec = (s: SeanceAdaptee, p: Protocoles, ch: Map<string, Charges>, materiel: Materiel | undefined) =>
  dureeSeance(projeter(s, ch), p, paliersDe(s, ch, materiel).map((x) => x?.dureeS));

/** Programme de la semaine : S0 à S4 de selection-et-adaptation.md, puis assemblage des séances complètes. */
export function programme(sem: SemaineType, c: Contraintes, modeles: Modele[], refs: Record<string, number>, p: Protocoles, o: OptionsProgramme = {}): SortieProgramme {
  const tous = modeles.map((m) => adapter(m, sem, c, p));
  const candidats = tous.map((x) => ({ id: x.modele.id, note: x.elimine ? null : x.note, elimine: x.elimine }));
  const vide = { candidats, modele: null, explication: null, adaptations: [], seances: [], volume: { par_muscle: {}, drapeaux: [] }, deload_valide: null, manque: { e1rm: [], materiel: false }, version_moteur: VERSION_PROGRAMME };
  const choisi = trierCandidats(tous)[0];
  if (!choisi) return { statut: "aucun_modele", ...vide };
  const m = choisi.modele;
  const niveaux: (Niveau | null)[] = [c.niveau, choisi.repli]; // A7 : niveau de l'utilisateur, sinon celui du repli
  const seances = choisi.seances;
  const adaptations = [...choisi.adaptations];
  const drapeauxVolume: DrapeauVolumeSemaine[] = [];

  // Semaine du bloc et deload (README, Deload)
  const planifie = niveauDe(m.deload.planifie_apres_semaines_de_charge, ...niveaux) ?? Infinity;
  const w = Math.max(1, Math.trunc(o.semaine ?? 1));
  const wk = Number.isFinite(planifie) ? ((w - 1) % (planifie + 1)) + 1 : w;
  const deload = wk === planifie + 1;
  const niveauVol = choisi.repli ?? c.niveau;
  if (m.domaine === "hypertrophie") for (const s of seances) drapeauxVolume.push(...plafonnerSeance(s, niveauVol)); // VOL-5

  const charges = new Map<string, Charges>();
  const manqueE1rm: string[] = [];
  let manqueMateriel = false;
  let deloadValide: boolean | null = null;
  const calculer = () => {
    charges.clear();
    manqueE1rm.length = 0;
    manqueMateriel = false;
    const lignes = new Map(seances.flatMap((s) => s.slots.map((sl, i) => [cleSlot(s, i), lignesDeLaSemaine(m, sl, deload ? planifie : wk, niveaux)] as const)));
    if (deload) {
      // R2 à R4 de force-deload : corrigerDeload(dernière semaine de charge, référence = elle-même). Les charges sont recalculées
      // ci-dessous ; shortcut: e1RM et matériel neutres ici, seules les lignes (séries, reps, RPE) sont gardées
      const charge: Semaine = { deload: false, exercices: [...lignes].map(([exercice, l]) => ({ exercice, lignes: l })) };
      const neutre = Object.fromEntries([...lignes.keys()].map((k) => [k, 100]));
      const mat = Object.fromEntries([...lignes.keys()].map((k) => [k, { type: "pile", min_kg: 0, max_kg: 1000, pas_kg: 0.5 } as Materiel]));
      const corrigee = corrigerDeload(charge, charge, neutre, mat).semaine;
      for (const e of corrigee.exercices) lignes.set(e.exercice, e.lignes.map((l) => ({ series: l.series, reps: l.reps, rpe: l.rpe! })));
      deloadValide = validerDeload({ deload: true, exercices: corrigee.exercices.map((e) => ({ ...e, lignes: e.lignes.map(({ charge: _, ...l }) => l) })) }, charge, {}).violations.length === 0;
    }
    for (const s of seances)
      s.slots.forEach((sl, i) => {
        const ls = lignes.get(cleSlot(s, i))!;
        const e1rm = sl.id_moteur_force ? e1rmExercice(sl.id_moteur_force, refs).e1rm : null;
        if (sl.id_moteur_force && e1rm === null && sl.role === "principal") {
          const q = BASES.includes(sl.id_moteur_force) ? sl.id_moteur_force : (mouvement(sl.id_moteur_force) ?? sl.id_moteur_force);
          if (!manqueE1rm.includes(q)) manqueE1rm.push(q);
        }
        if (e1rm !== null && !o.materiel) manqueMateriel = true;
        const eff = e1rm !== null && o.materiel ? e1rmEffectif(e1rm, sl.remise_contexte) : null;
        charges.set(cleSlot(s, i), {
          e1rm: eff,
          lignes: ls.map((l) => {
            const r = eff !== null ? chargeLigne(eff, o.materiel!, l, deload ? "deload" : "normale") : null;
            return { ...l, charge_kg: r?.charge ?? null, drapeaux: r?.drapeaux ?? [] };
          }),
        });
      });
  };

  // A6 refait une fois avec les paliers réels (selection-et-adaptation.md, Limites)
  const dureeReelle = (s: SeanceAdaptee) => {
    calculer();
    return dureeAvec(s, p, charges, o.materiel);
  };
  for (const s of seances)
    for (const a of ajusterAuCreneau(s, seances, m.domaine, niveauVol, dureeReelle)) adaptations.push({ ...a, points: 0, detail: `${a.detail} (avec les charges réelles)` });
  calculer();

  const sortie: SeanceProgramme[] = seances.map((s) => assembler(s, p, charges, o, w, deload));
  const v = compterVolume(seances.flatMap((s) => s.slots.map((sl, i) => ({ exercice: sl.exercice, series: charges.get(cleSlot(s, i))!.lignes.reduce((a, l) => a + l.series, 0) }))), donneesVolume);
  drapeauxVolume.push(...controleVolume(seances.map((s) => ({ ...s, slots: s.slots.map((sl, i) => ({ ...sl, lignes: charges.get(cleSlot(s, i))!.lignes })) })), niveauVol, m.domaine, deload));
  return {
    statut: "ok",
    candidats,
    modele: { id: m.id, version: m.version, titre: m.titre, statut: m.statut, raison_choix: m.raison_choix },
    explication: expliquer(m, adaptations),
    adaptations,
    seances: sortie,
    volume: { par_muscle: v.volume, drapeaux: drapeauxVolume },
    deload_valide: deloadValide,
    manque: { e1rm: manqueE1rm, materiel: manqueMateriel },
    version_moteur: VERSION_PROGRAMME,
  };
}

/** Séance complète : quatre blocs du skill seance-complete. */
function assembler(s: SeanceAdaptee, p: Protocoles, ch: Map<string, Charges>, o: OptionsProgramme, w: number, deload: boolean): SeanceProgramme {
  const pal = paliersDe(s, ch, o.materiel);
  const v = s.version;
  const ech = resoudreRef(p, `${s.echauffement.ref.split("#")[0]}#versions.${v}.etapes`) as Etape[];
  const rac = resoudreRef(p, `${s.retour_au_calme.ref.split("#")[0]}#versions.${v}.etapes`) as Etape[];
  const racMin = resoudreRef(p, `${s.retour_au_calme.ref.split("#")[0]}#versions.${v}.duree_min`) as number; // durée de la fiche, facultatifs non comptés
  const principaux = s.slots.filter((sl) => sl.role === "principal");
  // premier principal qui a un mouvement ; aucun : pas de liste de mobilité par mouvement (aucun modèle actuel n'en arrive là)
  const mv = principaux.map(mouvementSlot).find((x) => x !== null) ?? null;
  const region = s.mobilite.ref.split("#")[1]?.split(".")[1]; // musculation : mobilite-musculation#avant.<region>
  const garde = (e: Etape) =>
    (!e.si?.mouvement || (mv !== null && e.si.mouvement.includes(mv))) && (!e.si?.region || (region !== undefined && e.si.region.includes(region))) && !(e.supprimable && o.activation === false);

  const general = ech.filter((e) => e.bloc === "echauffement_general" && garde(e));
  const prepa: ItemPreparation[] = [];
  const mobilite = (ref: string, avant: string) => prepa.push({ nature: "mobilite_dynamique", avant, items: itemsMobilite(p, resoudreRef(p, ref)) });
  for (const e of ech.filter((x) => x.bloc === "preparation_specifique" && garde(x))) {
    if (e.nature === "mobilite_dynamique" && (s.type_seance !== "force" || mv !== null)) mobilite(s.type_seance === "force" ? `${e.ref}.${mv}` : `${e.ref}.${region}`, s.slots[0].exercice);
    if (e.nature === "activation") prepa.push({ nature: "activation", supprimable: true, items: e.items! });
  }
  s.slots.forEach((sl, i) => {
    // ECH-F5 : deuxième mouvement principal et suivants, liste avant-courte de leur mouvement juste avant leurs paliers
    if (s.type_seance === "force" && sl.role === "principal" && sl !== principaux[0] && mouvementSlot(sl)) mobilite(`${s.mobilite.ref.split("#")[0]}#avant-courte.${mouvementSlot(sl)}`, sl.exercice);
    const x = pal[i];
    const charge = ch.get(cleSlot(s, i))!.lignes[0].charge_kg;
    if (x && x.items.length) prepa.push({ nature: "montee_en_charge", avant: sl.exercice, regle: x.regle, ...(x.echelle && { echelle: x.echelle }), charge_travail_kg: charge, paliers: x.items.map((it) => ({ exercice: it.exercice, charge_kg: it.charge_kg, reps: it.reps, repos_s: it.repos_s, repos_affiche: reposAffiche(it.repos_s) })) });
    // A7 : sans e1RM, séance d'étalonnage, échelle « Lourd » (paliers sans charge, calculés quand la charge sera connue)
    if (!x && sl.role === "principal" && sl.id_moteur_force) prepa.push({ nature: "montee_en_charge", avant: sl.exercice, regle: "R2", echelle: "lourd", charge_travail_kg: null, paliers: null });
    // Sans id moteur (haltères, élastique) : montée en charge au ressenti, jamais de kilos ; échelle comme la convention de durée (README, VOL-12)
    const r = !sl.id_moteur_force && sl.role === "principal" && typeCharge(sl.exercice) !== "poids_du_corps" ? auRessenti(s, i) : null;
    if (r) prepa.push({ nature: "montee_en_charge", avant: sl.exercice, ...r, charge_travail_kg: null, paliers: null });
  });

  const total = dureeAvec(s, p, ch, o.materiel);
  const minutes = (es: Etape[]) => es.reduce((a, e) => a + (e.duree_min ?? 0), 0);
  const travail = projeter(s, ch).slots.reduce((a, sl) => a + dureeTravail(sl), 0);
  return {
    semaine: w,
    deload,
    jour: s.creneau!.jour,
    lieu: s.creneau!.lieu,
    seance_id: s.id,
    titre: s.titre,
    type_seance: s.type_seance,
    version: v,
    duree_estimee_min: Math.ceil(total / 60),
    duree_creneau_min: s.creneau!.duree_min,
    blocs: [
      { type: "echauffement_general", duree_min: minutes(general), items: general.flatMap((e) => e.items!).map((it) => ({ ...it, ...(it.duree_s && { duree_affichee: reposAffiche(it.duree_s) }) })) },
      { type: "preparation_specifique", duree_min: Math.ceil((total - 60 * (minutes(general) + racMin) - travail) / 60), items: prepa },
      {
        type: "corps",
        duree_min: null,
        items: s.slots.map((sl, i) => ({
          exercice: sl.exercice,
          nom: sl.nom,
          id_moteur_force: sl.id_moteur_force,
          role: sl.role,
          ...(sl.remplace && { remplace: sl.remplace }),
          etalonnage: ch.get(cleSlot(s, i))!.lignes[0].charge_kg === null, // force-e1rm R8 : charge au ressenti, sans chiffre
          repos_s: sl.repos_s,
          repos_affiche: reposAffiche(sl.repos_s),
          lignes: ch.get(cleSlot(s, i))!.lignes,
        })),
      },
      { type: "retour_au_calme", duree_min: racMin, items: retourAuCalme(s, rac, p, ch) },
    ],
  };
}

/** Règle de montée en charge d'un slot sans e1RM : force, échelle « Lourd » au moins ; musculation, R2 si I ≥ 0,80, sinon M2 au premier slot du groupe. */
function auRessenti(s: SeanceAdaptee, i: number): { regle: "R2" | "M2"; echelle?: Echelle } | null {
  const sl = s.slots[i];
  const I = pct(sl.lignes[0].reps, sl.lignes[0].rpe) ?? 0;
  if (s.type_seance === "force") return { regle: "R2", echelle: I < 0.8 ? "lourd" : echelle(I) };
  if (I >= 0.8) return { regle: "R2", echelle: echelle(I) };
  const g = groupe(sl.exercice);
  return g !== null && s.slots.slice(0, i).some((x) => groupe(x.exercice) === g) ? null : { regle: "M2" };
}

// retour-au-calme-musculation : « dos » de la fiche = dorsaux et haut_du_dos du mapping (la fiche n'est pas encore alignée sur le mapping)
const ALIAS_ETIREMENT: Record<string, string> = { dorsaux: "dos", haut_du_dos: "dos" };

/** RAC-F2/F3 (force : listes par mouvement, fusionnées en alternant) ; RAC-M2 (musculation : groupes classés par séries). */
function retourAuCalme(s: SeanceAdaptee, etapes: Etape[], p: Protocoles, ch: Map<string, Charges>): SeanceProgramme["blocs"][3]["items"] {
  const proto = resoudreRef(p, s.retour_au_calme.ref.split("#")[0]) as { groupes_par_mouvement?: Record<string, string[]>; muscle_vers_groupe_etirement?: Record<string, string> };
  const catalogue = resoudreRef(p, "etirements-regles#catalogue_statique") as Record<string, ItemMobilite>;
  const dosage = resoudreRef(p, "etirements-regles#dosage.apres_confort") as { series: number; duree_s: number };
  let groupes: string[];
  if (proto.groupes_par_mouvement) {
    const listes = [...new Set(s.slots.filter((sl) => sl.role === "principal").map(mouvementSlot))].flatMap((mv) => (mv && proto.groupes_par_mouvement![mv] ? [proto.groupes_par_mouvement![mv]] : []));
    groupes = [...new Set(Array.from({ length: Math.max(0, ...listes.map((l) => l.length)) }, (_, i) => listes.flatMap((l) => (l[i] ? [l[i]] : []))).flat())];
  } else {
    const v = compterVolume(s.slots.map((sl, i) => ({ exercice: sl.exercice, series: ch.get(cleSlot(s, i))!.lignes.reduce((a, l) => a + l.series, 0) })), donneesVolume).volume;
    const vers = proto.muscle_vers_groupe_etirement!;
    groupes = [...new Set(Object.entries(v).sort((a, b) => b[1] - a[1]).map(([mu]) => vers[mu] ?? vers[ALIAS_ETIREMENT[mu]]).filter((g) => g !== undefined))];
  }
  return etapes.map((e) =>
    e.nature === "etirements_statiques"
      ? { nature: e.nature, items: groupes.slice(0, e.nb_groupes).map((g) => ({ groupe: g, ...catalogue[g], series: dosage.series, duree_s: dosage.duree_s })) }
      : { nature: e.nature, ...(e.facultatif && { facultatif: true }), items: e.items ?? [] },
  );
}

// S4 : priorité des adaptations dites à l'utilisateur (un retrait pour restriction passe avant un remplacement, cas T-M7) ; REPLI_NIVEAU et CRENEAU_TROP_COURT, absents de la liste de la fiche, viennent en dernier
const PRIORITE = ["RESTRICTION_RETIRE", "RESTRICTION_REMPLACE", "SEANCE_RETIREE", "CRENEAU_INSUFFISANT", "REMPLACE_MATERIEL", "SEANCE_RACCOURCIE", "SEANCE_PLAFONNEE", "CRENEAU_LIBRE", "CRENEAU_TROP_COURT", "REPLI_NIVEAU"];
const NOMS_JOURS: Record<Jour, string> = { lun: "lundi", mar: "mardi", mer: "mercredi", jeu: "jeudi", ven: "vendredi", sam: "samedi", dim: "dimanche" };
const NOMS_MATERIEL: Record<string, string> = { barre_traction: "barre de traction", banc_inclinable: "banc inclinable", banc_lombaires: "banc à lombaires", halteres: "haltères", elastique: "élastique" };
const liste = (xs: string[]) => (xs.length < 2 ? (xs[0] ?? "") : `${xs.slice(0, -1).join(", ")} et ${xs[xs.length - 1]}`);
const minuscule = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
// shortcut: article deviné sur le premier mot des noms des modèles actuels (pluriel en -s, voyelle, féminins listés) ; à remplacer par un champ article si un nom le met en défaut
const FEMININS = new Set(["presse", "montée", "traction"]);
const avecArticle = (nom: string) => {
  const t = nom.split(" ")[0].toLowerCase();
  if (t.endsWith("s")) return `les ${nom}`;
  if (/^[aeiouyéèêh]/.test(t) && t !== "hack") return `l'${nom}`;
  return `${FEMININS.has(t) ? "la" : "le"} ${nom}`;
};

/** S4 : raison_choix du modèle + au plus une phrase pour l'adaptation la plus importante. Aucun chiffre. */
export function expliquer(m: Modele, ad: Adaptation[]): string {
  const code = PRIORITE.find((c) => ad.some((a) => a.code === c));
  if (!code) return m.raison_choix;
  const de = ad.filter((a) => a.code === code);
  const a = de[0];
  const jours = liste([...new Set(de.flatMap((x) => (x.jour ? [NOMS_JOURS[x.jour]] : [])))]);
  const zone = a.zone ? ZONES[a.zone] : undefined;
  const phrases: Record<string, () => string> = {
    RESTRICTION_REMPLACE: () =>
      `${zone ? `Comme ${zone.dit} te gêne` : "Comme ce mouvement te gêne"}, j'ai mis ${minuscule(a.alternative!)} à la place de ${minuscule(a.exercice!)} ; si ça tire ou fait mal, tu arrêtes et tu en parles à un professionnel de santé.`,
    RESTRICTION_RETIRE: () => {
      const retires = [...new Set(de.filter((x) => x.zone === a.zone).map((x) => minuscule(x.exercice!)))];
      // Plusieurs variantes d'une même famille (« développé couché », « développé militaire ») : « les développés ».
      const tete = retires[0].split(" ")[0];
      const noms = retires.length > 1 && retires.every((n) => n.split(" ")[0] === tete) ? `les ${tete}s` : liste(retires.map(avecArticle));
      return zone
        ? `Tant que ${zone.dit} te gêne, j'ai retiré ${noms} ; si ça persiste, montre-${zone.pronom} à un professionnel de santé.`
        : `Tant que ce mouvement te gêne, j'ai retiré ${noms} ; si ça persiste, parles-en à un professionnel de santé.`;
    },
    SEANCE_RETIREE: () => `Avec une séance de moins que le modèle, j'ai retiré la séance ${minuscule(m.seances.find((s) => s.id === a.seance)!.titre)} et gardé tes mouvements principaux sur les autres jours.`,
    CRENEAU_INSUFFISANT: () => `Le ${jours}, même raccourcie, la séance déborde un peu : si tu peux, garde-toi quelques minutes de plus.`,
    REMPLACE_MATERIEL: () => `Sans ${liste(a.materiel!.map((x) => NOMS_MATERIEL[x] ?? x))}, tu feras ${minuscule(a.alternative!)} à la place de ${minuscule(a.exercice!)}.`,
    SEANCE_RACCOURCIE: () => `Le ${jours}, je raccourcis l'échauffement et l'assistance pour tenir dans ton créneau, la montée en charge reste complète.`,
    SEANCE_PLAFONNEE: () => `Le ${jours}, je resserre un peu la séance pour qu'elle garde une durée raisonnable, la montée en charge reste complète.`,
    CRENEAU_LIBRE: () => (de.length > 1 ? `Tes ${jours} restent libres : une courte routine de mobilité suffit si tu as envie de bouger.` : `Ton ${jours} reste libre : une courte routine de mobilité suffit si tu as envie de bouger.`),
    CRENEAU_TROP_COURT: () => `Le ${jours} est trop court pour une séance de force complète, je te propose plutôt de la mobilité.`,
    REPLI_NIVEAU: () => "Ce modèle vise un niveau proche du tien, j'ai réglé la progression pour toi.",
  };
  return `${m.raison_choix} ${phrases[code]()}`;
}
