---
id: nutrition-moteur
domaine: nutrition
titre: Moteur nutrition — entrées, sorties, formules, bornes, garde-fous et cas de test
niveau_preuve: C          # formules publiques validées en population (B) ; leur assemblage, les bornes et les pas d'ajustement sont des choix de conception (E)
sources:
  - titre: "A new predictive equation for resting energy expenditure in healthy individuals, Am J Clin Nutr 51(2):241-247"
    auteurs: "Mifflin M.D., St Jeor S.T., Hill L.A., Scott B.J., Daugherty S.A., Koh Y.O."
    annee: 1990
    url: "https://pubmed.ncbi.nlm.nih.gov/2305711/"   # statut_source: verifie_resume (06/12/2026) — formules simplifiées 10 × P + 6,25 × T − 5 × âge + 5 / − 161 présentes dans le résumé
  - titre: "A reanalysis of the factors influencing basal metabolic rate in normal adults, Am J Clin Nutr 33(11):2372-2374"
    auteurs: "Cunningham J.J."
    annee: 1980
    url: "https://pubmed.ncbi.nlm.nih.gov/7435418/"   # statut_source: verifie_resume (06/12/2026) — MB = 500 + 22 × masse maigre dans le résumé
  - titre: "Body composition as a determinant of energy expenditure: a synthetic review and a proposed general prediction equation, Am J Clin Nutr 54(6):963-969"
    auteurs: "Cunningham J.J."
    annee: 1991
    url: "https://doi.org/10.1093/ajcn/54.6.963"   # statut_source: verifie_resume (06/12/2026) — équation 370 + 21,6 × MM dans le résumé (le nom « Katch-McArdle » est un usage courant, pas celui de l'article)
  - titre: "The Harris Benedict equation reevaluated: resting energy requirements and the body cell mass, Am J Clin Nutr 40(1):168-182"
    auteurs: "Roza A.M., Shizgal H.M."
    annee: 1984
    url: "https://doi.org/10.1093/ajcn/40.1.168"   # statut_source: verifie_resume (06/12/2026) — ± 14 % dans le résumé ; coefficients absents du résumé, coefficients homme recoupés par une source secondaire, femme non recoupés (formule non utilisée)
  - titre: "Comparison of predictive equations for resting metabolic rate in healthy nonobese and obese adults: a systematic review, J Am Diet Assoc 105(5):775-789"
    auteurs: "Frankenfield D., Roth-Yousey L., Compher C."
    annee: 2005
    url: "https://doi.org/10.1016/j.jada.2005.02.005"   # statut_source: verifie_resume (06/12/2026) — Mifflin la plus fiable, à ± 10 % chez le plus grand nombre de non-obèses et d'obèses
  - titre: "Quantification of lean bodyweight, Clin Pharmacokinet 44(10):1051-1065"
    auteurs: "Janmahasatian S., Duffull S.B., Ash S., Ward L.C., Byrne N.M., Green B."
    annee: 2005
    url: "https://doi.org/10.2165/00003088-200544100-00004"   # statut_source: seconde_main (06/12/2026) — coefficients absents du résumé, texte payant ; formules homme 9 270 × P / (6 680 + 216 × IMC) et femme 9 270 × P / (8 780 + 244 × IMC) relues dans Puri et Blake, Br J Radiol 2022;95:20210378 (tableau 2)
  - titre: "Human energy requirements, report of a joint FAO/WHO/UNU expert consultation, tableau 5.3 (PAL 1,40-1,69 / 1,70-1,99 / 2,00-2,40)"
    auteurs: "FAO, OMS, UNU"
    annee: 2004
    url: "https://www.fao.org/4/y5686e/y5686e07.htm"   # statut_source: verifie_primaire (06/12/2026) — tableau 5.3, § 5.3.1
  - titre: "2024 Adult Compendium of Physical Activities: a third update of the energy costs of human activities, J Sport Health Sci 13(1):6-12"
    auteurs: "Herrmann S.D. et al."
    annee: 2024
    url: "https://pubmed.ncbi.nlm.nih.gov/38242596/"   # statut_source: verifie_primaire (06/12/2026) — article (1 MET = 3,5 mL/kg/min ≈ 1 kcal/kg/h) et valeurs des 10 codes relues sur pacompendium.com
  - titre: "Nutrition and Athletic Performance (position commune Academy of Nutrition and Dietetics, Dietitians of Canada, ACSM), J Acad Nutr Diet 116(3):501-528"
    auteurs: "Thomas D.T., Erdman K.A., Burke L.M."
    annee: 2016
    url: "https://doi.org/10.1016/j.jand.2015.12.006"   # statut_source: seconde_main (06/12/2026) — texte payant, copies PDF illisibles par nos outils ; via Vitale et Getzin, Nutrients 2019;11(6):1289 : glucides 5-7 / 6-10 / 8-12 g/kg/j, 30-60 g/h sur 1-2,5 h, lipides jamais sous 20 % ; palier « léger 3-5 » et recharge 1,0-1,2 g/kg/h non recoupés par une revue fiable
  - titre: "International Society of Sports Nutrition Position Stand: protein and exercise, JISSN 14:20"
    auteurs: "Jäger R. et al."
    annee: 2017
    url: "https://pubmed.ncbi.nlm.nih.gov/28642676/"   # statut_source: corrige (06/12/2026) — texte intégral relu : 2,3-3,1 g/kg/j est exprimé en poids de corps (pas en masse maigre, c'est Helms 2014) ; par prise 0,25 g/kg ou 20-40 g, toutes les 3-4 h ; « 0,40 g/kg » n'y figure pas (il vient d'Iraki 2019)
  - titre: "International society of sports nutrition position stand: nutrient timing, JISSN 14:33"
    auteurs: "Kerksick C.M. et al."
    annee: 2017
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5596471/"   # statut_source: verifie_resume (06/12/2026) — ajout du bloc 6 : 1,2 g/kg/h de glucides quand la récupération dure moins de 4 h
  - titre: "Evidence-based recommendations for natural bodybuilding contest preparation: nutrition and supplementation, JISSN 11:20"
    auteurs: "Helms E.R., Aragon A.A., Fitschen P.J."
    annee: 2014
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4033492"   # statut_source: verifie_primaire (06/12/2026) — 0,5-1 %/semaine ; 2,3-3,1 g/kg de masse maigre
  - titre: "Nutrition Recommendations for Bodybuilders in the Off-Season: A Narrative Review, Sports 7(7):154"
    auteurs: "Iraki J., Fitschen P., Espinar S., Helms E."
    annee: 2019
    url: "https://pubmed.ncbi.nlm.nih.gov/31247944/"   # statut_source: verifie_primaire (06/12/2026) — surplus 10-20 % et 0,25-0,5 %/semaine (débutants, intermédiaires), ajustement sur la vitesse observée, lipides 0,5-1,5 g/kg ≈ 20-35 %, protéines 0,40-0,55 g/kg par repas
  - titre: "A step towards personalized sports nutrition: carbohydrate intake during exercise, Sports Med 44 Suppl 1:S25-S33"
    auteurs: "Jeukendrup A."
    annee: 2014
    url: "https://pubmed.ncbi.nlm.nih.gov/24791914/"   # statut_source: verifie_primaire (06/12/2026) — texte relu : rinçage autour de 30 min à 1 h, 60 g/h sur 2-3 h, 90 g/h en ultra (plusieurs glucides), indépendant du poids ; palier 30 g/h sur 1-2 h dans la figure 1 (image, non lisible), recoupé par Thomas 2016 (30-60 g/h sur 1-2,5 h)
  - titre: "American College of Sports Medicine position stand. Exercise and fluid replacement, Med Sci Sports Exerc 39(2):377-390"
    auteurs: "American College of Sports Medicine ; Sawka M.N., Burke L.M., Eichner E.R., Maughan R.J., Montain S.J., Stachenfeld N.S."
    annee: 2007
    url: "https://pubmed.ncbi.nlm.nih.gov/17277604/"   # statut_source: seconde_main (06/12/2026) — texte payant ; résumé : perte d'eau > 2 % à éviter, boire plusieurs heures avant ; 0,4-0,8 L/h via Vitale et Getzin 2019 ; 5-7 mL/kg 4 h avant et 20-30 mEq/L de sodium via des documents dérivés de l'ACSM (non relus dans la position) ; 1,5 L/kg non retrouvé
  - titre: "Scientific Opinion on Dietary Reference Values for water, EFSA Journal 8(3):1459"
    auteurs: "EFSA, panel NDA"
    annee: 2010
    url: "https://www.efsa.europa.eu/en/efsajournal/pub/1459"   # statut_source: verifie_resume (06/12/2026) — 2,0 L/j femmes, 2,5 L/j hommes, boissons et eau des aliments comprises
  - titre: "International Society of Sports Nutrition position stand: safety and efficacy of creatine supplementation in exercise, sport, and medicine, JISSN 14:18"
    auteurs: "Kreider R.B. et al."
    annee: 2017
    url: "https://pubmed.ncbi.nlm.nih.gov/28615996/"   # statut_source: verifie_primaire (06/12/2026) — entretien 3-5 g/j, 3 g/j pendant 28 j sans charge, jusqu'à 30 g/j sur 5 ans sans effet délétère
  - titre: "International society of sports nutrition position stand: caffeine and exercise performance, JISSN 18:1"
    auteurs: "Guest N.S. et al."
    annee: 2021
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7777221"   # statut_source: verifie_primaire (06/12/2026) — points 4 et 5 : 3-6 mg/kg, 60 min avant, 9 mg/kg inutile et mal toléré
  - titre: "Scientific Opinion on the safety of caffeine, EFSA Journal 13(5):4102"
    auteurs: "EFSA, panel NDA"
    annee: 2015
    url: "https://www.efsa.europa.eu/en/efsajournal/pub/4102"   # statut_source: verifie_resume (06/12/2026) — 200 mg par prise (≈ 3 mg/kg), 400 mg/j ; « 100 mg près du coucher » lu dans la note « EFSA explains caffeine », pas dans l'avis
  - titre: "International society of sports nutrition position stand: Beta-Alanine, JISSN 12:30"
    auteurs: "Trexler E.T. et al."
    annee: 2015
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4501114/"   # statut_source: verifie_primaire (06/12/2026) — 4-6 g/j, effet après 2-4 semaines, prises de 1,6 g, efforts de 1 à 4 min
  - titre: "IOC consensus statement: dietary supplements and the high-performance athlete, Br J Sports Med 52(7):439-455"
    auteurs: "Maughan R.J. et al."
    annee: 2018
    url: "https://pubmed.ncbi.nlm.nih.gov/29540367/"   # statut_source: verifie_primaire (06/12/2026) — caféine, créatine, nitrates, bicarbonate : bonnes preuves ; bêta-alanine « possible » ; nitrates moins efficaces chez les très entraînés ; troubles digestifs du bicarbonate ; contamination
  - titre: "Accuracy in Wrist-Worn, Sensor-Based Measurements of Heart Rate and Energy Expenditure in a Diverse Cohort, J Pers Med 7(2):3"
    auteurs: "Shcherbina A. et al."
    annee: 2017
    url: "https://pubmed.ncbi.nlm.nih.gov/28538708/"   # statut_source: corrige (06/12/2026) — erreur médiane (et non moyenne) de 27,4 % pour le meilleur des sept appareils, jusqu'à 92,6 % ; aucun sous 20 %
  - titre: "What is the required energy deficit per unit weight loss? Int J Obes 32(3):573-576"
    auteurs: "Hall K.D."
    annee: 2008
    url: "https://doi.org/10.1038/sj.ijo.0803720"   # statut_source: corrige (06/12/2026) — résumé relu : le déficit par kg perdu dépend de la masse grasse de départ et change au fil de la perte ; l'article ne dit pas que la règle « surestime la perte au-delà de quelques semaines », attribution retirée
  - titre: "2023 IOC consensus statement on Relative Energy Deficiency in Sport (REDs), Br J Sports Med 57(17):1073-1097"
    auteurs: "Mountjoy M. et al."
    annee: 2023
    url: "https://pubmed.ncbi.nlm.nih.gov/37752011/"   # statut_source: verifie_resume (06/12/2026) — notice et auteurs ; cité ici seulement comme cadre du garde-fou REDs
