---
id: course-charge-pliometrique
domaine: course
titre: Charge pliométrique — comptage des sauts et des gammes, plafonds, interactions
niveau_preuve: E
sources:
  # statut_source en fin de ligne de chaque entrée (bloc 6, revue du 03/12/2026).
  - titre: "Determining variables of plyometric training for improving vertical jump height performance: a meta-analysis"  # statut_source: verifie_resume (03/12/2026) — détails de dose retrouvés dans le résumé
    auteurs: "de Villarreal ES, Kellis E, Kraemer WJ, Izquierdo M"
    annee: 2009
    url: "https://pubmed.ncbi.nlm.nih.gov/19197203/"
    note: "J Strength Cond Res 23(2):495-506. 56 études : plus de 10 semaines, plus de 20 séances et plus de 50 sauts par séance (haute intensité) maximisent les gains en détente ; mélanger les types de sauts ; pas de bénéfice ajouté des sauts lestés"
  - titre: "Program design and technique for plyometric training (fourchettes de contacts par séance : débutant 80–100, intermédiaire 100–120, avancé 120–140 ; 2 à 3 jours entre deux séances)"  # statut_source: corrige (03/12/2026) — auteurs corrigés (Potach et Chu, éd. Haff et Triplett, pas « Baechle et al. ») ; chiffres en seconde main via des résumés du chapitre CSCS (PT Pioneer, open-exam-prep), livre payant non lu ; « 25 à 50 contacts » retiré (sans source)
    auteurs: "Potach DH, Chu DA, in Haff GG, Triplett NT (dir.), Essentials of Strength Training and Conditioning, 4e éd., NSCA / Human Kinetics"
    annee: 2016
    url: "https://www.ptpioneer.com/personal-training/certifications/nsca-cscs/cscs-chapter-18/"
    note: "Résumé du chapitre : contacts bas du corps par séance 80–100 / 100–120 / 120–140 selon le niveau ; 2 à 3 jours entre deux séances plio (3 à 4 chez les masters). Open-exam-prep : 1 à 3 séances par semaine, 48 à 72 h avant de refaire le même travail à fort impact, en présentant ces chiffres comme une pratique courante"
  - titre: "Explosive Training and Heavy Weight Training are Effective for Improving Running Economy in Endurance Athletes: A Systematic Review and Meta-Analysis"  # statut_source: corrige (03/12/2026) — URL fausse (PMID 27328852 = méta-analyse sur la créatine) remplacée par PMID 27497600 ; contenu vérifié sur le résumé
    auteurs: "Denadai BS, de Aguiar RA, de Lima LCR, Greco CC, Caputo F"
    annee: 2017
    url: "https://pubmed.ncbi.nlm.nih.gov/27497600/"
    note: "Sports Med 47(3):545-554. Entraînement explosif (dont pliométrie) : économie de course améliorée de 4,8 % environ, comparable à la force lourde (3,7 %)"
  - titre: "What is best practice for training intensity and duration distribution in endurance athletes?"  # statut_source: verifie_resume (03/12/2026)
    auteurs: "Seiler S"
    annee: 2010
    url: "https://pubmed.ncbi.nlm.nih.gov/20861519/"
    note: "IJSPP 5(3):276-291. Environ 80 % des séances à basse intensité ; appui indirect du principe « jours durs durs, jours faciles faciles »"
statut: brouillon
auteur_agent: expert-course
derniere_revue: 2026-12-03
---

# Charge pliométrique

## Principe

Sauts, bondissements et gammes chargent les tendons (Achille, rotulien) et les os du pied et de la jambe bien plus que leur durée ne le laisse penser. On les compte donc à part, en **contacts au sol**, comme le volume de course se compte en km. Le moteur course classe chaque exercice par intensité, compte les contacts de chaque séance et de chaque semaine, et applique des plafonds par niveau, une progression lente et des règles de cohabitation avec la course et la force. Ces exercices restent hors volume hypertrophie (`hypertrophie/mapping-muscles.json`, catégories `saut` et `gamme_course`). La pliométrie améliore l'économie de course (Denadai 2017) ; les doses, elles, viennent surtout de pratiques de coach (niveau E).

## Règles pour aiiron

### Comptage (PL)

