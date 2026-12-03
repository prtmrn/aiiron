// Cas T-VOL-1 à T-VOL-10 de knowledge/hypertrophie/volume-cibles.md. Les chiffres de la fiche datent en partie du mapping v3 :
// un cas qui diverge sur le mapping v4 passe en it.fails avec la note de l'écart.
import { describe, expect, it } from "vitest";
import {
  controleVolume,
  dureeSeance,
  ordreRetraitVol11,
  plafonnerSeance,
  plancherSeance,
  retirerSerie,
  seanceARetirerVol7,
  seriesSlot,
  volume,
  type SeanceAdaptee,
} from "../../src/programme";
import { modele, protos } from "./commun";

const H3 = "hypertrophie-3j-full-body-debutant";
const H4 = "hypertrophie-4j-haut-bas-intermediaire";
const H5 = "hypertrophie-5j-haut-bas-poussee-tirage";
const seances = (id: string) => structuredClone(modele(id).seances) as unknown as SeanceAdaptee[];
const libre = (...l: [string, number][]) => ({ id: "x", slots: l.map(([exercice, series]) => ({ exercice, role: "assistance" as const, lignes: [{ series }] })) });
/** Ne compare que les muscles cités par la fiche (0 si absent du comptage). */
const sur = (v: Record<string, number>, attendu: Record<string, number>) => Object.fromEntries(Object.keys(attendu).map((m) => [m, v[m] ?? 0]));

describe("T-VOL-1 à 3 : volume des modèles", () => {
  const T1 = { quadriceps: 8, ischio_jambiers: 7, fessiers: 9.5, adducteurs: 4, mollets: 2, pectoraux: 6, deltoides_anterieurs: 4.5, deltoides_lateraux: 6.5, triceps: 6.5, dorsaux: 6, haut_du_dos: 7, trapezes: 2.5, deltoides_posterieurs: 1, biceps: 6, avant_bras: 6, lombaires: 1.5, deltoides: 1.5 };
  // Écart v3 → v4 (dorsaux sur les rowings, têtes du deltoïde) : le volume_hebdo_vise du modèle (recalculé en v4, 75052dd) fait foi.
  it.fails("T-VOL-1 débutant 3 séances : valeurs de la fiche (mapping v3)", () => expect(sur(volume(seances(H3)), T1)).toEqual(T1));
  it("T-VOL-1 débutant 3 séances : aucun drapeau", () => expect(controleVolume(seances(H3), "debutant", "hypertrophie")).toEqual([]));

  const T2 = { quadriceps: 11, ischio_jambiers: 13.5, fessiers: 12.5, adducteurs: 4, mollets: 6, pectoraux: 10, deltoides_anterieurs: 4.5, deltoides_lateraux: 11.5, triceps: 10.5, dorsaux: 10, haut_du_dos: 10.5, trapezes: 5, deltoides_posterieurs: 3.5, biceps: 10.5, avant_bras: 5.5, abdominaux: 3, obliques: 1.5, lombaires: 3, deltoides: 6 };
  it.fails("T-VOL-2 haut / bas 4 séances : valeurs de la fiche (mapping v3)", () => expect(sur(volume(seances(H4)), T2)).toEqual(T2));
  it("T-VOL-2 intermédiaire : aucun drapeau", () => expect(controleVolume(seances(H4), "intermediaire", "hypertrophie")).toEqual([]));

  const T3 = { quadriceps: 12, ischio_jambiers: 13.5, fessiers: 13.5, adducteurs: 4.5, mollets: 6, flechisseurs_hanche: 1.5, pectoraux: 12, deltoides_anterieurs: 4.5, deltoides_lateraux: 12.5, triceps: 12.5, dorsaux: 12, haut_du_dos: 12, trapezes: 7, deltoides_posterieurs: 4.5, biceps: 12.5, avant_bras: 10, abdominaux: 6, obliques: 1.5, lombaires: 3, deltoides: 7 };
  it.fails("T-VOL-3 5 séances : valeurs de la fiche (mapping v3)", () => expect(sur(volume(seances(H5)), T3)).toEqual(T3));
  // Écart v4 à remonter : la séance tirage passe à 12 séries de dorsaux (fiche, v3 : 9) ; le moteur programme la corrige par VOL-5.
  it("T-VOL-3 intermédiaire et avancé : seul drapeau en v4, dorsaux 12 > 10 sur la séance tirage", () => {
    const d = [{ code: "VOLUME_SEANCE_ELEVE", muscle: "dorsaux", seance: "tirage" }];
    expect(controleVolume(seances(H5), "intermediaire", "hypertrophie")).toEqual(d);
    expect(controleVolume(seances(H5), "avance", "hypertrophie")).toEqual(d);
  });
  it("les trois modèles : volume = volume_hebdo_vise du modèle (mapping v4)", () => {
    for (const id of [H3, H4, H5]) {
      const { core: _, ...vise } = (modele(id) as unknown as { volume_hebdo_vise: Record<string, number> }).volume_hebdo_vise; // core : hors volume (MAP-7)
      expect(sur(volume(seances(id)), vise), id).toEqual(vise);
    }
  });
});