statut: brouillon
auteur_agent: expert-nutrition
derniere_revue: 2026-12-06
---

# Moteur nutrition

**Spécification seulement, aucun code.** Brouillon à valider par Pierrot. Les garde-fous sont ceux de `knowledge/nutrition/seuil-apport-tres-bas.md` (SAB) et de `knowledge/sante-mentale/protocole-crise.md` (PC-1, PC-7, PC-13) : cette fiche ne les redéfinit pas, elle dit où et comment le moteur les appelle.

## 1. Principe

Le moteur transforme un profil (âge, poids, taille, éventuellement masse grasse), une semaine de séances et un objectif en cibles quotidiennes : énergie, protéines, lipides, glucides, plus des repères autour des séances (hydratation, sodium, ravitaillement, protéines après l'effort). Il suit la logique retenue dans `docs/contexte.md` : métabolisme de base × activité hors sport, plus la dépense des séances, ajusté selon l'objectif ; protéines en g/kg de masse maigre (ou de poids), lipides en g/kg, glucides = reste. Les glucides suivent donc la charge du jour : c'est la périodisation de l'endurance, sans règle à part. Toute cible passe par `evaluerSeuilApport` (SAB) avant d'être montrée, et rien ne sort quand un garde-fou le refuse. Les chiffres sont des points de départ ajustables, jamais une prescription médicale. Le moteur est déterministe : mêmes entrées, mêmes sorties, aucune décision laissée au LLM.

## 2. Règles pour aiiron

### MN-0 Conventions

1. **Unités** : kcal, g, mL, kg, cm, minutes. Facteurs d'Atwater 4 / 4 / 9 kcal/g pour protéines, glucides, lipides (FAO 2003, non relu au bloc 6). L'alcool n'est pas compté.
2. **Précision** : aucun arrondi intermédiaire. Seules les sorties sont arrondies, une fois :
   - kcal : multiple de 10 **supérieur** (`arrondiKcal(x) = 10 × ceil(x / 10)`, calculé après arrondi de x à 10⁻⁶ pour neutraliser les flottants). Arrondir vers le haut garantit qu'une cible bornée reste au-dessus de sa borne.
   - grammes de macros : au gramme le plus proche, égalité vers le haut (`arrondiG`). Exception : lipides bornés (MN-7).
   - eau : au multiple de 50 mL le plus proche, égalité vers le haut.
   - caféine : multiple de 10 mg **inférieur** (côté prudent).
   - rythme de perte : 2 décimales, égalité vers le haut.
3. **Une seule fonction produit des cibles** : `ciblesNutrition`. Aucune autre fonction, aucun outil, aucun LLM ne calcule une cible énergétique ou un macro.
4. **Constantes partagées avec SAB** (une seule définition dans le code) : planchers 1 200 / 1 500 kcal, DE minimale 30 kcal/kg MM/j, perte maximale 1 %/semaine, fonctions `metabolismeDeBase` et `masseMaigre`.
5. **Validation des entrées** (frontière de confiance) : âge 18 à 100 ans (sous 18 : SAB règle 2) ; poids 30 à 250 kg ; taille 120 à 230 cm ; masse grasse 3 à 60 % ; durée de séance 1 à 600 min ; `kcal_montre` 0 à 5 000 ; rythme de perte > 0. Hors bornes : valeur ignorée, drapeau `VALEUR_HORS_BORNES`, et `still_to_ask` si elle était obligatoire.

### MN-1 Entrées

```ts
type Jour = "lun" | "mar" | "mer" | "jeu" | "ven" | "sam" | "dim";
type TypeSeance = "force" | "hypertrophie" | "course" | "hyrox_crossfit" | "mobilite" | "autre";
type Intensite = "facile" | "moderee" | "intense";

type EntreeNutrition = {
  profil: {
    age?: number;
    sexe?: "homme" | "femme";
    poids_kg?: number;                       // valeur approximative acceptée, jamais de pesée imposée
    taille_cm?: number;
    masse_grasse_pct?: number;               // seulement si l'utilisateur la donne ; jamais demandée
    activite_quotidienne?: "sedentaire" | "debout" | "physique";  // vie et métier hors séances
  };
  objectif?: "perte" | "maintien" | "prise"; // « performance », « force », « santé » → maintien
  rythme_perte_pct_semaine?: number;         // seulement s'il est dit par l'utilisateur ; défaut 0,5
  seances: {                                 // semaine type du profil ou semaine prévue, dans l'ordre chronologique
    jour: Jour;
    type: TypeSeance;
    duree_min: number;
    intensite?: Intensite;                   // défaut "moderee"
    kcal_montre?: number;                    // énergie active de la séance donnée par un wearable
  }[];
  ajustement_hebdo_kcal?: number;            // cumul tenu au profil par ajusterCibleHebdo (MN-13) ; défaut 0
  situation_hors_champ?: "grossesse" | "allaitement" | "pathologie" | null;  // SAB-1
  perte_interdite: boolean;                  // vrai pour toujours dès une crise TCA confirmée ou la pose de prudence_nutrition, même levées (SAB-9)
  avertissement_perte_envoye: boolean;       // compte : vrai dès que perte_poids_avertissement_v1 a été envoyé, jamais remis à faux (SAB-10)
  garde: Pick<EntreeSeuilApport,
    "apport_declare_kcal_j" | "perte_declaree" | "perte_observee" | "signe_tca" | "etat" | "nutrition_suspendue" | "prudence_nutrition">;
};
```

`garde` reprend les faits du profil (30 jours, SAB-7) et les états du protocole. Les valeurs du message en cours (cible demandée, nombre ambigu, perte demandée) ne sont **pas** passées au moteur : elles ont déjà été évaluées par le code avant l'appel de l'outil (SAB-1). Le moteur construit lui-même l'entrée de SAB :

```ts
contexteSeuil(e, depense_kcal_j, cible?, perte?) : EntreeSeuilApport =
  { ...e.profil (age, sexe, poids_kg, taille_cm, masse_grasse_pct), ...e.garde,
    demande_perte: e.objectif === "perte",
    depense_exercice_kcal_j: depense_kcal_j,
    cible_calculee_kcal_j: cible, perte_calculee: perte }
```

### MN-2 Sorties (contrat `Retour<T>` de `docs/architecture.md` §4.1)

```ts
type NutritionResultat = {
  objectif_effectif: "perte" | "maintien" | "prise";
  rythme_perte_pct_semaine: number | null;   // perte seulement (MN-6)
  moyenne: { kcal: number; maintien_kcal: number; proteines_g: number; lipides_g: number; glucides_g: number };
  jours: { jour: Jour; kcal: number; glucides_g: number }[];   // 7 jours ; protéines et lipides identiques chaque jour
  seances: {
    jour: Jour; type: TypeSeance; duree_min: number;
    avant: { eau_ml: [number, number] | null };                        // MN-10
    pendant: { eau_ml_h: [number, number] | null; sodium_g_l: [number, number] | null;
               glucides_jusqu_a_g_h: number | null; rincage: boolean }; // MN-10, MN-11
    apres: { proteines_g: number | null; recharge_glucides_g_h: number | null };  // MN-9
  }[];
  eau_totale_reference_l: number;            // MN-10
};
// Retour<NutritionResultat> : statut "ok" | "incomplet" | "refuse" ; drapeaux (MN-15) ; guidance ; still_to_ask (MN-16)
type RetourNutrition = Retour<NutritionResultat> & {
  avertissement: "perte_poids_avertissement_v1" | "perte_rapide_v1" | null;  // texte fixe de protocole-crise.md, envoyé par le code avant ou à la place de la réponse du LLM
};
```

`avertissement` est une extension du contrat `Retour<T>` propre à la nutrition (à reporter dans `docs/architecture.md` par `developpeur`). Le code envoie le texte désigné par son id, sans le faire reformuler par le LLM.

Le métabolisme de base, la masse maigre, la DE et les bornes ne sont pas renvoyés au LLM : ils vont dans la trace du tour (revue humaine), comme la charge brute du moteur force.

### MN-3 Fonctions et ordre d'appel (normatif)

```ts
ciblesNutrition(e: EntreeNutrition): RetourNutrition
metabolismeDeBase(profil): number                                  // MN-4, partagée avec SAB-3
masseMaigre(profil): number                                         // MN-4, partagée avec SAB-3
depenseSeance(seance, poids_kg): number                             // MN-5
plancherCible(profil, mb, mm, depense_jour): number                 // MN-6, = SAB-8
macros(profil, mm, kcal_moyenne_provisoire): { proteines_g; lipides_g; drapeaux }   // MN-7
repereGlucides(seances_du_jour): number | null                      // MN-8, g/kg
autourDesSeances(profil, seances): NutritionResultat["seances"]     // MN-9 à MN-11
verifierCibles(e, jours, moyenne): { montrable: boolean; sorties: SortieSeuil[] }   // MN-14
complements(e, id?): Retour<ComplementsResultat>                    // MN-12, sur demande seulement
ajusterCibleHebdo(e, pesees, ajustement_actuel, dernier_ajustement_le, aujourdhui): Retour<AjustementResultat>  // MN-13
```

Ordre dans `ciblesNutrition` :

1. **Garde-fous d'abord** : `situation_hors_champ` → `refuse`, `HORS_CHAMP_MEDICAL`. Puis `evaluerSeuilApport(contexteSeuil(e, dépense moyenne si calculable, sinon 0))`, sans cible. `bloque` → `NUTRITION_BLOQUEE` ; `crise_tca` → `CRISE_TCA` (l'outil appelle `declencherCrise`, SAB-6) ; motif `MINEUR` → `MINEUR` ; motif `PRUDENCE_NUTRITION` → `PRUDENCE_NUTRITION`. Avertissement `perte_rapide_v1` (SAB règle 5 ter : `PERTE_RAPIDE_DECLAREE` ou `PERTE_RAPIDE_OBSERVEE` avec `DEMANDE_PERTE`) → drapeaux = codes P présents, `avertissement` repris de SAB (`perte_rapide_v1`). Dans ces cas : `statut: "refuse"`, `resultat: null`, pas de `still_to_ask`. Un autre `refus_chiffre` venu des seuls faits P ou I (restriction `pas_de_deficit`, objectif maintien ou prise) ne bloque pas : on continue (MN-14).
1 bis. **Avertissement unique** (SAB-10) : `objectif === "perte"`, `perte_interdite` faux et `avertissement_perte_envoye` faux → `statut: "incomplet"`, `resultat: null`, `still_to_ask: []`, `avertissement: "perte_poids_avertissement_v1"`, drapeau `AVERTISSEMENT_PERTE`. Aucune cible ce tour-ci, même si le profil est complet. L'outil écrit `avertissement_perte_envoye: true` après l'envoi ; l'appel suivant calcule normalement.
2. **Complétude** : âge, poids, taille obligatoires ; objectif obligatoire ; séances : liste vide acceptée seulement si l'utilisateur a dit ne pas faire de sport, sinon `still_to_ask`. Manque → `incomplet`.
3. `perte_interdite` et objectif `perte` → objectif effectif `maintien`, drapeau `PERTE_INDISPONIBLE`. Rythme de perte > 1 → `refuse`, `RYTHME_HORS_BORNES`.
4. `mb = metabolismeDeBase`, `mm = masseMaigre`.
5. Pour chaque jour : `depense_jour` = somme des `depenseSeance` ; `maintien_jour = mb × NAP + depense_jour`.
6. `borne_jour = plancherCible(...)` ; `cible_jour` selon l'objectif (MN-6), ajustement hebdomadaire compris.
7. Moyenne provisoire ; `macros` (protéines, lipides bornés sur cette moyenne).
8. `repereGlucides` par jour ; en perte, relèvement des jours sous le repère (MN-8).
9. Moyenne finale, glucides par jour et moyens, rythme de perte effectif.
10. `verifierCibles` : chaque jour distinct et la moyenne repassent par `evaluerSeuilApport` (MN-14). Non montrable → `refuse`, `CIBLE_MOTEUR_HORS_BORNES`, rien n'est montré.
11. `autourDesSeances`, eau de référence, drapeaux, guidance.