| Id | Règle | Source / statut |
| --- | --- | --- |
| PL-1 | 1 contact = 1 réception (sur un ou deux pieds). Prescription « par jambe » : contacts = reps × 2. | Convention ; les sources divergent (certaines comptent chaque pied) : choix de conception |
| PL-2 | Sauts prescrits en distance (bondissements, burpees sauts en longueur) : contacts = ⌈distance / 2 m⌉. | Heuristique à valider (environ 2 m par réception) |
| PL-3 | Sauts prescrits en durée : contacts = ⌈durée (s) × fréquence⌉ ; fréquence dans le JSON (pogos 2/s, sauts cardio 1/s). | Heuristique à valider |
| PL-4 | Gammes, compteur séparé `gammes` : 1,5 contact/m pour montées de genoux, talons-fesses, skippings ; 1 contact/m pour pas chassés et pas croisés ; quick feet 4/s. Pas de plafond : compteur de suivi. Les accélérations comptent dans le volume de course, pas en contacts. | Heuristique à valider (intensité proche de la course, choix de prudence : on compte quand même) |
| PL-5 | Pliométrie du haut du corps (pompes claquées, pliométriques) : compteur séparé `haut_du_corps`. | Choix de conception |
| PL-6 | Corde à sauter : classe `cyclique`, contacts comptés (2/s) mais hors plafond (impact proche de la course). | Heuristique à valider |
| PL-7 | Les contacts de l'échauffement et de la mobilité comptent (pogos, foulées bondissantes). | Choix de prudence |
| PL-8 | Exercice inconnu du JSON mais présent dans la catégorie `saut` du mapping → classe `elevee` par prudence et `EXERCICE_PLIO_INCONNU`. | Choix de prudence |

### Classes d'intensité

| Classe | Exemples | Permise |
| --- | --- | --- |
| `faible` | pogos, jumping jacks, sauts écartés | tous niveaux |
| `moderee` | squat jumps au poids du corps, sauts avant et arrière, burpees | tous niveaux |
| `elevee` | sauts unipodaux, fentes sautées, bondissements, sauts lestés | intermédiaire, avancé |
| `choc` | réceptions depuis une hauteur (drop jumps, sortie de box sur une jambe) | avancé |

Statut : classement inspiré de la progression faible → élevée des guides de pliométrie (seconde main), affectation exercice par exercice : heuristique à valider.

### Plafonds et progression (PP)

| Id | Règle | Source / statut |
| --- | --- | --- |
| PP-1 | Contacts bas du corps (`faible` à `choc`) par séance : débutant 80, intermédiaire 100, avancé 120. Au-delà : séries retirées par la fin, classe la plus haute d'abord (`PLIO_SEANCE_PLAFOND`). | Bas des fourchettes de Potach et Chu 2016 (seconde main), par prudence ; au-dessus des 50 sauts par séance associés aux gains (de Villarreal 2009) |
| PP-2 | Par séance : débutant `elevee` et `choc` interdits ; intermédiaire `elevee` ≤ 40, `choc` interdit ; avancé `elevee` + `choc` ≤ 60 dont `choc` ≤ 30. Classe non permise : exercice retiré (`PLIO_CLASSE_NON_AUTORISEE`). Débutant en reprise : pas de pogos (`mobilite-course` MOB-C1, remplacés par `1368`). | Heuristique à valider ; MOB-C1 validée par Pierrot |
| PP-3 | Haut du corps par séance : débutant 0, intermédiaire et avancé ≤ 40 (`PLIO_HAUT_DU_CORPS_PLAFOND`). | Heuristique à valider |
| PP-4 | Séance pliométrique = séance avec plus de 40 contacts bas du corps (l'échauffement d'une séance de course intense en compte 40 au plus). Au plus 2 par semaine (débutant, intermédiaire), 3 (avancé) : `PLIO_TROP_DE_SEANCES`. ≥ 48 h entre deux : `PLIO_RECUPERATION_INSUFFISANTE`. | 1 à 3 séances, 48 à 72 h : seconde main (Potach et Chu 2016 via résumés du chapitre) ; seuil de 40 : choix de conception |
| PP-5 | Contacts bas du corps par semaine : débutant 200, intermédiaire 320, avancé 480 (`PLIO_SEMAINE_PLAFOND`). Calcul : séances plio max × plafond de séance + échauffements de course (débutant 2 × 20, intermédiaire et avancé 3 × 40). | Heuristique à valider |
| PP-6 | Progression : contacts de la semaine ≤ `max(⌈1,10 × C⌉, C + 20)`, C = contacts bas du corps de la semaine précédente, sans dépasser PP-5 (`PLIO_PROGRESSION_EXCESSIVE`). Sans historique : ≤ 50 % du plafond PP-5. | Heuristique à valider (même logique que PV-1) |
| PP-7 | Semaine allégée (PV-3) : plafond = `⌊0,70 × C⌋`. Reprise (PV-4) : aucun contact `moderee` ou plus. Retour de blessure sans consigne (PV-5) : 0 contact bas du corps pendant 2 semaines. | Heuristique à valider |

