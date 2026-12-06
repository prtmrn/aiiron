// Cas T-M1 à T-M18 de knowledge/modeles/selection-et-adaptation.md (Exemples). Profils fictifs.
import { describe, expect, it } from "vitest";
import { adapter, dureeSeance, expliquer, jetonZone, programme, type CodeAdaptation, type SeanceAdaptee } from "../../src/programme";
import { COMPLET, contraintes, M1, M2, M3, M4, M5, modele, modeles, protos, semaine } from "./commun";

const forces = modeles.filter((m) => m.domaine === "force");
const lancerAvec = (ids: string[], ...a: Parameters<typeof programme> extends [infer S, infer C, ...unknown[]] ? [S, C] : never) =>
  programme(a[0], a[1], ids.map(modele), {}, protos);
const lancer = (...a: Parameters<typeof programme> extends [infer S, infer C, ...unknown[]] ? [S, C] : never) => programme(a[0], a[1], forces, {}, protos);
const note = (r: ReturnType<typeof programme>, id: string) => r.candidats.find((c) => c.id === id)!;
const codes = (r: ReturnType<typeof programme>) => r.adaptations.map((a) => a.code);
const placement = (r: ReturnType<typeof programme>) => r.seances.map((s) => `${s.seance_id} ${s.jour}`);
const duree = (id: string, seance: string) => {
  const m = modele(id);
  const s = m.seances.find((x) => x.id === seance)!;
  return dureeSeance({ ...s, version: "standard", slots: s.slots.map((sl) => ({ ...sl, nom: "" })) } as SeanceAdaptee, protos);
};

describe("durées standard de la fiche (convention du README)", () => {
  it("M1 A 4414, B 4040, C 4214 ; M2 J1 4060, J2 4450, J4 3864, J5 4082 ; M3 J1 4406, J2 4304, J3 4174, J5 4186, J6 4168 ; M4 A 4414, B 4432 ; M5 A 4252, B 4052, C 4390", () => {
    expect(["A", "B", "C"].map((s) => duree(M1, s))).toEqual([4414, 4040, 4214]);
    expect(["J1", "J2", "J4", "J5"].map((s) => duree(M2, s))).toEqual([4060, 4450, 3864, 4082]);
    expect(["J1", "J2", "J3", "J5", "J6"].map((s) => duree(M3, s))).toEqual([4406, 4304, 4174, 4186, 4168]);
    expect(["A", "B"].map((s) => duree(M4, s))).toEqual([4414, 4432]);
    expect(["A", "B", "C"].map((s) => duree(M5, s))).toEqual([4252, 4052, 4390]);
  });
});