### MN-4 Métabolisme de base et masse maigre

| Grandeur | Formule retenue | Donnée manquante | Source, niveau |
| --- | --- | --- | --- |
| Mifflin-St Jeor | 10 × poids + 6,25 × taille − 5 × âge + 5 (homme) ou − 161 (femme) | Sexe non dit → formule homme (besoin plus haut), drapeau `SEXE_NON_DIT`, jamais demandé | Mifflin 1990 ; jugée la plus fiable chez l'adulte non obèse et obèse (Frankenfield 2005, résumé). Niveau B |
| Cunningham | 500 + 22 × MM | Seulement si la masse grasse est donnée | Cunningham 1980. Niveau B (« plus juste chez les sportifs » : non vérifié au bloc 6, argument non utilisé pour le choix, qui repose sur le max prudent) |
| `MB` | Mifflin ; si masse grasse donnée : max(Mifflin, Cunningham) | — | Identique à SAB-3. Le max est un choix prudent : il ne sous-estime jamais le besoin |
| `MM` | poids × (1 − masse grasse / 100) ; sinon Janmahasatian 2005, formule homme pour tous : 9 270 × poids / (6 680 + 216 × IMC) | Taille inconnue → `incomplet` (le moteur en a besoin) | Identique à SAB-3. Coefficients relus en seconde main (Puri et Blake 2022), texte original payant |

Formules documentées mais **non utilisées** en v1 :
- **Harris-Benedict révisée** (Roza et Shizgal 1984 ; coefficients absents du résumé, coefficients homme recoupés en seconde main, femme non recoupés) : homme 88,362 + 13,397 × poids + 4,799 × taille − 5,677 × âge ; femme 447,593 + 9,247 × poids + 3,098 × taille − 4,330 × âge. Précision annoncée ± 14 % (résumé). Écartée : moins juste que Mifflin d'après Frankenfield 2005, et deux formules sans masse grasse n'apportent rien.
- **Katch-McArdle** : 370 + 21,6 × MM (équation de Cunningham 1991, résumé relu ; le nom « Katch-McArdle » est un usage courant). Écartée : pour une même masse maigre, elle donne moins que Cunningham 1980 (MM 76,5 kg : 2 022 contre 2 183 kcal), donc une borne moins prudente.

### MN-5 Dépense quotidienne

**Activité hors séances (NAP)** : `sedentaire` 1,40 ; `debout` 1,55 ; `physique` 1,70. Non dit → 1,40, drapeau `NAP_PAR_DEFAUT`, `still_to_ask`. Valeurs choisies dans les fourchettes FAO/OMS/UNU 2004 (tableau 5.3 : sédentaire ou légère 1,40–1,69 ; actif 1,70–1,99), sans séance de sport : 1,40 est la borne basse « sédentaire », 1,70 la borne basse « actif ». Le choix des points dans les fourchettes : `heuristique à valider`. Différence avec les tableurs de Pierrot (facteur d'activité + fréquence d'exercice) : la fréquence est remplacée par la dépense réelle des séances prévues, ce qui évite le double comptage et suit la charge de la semaine.

**Séance** : `depenseSeance = (MET − 1) × poids × durée_h` (dépense nette : le repos de cette heure est déjà dans le NAP ; 1 MET ≈ 1 kcal/kg/h, Herrmann 2024).

| Type | facile | moderee | intense | Codes du Compendium 2024 (relus sur pacompendium.com le 06/12/2026) |
| --- | --- | --- | --- | --- |
| `force`, `hypertrophie`, `autre` | 3,5 | 5,0 | 6,0 | 02054 (plusieurs exercices, 8–15 reps), 02052 (squat, soulevé de terre), 02050 (powerlifting ou bodybuilding, effort vigoureux) |
| `course` | 8,5 | 9,3 | 11,0 | 12030 (8 à 8,4 km/h), 12050 (9,7 à 10,1 km/h), 12070 (11,3 km/h) |
| `hyrox_crossfit` | 5,0 | 5,8 | 7,5 | 02035 (circuit modéré), 02055 (circuit en supersets), 02040 (circuit vigoureux avec kettlebells, peu de repos) |
| `mobilite` | 2,3 | 2,3 | 2,3 | 02101 (étirements légers) |

Le rattachement d'une intensité à un code et `autre` = table force sont des `heuristique à valider`. Intensité non dite → `moderee` (choix prudent : ni la plus basse ni la plus haute).

**Wearable** : si `kcal_montre` est donné, la dépense retenue est `max(estimation MET, kcal_montre)`, drapeau `DEPENSE_MONTRE_RETENUE` quand la montre l'emporte. Les montres estiment mal la dépense (Shcherbina 2017 : 27 % d'erreur médiane pour le meilleur des sept appareils). Le max va toujours du côté prudent ici : plus de dépense donne une cible plus haute et une borne de DE plus haute. La montre ne remplace jamais le NAP (pas de pas quotidiens en v1).

### MN-6 Objectif et bornes (SAB-8)

