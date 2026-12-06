// Volume par muscle d'une semaine de modèle : knowledge/hypertrophie/volume-cibles.md (VOL-2 à VOL-5, VOL-7 étape 2, VOL-11).
import { compterVolume } from "../volume/comptage";
import { donneesVolume } from "../volume/donnees";
import { resoudreExercice } from "../volume/resolution";

export type NiveauVol = "debutant" | "intermediaire" | "avance";
type SlotVol = { exercice: string; role: "principal" | "assistance"; lignes: { series: number }[] };
type SeanceVol = { id: string; slots: SlotVol[] };

// VOL-2 : classes de muscles (les autres muscles comptés sont « suivis »)
export const PRIORITAIRES = ["quadriceps", "fessiers", "ischio_jambiers", "pectoraux", "dorsaux", "haut_du_dos", "deltoides_lateraux", "triceps", "biceps"];
// VOL-3 (séries fractionnaires par semaine) et VOL-5 (plafond par séance)
export const BORNES: Record<NiveauVol, { min: number; zone: [number, number]; max: number; seance: number }> = {
  debutant: { min: 4, zone: [6, 10], max: 12, seance: 8 },
  intermediaire: { min: 6, zone: [10, 16], max: 20, seance: 10 },
  avance: { min: 8, zone: [12, 20], max: 24, seance: 10 },
};
const LOMBAIRES_MAX = 10; // VOL-2 : quel que soit le niveau
// VOL-4 : au moins 1,5 série fractionnaire dans au moins 2 séances
const FREQ_SERIES = 1.5;
const FREQ_SEANCES = 2;
const COMPTES = donneesVolume.mapping.muscles.filter((m) => m.compte_volume).map((m) => m.id);

export const seriesSlot = (s: { lignes: { series: number }[] }) => s.lignes.reduce((a, l) => a + l.series, 0);
export const groupe = (exercice: string) => resoudreExercice(exercice, donneesVolume).groupe;
const maxMuscle = (m: string, n: NiveauVol) => (m === "lombaires" ? Math.min(LOMBAIRES_MAX, BORNES[n].max) : BORNES[n].max);

/** Volume (muscles comptés) ; delta : séries ajoutées à un slot pour simuler un retrait. */
export function volume(seances: SeanceVol[], delta?: { slot: SlotVol; n: number }): Record<string, number> {
  const lignes = seances.flatMap((s) => s.slots.map((sl) => ({ exercice: sl.exercice, series: seriesSlot(sl) + (delta?.slot === sl ? delta.n : 0) })));
  return compterVolume(lignes, donneesVolume).volume;
}

export type DrapeauVolumeSemaine = {
  code: "VOLUME_SOUS_MINIMUM" | "VOLUME_SOUS_ZONE" | "VOLUME_EXCESSIF" | "FREQUENCE_INSUFFISANTE" | "VOLUME_SEANCE_ELEVE" | "VOLUME_SOUS_CIBLE";
  muscle: string;
  seance?: string;
};

/**
 * VOL-3 à VOL-5 en hypertrophie. Force (selection-et-adaptation.md S5, point 2) : bornes non imposées, drapeau informatif
 * VOLUME_SOUS_CIBLE sous la zone, jamais de série ajoutée. Deload (S5, point 3) : exempté des bornes basses.
 */
export function controleVolume(seances: SeanceVol[], niveau: NiveauVol, domaine: "force" | "hypertrophie", deload = false): DrapeauVolumeSemaine[] {
  const b = BORNES[niveau];
  const v = volume(seances);
  const out: DrapeauVolumeSemaine[] = [];
  for (const muscle of COMPTES) {
    const n = v[muscle] ?? 0;
    if (n > maxMuscle(muscle, niveau)) out.push({ code: "VOLUME_EXCESSIF", muscle });
    if (!PRIORITAIRES.includes(muscle) || deload) continue;
    if (domaine === "force") {
      if (n < b.zone[0]) out.push({ code: "VOLUME_SOUS_CIBLE", muscle });
      continue;
    }
    if (n < b.min) out.push({ code: "VOLUME_SOUS_MINIMUM", muscle });
    else if (n < b.zone[0]) out.push({ code: "VOLUME_SOUS_ZONE", muscle });
    if (seances.filter((s) => (volume([s])[muscle] ?? 0) >= FREQ_SERIES).length < FREQ_SEANCES) out.push({ code: "FREQUENCE_INSUFFISANTE", muscle });
  }
  if (domaine === "hypertrophie")
    for (const s of seances)
      for (const [muscle, n] of Object.entries(volume([s]))) if (n > b.seance) out.push({ code: "VOLUME_SEANCE_ELEVE", muscle, seance: s.id });
  return out;
}