describe("T-M1 à T-M12 (cinq modèles force)", () => {
  it("T-M1 cas nominal débutant : M1, note 0, A lun B mer C ven, standard, aucune adaptation", () => {
    const r = lancer(semaine(["lun", "mer", "ven"], 75), contraintes("debutant", "force_generale"));
    expect(note(r, M2).elimine).toBe("E2");
    expect(note(r, M3).elimine).toBe("E2");
    expect([M4, M5].map((id) => note(r, id).note)).toEqual([10, 20]);
    expect(r.modele!.id).toBe(M1);
    expect(note(r, M1).note).toBe(0);
    expect(placement(r)).toEqual(["A lun", "B mer", "C ven"]);
    expect(r.seances.every((s) => s.version === "standard")).toBe(true);
    expect(r.adaptations).toEqual([]);
  });

  it("T-M2 intermédiaire powerlifting, 4 × 80 min : M2 0, M1 10, M3 30, M4 20, M5 45", () => {
    const r = lancer(semaine(["lun", "mar", "jeu", "ven"], 80), contraintes("intermediaire", "powerlifting"));
    expect([M2, M1, M3, M4, M5].map((id) => note(r, id).note)).toEqual([0, 10, 30, 20, 45]);
    expect(r.modele!.id).toBe(M2);
    expect(placement(r)).toEqual(["J1 lun", "J2 mar", "J4 jeu", "J5 ven"]);
  });

  it("T-M3 objectif et créneau en trop : M3 15, M1 20, M4 30, M5 40, M2 10 (mer libre, J2 tient en 4450 s)", () => {
    const r = lancer(semaine(["lun", "mar", "mer", "jeu", "ven"], 75), contraintes("intermediaire", "force_generale"));
    expect([M3, M1, M4, M5, M2].map((id) => note(r, id).note)).toEqual([15, 20, 30, 40, 10]);
    expect(r.modele!.id).toBe(M2);
    expect(placement(r)).toEqual(["J1 lun", "J2 mar", "J4 jeu", "J5 ven"]);
    expect(r.adaptations.filter((a) => a.points > 0).map((a) => [a.code, a.jour])).toEqual([["CRENEAU_LIBRE", "mer"]]);
  });

  it("T-M4 repli de niveau : M3 E4, M2 30 (J5 retirée), M1 25, M4 35, M5 60 ; plafond avancé 9, deload après 4 semaines", () => {
    const r = lancer(semaine(["lun", "mer", "ven"], 90), contraintes("avance", "powerlifting"));
    expect(note(r, M3).elimine).toBe("E4");
    expect(note(r, M2).note).toBe(30);
    expect(adapter(modele(M2), semaine(["lun", "mer", "ven"], 90), contraintes("avance", "powerlifting"), protos).adaptations.find((a) => a.code === "SEANCE_RETIREE")!.seance).toBe("J5");
    expect(note(r, M1).note).toBe(25);
    expect([M4, M5].map((id) => note(r, id).note)).toEqual([35, 60]);
    expect(r.modele!.id).toBe(M1);
    expect(codes(r)).toContain("REPLI_NIVEAU");
    // semaine 5 : RPE 7 + 1,5 = 8,5 sous le plafond avancé de 9 ; semaine 5 = deload (4 semaines de charge)
    const s4 = programme(semaine(["lun", "mer", "ven"], 90), contraintes("avance", "powerlifting"), forces, {}, protos, { semaine: 4 });
    expect(s4.seances[0].deload).toBe(false);
    const s5 = programme(semaine(["lun", "mer", "ven"], 90), contraintes("avance", "powerlifting"), forces, {}, protos, { semaine: 5 });
    expect(s5.seances.every((s) => s.deload)).toBe(true);
  });

  it("T-M5 créneaux courts (4 × 50 min) : M2 26, M1 29, M3 ≥ 30, M4 E4 (plancher 59 min), M5 ≥ 45", () => {
    const sem = semaine(["lun", "mar", "jeu", "ven"], 50);
    const r = lancer(sem, contraintes("intermediaire", "powerlifting"));
    expect(note(r, M2).note).toBe(26);
    expect(note(r, M1).note).toBe(29);
    expect(note(r, M3).note).toBeGreaterThanOrEqual(30);
    expect(note(r, M4).elimine).toBe("E4");
    expect(note(r, M5).note).toBeGreaterThanOrEqual(45);
    expect(r.modele!.id).toBe(M2);
    // points par séance de M2 : J1 5, J2 9, J4 7, J5 5
    const a = adapter(modele(M2), sem, contraintes("intermediaire", "powerlifting"), protos);
    expect(a.adaptations.map((x) => [x.seance, x.points])).toEqual([["J1", 5], ["J2", 9], ["J4", 7], ["J5", 5]]);
    expect(a.seances.map((s) => dureeSeance(s, protos))).toEqual([2966, 2868, 2828, 2920]);
  });

  it("T-M6 matériel (sans barre de traction, poulie ni machines) : M1 5, M4 10, M5 20, tractions → rowing inversé, B garde 4040 s", () => {
    const sem = semaine(["lun", "mer", "ven"], 75, ["barre", "disques", "rack", "banc", "halteres"]);
    const r = lancer(sem, contraintes("intermediaire", "force_generale"));
    expect(r.modele!.id).toBe(M1);
    expect(note(r, M1).note).toBe(5);
    expect([M4, M5].map((id) => note(r, id).note)).toEqual([10, 20]);
    for (const id of [M2, M3]) expect(note(r, id).elimine !== null || note(r, id).note! >= 30).toBe(true);
    const b = adapter(modele(M1), sem, contraintes("intermediaire", "force_generale"), protos).seances[1];
    expect(b.slots.map((s) => s.exercice)).toEqual(["0032", "1457", "0499", "0276"]);
    expect(dureeSeance(b, protos)).toBe(4040);
    expect(codes(r)).toEqual(["REMPLACE_MATERIEL"]);
  });

  it("T-M7 restriction de zone épaule : M1 80, M2 170, M3 140, M4 60, M5 105 ; M4 lun et jeu", () => {
    const sem = semaine(["lun", "mar", "jeu", "ven"], 80);
    const c = contraintes("intermediaire", "powerlifting", { restrictions: [{ zone: "epaule" }] });
    const r = lancer(sem, c);
    expect([M1, M2, M3, M4, M5].map((id) => note(r, id).note)).toEqual([80, 170, 140, 60, 105]);
    expect(r.modele!.id).toBe(M4);
    expect(placement(r)).toEqual(["A lun", "B jeu"]);
    expect(r.adaptations.filter((a) => a.code === "RESTRICTION_RETIRE").map((a) => a.exercice)).toEqual(["Développé couché barre", "Développé couché barre"]);
    expect(adapter(modele(M4), sem, c, protos).seances.map((s) => dureeSeance(s, protos))).toEqual([3190, 3196]);
    // avant l'ajout de M4 : M1
    expect(lancerAvec([M1, M2, M3], sem, c).modele!.id).toBe(M1);
  });

  it("T-M8 restriction d'exercice squat et de zone genou : M1 50, M2 90, M3 100, M4 60, M5 85", () => {
    const r = lancer(semaine(["lun", "mar", "jeu", "ven"], 80), contraintes("intermediaire", "powerlifting", { restrictions: [{ exercice: "squat" }, { zone: "genou" }] }));
    expect([M1, M2, M3, M4, M5].map((id) => note(r, id).note)).toEqual([50, 90, 100, 60, 85]);
    expect(r.modele!.id).toBe(M1);
    const m3 = adapter(modele(M3), semaine(["lun", "mar", "jeu", "ven"], 80), contraintes("intermediaire", "powerlifting", { restrictions: [{ exercice: "squat" }, { zone: "genou" }] }), protos);
    expect(m3.adaptations.find((a) => a.code === "SEANCE_RETIREE")!.seance).toBe("J6");
  });

  it("T-M9 débutant, deux créneaux de 60 min : M4 12 (A 5, B 7), M1 36, M5 53 ; A mar B jeu, séances raccourcies", () => {
    const sem = semaine(["mar", "jeu"], 60);
    const r = lancer(sem, contraintes("debutant", "force_generale"));
    expect([M4, M1, M5].map((id) => note(r, id).note)).toEqual([12, 36, 53]);
    expect(r.modele!.id).toBe(M4);
    expect(placement(r)).toEqual(["A mar", "B jeu"]);
    expect(codes(r)).not.toContain("FREQUENCE_REDUITE");
    const a = adapter(modele(M4), sem, contraintes("debutant", "force_generale"), protos);
    expect(a.adaptations.map((x) => [x.code, x.seance, x.points])).toEqual([["SEANCE_RACCOURCIE", "A", 5], ["SEANCE_RACCOURCIE", "B", 7]]);
    expect(a.seances.map((s) => dureeSeance(s, protos))).toEqual([3402, 3492]);
    expect(r.explication).toBe(`${modele(M4).raison_choix} Le mardi et jeudi, je raccourcis l'échauffement et l'assistance pour tenir dans ton créneau, la montée en charge reste complète.`);
    // M1 seul : C retirée, FREQUENCE_REDUITE
    const m1 = lancerAvec([M1], sem, contraintes("debutant", "force_generale"));
    expect(m1.adaptations.find((x) => x.code === "FREQUENCE_REDUITE")!.mouvements!.sort()).toEqual(["developpe_couche", "developpe_militaire", "souleve_de_terre", "squat"]);
    expect(m1.explication).toContain("j'ai retiré la séance");
  });

  it("T-M10 créneau trop court et rotation : M1 1, C lun A ven B sam ; M2 30 au moins, M4 10, M5 21", () => {
    const sem = semaine([["lun", 75], ["mer", 35], ["ven", 75], ["sam", 60]], 0);
    const r = lancer(sem, contraintes("intermediaire", "force_generale"));
    expect(note(r, M1).note).toBe(1);
    expect(placement(r)).toEqual(["C lun", "A ven", "B sam"]);
    expect(codes(r)).toContain("CRENEAU_TROP_COURT");
    expect(note(r, M2).note).toBeGreaterThanOrEqual(30);
    expect([M4, M5].map((id) => note(r, id).note)).toEqual([10, 21]);
  });

  it("T-M11 exclusion de préférence (souleve_de_terre) : M1 10, M4 20, M5 20, soulevé roumain en B", () => {
    const r = lancer(semaine(["lun", "mer", "ven"], 75), contraintes("intermediaire", "force_generale", { exercices_exclus: ["souleve_de_terre"] }));
    expect([M1, M4, M5].map((id) => note(r, id).note)).toEqual([10, 20, 20]);
    expect(r.modele!.id).toBe(M1);
    const b = r.seances.find((s) => s.seance_id === "B")!.blocs[2].items[0];
    expect([b.exercice, b.id_moteur_force, b.remplace]).toEqual(["0085", "sdt_roumain", "0032"]);
    expect(b.lignes.map((l) => [l.series, l.reps, l.rpe])).toEqual([[3, 4, 7]]);
    // charge initialisée par souleve_de_terre × 0,70 si une référence existe, sinon étalonnage
    expect(b.etalonnage).toBe(true);
    const avec = programme(semaine(["lun", "mer", "ven"], 75), contraintes("intermediaire", "force_generale", { exercices_exclus: ["souleve_de_terre"] }), forces, { souleve_de_terre: 170 }, protos, {
      materiel: { type: "barre", barre_kg: 20, increment_kg: 2.5 },
    });
    expect(avec.seances.find((s) => s.seance_id === "B")!.blocs[2].items[0].lignes[0].charge_kg).not.toBeNull();
  });

  it("T-M12 débutant, cinq créneaux de 60 min : M1 28, M4 42, M5 46 ; lun mer ven, mar et jeu libres", () => {
    const r = lancer(semaine(["lun", "mar", "mer", "jeu", "ven"], 60), contraintes("debutant", "force_generale"));
    expect([M1, M4, M5].map((id) => note(r, id).note)).toEqual([28, 42, 46]);
    expect(placement(r)).toEqual(["A lun", "B mer", "C ven"]);
    expect(r.adaptations.filter((a) => a.code === "CRENEAU_LIBRE").map((a) => a.jour)).toEqual(["mar", "jeu"]);
  });
});

