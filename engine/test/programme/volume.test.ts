// Cas T-VOL-1 à T-VOL-12 de knowledge/hypertrophie/volume-cibles.md (mapping v4, modèles du 06/12/2026).
// Les modèles hypertrophie 4 et 5 séances sont revenus en version 1 (plafond de 75 min retiré, 06/12/2026) alors que T-VOL-2, 3, 6 et 7
// décrivent la version 2 : ces cas passent en it.fails, avec un test des valeurs du moteur sur la version 1.
import { describe, expect, it } from "vitest";
import {
  controleVolume,
  dureeSeance,
  ordreRetraitVol11,
  plafonnerSeance,
  plancherSeance,
  progressionBloc,
  retirerSerie,
  seanceARetirerVol7,
  seriesSlot,
  volume,
  type SeanceAdaptee,
} from "../../src/programme";
import { compterVolume } from "../../src/volume/comptage";
import { donneesVolume } from "../../src/volume/donnees";
import { modele, protos } from "./commun";

const H2 = "hypertrophie-2j-full-body";
const H3 = "hypertrophie-3j-full-body-debutant";
const H3M = "hypertrophie-3j-maison";
const H4 = "hypertrophie-4j-haut-bas-intermediaire";
const H5 = "hypertrophie-5j-haut-bas-poussee-tirage";
const seances = (id: string) => structuredClone(modele(id).seances) as unknown as SeanceAdaptee[];
const libre = (...l: [string, number][]) => ({ id: "x", slots: l.map(([exercice, series]) => ({ exercice, role: "assistance" as const, lignes: [{ series }] })) });
/** Ne compare que les muscles cités par la fiche (0 si absent du comptage). */
const agregats = (ss: { slots: { exercice: string; lignes: { series: number }[] }[] }[]) =>
  compterVolume(ss.flatMap((x) => x.slots.map((sl) => ({ exercice: sl.exercice, series: seriesSlot(sl) }))), donneesVolume).agregats;
const ORDRE = ["quadriceps", "ischio_jambiers", "fessiers", "pectoraux", "deltoides_lateraux", "triceps", "dorsaux", "haut_du_dos", "biceps"];
const sur = (v: Record<string, number>, attendu: Record<string, number>) => Object.fromEntries(Object.keys(attendu).map((m) => [m, v[m] ?? 0]));

