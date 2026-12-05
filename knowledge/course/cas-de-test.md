---
id: course-cas-de-test
domaine: course
titre: Cas de test du moteur course (zones, allures, charge, volume, contacts, cas limites)
niveau_preuve: E
sources:
  - titre: "Spécification du moteur course (moteur-course.md, charge-pliometrique.md)"  # statut_source: verifie_primaire (03/12/2026) — document interne relu ; cas alignés sur la revue des sources (TC13 : seuil ACWR ≥ 1,5)
    auteurs: "expert-course (aiiron)"
    annee: 2026
    url: ""
    note: "Profils fictifs ; les sources des règles sont dans les deux fiches"
statut: brouillon
auteur_agent: expert-course
derniere_revue: 2026-12-03
---

# Cas de test du moteur course

## Principe

Chaque règle chiffrée de `moteur-course.md` et `charge-pliometrique.md` a au moins un cas : un profil fictif, une entrée, la sortie exacte attendue, et quand c'est utile la sortie d'une implémentation fautive qu'il faut faire échouer. Les valeurs non arrondies sont données pour aider au débogage.

## Règles pour aiiron

- Conventions communes : date du calcul J ; aucune restriction douleur ; conditions neutres (18 °C, altitude < 1500 m) ; sauf mention contraire.
- Valeurs non arrondies comparées à 1e-6 près (relatif) ; sorties arrondies (`m:ss`, `h:mm:ss`, bpm, UA, contacts) comparées à l'identique.
- Propriété aller-retour : `tempsPredit(vmaDepuisPerformance(D, T), D) = T` à 1e-6 près **avant arrondi** (après un arrondi supérieur, un 2999,9999999 deviendrait 3000 mais un 3000,0000001 deviendrait 3001 : l'arrondi ne se teste que sur les sorties).
- Propriétés : toute allure arrondie ≥ l'allure non arrondie ; zones contiguës (borne rapide de Zn = borne lente de Zn+1) ; aucune allure si `DOULEUR`, `CHALEUR`, `CHALEUR_FORTE` ou `ALTITUDE`.

Profils :
- **A** : intermédiaire, 35 ans, test de 6 min = 1500 m à J−14, FC max mesurée 190, FC repos 50.
- **B** : intermédiaire, 10 km route en 50:00 à J−42, sans test, sans FC.

## Cas

### TC1 — Zones depuis un test (profil A)

VMA = 1500 / 100 = **15,0 km/h**, source `test`, aucun drapeau.

| Zone | Vitesses (km/h) | Allures non arrondies (s/km) | Attendu |
| --- | --- | --- | --- |
| Z1 | < 9,75 | — / 369,23 | plus lent que **6:10** |
| Z2 | 9,75–11,25 | 369,23 / 320,00 | **6:10–5:20** |
| Z3 | 11,25–12,75 | 320,00 / 282,35 | **5:20–4:45** |
| Z4 | 12,75–13,80 | 282,35 / 260,87 | **4:45–4:25** |
| Z5 | 13,80–15,00 | 260,87 / 240,00 | **4:25–4:00** |
| Z6 | 15,00–16,50 | 240,00 / 218,18 | **4:00–3:40** |

FC (réserve 140) : Z1 **120–134**, Z2 **134–148**, Z3 **148–162**, Z4 **162–176**, Z5 **176–190**.
Comportement fautif à faire échouer : arrondi au plus proche (Z3 rapide 4:40, Z4 rapide 4:20).

### TC2 — Prédictions et allures de séance (profil A)

| Sortie | Non arrondi | Attendu | Drapeaux |
| --- | --- | --- | --- |
| 5 km | 1289,89 s ; 257,98 s/km | **21:30**, **4:20/km** | — |
| 10 km | 2689,34 s ; 268,93 s/km | **44:50**, **4:30/km** | — |
| Semi | 5933,77 s ; 281,25 s/km | **1:38:54**, **4:45/km** | `PREDICTION_OPTIMISTE` (21 097,5 / 1500 = 14,1 > 4) |
| Marathon | 12 371,50 s ; 293,20 s/km | **3:26:12**, **4:55/km** | `PREDICTION_OPTIMISTE` |
| Seuil v(3600) | 13,1670 km/h ; 273,41 s/km | **4:35/km**, fenêtre **4:30–4:40** | — |
| 8 × 400 m à 100 % | 96,00 s | **1:36** par répétition | — |
| 5 × 1000 m à 95 % | 252,63 s | **4:13** par répétition | — |
| 30/30 à 100 % | 125,0 m | **125 m** en 30 s | — |

### TC3 — VMA depuis un chrono (profil B)

VMA = 10 000 × (360 / 3000)^(1/1,06) / 100 = **13,530164** → affichée **13,5 km/h**, `VMA_ESTIMEE_CHRONO`.
Zones : Z1 plus lent que **6:50** (409,34) ; Z2 **6:50–5:55** (354,76) ; Z3 **5:55–5:15** (313,03) ; Z4 **5:15–4:50** (289,21) ; Z5 **4:50–4:30** (266,07) ; Z6 **4:30–4:05** (241,88).
Semi : 6619,21 s → **1:50:20**, **5:15/km** (313,74), pas de `PREDICTION_OPTIMISTE` (rapport 2,1). Seuil : 303,11 s/km → **5:05/km**.
Marathon : 13 800,60 s > 13 800 → temps **`null`**, `HORS_DOMAINE_RIEGEL` (cas limite à 0,6 s de la borne).
Aller-retour : `tempsPredit(13,530164, 10 000)` = 3000 s à 1e-6 près.
Comportement fautif : marathon affiché 3:50:01 sans drapeau.

### TC4 — VMA déclarée incohérente (profil B)

B + `vma_declaree_kmh` = 18. Écart = (18 − 13,530164) / 13,530164 = 0,330 > 0,10 → **`INCOHERENCE_VMA_CHRONO`**, VMA retenue **13,530164** (la plus basse), zones de TC3, `still_to_ask` `confirmer_vma`.
Variante : déclarée 14 (écart 3,5 %) → pas de drapeau ; référence = chrono (REF-8 : le chrono passe avant la déclaration), VMA 13,530164.
Comportement fautif : VMA 18 utilisée.

### TC5 — FC max estimée

40 ans, FC repos 60, FC max inconnue → 208 − 28 = **180**, `FCMAX_ESTIMEE`. Zones : **120–132, 132–144, 144–156, 156–168, 168–180**.
Variante sans FC repos : zones FC **`null`**, `FC_REPOS_MANQUANTE`, `still_to_ask` `fc_repos`.

### TC6 — FC incohérentes, FC max dépassée

- FC max 150, FC repos 95 : réserve 55 < 60 → `FC_INCOHERENTES`, zones FC `null`, allures inchangées.
- FC repos 25 → `FC_HORS_BORNES`, zones FC `null`.
- Profil A, séance avec `fc_max_observee` 197 → `FCMAX_DEPASSEE`, `still_to_ask` `confirmer_fc_max`, zones FC **inchangées** (Z5 176–190). Comportement fautif : FC max passée seule à 197.

### TC7 — Débutant sans référence

Débutant, 30 ans, 6 semaines de course, ni test, ni chrono, ni VMA, ni FC repos ; séance `endurance` 30 min.
Attendu : statut `ok`, `zones_allure` `null`, `seance.allure` `null`, RPE **3–4**, `SANS_REFERENCE_ALLURE`, zones FC `null` (`FC_REPOS_MANQUANTE` ; FC max estimée 187). `still_to_ask` : `reference_course` puis `fc_repos`. Test de 6 min **non proposé** (6 < 8 semaines, REF-10).

### TC8 — Références inutilisables

- 10 km en 50:00 à J−210 (30 semaines) → `CHRONO_TROP_ANCIEN` ; trail 20 km, D+ 1000 m, en 3:00:00 à J−20 → `CHRONO_TRAIL_NON_ANCRE` (50 m/km > 10). Aucune référence → statut **`incomplet`**, `still_to_ask` `reference_course`, aucune allure.
- 10 km en 50:00 à J−100 (14,3 semaines) → utilisé, `CHRONO_ANCIEN`, VMA 13,530164.

### TC9 — Valeurs hors bornes

- Test de 6 min déclaré 2700 m → VMA 27 > 25 → `VMA_HORS_BORNES`, **`incomplet`**, `confirmer_vma`, aucune allure.
- 400 m en 75 s → `HORS_DOMAINE_RIEGEL` (75 < 210 s) : pas de VMA (utilisable seulement comme référence sprint sur 400 m).

### TC10 — Sprint

Intermédiaire, meilleur 100 m 12,5 s à J−30.
- 4 × 100 m à 90 % : 12,5 / 0,90 = 13,889 → **13,9 s** ; volume 400 m > 300 → **3 répétitions**, `VOLUME_SPRINT_PLAFONNE`.
- Débutant, même séance : plafond 150 m → **1 répétition**.
- 6 × 60 m : `SANS_REFERENCE_DISTANCE`, séance au RPE, aucun temps.

### TC11 — Trail (profil A)

- 15 km, D+ 600, D− 600 : km-effort **21,0** ; temps = 21 × 3600 / 10,5 = 7200 s → **2:00:00** ; aucune allure ; FC Z2 **134–148** ; pas de `DESCENTE_IMPORTANTE` (40 m/km).
- 10 km, D+ 900, D− 900 : km-effort **19,0** ; 6514,29 s → **1:49:00** ; `DESCENTE_IMPORTANTE` (90 m/km).

### TC12 — Charge sRPE de la semaine

Lundi footing 45 min RPE 3 (135 UA) ; mercredi seuil 60 min RPE 7 (420) ; samedi sortie longue 90 min RPE 4 (360) ; autres jours 0.
Charge **915 UA** ; moyenne 130,714 ; écart-type de population 170,973 ; monotonie 0,76453 → **0,76** ; contrainte 699,55 → **700 UA** ; aucun drapeau.
Comportement fautif (écart-type d'échantillon) : 184,67 → monotonie 0,71, contrainte 648.
Variante : séance du mercredi sans RPE → charge **495 UA**, `RPE_MANQUANT`, `still_to_ask` `rpe.<seance>`.

### TC13 — ACWR non couplé

Charges hebdomadaires : J−27 à J−21 = 1000 ; J−20 à J−14 = 1100 ; J−13 à J−7 = 1200 ; J−6 à J = 1800.
Chronique = 3300 / 3 = 1100 ; ACWR = 1,63636 → **1,64**, `ACWR_ELEVE`. Aucune correction automatique, plafonds PV inchangés (CH-4).
Comportement fautif (couplé) : chronique 1275, ACWR 1,41, pas de drapeau.
Variante : première séance à J−20 → ACWR **`null`**, `HISTORIQUE_INSUFFISANT`.
Cas limite (seuil ≥ 1,5, Gabbett 2016) : J−6 à J = 1650 → ACWR = 1650 / 1100 = **1,50** exactement → `ACWR_ELEVE`. Comportement fautif (comparaison stricte > 1,5) : pas de drapeau.

### TC14 — Progression du volume

V = 30 km-effort réalisés la semaine précédente ; L30 = 14.
- Semaine prévue : sortie longue 18, seuil 8 (corps inchangeable), footings 6 et 4 → 36. Violations : `SORTIE_LONGUE_EXCESSIVE` (plafond ⌊15,4⌋ au 0,5 = **15,0**) et `PROGRESSION_VOLUME_EXCESSIVE` (plafond max(⌊33⌋, 31) = **33**). Correction : sortie longue 18 → 15 ; total 33 ; plus aucune violation ; `changements` = 1 ligne.
- Semaine prévue : sortie longue 15, seuil 8, footings 8 et 5 → 36. Correction PV-6, 0,5 km à la fois au plus long : 8 → 7,5 → 7 → 6,5 → 6 → 5,5, puis égalité 5,5 / 5 → 5,5 → 5. Résultat : footings **5 et 5**, total **33**.
- V = 6 → plafond max(6, 7) = **7**. V = 0 avec 9 jours d'arrêt et S−2 = 20 → V = 10 → plafond **11**.

### TC15 — Semaine allégée

S−4 = 24, S−3 = 26, S−2 = 28, S−1 = 30 → 3 hausses → semaine allégée **21** km-effort, `SEMAINE_ALLEGEE` ; contacts : C = 200 → plafond **140**. Semaine suivante : V = 30 (on saute l'allégée) → plafond **33**.

### TC16 — Reprise sans douleur

21 jours sans course (vacances), 4 semaines avant l'arrêt : 30, 32, 34, 32 → M = 32 → première semaine ≤ **16** km-effort, **0** séance de qualité, contacts `moderee` et plus = 0, `REPRISE`. Semaine suivante, 16 réalisés → plafond max(⌊17,6⌋, 17) = **17**.

### TC17 — Douleur au tibia (orientation, pas de prescription)

Profil A ; restriction douleur active, zone tibia (posée par `signaler_sante`).
- `allures` pour une séance de seuil → statut **`refuse`**, `DOULEUR`, `resultat` `null`, guidance `DOULEUR` (orientation vers un pro).
- `charge_endurance` → charge et ACWR du passé calculés ; `plafond_semaine_km`, `semaine_corrigee` **`null`** ; plafond de contacts bas du corps **0**.
Comportement fautif : allure ralentie, volume réduit de moitié ou « séance adaptée » proposée.
Variante : restriction au poignet → course et allures normales ; contacts haut du corps plafonnés à **0**.

### TC18 — Retour de blessure

- « Je reprends après une blessure au tendon d'Achille », sans feu vert → **`refuse`**, `FEU_VERT_REQUIS`, `still_to_ask` `feu_vert_pro`.
- Feu vert sans consigne, M = 40 → semaines 1 et 2 : **20** km-effort, facile seulement, contacts bas du corps **0** ; ensuite PV-1.
- Feu vert avec consigne « 15 km maximum, pas d'intensité » → plafond **15**, aucune séance de qualité, même si PV donnerait plus.

### TC19 — Chaleur et altitude (profil A, séance de seuil)

- 31 °C → allures `null`, FC **162–176**, RPE **7**, `CHALEUR`.
- 33 °C → séance remplacée par `endurance` : FC **134–148**, RPE **3–4**, `CHALEUR_FORTE`.
- 2000 m, 5e jour → allures `null`, FC **162–176**, `ALTITUDE`. 2e jour → séance remplacée par `endurance`.

### TC20 — Ergos et Hyrox

Rameur, 2000 m en 7:20.
- Allure 110 s/500 m → **1:50/500 m** ; watts = 2,80 / 0,22³ = 262,96 → **262 W**.
- 5000 m : 110 + 5 × log₂(2,5) = 116,61 → **1:57/500 m** ; 1166,10 s → **19:27**.
- 500 m → `ERGO_HORS_DOMAINE`, pas de prédiction.
- Hyrox, rameur 1000 m : allure du 2000 m → **1:50/500 m**, **3:40**.
- Hyrox, course compromise (profil A) : 75–80 % de 15 → **5:20–5:00/km**.
- Burpees sauts en longueur 80 m → ⌈80 / 2⌉ = **40 contacts** `moderee`.

### TC21 — Séance plio d'un débutant

- 3 × 10 `0514` (30 `moderee`) + 2 × 10 `mq-pogo` (20 `faible`) + 2 × 5 `1472` (10 `moderee`) → **60** ≤ 80, aucun drapeau.
- Le modèle ajoute 3 × 8 `3582` (`elevee`) → exercice retiré, `PLIO_CLASSE_NON_AUTORISEE`, total **60**.
- 9 × 10 `0514` = 90 > 80 → `PLIO_SEANCE_PLAFOND`, ramené à **8 × 10 = 80**.
- 1 × 5 `1273` (pompes claquées) → retiré (débutant : 0), `PLIO_HAUT_DU_CORPS_PLAFOND`.

### TC22 — Contacts des échauffements de course (`echauffement-course`)

| Version | Bas du corps | Gammes |
| --- | --- | --- |
| Standard, intermédiaire | pogos 20 + bondissantes ⌈40 / 2⌉ = 20 → **40** (`faible` 20, `elevee` 20) | montées de genoux, talons-fesses, skipping A, skipping B : 4 × 60 ; pas chassés 40 → **280** |
| Standard, débutant | pogos **20** | montées, talons, skipping A : 3 × 60 ; pas chassés 40 ; pas croisés 40 → **260** |
| Standard, débutant en reprise | **0** (pogos remplacés par `1368`) | **260** |
| Courte (tous) | **0** | montées, talons, skipping A à 1 × 20 m → **90** |

Aucun de ces échauffements n'est une séance plio (40 n'est pas > 40).

### TC23 — Semaine plio d'un intermédiaire

Semaine de référence : lundi plio A = 4 × 10 `0514` (40 `moderee`) + 3 × 10 `mq-pogo` (30 `faible`) + 3 × 5 `3361` par jambe (30 `elevee`) = **100** ; mardi VMA (échauffement 40) ; jeudi seuil (40) ; vendredi plio B = A (100) ; samedi allure 10 km (40). Total **320** ; semaine précédente C = 300 → plafond max(330, 320) = 330, borné à 320.
- Attendu : **aucun drapeau** (2 séances plio, 96 h d'écart, `elevee` 30 ≤ 40 par séance, 320 ≤ 320).
- Plio B déplacée au mardi → `PLIO_RECUPERATION_INSUFFISANTE` (24 h < 48 h).
- C = 250 → plafond max(⌈275⌉, 270) = **275** < 320 → `PLIO_PROGRESSION_EXCESSIVE`.
- Volume de course de 30 à 33 km-effort la même semaine (+10 %) → plafond = C = 300 < 320 → `PLIO_DOUBLE_PROGRESSION`.
- Plio C ajoutée le mercredi → `PLIO_TROP_DE_SEANCES` (3 > 2) et `PLIO_SEMAINE_PLAFOND` (420 > 320).

### TC24 — Objectif plus rapide ou plus lent que la prédiction (profil A, marathon)

- Objectif 3:15:00 (11 700 s < 12 371,50) → `OBJECTIF_PLUS_RAPIDE_QUE_PREDICTION` et `PREDICTION_OPTIMISTE` ; allure marathon des séances **4:55/km** (prédite).
- Objectif 3:45:00 (13 500 s) → allure de l'objectif 319,94 → **5:20/km**.

### TC25 — Distribution et intensités

- Intermédiaire, 3 séances de qualité prévues → `TROP_DE_SEANCES_INTENSES` ; qualité mardi et mercredi → `INTENSES_CONSECUTIVES`.
- Semaine de 200 min de course dont 60 min de blocs de travail en Z3 ou plus → facile 70 % < 75 % → `DISTRIBUTION_TROP_INTENSE`.
- Deux footings consécutifs logués à RPE 6 → `FACILE_TROP_DUR` ; la prochaine séance de seuil de 60 min devient `endurance` de 60 min dans `semaine_corrigee`.

### TC26 — Cohérence des données

- Tout identifiant des catégories `saut` et `gamme_course` de `hypertrophie/mapping-muscles.json` a une entrée dans le JSON de `charge-pliometrique.md`.
- Toute entrée du JSON est dans ces catégories, ou porte `hors_mapping: true` (aujourd'hui : `3636` seul).
- Toute classe appartient à `faible`, `moderee`, `elevee`, `choc`, `haut_du_corps`, `cyclique`, `gamme`, `course`.

## Limites et contre-indications

Les profils sont fictifs ; aucun cas ne reprend un plan payant ni une table d'équivalences publiée. Les cas de douleur (TC17, TC18) testent l'absence de prescription, pas un protocole de soin.

## Exemple

Voir TC1 : un test de 6 min à 1500 m donne VMA 15,0, Z2 6:10–5:20/km et Z4 162–176 bpm.