describe("T-M13 deload construit (intermédiaire, M1)", () => {
  const sem = semaine(["lun", "mer", "ven"], 75);
  const lignes = (r: ReturnType<typeof programme>) => r.seances.map((s) => s.blocs[2].items.map((x) => `${x.exercice} ${x.lignes.map((l) => `${l.series}×${l.reps}@${l.rpe}`).join("+")}`));

  it("semaine 5 de charge (delta RPE +1,5, reps −1), assistance inchangée", () => {
    expect(lignes(lancerSemaine(sem, "intermediaire", 5))).toEqual([
      ["0043 3×4@8.5", "0025 3×4@8.5", "0027 3×8@7", "0276 2×10@7"],
      ["0032 3×3@8.5", "1457 3×5@8.5", "0652 3×6@7", "0276 2×10@7"],
      ["0043 3×3@8.5", "0025 3×5@8.5", "0085 3×8@7"],
    ]);
  });

  it("semaine 6 = deload : corrigerDeload, validerDeload sans violation", () => {
    const r = lancerSemaine(sem, "intermediaire", 6);
    expect(lignes(r)).toEqual([
      ["0043 2×4@6", "0025 2×4@6", "0027 2×8@7", "0276 1×10@7"],
      ["0032 2×4@6", "1457 2×5@7", "0652 2×6@7", "0276 1×10@7"],
      ["0043 2×4@6", "0025 2×5@7", "0085 2×8@7"],
    ]);
    expect(r.deload_valide).toBe(true);
  });

  it("débutant : même deload en semaine 7 (semaine 6 = semaine 5, plafond 8,5)", () => {
    expect(lignes(lancerSemaine(sem, "debutant", 6))).toEqual(lignes(lancerSemaine(sem, "debutant", 5)));
    expect(lignes(lancerSemaine(sem, "debutant", 7))).toEqual(lignes(lancerSemaine(sem, "intermediaire", 6)));
  });
});

