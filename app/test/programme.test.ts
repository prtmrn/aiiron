// Outil programme : contrat de docs/architecture.md 4.4. Profils fictifs, aucun appel réseau.
import { describe, expect, it } from "vitest";
import { controlerSortie } from "../src/controle";
import { creerMagasin } from "../src/magasin";
import { enResultatMcp } from "../src/outils";
import { programme } from "../src/programme";
import { signalerSante } from "../src/sante";
import { outilsProposes } from "../src/serveur";

const barre = { type: "barre" as const, barre_kg: 20, increment_kg: 2.5 };
const COMPLET = ["barre", "disques", "rack", "banc", "banc_inclinable", "banc_lombaires", "halteres", "poulie", "machines", "presse", "barre_traction", "elastique"];
const PROFIL = {
  objectif: "force_generale",
  niveau: "debutant",
  creneaux: ["lun", "mer", "ven"].map((jour) => ({ jour, duree_min: 75, lieu: "salle" })),
  equipements: COMPLET,
  materiel: barre,
};
const REFS = { squat: 100, developpe_couche: 70, souleve_de_terre: 120, developpe_militaire: 45 };
const magasin = (profil: Record<string, unknown> = PROFIL, refs: Record<string, number> = REFS) => creerMagasin({ profil, references_e1rm: refs });

describe("programme", () => {
  it("profil vide : incomplet, still_to_ask dans l'ordre objectif, niveau, créneaux, matériel", () => {
    const r = programme({}, magasin({}, {}));
    expect(r.statut).toBe("incomplet");
    expect(r.still_to_ask.map((q) => q.cle)).toEqual(["objectif", "niveau", "creneaux", "equipements"]);
    r.guidance.forEach((g) => expect(g).not.toMatch(/\d/));
  });

  it("objectif hors vocabulaire dans le profil : redemandé", () => {
    expect(programme({}, magasin({ ...PROFIL, objectif: "être en forme" })).still_to_ask.map((q) => q.cle)).toEqual(["objectif"]);
  });

  it("profil complet : modèle force débutant, trois séances à quatre blocs, charges en kg, explication sans chiffre", () => {
    const r = programme({}, magasin());
    expect(r.statut).toBe("ok");
    expect(r.resultat!.modele.id).toBe("force-3j-corps-entier");
    expect(r.resultat!.seances.map((s) => s.jour)).toEqual(["lun", "mer", "ven"]);
    expect(r.resultat!.seances[0].blocs.map((b) => b.type)).toEqual(["echauffement_general", "preparation_specifique", "corps", "retour_au_calme"]);
    expect(r.resultat!.seances[0].blocs[2].items[0].lignes[0].charge_kg).toBeGreaterThan(20);
    expect(r.resultat!.explication).not.toMatch(/\d/);
    expect(r.still_to_ask).toEqual([]);
  });

  it("sans référence : séances au ressenti, still_to_ask des données de charge", () => {
    const r = programme({}, magasin(PROFIL, {}));
    expect(r.statut).toBe("ok");
    expect(r.still_to_ask.map((q) => q.cle)).toEqual(["squat", "developpe_couche", "souleve_de_terre", "developpe_militaire"].map((x) => `1rm_ou_serie_a_fond.${x}`));
    expect(r.resultat!.seances[0].blocs[2].items[0].etalonnage).toBe(true);
  });

  it("surcharges et semaines : deux semaines, puis créneaux donnés pour cette demande", () => {
    expect(programme({ semaines: 2 }, magasin()).resultat!.seances.map((s) => s.semaine)).toEqual([1, 1, 1, 2, 2, 2]);
    const r = programme({ surcharges: { creneaux: [{ jour: "mar", duree_min: 75, lieu: "salle" }, { jour: "jeu", duree_min: 75, lieu: "salle" }, { jour: "sam", duree_min: 75, lieu: "salle" }] } }, magasin());
    expect(r.resultat!.seances.map((s) => s.jour)).toEqual(["mar", "jeu", "sam"]);
  });

  it("restriction douleur à l'épaule (zone dite) : l'explication le dit et oriente vers un professionnel", () => {
    const r = programme({}, magasin({ ...PROFIL, restrictions: [{ zone: "épaule droite", motif: "douleur" }] }));
    expect(r.resultat!.explication).toMatch(/épaule.*professionnel de santé/);
  });

  it("drapeau rouge du jour : refus, et l'outil n'est même pas proposé", () => {
    const m = magasin();
    expect(outilsProposes(m).map((t) => t.name)).toContain("programme");
    signalerSante(m, { type: "drapeau_rouge" }, "m1");
    expect(programme({}, m)).toMatchObject({ statut: "refuse", resultat: null });
    expect(outilsProposes(m).map((t) => t.name)).not.toContain("programme");
  });

  it("contrôle de sortie : les charges, séries et durées du résultat sont acceptées, un chiffre inventé non", () => {
    const m = magasin();
    const journal: unknown[] = [];
    enResultatMcp(() => programme({}, m), journal);
    const s = (journal[0] as { seances: { duree_estimee_min: number; blocs: [unknown, unknown, { items: { lignes: { charge_kg: number }[] }[] }] }[] }).seances[0];
    const kg = s.blocs[2].items[0].lignes[0].charge_kg;
    const texte = `Lundi : squat à ${String(kg).replace(".", ",")} kg, séance de ${s.duree_estimee_min} min.`;
    expect(controlerSortie(texte, "normal", { resultats: journal, profil: m.profil, messages: [] })).toEqual([]);
    expect(controlerSortie("Squat à 333 kg.", "normal", { resultats: journal, profil: m.profil, messages: [] })).toHaveLength(1);
  });
});
