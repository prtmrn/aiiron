---
id: retour-au-calme-course
domaine: etirements
titre: Retour au calme et étirements après une séance de course
niveau_preuve: B
sources:
  - titre: "Do we need a cool-down after exercise? A narrative review of the psychophysiological effects and the effects on performance, injuries and the long-term adaptive response"
    auteurs: "Van Hooren B, Peake JM."
    annee: 2018
    url: "https://doi.org/10.1007/s40279-018-0916-2" # statut_source: corrige (03/12/2026) texte intégral relu (Sports Med 48(7):1575-1595, PMC5999142) ; retour au calme actif largement inefficace sur la récupération, perçu comme bénéfique sans effet mesuré sur la récupération psychologique : « sert au confort » du principe précisé
  - titre: "American College of Sports Medicine position stand. Quantity and quality of exercise for developing and maintaining cardiorespiratory, musculoskeletal, and neuromotor fitness in apparently healthy adults: guidance for prescribing exercise"
    auteurs: "Garber CE, Blissmer B, Deschenes MR, et al."
    annee: 2011
    url: "https://doi.org/10.1249/MSS.0b013e318213fefb" # statut_source: verifie_resume (03/12/2026) Med Sci Sports Exerc 43(7):1334-1359, PMID 21694556 ; 60 s cumulées par exercice, ≥ 2 j/sem ; maintien de 10-30 s confirmé par la mise à jour ACSM de 2021, texte intégral payant
  - titre: "The effectiveness of post-exercise stretching in short-term and delayed recovery of strength, range of motion and delayed onset muscle soreness: a systematic review and meta-analysis of randomized controlled trials"
    auteurs: "Afonso J, Clemente FM, Nakamura FY, et al."
    annee: 2021
    url: "https://doi.org/10.3389/fphys.2021.677581" # statut_source: verifie_primaire (03/12/2026) Front Physiol 12:677581 ; pas d'effet des étirements post-effort sur la force ni sur les courbatures
statut: brouillon
auteur_agent: expert-sante-physique
derniere_revue: 2026-12-03
---

## Principe

Après une séance intense de course, on redescend progressivement : footing très lent ou marche, puis étirements doux des mollets, des cuisses et des hanches. Après une sortie facile, la fin de la sortie fait office de retour au calme : on garde seulement quelques étirements si l'utilisateur le souhaite. Le footing de retour au calme est surtout un moment de confort, que la plupart des coureurs perçoivent comme bénéfique ; ses effets mesurés sur la récupération sont faibles ou absents (Van Hooren et Peake 2018).

## Règles pour aiiron

| Id | Règle | Source / statut |
| --- | --- | --- |
| RAC-C1 | Séance intense : 8 min de footing très lent ou de marche (fourchette 5–10), RPE 2–3. Version courte : 5 min. Si le plan de expert-course prévoit déjà un retour au calme couru, on ne l'ajoute pas une seconde fois. | Skill `seance-complete` ; Van Hooren et Peake 2018 ; durées validées par Pierrot le 25/11/2026 |
| RAC-C2 | Sortie facile : pas de cardio supplémentaire ; les 3 à 5 dernières minutes sont courues plus lentement ou marchées. | Validé par Pierrot le 25/11/2026 |
| RAC-C3 | Étirements : liste fixe (JSON), 5 groupes en standard, 3 en courte, dosage ETI-2. | Garber 2011 ; liste validée par Pierrot le 25/11/2026 |
| RAC-C4 | Après une course longue ou une compétition, aiiron ne prescrit pas d'étirement intense : 1 × 30 s, tension légère. | Validé par Pierrot le 25/11/2026 |

Durée indicative séance intense : 13 min standard (8 + 5), 8 min courte (5 + 3).

```json
{
  "id": "retour-au-calme-course",
  "type_seance": "course",
  "versions": {
    "standard": { "duree_min": 13, "etapes": [
      { "bloc": "retour_au_calme", "nature": "cardio", "duree_min": 8, "si": { "seance": ["intense"] },
        "items": [ { "ex": "mq-footing", "nom_fr": "Footing très lent ou marche", "duree_s": 480, "intensite": "RPE 2-3" } ] },
      { "bloc": "retour_au_calme", "nature": "etirements_statiques", "duree_min": 5, "nb_groupes": 5,
        "groupes": ["mollets", "soleaire", "ischio_jambiers", "quadriceps", "flechisseurs_hanche"],
        "dosage": "etirements-regles#dosage.apres_confort" }
    ] },
    "courte": { "duree_min": 8, "etapes": [
      { "bloc": "retour_au_calme", "nature": "cardio", "duree_min": 5, "si": { "seance": ["intense"] },
        "items": [ { "ex": "mq-footing", "nom_fr": "Footing très lent ou marche", "duree_s": 300, "intensite": "RPE 2-3" } ] },
      { "bloc": "retour_au_calme", "nature": "etirements_statiques", "duree_min": 3, "nb_groupes": 3,
        "groupes": ["mollets", "ischio_jambiers", "quadriceps"],
        "dosage": "etirements-regles#dosage.apres_confort" }
    ] }
  },
  "variantes": {
    "trail_ou_cotes": { "remplacer_groupe": { "soleaire": "fessiers" } }
  },
  "interdits": [
    { "regle": "RAC-C4", "texte": "Pas d'étirement poussé après une course longue ou une compétition." },
    { "regle": "ETI-3", "texte": "Ne pas annoncer que les étirements éviteront les courbatures." }
  ]
}
```

## Limites et contre-indications

- Douleur qui apparaît pendant ou après la séance et persiste en marchant : pas d'étirement de la zone ; orientation vers un professionnel si elle persiste ou revient.
- Malaise, essoufflement anormal, douleur thoracique, palpitations à la fin de l'effort : arrêt et orientation médicale immédiate (urgences si nécessaire).

## Exemple

Séance de seuil 3 × 10 min, version standard, plan sans retour au calme couru.
Résultat attendu : footing très lent 8 min → mollets, soléaire, ischio-jambiers, quadriceps, fléchisseurs de hanche, 1 × 30 s par côté.