describe("T-VOL-4, 5, 8 : séances libres", () => {
  const t4 = (ischios: number) => () => {
    const att = { quadriceps: 7, fessiers: 7, ischio_jambiers: ischios, adducteurs: 2, lombaires: 1.5 };
    expect(sur(volume([libre(["0043", 4], ["0085", 3], ["0585", 3])]), att)).toEqual(att);
  };
  it.fails("T-VOL-4 composés : ischios 4,5 selon la fiche (v3 : 1,5 venant du leg extension)", t4(4.5));
  it("T-VOL-4 composés en v4 (leg extension sans ischios) : quadriceps 7, fessiers 7, ischios 3, adducteurs 2, lombaires 1,5", () => {
    const att = { quadriceps: 7, fessiers: 7, ischio_jambiers: 3, adducteurs: 2, lombaires: 1.5 };
    expect(sur(volume([libre(["0043", 4], ["0085", 3], ["0585", 3])]), att)).toEqual(att);
  });

  it("T-VOL-5 plafond par séance : 0289 passe de 3 à 1, pectoraux 10", () => {
    const s = libre(["0025", 5], ["0314", 4], ["0289", 3]);
    expect(plafonnerSeance(s, "intermediaire")).toEqual([{ code: "VOLUME_SEANCE_ELEVE", muscle: "pectoraux", seance: "x" }]);
    expect(s.slots.map(seriesSlot)).toEqual([5, 4, 1]);
    expect(volume([s]).pectoraux).toBe(10);
  });

  // v4 précise les têtes de 0405 : le cas de la fiche ne s'applique plus à cet exercice (l'agrégat est testé dans test/volume).
  it.fails("T-VOL-8 agrégat deltoïde : 0405 × 3 → deltoides 3 (mapping v3)", () => {
    const s = libre(["0405", 3]);
    const att = { deltoides: 3, deltoides_lateraux: 0, deltoides_anterieurs: 0 };
    expect(sur(volume([s]), att)).toEqual(att);
    expect(controleVolume([s], "intermediaire", "hypertrophie")).toContainEqual({ code: "VOLUME_SOUS_MINIMUM", muscle: "deltoides_lateraux" });
  });
});

describe("T-VOL-6 : retirer une séance (VOL-7)", () => {
  it("retrait de bas_B", () => {
    const s = seances(H4);
    expect(s[seanceARetirerVol7(s, "intermediaire")].id).toBe("bas_B");
  });
  it("drapeaux avant redistribution : sous zone et fréquence sur les muscles du bas", () => {
    const s = seances(H4).filter((x) => x.id !== "bas_B");
    const d = controleVolume(s, "intermediaire", "hypertrophie");
    for (const m of ["quadriceps", "fessiers", "ischio_jambiers"]) {
      expect(d).toContainEqual({ code: "VOLUME_SOUS_ZONE", muscle: m });
      expect(d).toContainEqual({ code: "FREQUENCE_INSUFFISANTE", muscle: m });
    }
  });
  // S5, point 4 (selection-et-adaptation.md) : rien n'est ajouté que l'expert n'a pas écrit ; l'étape 3 de VOL-7 n'est pas appliquée.
  it.skip("étape 3 : 0739 × 2 ajouté à haut_B (redistribution non appliquée, option prudente S5.4)", () => {});
});

describe("T-VOL-7 : ordre de retrait pour le créneau (VOL-11)", () => {
  const apres4 = () => {
    const sem = seances(H4);
    const haut = sem.find((x) => x.id === "haut_A")!;
    const gen = ordreRetraitVol11(haut, sem, "intermediaire");
    for (let i = 0; i < 4; i++) retirerSerie(gen.next().value!);
    return haut.slots.map((x) => [x.exercice, seriesSlot(x)]);
  };
  it.fails("haut_A, 4 séries retirées selon la fiche (v3 : 0150 en haut du dos, 10,5, refusé)", () =>
    expect(apres4()).toEqual([["0025", 3], ["0150", 4], ["0314", 2], ["0861", 3], ["0334", 2], ["0194", 2]]));
  // v4 : 0150 compte en dorsaux (13,5) ; l'étape 3 le descend deux fois (12,5 puis 11,5, toujours ≥ 10), puis 0334 à l'étape 4.
  it("haut_A en v4 : 0025 3, 0150 2, 0314 3, 0861 4, 0334 2, 0194 2", () =>
    expect(apres4()).toEqual([["0025", 3], ["0150", 2], ["0314", 3], ["0861", 4], ["0334", 2], ["0194", 2]]));
});

// VOL-9 (progression d'un bloc à l'autre) demande l'historique du bloc : hors du moteur programme pour l'instant.
it.skip("T-VOL-9 volume d'un bloc à l'autre (VOL-9 non implémenté : besoin de l'historique)", () => {});

describe("T-VOL-10 : durée (VOL-12)", () => {
  const A = () => ({ ...seances(H3)[0], version: "standard" as const });
  it("séance A du modèle débutant : 4 308 s, 72 min", () => expect(dureeSeance(A(), protos)).toBe(4308));
  it("plancher de la séance A : 26 min", () => expect(Math.round(plancherSeance(A(), protos) / 60)).toBe(26));
});
