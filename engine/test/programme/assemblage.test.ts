// Assemblage d'une séance complète (skill seance-complete, architecture P6-P7). Profil fictif.
import { describe, expect, it } from "vitest";
import { programme, VERSION_PROGRAMME } from "../../src/programme";
import { contraintes, modele, modeles, protos, semaine } from "./commun";

const BARRE = { type: "barre" as const, barre_kg: 20, increment_kg: 2.5 };
const REFS = { squat: 100, developpe_couche: 70, souleve_de_terre: 120, developpe_militaire: 45 };
const lancer = (refs: Record<string, number>, o = {}) => programme(semaine(["lun", "mer", "ven"], 75), contraintes("debutant", "force_generale"), modeles, refs, protos, o);

describe("séance A du modèle force débutant (squat et développé couché)", () => {
  const r = lancer(REFS, { materiel: BARRE });
  const a = r.seances[0];

  it("quatre blocs dans l'ordre, version du moteur jointe", () => {
    expect(a.blocs.map((b) => b.type)).toEqual(["echauffement_general", "preparation_specifique", "corps", "retour_au_calme"]);
    expect(r.version_moteur).toBe(VERSION_PROGRAMME);
    expect(r.manque).toEqual({ e1rm: [], materiel: false });
  });

  it("charges en kg, multiples de 2,5, et montée en charge en kg avant chaque principal", () => {
    const squat = a.blocs[2].items.find((i) => i.id_moteur_force === "squat")!;
    expect(squat.etalonnage).toBe(false);
    for (const l of squat.lignes) expect((l.charge_kg! * 10) % 25).toBe(0);
    const montees = a.blocs[1].items.filter((i) => i.nature === "montee_en_charge");
    expect(montees.map((m) => m.avant)).toEqual(["0043", "0025"]);
    for (const m of montees) {
      expect(m.paliers!.length).toBeGreaterThan(0);
      expect(m.paliers!.every((p) => p.charge_kg < m.charge_travail_kg!)).toBe(true);
    }
  });

  it("RAC-F3 : étirements des muscles du squat et du couché", () => {
    const etir = a.blocs[3].items.find((i) => i.nature === "etirements_statiques")!;
    expect(etir.items.map((x) => x.groupe)).toEqual(["quadriceps", "pectoraux", "fessiers", "triceps", "adducteurs"]);
  });

  it("tient dans le créneau", () => expect(a.duree_estimee_min).toBeLessThanOrEqual(a.duree_creneau_min));
});

describe("données manquantes et options", () => {
  it("sans e1RM : charges au ressenti (étalonnage) et still_to_ask des quatre mouvements de base", () => {
    const r = lancer({});
    expect(r.manque.e1rm).toEqual(["squat", "developpe_couche", "souleve_de_terre", "developpe_militaire"]);
    expect(r.seances.flatMap((s) => s.blocs[2].items).every((i) => i.etalonnage && i.lignes.every((l) => l.charge_kg === null))).toBe(true);
  });

  it("e1RM sans matériel : aucune charge en kg, matériel demandé", () => {
    const r = lancer(REFS);
    expect(r.manque.materiel).toBe(true);
    expect(r.seances[0].blocs[2].items[0].lignes[0].charge_kg).toBeNull();
  });

  it("activation retirée (supprimable)", () => {
    const natures = lancer(REFS, { materiel: BARRE }).seances[0].blocs[1].items.map((i) => i.nature);
    expect(natures).toContain("activation");
    expect(lancer(REFS, { materiel: BARRE, activation: false }).seances[0].blocs[1].items.map((i) => i.nature)).not.toContain("activation");
  });
});

describe("exercices sans id_moteur_force (haltères, élastique, poids du corps)", () => {
  it("musculation à la maison : montée en charge M2 au ressenti sur les principaux chargés, rien sur les pompes, aucun kilo", () => {
    const r = programme(semaine(["lun", "mer", "ven"], 75, ["halteres", "elastique"]), contraintes("debutant", "hypertrophie"), [modele("hypertrophie-3j-maison")], {}, protos, { materiel: BARRE });
    const a = r.seances[0];
    const montees = a.blocs[1].items.filter((i) => i.nature === "montee_en_charge");
    expect(montees.map((m) => [m.avant, m.regle, m.paliers])).toEqual([["0413", "M2", null]]); // 0662 pompes : poids du corps
    expect(r.seances.flatMap((s) => s.blocs[2].items).every((i) => i.lignes.every((l) => l.charge_kg === null))).toBe(true);
  });

  it("force : principal sans schéma remplaçant un squat (0410 pour 1760 et 0413 exclus) : mobilité du squat, échelle « Lourd » au ressenti", () => {
    const c = contraintes("debutant", "force_generale", { exercices_exclus: ["1760", "0413"] });
    const r = programme(semaine(["lun", "mer", "ven"], 75, ["halteres", "banc"]), c, [modele("force-3j-halteres")], {}, protos);
    const a = r.seances[0];
    expect(a.blocs[2].items[0]).toMatchObject({ exercice: "0410", remplace: "1760" });
    const mob = a.blocs[1].items.find((i) => i.nature === "mobilite_dynamique")!;
    expect(mob.items.map((x) => x.ex)).toContain("mq-genou-mur");
    expect(a.blocs[1].items.filter((i) => i.nature === "montee_en_charge").map((m) => [m.avant, m.regle, m.echelle])).toEqual([["0410", "R2", "lourd"], ["0289", "R2", "lourd"]]);
    expect(a.blocs[3].items.find((i) => i.nature === "etirements_statiques")!.items.map((x) => x.groupe)[0]).toBe("quadriceps");
  });
});