### Interactions avec la course et la force (INT)

| Id | Règle | Source / statut |
| --- | --- | --- |
| INT-1 | Une seule progression à la fois : si le volume de course de la semaine monte de 10 % ou plus (au plafond PV-1), les contacts ne dépassent pas ceux de la semaine précédente (`PLIO_DOUBLE_PROGRESSION`). | Heuristique à valider |
| INT-2 | Dans une séance, la pliométrie passe avant le corps de séance de course intense et avant la force du bas du corps, jamais après (réceptions de qualité, fatigue). | Seconde main (guides de pliométrie) ; heuristique |
| INT-3 | Une séance pliométrique (PP-4) se place un jour dur (qualité de course ou force du bas du corps), pas un jour facile, et pas dans les 24 h après une force bas du corps lourde (I ≥ 0,80 au sens de `force/paliers-montee-en-charge.md`). | Seiler 2010 (jours faciles vraiment faciles, appui indirect) ; 24 h : heuristique à valider |
| INT-4 | Sauts lestés (`0053`, `0371`, `2798`) : la charge relève du modèle de force, le moteur course ne calcule que les contacts. | Choix de conception |
| INT-5 | Douleur (SA-1 de `moteur-course.md`) sur pied, cheville, Achille, mollet, tibia, genou, hanche : plafond bas du corps = 0, gammes retirées, `DOULEUR`. Épaule, coude, poignet : haut du corps = 0. Aucune « pliométrie adaptée » à une douleur. | CLAUDE.md principe 2 |

### Données (lues par le moteur)

Contient tous les identifiants des catégories `saut` et `gamme_course` du mapping, plus `3636` (substitution des montées de genoux dans `echauffement-course`, absent du mapping : à ajouter à `gamme_course` par `expert-hypertrophie`).