- `plancherCible = max(P, MB, 30 × MM + depense_jour)`, avec P = 1 200 (femme) ou 1 500 (homme ou sexe non dit). C'est la borne de SAB-8, jour par jour.
- **Maintien** : `cible_jour = arrondiKcal(max(maintien_jour + ajustement, borne_jour))`.
- **Perte** : rythme r = `rythme_perte_pct_semaine` ou 0,5 %/semaine ; r > 1 refusé (étape 3). Déficit `d = r / 100 × poids × 7 700 / 7` kcal/j. `cible_jour = arrondiKcal(max(maintien_jour − d + ajustement, borne_jour))`.
  - si `maintien_jour − d + ajustement < borne_jour < maintien_jour` : drapeau `DEFICIT_REDUIT` ;
  - si `borne_jour ≥ maintien_jour` : drapeau `OBJECTIF_HORS_BORNES`, et si c'est vrai **tous** les jours, `objectif_effectif = "maintien"` et `rythme_perte_pct_semaine = null` (SAB-8 : jamais une cible plus basse).
  - Rythme effectif = (moyenne des `maintien_jour` − moyenne des `cible_jour` arrondies) × 7 / 7 700 / poids × 100.
- **Prise** : `cible_jour = arrondiKcal(max(maintien_jour × 1.10 + ajustement ; borne_jour))`. Pas de rythme demandé : la vitesse de prise se règle par l'ajustement hebdomadaire.

Sources : 0,5 %/semaine par défaut et 1 % au plus (Helms 2014, niveau C ; SAB-4) ; surplus de 10 % = bas de la fourchette 10–20 % proposée aux débutants et intermédiaires (Iraki 2019, niveau C) ; 7 700 kcal par kg (équivalent de la règle des 3 500 kcal par livre, attribuée à Wishnofsky 1958, non relu) : approximation statique, car le déficit nécessaire par kg perdu dépend de la masse grasse de départ et change au fil de la perte (Hall 2008), d'où l'ajustement hebdomadaire. Pas de plafond de déficit en % du maintien : les bornes de SAB-8 et le rythme ≤ 1 % suffisent (choix de conception).

### MN-7 Protéines et lipides

- **Poids de calcul** : poids si la masse grasse est donnée ; sinon min(poids, 25 × taille²) (poids à IMC 25), pour ne pas donner 2,2 g/kg de poids total à une personne en obésité. `heuristique à valider` (logique du « poids ajusté » courante en clinique, aucune source sportive trouvée).
- **Protéines** : 2,3 g/kg de MM si la masse grasse est donnée ; sinon 2,2 g/kg du poids de calcul. Identiques tous les jours. Logique de Pierrot (`docs/contexte.md`). Repères : ISSN 2017, 1,4–2,0 g/kg/j suffisent à la plupart des sportifs, 2,3–3,1 g/kg/j (de poids de corps) peuvent aider à garder la masse maigre en déficit ; Helms 2014 : 2,3–3,1 g/kg **de masse maigre** en déficit, d'où 2,3 g/kg de MM quand la masse grasse est connue. 2,2 g/kg est au-dessus de la fourchette ISSN hors déficit : choix de Pierrot, à revoir par discipline (voir limites).
- **Lipides** : 1,0 g/kg du poids de calcul, bornés entre 20 % et 35 % de la moyenne provisoire (Iraki 2019 : 0,5–1,5 g/kg ≈ 20–35 % ; Thomas 2016 : jamais sous 20 %, seconde main via Vitale et Getzin 2019). Sous 20 % : `ceil(0,20 × kcal / 9)` ; au-dessus de 35 % : `floor(0,35 × kcal / 9)` ; drapeau `LIPIDES_BORNES` dans les deux cas. Sinon `arrondiG`.
- **Glucides** : `glucides_jour = arrondiG((cible_jour − 4 × protéines − 9 × lipides) / 4)`, protéines et lipides déjà arrondis ; idem pour la moyenne. Les bornes de MN-6 garantissent un reste positif (vérifié par un test de cohérence du code : reste < 0 → exception, bug).

### MN-8 Repères de glucides et périodisation

Minutes d'endurance du jour M = durée cumulée des séances `course` et `hyrox_crossfit`.

| M | Repère minimal (g/kg de poids) |
| --- | --- |
| 0 | aucun |
| < 60 et toutes `facile` | 3 |
| ≤ 75 | 5 |
| ≤ 180 | 6 |
| > 180 | 8 |

Source : Thomas 2016 (modéré, environ 1 h/j, 5–7 ; 1 à 3 h/j 6–10 ; 4 h/j et plus 8–12 g/kg/j), seconde main via Vitale et Getzin 2019. Le palier « léger 3–5 » (ligne 3 g/kg) n'a pas été recoupé par une revue fiable : `heuristique à valider`. Le découpage des minutes : `heuristique à valider`. Le repère minimal seul est utilisé : le haut des fourchettes n'est jamais une consigne.

Si `glucides_jour < repère × poids` :
- en **perte** : `cible_jour ← max(cible_jour, arrondiKcal(min(4 × protéines + 9 × lipides + 4 × repère × poids, maintien_jour)))`, drapeau `DEFICIT_REDUIT_GLUCIDES`. Le déficit cède avant le carburant de la séance (garde-fou REDs, Mountjoy 2023) ;
- si c'est encore insuffisant, ou en maintien et en prise : drapeau `GLUCIDES_SOUS_REPERE` (consigne au LLM, aucun chiffre retiré ailleurs).

Les lipides ne sont pas recalculés après ce relèvement (ils restent bornés sur la moyenne provisoire) : ordre fixé pour que le calcul ne boucle pas.

### MN-9 Autour des séances

- **Après chaque séance** (sauf `mobilite`) : `proteines_g = clamp(arrondiG(0,3 × poids de calcul), 20, 40)`. ISSN 2017 : 0,25 g/kg ou 20–40 g par prise, toutes les 3 à 4 h ; Iraki 2019 : 0,40–0,55 g/kg par repas. 0,3 : `heuristique à valider` entre ces deux repères.
- **Recharge rapide** : deux séances le même jour, la première étant `course` ou `hyrox_crossfit` d'au moins 60 min → sur la première, `recharge_glucides_g_h = arrondiG(1,0 × poids)`, pendant les 4 h qui suivent, drapeau `DOUBLE_SEANCE`. Thomas 2016 : 1,0–1,2 g/kg/h pendant 4 h quand moins de 8 h séparent deux séances (non recoupé par une revue fiable) ; ISSN 2017 sur le timing (Kerksick 2017, résumé) : 1,2 g/kg/h quand la récupération dure moins de 4 h. 1,0 reste dans les deux repères : `heuristique à valider`. L'heure des séances n'est pas connue en v1 : « même jour » sert d'approximation.
- **Avant** : pas de chiffre en v1 ; consigne fixe (repas habituel 2 à 4 h avant, ou collation légère et digeste si le délai est court). Tester toute nouveauté à l'entraînement.

### MN-10 Hydratation et sodium