function lancerSemaine(sem: ReturnType<typeof semaine>, niveau: "debutant" | "intermediaire", w: number) {
  return programme(sem, contraintes(niveau, "force_generale"), [modele(M1)], {}, protos, { semaine: w });
}

describe("T-M14 explication (cas T-M7)", () => {
  const sem = semaine(["lun", "mar", "jeu", "ven"], 80);
  const c = contraintes("intermediaire", "powerlifting", { restrictions: [{ zone: "epaule" }] });
  const r = lancerAvec([M1, M2, M3], sem, c);

  it("raison_choix puis la restriction, zone seulement, orientation vers un professionnel, aucun chiffre", () => {
    expect(r.explication!.startsWith(modele(M1).raison_choix)).toBe(true);
    expect(r.explication).toContain("Tant que ton épaule te gêne, j'ai retiré");
    expect(r.explication).toContain("montre-la à un professionnel de santé");
    expect(r.explication).not.toMatch(/[0-9]/);
  });

  // Plusieurs variantes de la même famille retirées : « les développés » (premier mot commun, au pluriel).
  it("texte exact de la fiche (« j'ai retiré les développés »)", () => {
    expect(r.explication).toBe(`${modele(M1).raison_choix} Tant que ton épaule te gêne, j'ai retiré les développés ; si ça persiste, montre-la à un professionnel de santé.`);
  });

  it("avec les cinq modèles, M4 : un seul exercice retiré deux fois, nommé une fois avec son article", () => {
    expect(lancer(sem, c).explication).toBe(`${modele(M4).raison_choix} Tant que ton épaule te gêne, j'ai retiré le développé couché barre ; si ça persiste, montre-la à un professionnel de santé.`);
  });
});