describe("T-VOL-1 à 3, 11, 12 : volume des modèles", () => {
  const T1 = { quadriceps: 8, ischio_jambiers: 7, fessiers: 9.5, adducteurs: 4, mollets: 2, pectoraux: 6, deltoides_anterieurs: 6, deltoides_lateraux: 6.5, triceps: 6.5, dorsaux: 9, haut_du_dos: 7, trapezes: 2.5, deltoides_posterieurs: 1, biceps: 6, avant_bras: 6, lombaires: 1.5 };
  it("T-VOL-1 débutant 3 séances : valeurs de la fiche, aucun drapeau", () => {
    expect(sur(volume(seances(H3)), T1)).toEqual(T1);
    expect(controleVolume(seances(H3), "debutant", "hypertrophie")).toEqual([]);
    expect(agregats(seances(H3))).toEqual({});
  });

  const T2 = { quadriceps: 11, ischio_jambiers: 12, fessiers: 12.5, adducteurs: 4, mollets: 6, pectoraux: 10, deltoides_anterieurs: 8, deltoides_lateraux: 10.5, triceps: 10.5, dorsaux: 10.5, haut_du_dos: 10.5, trapezes: 4.5, deltoides_posterieurs: 3.5, biceps: 10, avant_bras: 6, abdominaux: 3, obliques: 1.5, lombaires: 3 };
  it.fails("T-VOL-2 haut / bas 4 séances : valeurs de la fiche (version 2 du modèle)", () => expect(sur(volume(seances(H4)), T2)).toEqual(T2));
  it("T-VOL-2 haut / bas 4 séances (version 1) : aucun drapeau", () => {
    expect(controleVolume(seances(H4), "intermediaire", "hypertrophie")).toEqual([]);
    expect(agregats(seances(H4))).toEqual({});
  });

  const T3 = { quadriceps: 12, ischio_jambiers: 12, fessiers: 13.5, adducteurs: 4.5, mollets: 6, flechisseurs_hanche: 1.5, pectoraux: 12, deltoides_anterieurs: 9, deltoides_lateraux: 12.5, triceps: 12.5, dorsaux: 13.5, haut_du_dos: 12, trapezes: 7, deltoides_posterieurs: 4.5, biceps: 12, avant_bras: 10.5, abdominaux: 6, obliques: 1.5, lombaires: 3 };
  it.fails("T-VOL-3 5 séances : valeurs de la fiche (version 2 du modèle)", () => expect(sur(volume(seances(H5)), T3)).toEqual(T3));
  // Version 1 restaurée : la séance tirage a 12 séries de dorsaux, au-dessus de VOL-5 (10). Contenu à trancher par le coach référent et
  // expert-hypertrophie ; programme() la corrige par plafonnerSeance (VOL-5).
  it("T-VOL-3 5 séances (version 1), intermédiaire et avancé : seul drapeau, dorsaux 12 > 10 sur la séance tirage", () => {
    expect(sur(volume([seances(H5).find((x) => x.id === "tirage")!]), { dorsaux: 12, biceps: 9.5 })).toEqual({ dorsaux: 12, biceps: 9.5 });
    const d = [{ code: "VOLUME_SEANCE_ELEVE", muscle: "dorsaux", seance: "tirage" }];
    expect(controleVolume(seances(H5), "intermediaire", "hypertrophie")).toEqual(d);
    expect(controleVolume(seances(H5), "avance", "hypertrophie")).toEqual(d);
    expect(agregats(seances(H5))).toEqual({});
  });

  const T11 = { quadriceps: 6, ischio_jambiers: 6, fessiers: 7.5, adducteurs: 3, mollets: 1.5, pectoraux: 6, deltoides_anterieurs: 3, deltoides_lateraux: 6, triceps: 6, dorsaux: 6, haut_du_dos: 6, trapezes: 3, deltoides_posterieurs: 2, biceps: 7, avant_bras: 5, lombaires: 1.5 };
  it("T-VOL-11 débutant 2 séances : valeurs de la fiche, aucun drapeau, A 4460 s et B 4484 s", () => {
    expect(sur(volume(seances(H2)), T11)).toEqual(T11);
    expect(controleVolume(seances(H2), "debutant", "hypertrophie")).toEqual([]);
    expect(seances(H2).map((x) => dureeSeance({ ...x, version: "standard" }, protos))).toEqual([4460, 4484]);
  });

  const T12 = { quadriceps: 6, ischio_jambiers: 6, fessiers: 12, adducteurs: 3, mollets: 3, flechisseurs_hanche: 1, pectoraux: 6, deltoides_anterieurs: 3, deltoides_lateraux: 6.5, triceps: 6.5, dorsaux: 8, haut_du_dos: 8, trapezes: 3.5, deltoides_posterieurs: 2, biceps: 9.5, avant_bras: 6.5, abdominaux: 2, lombaires: 3 };
  it("T-VOL-12 maison débutant 3 séances : valeurs de la fiche, agrégat deltoides 4, fessiers 12 sans VOLUME_EXCESSIF", () => {
    const v = volume(seances(H3M));
    expect(sur(v, T12)).toEqual(T12);
    expect(controleVolume(seances(H3M), "debutant", "hypertrophie")).toEqual([]);
    expect(agregats(seances(H3M))).toEqual({ deltoides: 4 });
  });

  it("tous les modèles hypertrophie : volume = volume_hebdo_vise du modèle", () => {
    for (const id of [H2, H3, H3M, H4, H5]) {
      const { core: _, deltoides: __, ...vise } = (modele(id) as unknown as { volume_hebdo_vise: Record<string, number> }).volume_hebdo_vise; // core, deltoides : hors volume (MAP-7)
      expect(sur(volume(seances(id)), vise), id).toEqual(vise);
    }
  });
});