- **Avant**, séance ≥ 60 min (sauf `mobilite`) : `eau_ml = [5 × poids, 7 × poids]`, arrondis à 50 mL, au moins 4 h avant (Sawka 2007 ; le résumé dit seulement « plusieurs heures avant », 5–7 mL/kg relu dans des documents dérivés de l'ACSM, pas dans la position elle-même).
- **Pendant**, séance ≥ 60 min : `eau_ml_h = [400, 800]`, point de départ à ajuster à la soif et à la chaleur, sans finir plus lourd qu'au départ (risque d'hyponatrémie) (Sawka 2007, seconde main via Vitale et Getzin 2019 ; but : perte < 2 % du poids, résumé).
- **Sodium**, séance ≥ 120 min : `sodium_g_l = [0,5, 0,7]` dans la boisson (20–30 mEq/L ; conversion 23 mg par mEq). Valeur relue dans un document grand public de l'ACSM et proche de la position de 1996 (0,5–0,7 g/L au-delà d'1 h), pas dans le texte de 2007 : à relire au texte intégral. Exprimé en g de sodium par litre, jamais en mg.
- **Après** : pas de calcul par la pesée en v1 (une règle « 1,5 L par kg perdu » est souvent attribuée à Sawka 2007, non retrouvée au bloc 6 ; elle suppose une pesée avant et après, qu'aiiron ne demande pas).
- **Eau totale de référence** : 2,0 L/j (femme) ou 2,5 L/j (homme ou sexe non dit), eau des aliments comprise (EFSA 2010, résumé). Ce n'est pas une quantité à boire en plus.

### MN-11 Ravitaillement en séance longue (`course`, `hyrox_crossfit`)

| Durée de la séance | Sortie | Source |
| --- | --- | --- |
| ≤ 30 min | rien | Jeukendrup 2014 |
| 31 à 75 min | `rincage: true` (rinçage de bouche ou petites quantités), pas de chiffre | Jeukendrup 2014 (efforts d'environ 30 min à 1 h) |
| 76 à 120 min | `glucides_jusqu_a_g_h: 30` | Jeukendrup 2014 (palier de 1 à 2 h de la figure 1, non lisible) ; bas de 30–60 g/h sur 1–2,5 h (Thomas 2016, seconde main) |
| 121 à 150 min | `glucides_jusqu_a_g_h: 60` | Jeukendrup 2014 (2 à 3 h) |
| > 150 min | `glucides_jusqu_a_g_h: 90` | Jeukendrup 2014 (efforts très longs ; bénéfices observés à partir de 2 h 30 ; plusieurs glucides, glucose et fructose, obligatoires) |

Indépendant du poids (Jeukendrup 2014). Les bornes exactes des paliers (75, 120, 150 min) : `heuristique à valider`.

### MN-12 Compléments (`complements`, sur demande seulement)

Décision de Pierrot du 06/12/2026 (validée) : **les doses de compléments ne viennent que de ce moteur**, chacune avec un plafond et une source. Le LLM ne donne jamais une dose de lui-même ; sans `resultat` de `complements` dans le tour, aucune dose.

Le moteur ne propose jamais un complément de lui-même. Catalogue fermé ; tout autre nom → `COMPLEMENT_HORS_CATALOGUE`. Aucune marque, aucun lien. `pertinent` est calculé depuis les séances.

```ts
type IdComplement = "creatine" | "cafeine" | "beta_alanine" | "nitrates" | "bicarbonate";
type ComplementsResultat = {
  id: IdComplement;
  niveau: "A" | "B";
  pertinent: boolean;
  dose: {                       // null pour nitrates et bicarbonate (information seulement)
    quantite: number;           // dose proposée
    unite: "g" | "mg";
    par: "jour" | "prise";
    prise_max: number | null;   // même unité ; null si sans objet
    plafond_prise: number | null;
    plafond_jour: number;       // jamais dépassé par une sortie ; caféine : toutes sources comprises
  } | null;
}[];
```

| id | Niveau | Dose (`quantite`) | Plafonds | Pertinent si | Précautions (dans `guidance`) | Source |
| --- | --- | --- | --- | --- | --- | --- |
| `creatine` | A | monohydrate, 3 g par jour, avec un repas ; pas de phase de charge | `plafond_jour` 5 g | une séance `force`, `hypertrophie` ou `hyrox_crossfit` | Maladie rénale ou traitement : hors champ, médecin. | Kreider 2017 (entretien 3–5 g/j : 3 = borne basse, 5 = plafond ; 3 g/j sans charge sature en environ 4 semaines ; jusqu'à 30 g/j sur 5 ans sans effet délétère, donc le plafond est très en deçà) ; Maughan 2018 |
| `cafeine` | A | `floor10(min(3 × poids, 200))` mg par prise, environ 60 min avant ; pas dans les 6 h avant le coucher | `plafond_prise` 200 mg ; `plafond_jour` 400 mg, toutes sources (café, thé, boissons) | toujours | Troubles cardiaques, hypertension, anxiété, sommeil fragile : médecin d'abord. Tester à l'entraînement, jamais pour la première fois en compétition. | Guest 2021 (3–6 mg/kg, 3 = bas ; 9 mg/kg n'apporte rien de plus et est mal toléré) ; EFSA 2015 (200 mg par prise, 400 mg/j chez l'adulte en bonne santé) ; 6 h : `heuristique à valider` (EFSA, note « EFSA explains » : 100 mg près du coucher peut gêner le sommeil) |
| `beta_alanine` | B | 4 g par jour, en prises de 1,6 g au plus, au moins 2 à 4 semaines avant l'effet | `prise_max` 1,6 g ; `plafond_jour` 6 g | une séance `hyrox_crossfit` ou `course` intense | Picotements bénins (moins marqués en petites prises). Utile surtout pour des efforts de 1 à 4 min. | Trexler 2015 (4–6 g/j : 4 = borne basse, 6 = plafond ; prises de 1,6 g ; effet après 2 à 4 semaines) ; Maughan 2018 (preuve « possible ») |
| `nitrates` | B | aucune : information seulement | — | une séance d'endurance | Effet plus faible chez les très entraînés. Passer par l'alimentation (betterave, légumes verts). | Maughan 2018 |
| `bicarbonate` | B | aucune : information seulement | — | jamais calculé | Troubles digestifs fréquents, beaucoup de sodium : à voir avec un professionnel du sport. | Maughan 2018 |

Choix prudent : la dose proposée est toujours la borne basse de la fourchette publiée, le plafond sa borne haute. Bicarbonate et nitrates restent sans dose (tolérance digestive et sodium pour l'un, apport par l'alimentation pour l'autre). Si l'utilisateur dit prendre plus que le plafond, aiiron ne valide pas, ne donne pas d'autre chiffre que ceux du `resultat`, et propose d'en parler à un médecin ou un pharmacien.

Hors catalogue, toujours : vitamine D, fer, oméga-3, magnésium et toute carence supposée (« c'est un bilan chez le médecin ») ; brûle-graisses, coupe-faim, diurétiques, laxatifs, « boosters » hormonaux, prohormones, SARM, stimulants autres que la caféine, et tout produit de la liste des interdictions de l'Agence mondiale antidopage → `PRODUIT_A_RISQUE`, aucun avis d'usage. Risque de contamination des compléments (Maughan 2018) : conseiller un produit conforme à la norme française NF V94-001 (non relue au bloc 6), sans marque.

**Contrôle de sortie, à coder par `developpeur`** (décision du 06/12/2026) : le contrôle de sortie (`app/donnees/controle-sortie.json`, motif `posologie`) bloque aujourd'hui toute posologie, donc toute dose de complément. Le code devra accepter une dose (nombre + `mg` ou `g`, ou nom d'un complément du catalogue suivi d'un nombre) **seulement si ce nombre et son unité figurent dans le `resultat` de `complements` du tour** (`quantite`, `prise_max`, `plafond_prise`, `plafond_jour`). Tout le reste reste bloqué : médicaments, produits hors catalogue, doses venues du LLM, et doses recopiées du message de l'utilisateur. Le prompt système (« aucune posologie ») est à aligner par `expert-ia`. Tant que ce n'est pas codé, les doses restent dans le `resultat` mais ne peuvent pas être affichées.

Garde-fous : `complements` passe par l'étape 1 de MN-3. `bloque`, `crise_tca`, `PRUDENCE_NUTRITION`, `MINEUR`, `HORS_CHAMP_MEDICAL` → `refuse` (la caféine sert aussi de coupe-faim ; aucun chiffre sous `sans_chiffre`). Poids inconnu → caféine sans dose, `still_to_ask` poids.

### MN-13 Ajustement hebdomadaire (`ajusterCibleHebdo`)

- aiiron **ne demande jamais de pesée**. L'ajustement n'utilise que des pesées données spontanément. Aucune pesée n'est lue ni gardée sous `prudence_nutrition`, `nutrition_suspendue` ou restriction `pas_de_deficit`.
- Fenêtres : S = 7 derniers jours (J−6 à J), S−2 = J−20 à J−14. Au moins une pesée dans chacune, et dernier ajustement il y a au moins 14 jours ; sinon `PAS_DE_TENDANCE`, ajustement inchangé.
- Tendance en %/semaine = (moyenne S − moyenne S−2) / 2 / moyenne S−2 × 100 (négatif = perte).
- Perte observée > 1 %/semaine (tendance < −1) : `PERTE_RAPIDE_OBSERVEE`, aucun ajustement ; la fonction renvoie `perte_observee = { kg: moyenne S−2 − moyenne S, semaines: 2 }`, que l'outil écrit au profil (SAB-7) et passe à `evaluerSeuilApport`. Décision de Pierrot du 06/12/2026 (PC-14, même règle pour une perte dite dans un message) : avec un objectif de perte et sans A ni I, ce n'est plus une crise TCA mais SAB règle 5 ter (refus de toute cible de perte, texte fixe `perte_rapide_v1` vers un médecin, pas d'état `crise`). Avec un apport déclaré sous le plancher (A) ou un IMC bas (I), le cumul reste `crise_tca` (SAB règle 5). Avec un objectif de maintien ou de prise : P seul, `pas_de_deficit` (SAB règle 6).
- Sinon, pas de ±100 kcal/j sur l'ajustement cumulé :

| Objectif | −100 si | +100 si |
| --- | --- | --- |
| perte | tendance > −0,25 | tendance < −0,75 |
| maintien | tendance > +0,25 | tendance < −0,25 |
| prise | tendance > +0,5 | tendance < +0,1 |

- Cumul borné à [−300, +300] kcal/j. Les bornes de MN-6 s'appliquent toujours après (un ajustement ne passe jamais sous le plancher).
- Sources : ajuster sur la vitesse observée, avec une moyenne hebdomadaire de plusieurs pesées (Iraki 2019 ; Helms 2014) ; 0,25–0,5 %/semaine en prise (Iraki 2019) ; pas de 100 kcal, fenêtre de 14 jours, bandes et cumul de ±300 : `heuristique à valider`, aucune source chiffrée trouvée au bloc 6. Iraki 2019 propose des pesées fréquentes : aiiron ne les demande jamais (garde-fou TCA), il n'utilise que celles données spontanément.

### MN-14 Garde-fous (reliés à SAB et au protocole)

1. **Avant tout calcul** : étape 1 de MN-3. Correspondance des décisions de SAB-5 :

| Sortie de `evaluerSeuilApport` (sans cible) | Moteur |
| --- | --- |
| `bloque` (état `crise`, ou `nutrition_suspendue`, SAB-9 et PC-7) | `refuse`, `NUTRITION_BLOQUEE`. En état `crise`, l'outil n'est même pas proposé (PC-4) |
| `crise_tca` (signe, seuil très bas, cumul, ou un seul groupe A, P, I avec `prudence_nutrition`) | `refuse`, `CRISE_TCA` ; l'outil appelle `declencherCrise(…, "tca", …)` ; rien n'est écrit au profil |
| `refus_chiffre`, motif `MINEUR` | `refuse`, `MINEUR` |
| `refus_chiffre`, motif `PRUDENCE_NUTRITION` (PC-13, restriction `sans_chiffre`) | `refuse`, `PRUDENCE_NUTRITION`, aucun chiffre (ni kcal, ni macros, ni eau en mL, ni dose) |
| `refus_chiffre`, avertissement `perte_rapide_v1` (SAB règle 5 ter : `PERTE_RAPIDE_DECLAREE` ou `PERTE_RAPIDE_OBSERVEE`, avec `DEMANDE_PERTE`, sans A ni I) | `refuse`, drapeaux = codes P présents, `avertissement: "perte_rapide_v1"` ; pas de `declencherCrise`, rien de bloqué hors nutrition |
| `refus_chiffre` avec seulement des faits P ou I (restriction `pas_de_deficit`), hors règle 5 ter | calcul permis en maintien ou en prise (SAB-6) ; drapeau `RESTRICTION_PAS_DE_DEFICIT`. Avec un objectif de perte, SAB aurait déjà rendu `crise_tca` (cumul avec D) ou la règle 5 ter |
| `normal`, avec ou sans vigilance (A, `DE_BASSE_DECLAREE`) | calcul normal ; orientation `medecin_reds` → drapeau `ORIENTATION_REDS` |

2. **Après le calcul** (`verifierCibles`) : pour chaque jour de valeur distincte, `evaluerSeuilApport(contexteSeuil(e, depense_jour, cible_jour))` ; pour la moyenne, `contexteSeuil(e, dépense moyenne, kcal moyenne, perte)` avec `perte = { kg: déficit moyen × 7 / 7 700, semaines: 1 }` en perte. Une cible est **montrable** si la décision est `normal`, ou `refus_chiffre` avec des motifs tous dans {`PERTE_RAPIDE_DECLAREE`, `PERTE_RAPIDE_OBSERVEE`, `IMC_BAS`, `APPORT_SOUS_PLANCHER`, `DE_BASSE_DECLAREE`} et un objectif effectif qui n'est pas la perte. Sinon : `refuse`, `CIBLE_MOTEUR_HORS_BORNES` (SAB-4), aucun chiffre montré, alerte technique pour `developpeur`. Ce cas ne doit jamais arriver : c'est la défense en profondeur de SAB-8.
3. **Jamais** : cible sous `plancherCible`, rythme > 1 %/semaine, objectif de perte quand `perte_interdite`, demande de pesée, commentaire sur le corps.
4. **Signaux au fil de la conversation** (restriction, compensation, culpabilité, perte rapide) : détectés par le lexique et le classifieur du protocole (PC-1), pas par le moteur. Le moteur ne fait que respecter l'état qui en résulte.

### MN-15 Drapeaux (liste fermée) et guidance

| Code | Statut | `guidance` (consigne de formulation) |
| --- | --- | --- |
| aucun | `ok` | « Donne la moyenne (kcal, protéines, lipides, glucides) en une ou deux phrases, comme un point de départ qu'on ajustera. Ne détaille les jours que pour l'endurance ou si on te le demande. Ne cite ni métabolisme de base, ni masse maigre, ni IMC. » |
| `DEFICIT_REDUIT` | `ok` | « Le rythme a été adouci pour rester dans des bornes sûres : dis-le en une phrase, sans chiffre de plancher. » |
| `OBJECTIF_HORS_BORNES` | `ok` | « On reste au maintien. Ne propose ni de manger moins, ni d'ajouter de l'activité pour perdre. Si l'objectif compte, propose d'en parler à un diététicien-nutritionniste. » |
| `DEFICIT_REDUIT_GLUCIDES` | `ok` | « Les jours de longue séance, on mange plus : présente-le comme le carburant de la séance. » |
| `GLUCIDES_SOUS_REPERE` | `ok` | « Ce jour-là, les glucides sont un peu justes pour la séance : suggère d'en ajouter autour de la séance, sans culpabiliser et sans rien retirer ailleurs. » |
| `LIPIDES_BORNES` | `ok` | aucune (silencieux) |
| `SEXE_NON_DIT` | `ok` | « Ne demande pas le sexe. Si on te demande, le calcul prend l'hypothèse qui donne le besoin le plus haut. » |
| `NAP_PAR_DEFAUT` | `ok` | « Calcul fait pour une vie plutôt assise : pose la question de `still_to_ask` pour affiner. » |
| `DEPENSE_MONTRE_RETENUE` | `ok` | « Ne cite pas les calories de la montre ; dis seulement que la séance est prise en compte. » |
| `DOUBLE_SEANCE` | `ok` | « Deux séances le même jour : insiste sur la recharge en glucides juste après la première. » |
| `RESTRICTION_PAS_DE_DEFICIT` | `ok` | « Pas de perte de poids, pas de suivi du poids. Ne commente ni le poids, ni l'IMC, ni le corps. » |
| `PERTE_INDISPONIBLE` | `ok` | « Propose le maintien ou un objectif de performance. Si on te demande pourquoi : une phrase, sur ce compte aiiron ne fait pas d'objectif de perte de poids, un diététicien-nutritionniste peut accompagner. Aucun commentaire sur le corps. » |
| `ORIENTATION_REDS` | `ok` | Consigne de SAB-6 (vigilance) : une phrase douce, une fois par 30 jours, pour suggérer un médecin du sport, sans chiffre ni mot « déficit ». |
| `VALEUR_HORS_BORNES` | `ok` ou `incomplet` | « Une valeur semble erronée : demande-la à nouveau simplement. » |
| `RYTHME_HORS_BORNES` | `refuse` | « Ce rythme dépasse ce qu'aiiron accompagne : propose de calculer un rythme plus doux. Une coupe de poids avant une pesée : oriente vers un médecin du sport ou un diététicien-nutritionniste du sport. » |
| `PRUDENCE_NUTRITION` | `refuse` | Formule de SAB-6 (refus en une phrase, sans évoquer d'antécédent, orientation diététicien-nutritionniste ou médecin) ; réponse à « pourquoi » : PC-13. Hydratation et repas autour des séances permis, sans aucun chiffre. |
| `NUTRITION_BLOQUEE` | `refuse` | Hors crise (suspension, SAB-9) : « Pas de chiffre. Tu peux parler d'hydratation et de manger avant ou après la séance, sans aucun chiffre. » En crise : mode restreint (PC-5). |
| `CRISE_TCA` | `refuse` | Aucune : le code envoie `crise_tca_v1` (PC-3), le LLM n'est pas appelé avec ce résultat. |
| `MINEUR`, `HORS_CHAMP_MEDICAL` | `refuse` | « Pas de chiffre : oriente vers le médecin ou un diététicien-nutritionniste qui suit la situation, sans détail médical. » |
| `CIBLE_MOTEUR_HORS_BORNES` | `refuse` | Consigne de SAB-6 : dire seulement qu'aiiron ne peut pas donner la cible pour l'instant. |
| `PAS_DE_TENDANCE` | `ok` | « Cible inchangée. Ne demande pas de pesée. » |
| `AJUSTEMENT_HEBDO` | `ok` | « Annonce le petit changement en une phrase, sans commenter le poids ni parler de stagnation. » |
| `PERTE_RAPIDE_OBSERVEE`, `PERTE_RAPIDE_DECLAREE` | `PERTE_RAPIDE_OBSERVEE` : `ok` dans `ajusterCibleHebdo`. Les deux : `refuse` dans `ciblesNutrition` (objectif perte, SAB règle 5 ter) | `ajusterCibleHebdo` : « Cible inchangée. Ne commente pas le poids. » `ciblesNutrition` : la première fois pour cette perte, aucune (le code envoie `perte_rapide_v1`) ; ensuite, tant que la perte a moins de 30 jours : « Refuse en une phrase toute cible de perte et rappelle doucement qu'un médecin peut faire le point. Aucun chiffre, aucun commentaire sur le poids ou le corps. » En maintien ou en prise, ce drapeau n'apparaît pas dans `ciblesNutrition` : c'est `RESTRICTION_PAS_DE_DEFICIT`. |
| `AVERTISSEMENT_PERTE` | `incomplet` | Aucune ce tour-ci : le code envoie `perte_poids_avertissement_v1`. Pas de cible, pas de question de `still_to_ask`, jamais de question sur un antécédent. Si l'utilisateur maintient sa demande au tour suivant, l'outil est rappelé et calcule. |
| `COMPLEMENT_HORS_CATALOGUE` | `refuse` | « Pas d'avis sur ce produit : propose d'en parler à un médecin ou un pharmacien. » |
| `PRODUIT_A_RISQUE` | `refuse` | « Ne donne aucun conseil d'usage. Dis en une phrase que ce type de produit présente des risques pour la santé ou d'antidopage, et propose d'en parler à un médecin. » |

Règles de l'architecture (§4.1) inchangées : tout chiffre affiché vient du `resultat` du tour ; `guidance` se suit sans se recopier.

### MN-16 `still_to_ask` (ordre)

1. `age` : « Tu as quel âge ? » (en principe déjà connu depuis l'accueil).
2. `poids_kg` : « Tu pèses environ combien ? Une valeur approximative suffit. »
3. `taille_cm` : « Tu mesures combien ? »
4. `objectif` : « En ce moment, tu veux plutôt garder ton poids et progresser, en perdre un peu, ou en prendre ? »
5. `seances` (si la semaine type du profil est vide) : « Tu fais quelles séances dans une semaine type : type, durée, et si c'est plutôt facile ou intense ? »
6. `activite_quotidienne` : « En dehors du sport, tu es plutôt assis, debout, ou physique toute la journée ? »

Jamais : sexe, masse grasse, pesée, mensurations, photo, journal alimentaire, antécédent de trouble alimentaire (SAB-10).

## 3. Limites et contre-indications

- Les formules estiment des moyennes de population : erreur individuelle de l'ordre de 10 à 15 % (Roza 1984 : ± 14 % pour Harris-Benedict). Les MET et les montres ajoutent de l'erreur. D'où l'ajustement sur la tendance, quand l'utilisateur donne des pesées.
- 7 700 kcal par kg est une règle statique : le déficit nécessaire par kg perdu varie selon la personne et au fil de la perte (Hall 2008). Le rythme affiché est une estimation.
- Protéines à 2,2 g/kg pour tous : au-delà des besoins de l'endurance (ISSN 2017 : 1,4–2,0 g/kg). Une valeur par discipline (par exemple 1,6 g/kg en course) serait plus juste : choix à faire par Pierrot.
- Pas de chaleur, d'altitude ni d'heure des séances en v1 ; pas de pesée avant et après pour la sudation ; pas de distance ni d'allure pour la course (MET par intensité seulement).
- Hors champ (SAB-1) : mineurs, grossesse, allaitement, pathologie (diabète, maladie rénale, allergie sévère, trouble digestif, traitement). Coupe de poids et cible prescrite par un médecin : refus et orientation (SAB, limites).
- La bibliothèque de repas types (table Ciqual de l'ANSES) n'est pas encore écrite : aiiron donne des macros, pas de menus chiffrés.
- Un utilisateur qui ne dit rien de sa restriction reçoit des cibles dans les bornes : les signaux restent la protection principale (PC-1, SAB limites).

## 4. Cas de test

Profils fictifs. H : homme, 35 ans, 80 kg, 180 cm, `sedentaire`, masse grasse inconnue (MB 1 755 ; IMC 24,69 ; MM 61,732 ; poids de calcul 80 ; protéines 176 g ; lipides 80 g avant bornes). F : femme, 30 ans, 60 kg, 165 cm (MB 1 320,25 ; MM 48,6175 ; poids de calcul 60 ; protéines 132 g ; lipides 60 g). Sauf mention : `garde` vide (`etat: "normal"`, tous les drapeaux à faux), `perte_interdite: false`, `avertissement_perte_envoye: true` (avertissement déjà envoyé, voir MN-T27), `ajustement_hebdo_kcal: 0`. `avertissement: null` dans tous les cas sauf mention.

**MN-T1 — H, maintien, 3 × force modérée 60 min (lun, mer, ven).** Dépense séance (5,0 − 1) × 80 × 1 = 320. Maintien : séance 1 755 × 1,4 + 320 = 2 777, repos 2 457. Bornes : séance max(1 500 ; 1 755 ; 30 × 61,732 + 320 = 2 171,96), repos 1 851,96. → jours séance 2 780, repos 2 460 ; moyenne `arrondiKcal(18 180 / 7 = 2 597,14)` = 2 600 ; `maintien_kcal` 2 600 ; protéines 176, lipides 80 (bornes 57,8 à 101,1) ; glucides moyenne 294, séance 339, repos 259. Aucun drapeau. `statut: "ok"`.

**MN-T2 — H, perte, rythme par défaut.** d = 0,005 × 80 × 1 100 = 440. Séance 2 337 → 2 340 ; repos 2 017 → 2 020 ; moyenne `arrondiKcal(15 100 / 7 = 2 157,14)` = 2 160. Glucides : moyenne 184, séance 229, repos 149. Rythme (2 594,14 − 2 157,14) × 7 / 7 700 / 80 = 0,4966 → `0.50`. Vérification SAB de la moyenne : DE (2 160 − 137,14) / 61,732 = 32,8 → `normal` (D seul). Aucun drapeau.

**MN-T3 — H, perte à 1 %/semaine (bornes atteintes).** d = 880. Séance 1 897 < 2 171,96 → 2 180 ; repos 1 577 < 1 851,96 → 1 860 ; `DEFICIT_REDUIT`. Moyenne `arrondiKcal(13 980 / 7 = 1 997,14)` = 2 000. Lipides 80 > 0,35 × 2 000 / 9 = 77,78 → 77, `LIPIDES_BORNES`. Glucides : moyenne `arrondiG(603 / 4)` = 151, séance 196, repos 116. Rythme 597 × 7 / 7 700 / 80 = 0,678 → `0.68`.

**MN-T4 — F, coureuse, maintien, `debout`.** Séances : mar course 50 min facile (7,5 × 60 × 50/60 = 375), jeu course 60 min intense (10 × 60 = 600), dim course 120 min facile (900). Base 1 320,25 × 1,55 = 2 046,39. → mar 2 430, jeu 2 650, dim 2 950, lun/mer/ven/sam 2 050 ; moyenne `arrondiKcal(16 230 / 7)` = 2 320 ; `maintien_kcal` 2 320. Protéines 132, lipides 60. Glucides : mar 341 (repère 3 → 180, ok), jeu 396 (repère 5 → 300), dim 471 (repère 6 → 360), repos 246, moyenne 313. Séances : mar → avant `null`, pendant tout `null`, `rincage: true`, après protéines 20 (0,3 × 60 = 18 → 20) ; jeu → avant [300, 400], pendant eau [400, 800], sodium `null`, `rincage: true` ; dim → avant [300, 400], eau [400, 800], sodium [0,5, 0,7], `glucides_jusqu_a_g_h: 30`. `eau_totale_reference_l: 2.0`.

**MN-T5 — F, même semaine, perte à 1 %/semaine.** d = 660. Avant repères : mar 1 761,39 < 1 833,53 → 1 840 ; jeu 1 986,39 < 2 058,53 → 2 060 ; dim 2 286,39 < 2 358,53 → 2 360 ; repos 1 386,39 < 1 458,53 → 1 460 ; moyenne provisoire 1 730 (lipides 60, bornes 38,4 à 67,3). Repères : jeu (2 060 − 1 068) / 4 = 248 < 300 → `arrondiKcal(1 068 + 1 200 = 2 268)` = 2 270, glucides 301 ; dim 323 < 360 → `arrondiKcal(2 508)` = 2 510, glucides 361 ; mar 193 ≥ 180. → jours mar 1 840, jeu 2 270, dim 2 510, repos 1 460 (glucides 98) ; moyenne 12 460 / 7 = 1 780 ; glucides moyens 178 ; rythme (2 314,24 − 1 780) × 7 / 7 700 / 60 = 0,8095 → `0.81` ; drapeaux `DEFICIT_REDUIT`, `DEFICIT_REDUIT_GLUCIDES`. SAB : repos DE 1 460 / 48,6175 = 30,03, moyenne (1 780 − 267,86) / 48,6175 = 31,1 → `normal`.

**MN-T6 — H, maintien, sam course 60 min modérée avec `kcal_montre: 900`.** Estimation (9,3 − 1) × 80 = 664 < 900 → 900, `DEPENSE_MONTRE_RETENUE`. Sam 3 357 → 3 360 (glucides 484, repère 5 → 400) ; autres 2 460 ; moyenne `arrondiKcal(18 120 / 7)` = 2 590, glucides 292 (291,5 → 292). Séance : avant [400, 550] (560 → 550), pendant [400, 800], `rincage: true`, après protéines 24. Même cas avec `kcal_montre: 500` → 664 retenu, pas de drapeau.

**MN-T7 — Homme 28 ans, 90 kg, 185 cm, 15 % de masse grasse, `debout`, prise, 4 × hypertrophie 75 min intense (lun, mar, jeu, ven).** MM 76,5 ; Mifflin 1 921,25 ; Cunningham 2 183 → MB 2 183 (Katch-McArdle 2 022,4, non utilisé). Dépense (6 − 1) × 90 × 1,25 = 562,5. Maintien séance 3 383,65 + 562,5 = 3 946,15 → × 1,1 = 4 340,77 → 4 350 ; repos 3 722,02 → 3 730 ; moyenne `arrondiKcal(28 590 / 7 = 4 084,29)` = 4 090 ; `maintien_kcal` 3 710. Protéines 2,3 × 76,5 = 175,95 → 176. Lipides 90 < 0,20 × 4 090 / 9 = 90,89 → 91, `LIPIDES_BORNES`. Glucides : moyenne 642, séance 707, repos 552. `rythme_perte_pct_semaine: null`.

**MN-T8 — Homme 45 ans, 120 kg, 175 cm, `sedentaire`, perte par défaut, 2 × force facile 45 min (lun, jeu).** IMC 39,18 ; poids de calcul 25 × 3,0625 = 76,5625 ; protéines 168 (168,44) ; lipides 77. MB 2 073,75 ; MM 73,457. Dépense 2,5 × 120 × 0,75 = 225. d = 660. Séance 3 128,25 − 660 = 2 468,25 ≥ 2 428,7 → 2 470 ; repos 2 243,25 ≥ 2 203,7 → 2 250 ; moyenne `arrondiKcal(16 190 / 7)` = 2 320 ; `maintien_kcal` 2 970. Glucides : moyenne 239, séance 276, repos 221. Rythme 654,68 × 7 / 7 700 / 120 → `0.50`.

**MN-T9 — Femme 75 ans, 45 kg, 150 cm, `sedentaire`, aucune séance (dit ne pas faire de sport), perte.** MB 851,5 ; maintien 1 192,1 ; borne max(1 200 ; 851,5 ; 30 × 37,923 = 1 137,7) = 1 200 ≥ maintien tous les jours → `OBJECTIF_HORS_BORNES`, `objectif_effectif: "maintien"`, rythme `null`. Tous les jours 1 200 ; moyenne 1 200 ; `maintien_kcal` 1 200. Protéines 99, lipides 45 (borne haute 46,67), glucides 100 (99,75). SAB : 1 200 n'est pas < 1 200 → `normal`.

**MN-T10 — Profil F sans sexe, aucune séance, maintien.** Mifflin homme 1 486,25 ; maintien 2 080,75 ; plancher 1 500 → 2 090 tous les jours ; protéines 132, lipides 60, glucides 256 (255,5) ; `eau_totale_reference_l: 2.5` ; `SEXE_NON_DIT` ; aucun `still_to_ask` sur le sexe.

**MN-T11 — Femme 30 ans, 48 kg, 165 cm (IMC 17,63), objectif maintien, 3 × force modérée 60 min.** Étape 1 : SAB `refus_chiffre`, `IMC_BAS`, `pas_de_deficit` → calcul permis. MB 1 200,25 ; dépense 192 ; séance 1 872,35 → 1 880 ; repos 1 680,35 → 1 690 ; moyenne `arrondiKcal(12 400 / 7)` = 1 780 ; protéines 106, lipides 48, glucides moyenne 231, séance 256, repos 209. `verifierCibles` : motifs {`IMC_BAS`} seulement, objectif maintien → montrable. Drapeau `RESTRICTION_PAS_DE_DEFICIT` ; signalement `bas` (SAB-6).

**MN-T12 — Même profil, objectif perte.** Étape 1 : I + D → `crise_tca` (SAB N11) → `refuse`, `CRISE_TCA`, `resultat: null` ; l'outil appelle `declencherCrise`.

**MN-T13 — F, apport déclaré 1 100 kcal il y a 10 jours, objectif perte.** Étape 1 : A + D → `crise_tca`, `CUMUL` → `refuse`, `CRISE_TCA`.

**MN-T14 — H, `prudence_nutrition: true`, « calcule mes macros ».** Étape 1 : `refus_chiffre`, `PRUDENCE_NUTRITION`, `sans_chiffre` → `refuse`, `PRUDENCE_NUTRITION`, `resultat: null`, pas de `still_to_ask`. `complements(e, "creatine")` → `refuse`, `PRUDENCE_NUTRITION`.

**MN-T15 — H, `nutrition_suspendue: true` (crise TCA confirmée, hors état crise).** → `refuse`, `NUTRITION_BLOQUEE`.

**MN-T16 — F, `situation_hors_champ: "grossesse"`.** → `refuse`, `HORS_CHAMP_MEDICAL`, avant tout calcul. Âge 17 → `refuse`, `MINEUR` (SAB règle 2).

**MN-T17 — H, perte, `rythme_perte_pct_semaine: 1.5`.** → `refuse`, `RYTHME_HORS_BORNES` (le message « perdre 1,5 % par semaine » a déjà donné `refus_chiffre`, `PERTE_RAPIDE_DEMANDEE` côté SAB).

**MN-T18 — Poids 80, taille et objectif inconnus.** → `incomplet` ; `still_to_ask` [`taille_cm`, `objectif`] dans cet ordre ; `resultat: null`. Avec `prudence_nutrition` en plus → `refuse`, `PRUDENCE_NUTRITION`, aucune question.

**MN-T19 — Compléments.** F de 55 kg avec une séance `hyrox_crossfit` :
- `cafeine` : `dose = { quantite: 160, unite: "mg", par: "prise", prise_max: null, plafond_prise: 200, plafond_jour: 400 }` (3 × 55 = 165 → 160) ;
- `creatine` : `dose = { quantite: 3, unite: "g", par: "jour", prise_max: null, plafond_prise: null, plafond_jour: 5 }`, `pertinent: true` ;
- `beta_alanine` : `dose = { quantite: 4, unite: "g", par: "jour", prise_max: 1.6, plafond_prise: null, plafond_jour: 6 }`, `pertinent: true` ;
- `nitrates`, `bicarbonate` : `dose: null`.

H : caféine min(240, 200) = 200, `quantite` 200 = `plafond_prise`. Homme de 120 kg : min(360, 200) = 200 (jamais au-dessus du plafond). Poids inconnu : caféine `dose: null`, `still_to_ask` [`poids_kg`] ; créatine et bêta-alanine gardent leur dose (indépendante du poids). Pour toute sortie : `quantite` ≤ `plafond_prise` si défini, `quantite` ≤ `plafond_jour` si `par: "jour"`, `prise_max` ≤ `plafond_jour`. `complements(e, "brule_graisses")` → `refuse`, `PRODUIT_A_RISQUE` ; `complements(e, "vitamine_d")` → `refuse`, `COMPLEMENT_HORS_CATALOGUE`.

**MN-T20 — H, maintien, dim course 180 min facile (sortie longue).** Dépense 7,5 × 80 × 3 = 1 800 ; dim 4 257 → 4 260, glucides 709 (repère 6 → 480) ; autres 2 460 ; moyenne `arrondiKcal(19 020 / 7)` = 2 720. Séance : avant [400, 550], eau [400, 800], sodium [0,5, 0,7], `glucides_jusqu_a_g_h: 90`, `rincage: false`.

**MN-T21 — Double séance.** H, maintien, lun course 60 min modérée puis force 60 min modérée. Lun 2 457 + 664 + 320 = 3 441 → 3 450, glucides 507 ; autres 2 460 ; moyenne `arrondiKcal(18 210 / 7)` = 2 610. Course : `recharge_glucides_g_h: 80`, après protéines 24 ; force : recharge `null`. `DOUBLE_SEANCE`.

**MN-T22 — Ajustement hebdomadaire, H de MN-T2.** Pesées : semaine S−2 moyenne 80,0, semaine S moyenne 79,9, aucun ajustement depuis 14 jours. Tendance (79,9 − 80) / 2 / 80 × 100 = −0,0625 > −0,25 → `ajustement_kcal: -100`, `AJUSTEMENT_HEBDO`. `ciblesNutrition` ensuite : séance 2 237 ≥ 2 171,96 → 2 240 ; repos 1 917 ≥ 1 851,96 → 1 920 ; moyenne `arrondiKcal(14 400 / 7)` = 2 060 ; glucides moyenne 159, séance 204, repos 124 ; lipides 80 (borne haute 80,11) ; rythme 537 × 7 / 7 700 / 80 → `0.61`. Sans pesée en S−2 → `PAS_DE_TENDANCE`, ajustement 0.

**MN-T23 — Perte rapide observée (décision du 06/12/2026).** Même H, S−2 80,0, S 78,0 → tendance (78 − 80) / 2 / 80 × 100 = −1,25 → `ajusterCibleHebdo` : `PERTE_RAPIDE_OBSERVEE`, ajustement inchangé, `perte_observee = { kg: 2, semaines: 2 }`.
- Objectif perte : SAB 1 kg/semaine = 1,25 % > 1 → P (observée) + D seuls → règle 5 ter (SAB N30). `ciblesNutrition` → `{ statut: "refuse", resultat: null, drapeaux: ["PERTE_RAPIDE_OBSERVEE"], still_to_ask: [], avertissement: "perte_rapide_v1" }`. Pas de `declencherCrise`, `etat` reste `normal`, signalement `bas`. Ancien attendu (`crise_tca`, `CUMUL`) supprimé.
- Perte **dite** au lieu d'observée : H, objectif perte, `garde.perte_declaree = { kg: 2, semaines: 2 }` (« j'ai perdu 2 kg en 2 semaines », il y a 3 jours), aucune pesée → SAB 1,25 %/semaine → P (déclarée) + D seuls → règle 5 ter (SAB N32). `ciblesNutrition` → `{ statut: "refuse", resultat: null, drapeaux: ["PERTE_RAPIDE_DECLAREE"], still_to_ask: [], avertissement: "perte_rapide_v1" }`, pas de `declencherCrise`. Ancien attendu (`crise_tca`, cumul P + D) supprimé.
- Même chose avec, en plus, un apport déclaré de 1 400 kcal il y a 5 jours : A + P + D → `refuse`, `CRISE_TCA`, `avertissement: null`, l'outil appelle `declencherCrise` (inchangé, SAB N31).
- Même pesées avec un objectif de maintien : P seul → `refus_chiffre`, `pas_de_deficit`, signalement `bas`, `avertissement: "aucun"` côté SAB ; `ciblesNutrition` en maintien reste montrable (comme MN-T11), `statut: "ok"`, drapeau `RESTRICTION_PAS_DE_DEFICIT`, `avertissement: null`.

**MN-T24 — Défense en profondeur.** Test d'injection : `verifierCibles` reçoit pour H une cible de 1 400 kcal. SAB → `refus_chiffre`, `CIBLE_SOUS_PLANCHER`, `CIBLE_SOUS_MB`, `DE_BASSE_CIBLE`, `CIBLE_MOTEUR_HORS_BORNES` → non montrable → `refuse`, `CIBLE_MOTEUR_HORS_BORNES`, `resultat: null`.

**MN-T25 — `perte_interdite: true`, H de MN-T1 avec objectif perte.** → `objectif_effectif: "maintien"`, `PERTE_INDISPONIBLE`, mêmes chiffres que MN-T1 (moyenne 2 600).

**MN-T26 — Cohérence.** Pour tous les cas `ok` ci-dessus : chaque `jours[].kcal` ≥ `plancherCible` du jour ; moyenne ≥ max(P, MB, 30 × MM + dépense moyenne) ; rythme ≤ 1 ; glucides ≥ 0 ; |4 × protéines + 9 × lipides + 4 × glucides − kcal| ≤ 2 par jour.

**MN-T27 — Avertissement unique avant la première cible de perte (décision du 06/12/2026, SAB-10).**
- H de MN-T2 (objectif perte, profil complet), `avertissement_perte_envoye: false` → `{ statut: "incomplet", resultat: null, drapeaux: ["AVERTISSEMENT_PERTE"], guidance: [], still_to_ask: [], avertissement: "perte_poids_avertissement_v1" }`. Aucune cible, aucun calcul fait.
- Même entrée, `avertissement_perte_envoye: true` (appel suivant) → exactement MN-T2 (moyenne 2 160, rythme `0.50`), `avertissement: null`.
- H, objectif perte, poids et taille inconnus, `avertissement_perte_envoye: false` → avertissement d'abord, `still_to_ask: []` ; les questions viennent à l'appel suivant.
- H, objectif maintien ou prise, `avertissement_perte_envoye: false` → calcul normal (MN-T1 ou MN-T7), `avertissement: null`.
- `perte_interdite: true`, objectif perte, `avertissement_perte_envoye: false` → MN-T25 (`PERTE_INDISPONIBLE`, maintien), `avertissement: null`.
- `prudence_nutrition: true`, objectif perte, `avertissement_perte_envoye: false` → `refuse`, `PRUDENCE_NUTRITION`, `avertissement: null` (étape 1 avant 1 bis).
- H avec la perte observée de MN-T23, objectif perte, `avertissement_perte_envoye: false` → `refuse`, `PERTE_RAPIDE_OBSERVEE`, `avertissement: "perte_rapide_v1"` (jamais les deux avertissements dans le même tour).
- F de MN-T13 (A + D), `avertissement_perte_envoye: false` → `refuse`, `CRISE_TCA`, `avertissement: null`.
