// Données communes aux tests du moteur programme (profils fictifs).
import { chargerProtocoles, type Contraintes, type Creneau, type Jour, type Modele, type SemaineType } from "../../src/programme";
import { lireFiches, lireModeles } from "./fiches";

export const protos = chargerProtocoles(lireFiches());
export const modeles = lireModeles<Modele>();
export const modele = (id: string) => modeles.find((m) => m.id === id)!;
export const M1 = "force-3j-corps-entier";
export const M2 = "force-4j-haut-bas";
export const M3 = "force-5j-powerlifting";
export const M4 = "force-2j-corps-entier";
export const M5 = "force-3j-halteres";

// selection-et-adaptation.md, Exemples : matériel « complet »
export const COMPLET = ["barre", "disques", "rack", "banc", "banc_inclinable", "banc_lombaires", "halteres", "poulie", "machines", "presse", "barre_traction", "elastique"];
export const semaine = (jours: (Jour | [Jour, number])[], duree: number, materiel = COMPLET): SemaineType => ({
  creneaux: jours.map((j): Creneau => (Array.isArray(j) ? { jour: j[0], duree_min: j[1], lieu: "salle" } : { jour: j, duree_min: duree, lieu: "salle" })),
  materiel_par_lieu: { salle: materiel },
});
export const contraintes = (niveau: Contraintes["niveau"], objectif: Contraintes["objectif"], extra: Partial<Contraintes> = {}): Contraintes => ({ niveau, objectif, ...extra });