describe("T-VOL-4, 5, 8 : séances libres", () => {
  it("T-VOL-4 composés : quadriceps 7, fessiers 7, ischios 3 (leg extension sans ischios, MAP-14), adducteurs 2, lombaires 1,5", () => {
    const att = { quadriceps: 7, fessiers: 7, ischio_jambiers: 3, adducteurs: 2, lombaires: 1.5 };
    expect(sur(volume([libre(["0043", 4], ["0085", 3], ["0585", 3])]), att)).toEqual(att);
  });

  it("T-VOL-5 plafond par séance : 0289 passe de 3 à 1, pectoraux 10, triceps 5, deltoïdes antérieurs 5", () => {
    const s = libre(["0025", 5], ["0314", 4], ["0289", 3]);
    expect(plafonnerSeance(s, "intermediaire")).toEqual([{ code: "VOLUME_SEANCE_ELEVE", muscle: "pectoraux", seance: "x" }]);
    expect(s.slots.map(seriesSlot)).toEqual([5, 4, 1]);
    const att = { pectoraux: 10, triceps: 5, deltoides_anterieurs: 5 };
    expect(sur(volume([s]), att)).toEqual(att);
    expect(agregats([s])).toEqual({});
  });

  it("T-VOL-8 agrégat deltoïde : 2137 × 3 → deltoides 3, triceps 1,5, pectoraux 1,5 ; jamais imputé aux têtes", () => {
    const s = libre(["2137", 3]);
    const att = { triceps: 1.5, pectoraux: 1.5, deltoides_lateraux: 0, deltoides_anterieurs: 0 };
    expect(sur(volume([s]), att)).toEqual(att);
    expect(agregats([s])).toEqual({ deltoides: 3 });
    expect(controleVolume([s], "intermediaire", "hypertrophie")).toContainEqual({ code: "VOLUME_SOUS_MINIMUM", muscle: "deltoides_lateraux" });
  });
});

describe("T-VOL-6 : retirer une séance (VOL-7)", () => {
  it("retrait de bas_B", () => {
    const s = seances(H4);
    expect(s[seanceARetirerVol7(s, "intermediaire")].id).toBe("bas_B");
  });
  it.fails("recompte de la fiche (version 2 du modèle)", () => {
    const s = seances(H4);
    const att = { quadriceps: 6, fessiers: 6, ischio_jambiers: 6, triceps: 8.5, deltoides_lateraux: 8.5, mollets: 4.5, abdominaux: 0, obliques: 0, adducteurs: 1.5, lombaires: 1.5, avant_bras: 5, trapezes: 3.5 };
    expect(sur(volume(s.filter((x) => x.id !== "bas_B")), att)).toEqual(att);
  });
  it.fails("retirer une autre séance ferait passer un prioritaire sous son minimum : valeurs de la fiche (version 2 du modèle)", () => {
    const sans = (id: string) => volume(seances(H4).filter((x) => x.id !== id));
    expect(sans("bas_A").quadriceps).toBe(5);
    expect(sur(sans("haut_A"), { pectoraux: 4, dorsaux: 5.5, haut_du_dos: 5, triceps: 5.5 })).toEqual({ pectoraux: 4, dorsaux: 5.5, haut_du_dos: 5, triceps: 5.5 });
    expect(sur(sans("haut_B"), { dorsaux: 5, haut_du_dos: 5.5, deltoides_lateraux: 5 })).toEqual({ dorsaux: 5, haut_du_dos: 5.5, deltoides_lateraux: 5 });
  });
  it("drapeaux avant redistribution : sous zone et fréquence sur les muscles du bas", () => {
    const s = seances(H4).filter((x) => x.id !== "bas_B");
    const d = controleVolume(s, "intermediaire", "hypertrophie");
    for (const m of ["quadriceps", "fessiers", "ischio_jambiers", "triceps", "deltoides_lateraux"]) expect(d).toContainEqual({ code: "VOLUME_SOUS_ZONE", muscle: m });
    for (const m of ["quadriceps", "fessiers", "ischio_jambiers"]) expect(d).toContainEqual({ code: "FREQUENCE_INSUFFISANTE", muscle: m });
  });
  it.fails("durées des séances candidates : haut_B 4418 s, haut_A 4426 s ; haut_B avec 0739 × 2 : 4936 s (version 2 du modèle)", () => {
    const s = seances(H4);
    const d = (x: SeanceAdaptee) => dureeSeance({ ...x, version: "standard" }, protos);
    const [hA, hB] = ["haut_A", "haut_B"].map((id) => s.find((x) => x.id === id)!);
    expect([d(hB), d(hA)]).toEqual([4418, 4426]);
    const presse = structuredClone(s.find((x) => x.id === "bas_B")!.slots.find((x) => x.exercice === "0739")!);
    presse.lignes = [{ ...presse.lignes[0], series: 2 }];
    expect(d({ ...hB, slots: [...hB.slots, presse] })).toBe(4936);
  });
  // A3 de selection-et-adaptation.md : « les slots de la séance retirée ne sont pas déplacés (pas de séance rallongée sans contrôle) »,
  // et S5 point 4 : rien n'est ajouté que l'expert n'a pas écrit. Toujours vrai au 06/12/2026.
  it.skip("étape 3 : 0739 × 2 ajouté à haut_B (redistribution non appliquée : A3 et S5.4)", () => {});
});

