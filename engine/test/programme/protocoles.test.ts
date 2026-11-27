// Chargeur des protocoles (docs/architecture.md, P6) : blocs JSON des fiches d'échauffement, de mobilité et d'étirements.
import { describe, expect, it } from "vitest";
import { chargerProtocoles, extraireProtocole, itemsMobilite, resoudreRef } from "../../src/programme/protocoles";
import { lireFiches } from "./fiches";

const fiches = lireFiches();
const p = chargerProtocoles(fiches);

describe("extraction des blocs JSON", () => {
  it("chaque fiche de protocole a exactement un bloc dont l'id est celui de la fiche", () => {
    expect(Object.keys(p).sort()).toEqual(Object.keys(fiches).sort());
    for (const [id, proto] of Object.entries(p)) expect((proto as { id: string }).id).toBe(id);
    expect(Object.keys(p)).toEqual(expect.arrayContaining(["echauffement-force", "mobilite-modules", "etirements-regles", "retour-au-calme-musculation"]));
  });

  it("un bloc d'exemple d'une autre fiche n'est pas pris ; bloc absent, en double ou illisible → erreur", () => {
    const md = "```json\n{ \"id\": \"autre\" }\n```\ntexte\n```json\n{ \"id\": \"x\", \"v\": 1 }\n```\n";
    expect(extraireProtocole("x", md)).toEqual({ id: "x", v: 1 });
    expect(() => extraireProtocole("y", md)).toThrow(/0 bloc/);
    expect(() => extraireProtocole("x", md + md)).toThrow(/2 bloc/);
    expect(() => extraireProtocole("x", "```json\n{ \"id\": \"x\", }\n```")).toThrow(/illisible/);
  });
});

describe("résolution des ref", () => {
  it("versions standard et courte de l'échauffement force (10 et 6 min)", () => {
    expect(resoudreRef(p, "echauffement-force#versions.standard.duree_min")).toBe(10);
    expect(resoudreRef(p, "echauffement-force#versions.courte.duree_min")).toBe(6);
    expect(resoudreRef(p, "retour-au-calme-musculation#versions.courte.duree_min")).toBe(3);
  });

  it("ancre d'un modèle (mobilite-musculation#avant.full) : 4 exercices en standard, les 2 premiers en courte", () => {
    const std = resoudreRef(p, "mobilite-musculation#avant.full") as { ex: string }[];
    const courte = resoudreRef(p, "mobilite-musculation#avant.full", "courte") as { ex: string }[];
    expect(std.map((x) => x.ex)).toEqual(["mq-90-90", "mq-passage-epaules", "1604", "mq-cercles-bras"]);
    expect(courte).toEqual(std.slice(0, 2));
  });

  it("ref d'une étape d'échauffement (mobilite-force#avant-courte) complétée par le mouvement", () => {
    expect((resoudreRef(p, "mobilite-force#avant-courte.squat") as { ex: string }[]).map((x) => x.ex)).toEqual(["mq-genou-mur", "mq-90-90"]);
  });

  it("ref inconnue → erreur", () => {
    expect(() => resoudreRef(p, "mobilite-inconnue#avant")).toThrow(/Protocole inconnu/);
    expect(() => resoudreRef(p, "mobilite-force#avant.course")).toThrow(/introuvable/);
  });

  it("items de mobilité avec le dosage de leur module (mobilite-modules)", () => {
    const items = itemsMobilite(p, resoudreRef(p, "mobilite-force#avant-courte.squat"));
    expect(items).toEqual([
      { ex: "mq-genou-mur", nom_fr: "Genou au mur (mobilité de cheville)", series: 1, reps: 10, par_cote: true, intensite: "talon au sol" },
      { ex: "mq-90-90", nom_fr: "Bascules de hanche 90/90", series: 1, reps: 6, par_cote: true, intensite: "contrôlé" },
    ]);
    expect(() => itemsMobilite(p, [{ module: "cheville-dynamique", ex: "0043" }])).toThrow(/absent du module/);
  });

  it("listes avant / avant-courte de force et musculation : 4 et 2 exercices, tous dans mobilite-modules", () => {
    // course et hyrox_crossfit ont d'autres structures (choix selon terrain, priorités) : hors programme v1
    for (const id of ["mobilite-force", "mobilite-musculation"]) {
      const f = p[id] as Record<string, Record<string, unknown>>;
      for (const [v, n] of [["avant", 4], ["avant-courte", 2]] as const)
        for (const liste of Object.values(f[v])) expect(itemsMobilite(p, liste)).toHaveLength(n);
    }
  });
});