```json
{
  "id": "course-charge-pliometrique",
  "unites": {
    "distance_m_par_reception": 2,
    "gammes_contacts_par_m": { "vertical": 1.5, "lateral": 1 },
    "seuil_seance_plio": 40
  },
  "plafonds": {
    "debutant":      { "seance": 80,  "semaine": 200, "seances_plio_max": 2, "classes": ["faible", "moderee"],                    "elevee_max": 0,  "choc_max": 0,  "elevee_plus_choc_max": 0,  "haut_du_corps_max": 0 },
    "intermediaire": { "seance": 100, "semaine": 320, "seances_plio_max": 2, "classes": ["faible", "moderee", "elevee"],          "elevee_max": 40, "choc_max": 0,  "elevee_plus_choc_max": 40, "haut_du_corps_max": 40 },
    "avance":        { "seance": 120, "semaine": 480, "seances_plio_max": 3, "classes": ["faible", "moderee", "elevee", "choc"], "elevee_max": 60, "choc_max": 30, "elevee_plus_choc_max": 60, "haut_du_corps_max": 40 }
  },
  "progression": { "facteur": 1.10, "increment_min": 20, "sans_historique_part_du_plafond": 0.5, "semaine_allegee": 0.70 },
  "exercices": {
    "mq-pogo":                 { "nom_fr": "Rebonds de cheville (pogos)", "classe": "faible", "par_seconde": 2 },
    "mq-foulees-bondissantes": { "nom_fr": "Foulées bondissantes", "classe": "elevee", "unite": "distance" },
    "mq-burpee-saut-longueur": { "nom_fr": "Burpee saut en longueur", "classe": "moderee", "unite": "distance" },
    "0053": { "nom_en": "barbell jump squat", "classe": "elevee", "leste": true },
    "3543": { "nom_en": "bodyweight drop jump squat", "classe": "choc" },
    "0371": { "nom_en": "dumbbell plyo squat", "classe": "elevee", "leste": true },
    "0514": { "nom_en": "jump squat", "classe": "moderee" },
    "0513": { "nom_en": "jump squat v. 2", "classe": "moderee" },
    "3582": { "nom_en": "lunge with jump", "classe": "elevee" },
    "1420": { "nom_en": "kneeling jump squat", "classe": "moderee" },
    "1473": { "nom_en": "backward jump", "classe": "moderee" },
    "1472": { "nom_en": "forward jump", "classe": "moderee" },
    "2798": { "nom_en": "barbell squat jump step rear lunge", "classe": "elevee", "leste": true },
    "1374": { "nom_en": "box jump down with one leg stabilization", "classe": "choc" },
    "3361": { "nom_en": "skater hops", "classe": "elevee" },
    "3671": { "nom_en": "ski step", "classe": "faible", "par_seconde": 1 },
    "3220": { "nom_en": "astride jumps (male)", "classe": "faible", "par_seconde": 1 },
    "3224": { "nom_en": "jack jump (male)", "classe": "faible", "par_seconde": 1 },
    "3219": { "nom_en": "scissor jumps (male)", "classe": "elevee", "par_seconde": 1 },
    "3222": { "nom_en": "semi squat jump (male)", "classe": "moderee", "par_seconde": 1 },
    "3223": { "nom_en": "star jump (male)", "classe": "moderee", "par_seconde": 1 },
    "2612": { "nom_en": "jump rope", "classe": "cyclique", "par_seconde": 2 },
    "1160": { "nom_en": "burpee", "classe": "moderee" },
    "1201": { "nom_en": "dumbbell burpee", "classe": "moderee" },
    "0501": { "nom_en": "jack burpee", "classe": "moderee" },
    "1273": { "nom_en": "clap push up", "classe": "haut_du_corps" },
    "1306": { "nom_en": "plyo push up", "classe": "haut_du_corps" },
    "0545": { "nom_en": "kettlebell plyo push-up", "classe": "haut_du_corps" },
    "0492": { "nom_en": "incline push up depth jump", "classe": "haut_du_corps" },
    "1310": { "nom_en": "weighted drop push up", "classe": "haut_du_corps" },
    "mq-montees-genoux": { "nom_fr": "Montées de genoux", "classe": "gamme", "type_gamme": "vertical" },
    "mq-talons-fesses":  { "nom_fr": "Talons-fesses", "classe": "gamme", "type_gamme": "vertical" },
    "mq-skipping-a":     { "nom_fr": "Skipping A", "classe": "gamme", "type_gamme": "vertical" },
    "mq-skipping-b":     { "nom_fr": "Skipping B", "classe": "gamme", "type_gamme": "vertical" },
    "mq-pas-chasses":    { "nom_fr": "Pas chassés", "classe": "gamme", "type_gamme": "lateral" },
    "mq-pas-croises":    { "nom_fr": "Pas croisés", "classe": "gamme", "type_gamme": "lateral" },
    "3552":              { "nom_en": "quick feet v. 2", "classe": "gamme", "par_seconde": 4 },
    "3636":              { "nom_en": "high knee against wall", "classe": "gamme", "par_seconde": 4, "hors_mapping": true },
    "mq-acceleration":   { "nom_fr": "Accélération progressive", "classe": "course", "contacts": 0 }
  }
}
```

## Limites et contre-indications

- Contacts estimés, pas mesurés : la distance par réception et les fréquences varient d'une personne à l'autre. Le compteur sert à comparer une semaine à la suivante.
- Ne tient compte ni du poids de corps, ni de la surface (béton contre piste), ni de la hauteur de chute : à revoir si un modèle prescrit des drop jumps.
- Débutant, reprise, retour de blessure : pas de classe `elevee` ni `choc` ; douleur : aucun saut (INT-5) et orientation vers un professionnel.

## Exemple

Coureur intermédiaire, échauffement standard d'une séance de VMA : pogos 1 × 20 (20 `faible`) + foulées bondissantes 2 × 20 m (⌈40 / 2⌉ = 20 `elevee`) → **40 contacts bas du corps** (pas une séance plio : 40 n'est pas > 40) ; gammes : montées de genoux, talons-fesses, skipping A, skipping B à 2 × 20 m (4 × 60) + pas chassés 2 × 20 m (40) → **280 contacts de gammes**. Voir `cas-de-test.md`, TC22.