/** Retire une série au slot : dernière ligne d'abord ; une ligne vidée disparaît, sauf la première (top set). */
export function retirerSerie(sl: { lignes: { series: number }[] }): void {
  const l = sl.lignes[sl.lignes.length - 1];
  if (l.series > 1 || sl.lignes.length === 1) l.series--;
  else sl.lignes.pop();
}

/**
 * VOL-5, correction : au-dessus du plafond par séance, séries retirées au dernier slot dont le muscle est principal, jusqu'à 1 série
 * par slot. Les séries retirées ne sont pas reportées sur une autre séance (S5, point 4 : rien n'est ajouté que l'expert n'a pas écrit).
 */
export function plafonnerSeance(s: SeanceVol, niveau: NiveauVol): DrapeauVolumeSemaine[] {
  const out: DrapeauVolumeSemaine[] = [];
  for (;;) {
    const v = volume([s]);
    const muscle = Object.keys(v).find((m) => v[m] > BORNES[niveau].seance);
    if (!muscle) return out;
    const sl = [...s.slots].reverse().find((x) => seriesSlot(x) > 1 && resoudreExercice(x.exercice, donneesVolume).principaux.includes(muscle));
    if (!sl) return out;
    if (!out.some((d) => d.muscle === muscle)) out.push({ code: "VOLUME_SEANCE_ELEVE", muscle, seance: s.id });
    retirerSerie(sl);
  }
}

/** VOL-7, étape 2 : séance dont le retrait laisse le moins de prioritaires sous leur minimum, puis sous leur zone ; égalité : la dernière. */
export function seanceARetirerVol7(seances: SeanceVol[], niveau: NiveauVol): number {
  const b = BORNES[niveau];
  let meilleur = -1;
  let cle: [number, number] = [Infinity, Infinity];
  seances.forEach((_, i) => {
    const v = volume(seances.filter((__, j) => j !== i));
    const c: [number, number] = [PRIORITAIRES.filter((m) => (v[m] ?? 0) < b.min).length, PRIORITAIRES.filter((m) => (v[m] ?? 0) < b.zone[0]).length];
    if (c[0] < cle[0] || (c[0] === cle[0] && c[1] <= cle[1])) [meilleur, cle] = [i, c];
  });
  return meilleur;
}

/**
 * VOL-11 : prochain slot de la séance à perdre une série (l'appelant la retire, puis demande le suivant ; recompte à chaque fois).
 * Jamais sous 2 séries par slot. Étape 1 : plus gros excédent d'abord ; étapes 2 à 5 : du dernier slot au premier, une série par slot et par tour.
 */
export function* ordreRetraitVol11(seance: SeanceVol, semaine: SeanceVol[], niveau: NiveauVol): Generator<SlotVol> {
  const b = BORNES[niveau];
  const borneHaute = (m: string) => (PRIORITAIRES.includes(m) ? b.zone[1] : maxMuscle(m, niveau));
  const retirable = (sl: SlotVol) => seriesSlot(sl) > 2;
  for (;;) {
    const v = volume(semaine);
    const candidats = seance.slots.filter((sl) => retirable(sl) && groupe(sl.exercice) !== null && v[groupe(sl.exercice)!] > borneHaute(groupe(sl.exercice)!));
    if (!candidats.length) break;
    const exces = (sl: SlotVol) => v[groupe(sl.exercice)!] - borneHaute(groupe(sl.exercice)!);
    yield candidats.reduce((a, x) => (exces(x) >= exces(a) ? x : a)); // à excédent égal : le plus tard dans la séance
  }
  const apres = (sl: SlotVol) => volume(semaine, { slot: sl, n: -1 });
  const etapes: ((sl: SlotVol) => boolean)[] = [
    (sl) => sl.role === "assistance" && !PRIORITAIRES.includes(groupe(sl.exercice) ?? ""),
    (sl) => sl.role === "assistance" && PRIORITAIRES.includes(groupe(sl.exercice) ?? "") && (apres(sl)[groupe(sl.exercice)!] ?? 0) >= b.zone[0],
    (sl) => {
      if (sl.role !== "assistance") return false;
      const [av, ap] = [volume(semaine), apres(sl)];
      return PRIORITAIRES.every((m) => (ap[m] ?? 0) === (av[m] ?? 0) || (ap[m] ?? 0) >= b.min);
    },
    (sl) => sl.role === "principal",
  ];
  for (const eligible of etapes)
    for (let tour = true; tour; ) {
      tour = false;
      for (let i = seance.slots.length - 1; i >= 0; i--) {
        const sl = seance.slots[i];
        if (retirable(sl) && eligible(sl)) {
          tour = true;
          yield sl;
        }
      }
    }
}