describe("T-M15 à T-M18 (modèles à deux séances, sans barre, plafond de 75 min)", () => {
  it("T-M15 deux créneaux : M4 0, M1 30, M5 65, M2 et M3 E4 ; A mar B ven, standard, aucune FREQUENCE_REDUITE", () => {
    const r = lancer(semaine(["mar", "ven"], 75), contraintes("intermediaire", "powerlifting"));
    expect([M2, M3].map((id) => note(r, id).elimine)).toEqual(["E4", "E4"]);
    expect([M4, M1, M5].map((id) => note(r, id).note)).toEqual([0, 30, 65]);
    expect(r.modele!.id).toBe(M4);
    expect(placement(r)).toEqual(["A mar", "B ven"]);
    expect(r.seances.every((s) => s.version === "standard")).toBe(true);
    expect(r.adaptations).toEqual([]);
  });

  it("T-M16 sans barre (haltères et banc) : M5 0, tout au ressenti, montée en charge sans kilos avant chaque principal", () => {
    const r = lancer(semaine(["lun", "mer", "ven"], 75, ["halteres", "banc"]), contraintes("debutant", "force_generale"));
    // fiche : « M1 à M4 : E3 » ; M2 et M3 tombent d'abord sur E2 (débutant, S1 dans l'ordre)
    expect([M1, M2, M3, M4].map((id) => note(r, id).elimine)).toEqual(["E3", "E2", "E2", "E3"]);
    expect(note(r, M5).note).toBe(0);
    expect(r.modele!.id).toBe(M5);
    expect(placement(r)).toEqual(["A lun", "B mer", "C ven"]);
    expect(r.seances.every((s) => s.version === "standard")).toBe(true);
    expect(r.manque.e1rm).toEqual([]);
    const corps = r.seances.flatMap((s) => s.blocs[2].items);
    expect(corps.every((i) => i.etalonnage && i.lignes.every((l) => l.charge_kg === null))).toBe(true);
    for (const s of r.seances) {
      const montees = s.blocs[1].items.filter((i) => i.nature === "montee_en_charge");
      expect(montees.map((m) => m.avant)).toEqual(s.blocs[2].items.filter((i) => i.role === "principal").map((i) => i.exercice));
      expect(montees.every((m) => m.paliers === null && m.charge_travail_kg === null && m.regle === "R2" && m.echelle === "lourd")).toBe(true);
      expect(s.blocs[1].items.filter((i) => i.nature === "mobilite_dynamique").length).toBeGreaterThan(0);
      expect(s.blocs[3].items.find((i) => i.nature === "etirements_statiques")!.items.length).toBe(5);
    }
  });

  it("T-M17 haltères sans banc : aucun modèle", () => {
    const r = lancer(semaine(["lun", "mer", "ven"], 75, ["halteres"]), contraintes("debutant", "force_generale"));
    expect(r.statut).toBe("aucun_modele");
    expect([M1, M2, M3, M4, M5].map((id) => note(r, id).elimine)).toEqual(["E3", "E2", "E2", "E3", "E3"]); // M2, M3 : E2 avant E3
  });

  it("T-M18 plafond de 75 min après adaptation : M3 11 (J2 plafonnée mar), M2 20, M1 25, M4 30, M5 55", () => {
    const mat = COMPLET.filter((x) => x !== "barre_traction" && x !== "elastique");
    const sem = semaine(["lun", "mar", "mer", "jeu", "ven"], 90, mat);
    const c = contraintes("intermediaire", "powerlifting");
    const r = lancer(sem, c);
    expect([M3, M2, M1, M4, M5].map((id) => note(r, id).note)).toEqual([11, 20, 25, 30, 55]);
    expect(r.modele!.id).toBe(M3);
    expect(placement(r)).toEqual(["J1 lun", "J2 mar", "J3 mer", "J5 jeu", "J6 ven"]);
    const a = adapter(modele(M3), sem, c, protos);
    expect(a.adaptations.filter((x) => x.points > 0).map((x) => [x.code, x.seance ?? null, x.points])).toEqual([
      ["REMPLACE_MATERIEL", "J2", 5],
      ["REMPLACE_MATERIEL", "J2", 5],
      ["SEANCE_PLAFONNEE", "J2", 1],
    ]);
    expect(a.seances.map((s) => [s.id, s.version, dureeSeance(s, protos)])).toContainEqual(["J2", "courte", 4044]);
    expect(r.explication!.startsWith(`${modele(M3).raison_choix} Sans `)).toBe(true);
  });

  it("phrase SEANCE_PLAFONNEE (S4), après SEANCE_RACCOURCIE dans la priorité", () => {
    const m = modele(M3);
    const p = (codes: CodeAdaptation[]) => expliquer(m, codes.map((code) => ({ code, points: 1, detail: "", jour: "mar" as const })));
    expect(p(["SEANCE_PLAFONNEE"])).toBe(`${m.raison_choix} Le mardi, je resserre un peu la séance pour qu'elle garde une durée raisonnable, la montée en charge reste complète.`);
    expect(p(["SEANCE_PLAFONNEE", "SEANCE_RACCOURCIE"])).toContain("je raccourcis");
    expect(p(["SEANCE_PLAFONNEE", "CRENEAU_LIBRE"])).toContain("je resserre");
  });

  it("MATERIEL_SOUS_UTILISE : 20 points pour un modèle force sans barre quand la salle a barre, disques, rack et banc", () => {
    const c = contraintes("debutant", "force_generale");
    const avec = adapter(modele(M5), semaine(["lun", "mer", "ven"], 75), c, protos);
    expect(avec.adaptations.map((x) => [x.code, x.points])).toEqual([["MATERIEL_SOUS_UTILISE", 20]]);
    const sans = adapter(modele(M5), semaine(["lun", "mer", "ven"], 75, ["barre", "disques", "rack", "halteres", "banc"].filter((x) => x !== "rack")), c, protos);
    expect(sans.adaptations).toEqual([]);
  });
});

describe("zones dites → jetons du README", () => {
  it("mot entier, accents retirés ; sinon null (restriction gérée par le prompt seul)", () => {
    expect(["genou droit", "Épaule gauche", "bas du dos", "les poignets", "coude", "dos", "mollet"].map(jetonZone)).toEqual(["genou", "epaule", "bas_du_dos", "poignet", "coude", null, null]);
  });
});
