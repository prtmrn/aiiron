---
id: mobilite-musculation
domaine: mobilite
titre: Mobilité avant et après une séance de musculation
niveau_preuve: C
sources:
  - titre: "Acute effects of dynamic stretching on muscle flexibility and performance: an analysis of the current literature"
    auteurs: "Opplert J, Babault N."
    annee: 2018
    url: "https://doi.org/10.1007/s40279-017-0797-9" # statut_source: verifie_resume (03/12/2026) Sports Med 48(2):299-325, PMID 29063454 ; dynamique contrôlé : amplitude et performance neutres ou améliorées
  - titre: "American College of Sports Medicine position stand. Quantity and quality of exercise for developing and maintaining cardiorespiratory, musculoskeletal, and neuromotor fitness in apparently healthy adults: guidance for prescribing exercise"
    auteurs: "Garber CE, Blissmer B, Deschenes MR, et al."
    annee: 2011
    url: "https://doi.org/10.1249/MSS.0b013e318213fefb" # statut_source: verifie_resume (03/12/2026) Med Sci Sports Exerc 43(7):1334-1359, PMID 21694556 ; souplesse : ≥ 2 j/sem, 60 s cumulées par exercice ; texte intégral payant
statut: brouillon
auteur_agent: expert-sante-physique
derniere_revue: 2026-12-03
---

## Principe

En musculation, la mobilité d'avant séance dépend de la région travaillée, pas d'un mouvement unique : haut du corps (colonne thoracique, épaules), bas du corps (hanches, chevilles), corps entier (hanches, épaules). Elle est courte, parce que les séries d'approche préparent ensuite chaque groupe musculaire. Après la séance, une routine autonome est facultative et ne sert que si une zone raide est déclarée.

## Règles pour aiiron

| Id | Règle | Source / statut |
| --- | --- | --- |
| MOB-M1 | Avant : **4 exercices** selon la région, liste `avant` (JSON), chacun avec le dosage de son module, environ 3 min. | Opplert et Babault 2018 ; association région → modules validée par Pierrot le 25/11/2026 ; 4 exercices : décision de Pierrot du 25/11/2026, sources et statut dans MOB-1 de `mobilite-modules` (heuristique de coach) ; choix des 4 exercices validé par Pierrot le 25/11/2026 |
| MOB-M2 | Version courte : **2 exercices** par région, liste `avant-courte` (JSON), incluse dans la liste `avant`, chacun avec le dosage de son module. | 2 exercices et choix des 2 exercices : validés par Pierrot le 25/11/2026 ; nombre d'exercices : sources et statut dans MOB-1 de `mobilite-modules` (heuristique de coach) |
| MOB-M3 | Après : facultatif, 1 module `-autonome` de la zone raide déclarée, après les étirements. | Garber 2011 ; validé par Pierrot le 25/11/2026 |

```json
{
  "id": "mobilite-musculation",
  "type_seance": "musculation",
  "avant": {
    "haut": [ { "module": "thoracique-dynamique", "ex": "mq-open-book" }, { "module": "epaule-dynamique", "ex": "mq-passage-epaules" }, { "module": "epaule-dynamique", "ex": "mq-cercles-bras" }, { "module": "epaule-dynamique", "ex": "mq-wall-slide" } ],
    "bas": [ { "module": "hanche-dynamique", "ex": "mq-90-90" }, { "module": "cheville-dynamique", "ex": "mq-genou-mur" }, { "module": "hanche-dynamique", "ex": "1604" }, { "module": "hanche-dynamique", "ex": "mq-squat-descentes-lentes" } ],
    "full": [ { "module": "hanche-dynamique", "ex": "mq-90-90" }, { "module": "epaule-dynamique", "ex": "mq-passage-epaules" }, { "module": "hanche-dynamique", "ex": "1604" }, { "module": "epaule-dynamique", "ex": "mq-cercles-bras" } ]
  },
  "avant-courte": {
    "haut": [ { "module": "thoracique-dynamique", "ex": "mq-open-book" }, { "module": "epaule-dynamique", "ex": "mq-passage-epaules" } ],
    "bas": [ { "module": "hanche-dynamique", "ex": "mq-90-90" }, { "module": "cheville-dynamique", "ex": "mq-genou-mur" } ],
    "full": [ { "module": "hanche-dynamique", "ex": "mq-90-90" }, { "module": "epaule-dynamique", "ex": "mq-passage-epaules" } ]
  },
  "apres": {
    "facultatif": true,
    "si": { "zone_raide_declaree": true },
    "modules_max": 1,
    "source_modules": "mobilite-modules#routine_autonome.zone_vers_module"
  },
  "interdits": [
    { "regle": "MOB-1", "texte": "Pas de maintien statique de plus de 5 s dans la mobilité d'avant séance (par défaut) ; statique toléré jusqu'à 30 s cumulées par groupe si l'utilisateur y tient (ETI-1)." }
  ]
}
```

Durées estimées (environ 45 s par exercice) : 3 min pour chaque région en standard (4 exercices), 2 min en version courte (2 exercices). Les 2 exercices de `avant-courte` sont toujours les 2 premiers de `avant`.

## Limites et contre-indications

- Douleur dans une amplitude : on n'insiste pas, l'exercice de musculation concerné est remplacé par une variante indolore ; orientation si ça persiste.

## Exemple

Séance « haut du corps » (développé incliné, tirage, élévations latérales), version courte.
Résultat attendu : open book 1 × 6 par côté et passages d'épaules 1 × 10 (liste `avant-courte` de `haut`), puis séries d'approche sur le premier exercice de pectoraux et de dos, non raccourcies malgré la version courte.