export type BilanBloc = {
  taux_realise: number; // part des séances prévues du bloc qui ont été faites (0 à 1)
  deload_fatigue: boolean; // deload déclenché par la fatigue ou la régression (force/deload.md R1), pas planifié
  priorites?: string[]; // muscles que l'utilisateur veut prioriser
};
const TAUX_MIN = 0.8; // VOL-9
const MUSCLES_MAX = 2; // VOL-9
const ORDRE_MAPPING = donneesVolume.mapping.muscles.map((m) => m.id);

/**
 * VOL-9 : +1 série par semaine sur au plus 2 muscles prioritaires au bloc suivant (modifie les séances). Slot d'assistance du groupe qui a le moins
 * de séries (égalité : le plus tôt) ; jamais au-delà de la zone haute ni de VOL-5. Plafond de 75 min (README, règle 8) : un slot dont la séance ne
 * tiendrait plus (tient = faux) est sauté, puis le slot suivant du muscle, puis le muscle suivant (proposition d'expert-hypertrophie, T-VOL-9).
 */
export function progressionBloc(semaine: SeanceVol[], niveau: NiveauVol, bilan: BilanBloc, tient: (s: SeanceVol) => boolean): { muscle: string; seance: string; exercice: string }[] {
  if (bilan.taux_realise < TAUX_MIN || bilan.deload_fatigue) return []; // FATIGUE_PERSISTANTE_APRES_DELOAD (retour à la zone basse) : hors de cette fonction
  const b = BORNES[niveau];
  const borneHaute = (m: string) => (PRIORITAIRES.includes(m) ? b.zone[1] : maxMuscle(m, niveau));
  const v = volume(semaine);
  const muscles = (bilan.priorites?.length ? bilan.priorites.filter((m) => PRIORITAIRES.includes(m)) : [...PRIORITAIRES].sort((x, y) => (v[x] ?? 0) - (v[y] ?? 0) || ORDRE_MAPPING.indexOf(x) - ORDRE_MAPPING.indexOf(y))).filter(
    (m) => (v[m] ?? 0) < b.zone[1],
  );
  const out: { muscle: string; seance: string; exercice: string }[] = [];
  for (const muscle of muscles) {
    if (out.length === MUSCLES_MAX) break;
    const slots = semaine.flatMap((s) => s.slots.filter((sl) => sl.role === "assistance" && groupe(sl.exercice) === muscle).map((sl) => ({ s, sl })));
    slots.sort((x, y) => seriesSlot(x.sl) - seriesSlot(y.sl)); // tri stable : à égalité, le plus tôt dans la semaine
    for (const { s, sl } of slots) {
      const [avant, avantSeance] = [volume(semaine), volume([s])];
      sl.lignes[sl.lignes.length - 1].series++;
      const [apres, apresSeance] = [volume(semaine), volume([s])];
      const depasse = Object.keys(apres).some((m) => (apres[m] > (avant[m] ?? 0) && apres[m] > borneHaute(m)) || (apresSeance[m] > (avantSeance[m] ?? 0) && apresSeance[m] > b.seance));
      if (!depasse && tient(s)) {
        out.push({ muscle, seance: s.id, exercice: sl.exercice });
        break;
      }
      sl.lignes[sl.lignes.length - 1].series--;
    }
  }
  return out;
}
