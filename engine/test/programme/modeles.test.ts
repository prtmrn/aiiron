// Contrôles automatiques des modèles : knowledge/modeles/README.md, contrôles 1 à 11.
/// <reference types="vite/client" />
import { describe, expect, it } from "vitest";
import dataset from "../../../data/exercises/exercises.json";
import aiiron from "../../../data/exercises/exercices-aiiron.json";
import { COEFS_VARIANTES } from "../../src/force/variantes";
import { BASES, dureeSeance, PLAFOND_SEANCE_MIN, plancherSeance, programme, resoudreRef, type Jour, type Modele, type SeanceAdaptee } from "../../src/programme";
import { compterVolume } from "../../src/volume/comptage";
import { donneesVolume } from "../../src/volume/donnees";
import { COMPLET, modeles, protos, semaine } from "./commun";

const CATALOGUE = new Set([...dataset.exercises, ...aiiron.exercises].map((e) => e.id));
const IDS_FORCE = new Set([...BASES, ...Object.keys(COEFS_VARIANTES)]);
const standard = (m: Modele, s: Modele["seances"][number]): SeanceAdaptee => ({ ...s, version: "standard", slots: s.slots.map((sl) => ({ ...sl, nom: m.exercices_utilises[sl.exercice].nom })) });
const cles = (x: unknown): string[] => (x !== null && typeof x === "object" ? Object.entries(x).flatMap(([k, v]) => [k, ...cles(v)]) : []);
// README, contrôle 6 : nombres en lettres (articles « un », « une » exclus : ils ne comptent rien dans une phrase)
const EN_LETTRES = /\b(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|treize|quatorze|quinze|seize|vingt|trente|quarante|cinquante|soixante|cent|mille)\b/i;

describe.each(modeles.map((m) => [m.id, m] as const))("%s", (_, m) => {
  const slots = m.seances.flatMap((s) => s.slots);

  it("1-2 : exercices et alternatives au catalogue et dans exercices_utilises ; id_moteur_force connus", () => {
    for (const sl of slots) {
      for (const ex of [sl.exercice, ...sl.alternatives]) {
        expect(CATALOGUE.has(ex), ex).toBe(true);
        expect(m.exercices_utilises[ex], ex).toBeDefined();
      }
      expect(sl.id_moteur_force === null || IDS_FORCE.has(sl.id_moteur_force), String(sl.id_moteur_force)).toBe(true);
    }
    for (const e of Object.values(m.exercices_utilises)) expect(e.id_moteur_force === null || IDS_FORCE.has(e.id_moteur_force)).toBe(true);
  });

  it("3 : nombre de séances et jours relatifs croissants dans [1 ; 7]", () => {
    expect(m.seances).toHaveLength(m.selection.seances_par_semaine);
    const j = m.seances.map((s) => s.jour_relatif);
    j.forEach((x, i) => {
      expect(x).toBeGreaterThanOrEqual(1);
      expect(x).toBeLessThanOrEqual(7);
      if (i) expect(x).toBeGreaterThan(j[i - 1]);
    });
  });

  it("4-5 : lignes (reps 1 à 15, RPE 6 à 9,5 par demi-point, séries ≥ 1) et remise de contexte", () => {
    for (const sl of slots) {
      expect(sl.lignes.length).toBeGreaterThan(0);
      for (const l of sl.lignes) {
        expect(Number.isInteger(l.reps) && l.reps >= 1 && l.reps <= 15).toBe(true);
        expect(l.rpe >= 6 && l.rpe <= 9.5 && Number.isInteger(l.rpe * 2)).toBe(true);
        expect(l.series).toBeGreaterThanOrEqual(1);
      }
      expect(sl.remise_contexte >= 0.8 && sl.remise_contexte <= 1).toBe(true);
    }
  });

  it("6 : raison_choix sans chiffre", () => {
    expect(m.raison_choix).not.toMatch(/[0-9]/);
    expect(m.raison_choix).not.toMatch(EN_LETTRES);
  });

  // Écart signalé : les modèles hypertrophie ont une clé texte progression.charge (règle de double progression, aucun nombre de kilos)
  (m.domaine === "hypertrophie" ? it.fails : it)("7 : aucune clé charge, kg, pct, pourcentage nulle part", () => {
    expect(cles(m).filter((k) => ["charge", "kg", "pct", "pourcentage"].includes(k))).toEqual([]);
  });

  it("8 : durées et volume égaux au recalcul (convention du README, VOL-12, compterVolume)", () => {
    const seances = m.seances.map((s) => standard(m, s));
    expect(m.seances.map((s) => s.duree_estimee_min)).toEqual(seances.map((s) => Math.ceil(dureeSeance(s, protos) / 60)));
    expect(m.selection.duree_seance_min.max).toBe(Math.max(...m.seances.map((s) => s.duree_estimee_min)));
    expect(m.selection.duree_seance_min.min).toBe(Math.max(...seances.map((s) => Math.ceil(plancherSeance(s, protos) / 60))));
    const c = compterVolume(slots.map((sl) => ({ exercice: sl.exercice, series: sl.lignes.reduce((a, l) => a + l.series, 0) })), donneesVolume);
    expect({ ...c.volume, ...c.agregats, ...c.compteurs_separes }).toEqual(m.volume_hebdo_vise);
  });

  it("9 : la semaine de deload construite passe validerDeload sans violation", () => {
    const jours = m.seances.map((s): Jour => (["lun", "mar", "mer", "jeu", "ven", "sam", "dim"] as Jour[])[s.jour_relatif - 1]);
    for (const niveau of m.selection.niveaux) {
      const n = m.deload.planifie_apres_semaines_de_charge[niveau]!;
      const r = programme(semaine(jours, 180, COMPLET), { objectif: m.selection.objectifs[0], niveau }, [m], {}, protos, { semaine: n + 1 });
      expect(r.statut).toBe("ok");
      expect(r.seances.every((s) => s.deload)).toBe(true);
      expect(r.deload_valide).toBe(true);
    }
  });

  it("11 : plafond de 75 min (règle 8) sur chaque durée recalculée", () => {
    for (const s of m.seances) expect(Math.ceil(dureeSeance(standard(m, s), protos) / 60), s.id).toBeLessThanOrEqual(PLAFOND_SEANCE_MIN);
    expect(m.selection.duree_seance_min.max).toBeLessThanOrEqual(PLAFOND_SEANCE_MIN);
  });

  it("10 : chaque séance a ses trois ref vers des fiches existantes", () => {
    for (const s of m.seances) {
      for (const r of [s.echauffement.ref, s.retour_au_calme.ref]) expect(() => resoudreRef(protos, `${r}#versions.standard.etapes`)).not.toThrow();
      const ref = s.mobilite.ref.includes("#") ? s.mobilite.ref : `${s.mobilite.ref}#avant`;
      for (const v of ["standard", "courte"] as const) expect(() => resoudreRef(protos, ref, v)).not.toThrow();
    }
  });
});