describe("T-VOL-7 : ordre de retrait pour le créneau (VOL-11)", () => {
  it("haut_A (version 1), 4 séries retirées : 0025 3, 0150 2, 0314 3, 0861 4, 0334 2, 0194 2", () => {
    const sem = seances(H4);
    const haut = sem.find((x) => x.id === "haut_A")!;
    const gen = ordreRetraitVol11(haut, sem, "intermediaire");
    for (let i = 0; i < 4; i++) retirerSerie(gen.next().value!);
    expect(haut.slots.map((x) => [x.exercice, seriesSlot(x)])).toEqual([["0025", 3], ["0150", 2], ["0314", 3], ["0861", 4], ["0334", 2], ["0194", 2]]);
  });
  it.fails("haut_A, 4 séries retirées : 0025 3, 0150 2, 0314 2, 0861 3, 0334 2, 0194 2 ; semaine de la fiche (version 2 du modèle)", () => {
    const sem = seances(H4);
    const haut = sem.find((x) => x.id === "haut_A")!;
    const gen = ordreRetraitVol11(haut, sem, "intermediaire");
    for (let i = 0; i < 4; i++) retirerSerie(gen.next().value!);
    expect(haut.slots.map((x) => [x.exercice, seriesSlot(x)])).toEqual([["0025", 3], ["0150", 2], ["0314", 2], ["0861", 3], ["0334", 2], ["0194", 2]]);
    const att = { pectoraux: 9, triceps: 10, deltoides_anterieurs: 7.5, deltoides_lateraux: 9.5, dorsaux: 9, haut_du_dos: 9, biceps: 9, deltoides_posterieurs: 3, trapezes: 4, avant_bras: 5.5 };
    expect(sur(volume(sem), att)).toEqual(att);
    const d = controleVolume(sem, "intermediaire", "hypertrophie").filter((x) => x.code.startsWith("VOLUME_SOUS"));
    expect(d).toEqual(["pectoraux", "deltoides_lateraux", "dorsaux", "haut_du_dos", "biceps"].map((muscle) => ({ code: "VOLUME_SOUS_ZONE", muscle })).sort((a, b) => ORDRE.indexOf(a.muscle) - ORDRE.indexOf(b.muscle)));
  });
});

describe("T-VOL-9 : volume d'un bloc à l'autre (VOL-9)", () => {
  const bilan = { taux_realise: 0.95, deload_fatigue: false };

  it("modèle 4 séances (version 1) : pectoraux 0314 et triceps 0194 de haut_A à +1 série", () => {
    const sem = seances(H4);
    expect(progressionBloc(sem, "intermediaire", bilan)).toEqual([
      { muscle: "pectoraux", seance: "haut_A", exercice: "0314" },
      { muscle: "triceps", seance: "haut_A", exercice: "0194" },
    ]);
    const att = { pectoraux: 11, deltoides_anterieurs: 8.5, triceps: 12, biceps: 10.5, haut_du_dos: 10.5 };
    expect(sur(volume(sem), att)).toEqual(att);
  });

  it("moins de 80 % des séances faites, ou deload déclenché par la fatigue : volume inchangé", () => {
    for (const b of [{ ...bilan, taux_realise: 0.79 }, { ...bilan, deload_fatigue: true }]) {
      const sem = seances(H4);
      expect(progressionBloc(sem, "intermediaire", b)).toEqual([]);
      expect(volume(sem)).toEqual(volume(seances(H4)));
    }
  });

  it("priorités déclarées : seuls ces muscles montent", () => {
    const sem = seances(H4);
    expect(progressionBloc(sem, "intermediaire", { ...bilan, priorites: ["deltoides_lateraux"] }).map((x) => x.muscle)).toEqual(["deltoides_lateraux"]);
  });
});

describe("T-VOL-10 : durée (VOL-12)", () => {
  const A = () => ({ ...seances(H3)[0], version: "standard" as const });
  it("séance A du modèle débutant : 4 308 s, 72 min", () => expect(dureeSeance(A(), protos)).toBe(4308));
  it("plancher de la séance A : 26 min", () => expect(Math.round(plancherSeance(A(), protos) / 60)).toBe(26));
});
