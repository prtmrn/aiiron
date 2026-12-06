# Contexte du projet (passation)

Résumé de la conversation de lancement du 24 novembre 2026 entre Pierrot et Claude. À lire en début de session pour reprendre sans perte de contexte.

Liens :
- Rapport complet Standout → aiiron : https://claude.ai/artifact/FtVXCzRwFpBtJo3iMGzT4g
- Projet Claude « aiiron » : `aiiron-decisions.md`, `aiiron-sources-muscu.md`
- Drive « Ressources muscu » : https://drive.google.com/drive/folders/1v2URBZcTgJoKQSnEJ0Vp5eEJAxs6Eiwi

## D'où vient l'idée

Standout (standout.work, YC Spring 2026) est un « agent talent » : profil construit en conversation (appel vocal, WhatsApp), matching en arrière-plan, intros aux fondateurs, serveur MCP pour être utilisé par ChatGPT/Claude. Ce qu'on reprend :
- le backend décide, le LLM converse (leur API renvoie `assistantGuidance` et `stillToAsk`) ;
- profil vivant qui s'écrase au lieu de s'empiler ;
- agent proactif (événements, relances) ;
- présence là où vit l'utilisateur (WhatsApp d'abord) ;
- la donnée de résultat comme avantage (chez nous : prescrit vs réalisé).

## Décisions

| Sujet | Décision |
| --- | --- |
| Nom | aiiron (aussi le prénom de l'agent). Pas de conflit trouvé ; vérifier EUIPO/INPI et domaines |
| Disciplines | Toutes : force, hypertrophie, Hyrox, CrossFit, course (sprint → trail), nutrition, santé physique, santé mentale |
| Architecture métier | 2 moteurs (force, endurance) qui se combinent pour l'hybride + 2 couches transverses (nutrition, récupération) |
| Positionnement marketing | Message multisport large, pas « athlète hybride » (25/11/2026) |
| Langue | Français |
| Canal | WhatsApp seul au départ ; documents envoyés dans le chat (xlsx, PDF) ; actions dans les apps (Hevy, montre Garmin) |
| Sources de données | Toutes les apps sauf Strava (ses conditions interdisent l'usage par une IA). Apple Health via Health Auto Export, wearables via Open Wearables, séances sur montre via Garmin Training API |
| Exercices | hasaneyldrm/exercises-dataset (données MIT) ; médias © Gym visual soumis à licence. Exercices manquants ajoutés par nous (ids `mq-…`, sans média) dans un fichier séparé ; noms trompeurs corrigés dans un fichier de corrections, données d'origine jamais modifiées |
| Temps de Pierrot | 1 à 2 h par jour |
| Mécanique centrale | Semaine type + contraintes → modèles de semaines proches → adaptés par les moteurs |
| Échauffement / mobilité | Obligatoires dans toute séance (skill `seance-complete`). Version courte : les paliers de montée en charge ne sont jamais supprimés ; la mobilité peut passer de 4 à 2 exercices |
| Sources coachs (Lvl1/Lvl2, Prime Nutrition 2026) | Créés par des coachs : on n'en garde que les principes et les formules publiques, jamais leur structure ni leurs modèles. Aucune ligne de ces Excel dans le repo |

### Décisions du 25/11/2026 sur les specs force et santé physique
- Seuil « lourd » : paliers complets si la série de travail est ≥ 80 % de l'e1RM (I ≥ 0,80), quel que soit le nombre de reps.
- Table RPE : variante prudente n + 0,5.
- Validés tels quels : paliers réduits pour le 2e exercice d’un même schéma (devenu la règle « mouvement déjà chauffé », voir deuxième passe), barre vide en roumain au soulevé de terre, règles e1RM, arrondi, coefficients de variantes, ajustement en séance, deload, échelles et repos des paliers, règle courte musculation, étirements statiques ≤ 30 s avant l'effort, durées d'échauffement, dosages course/mobilité/retour au calme.
- Cas de test T1 à T3 : gardés tels que décrits (reconstitués, pas de lignes d'Excel).

### Décisions du 25/11/2026, deuxième passe
Chemins relatifs à `knowledge/`. Les références complètes sont dans les fiches.
- I indéterminable (ni e1RM ni RPE prescrit) : « Lourd » en force, règle courte en musculation, répétition des mouvements en Hyrox/CrossFit. Sources : aucune étude sur ce cas, choix de prudence (Ribeiro 2020/2021, Wolf 2026). → `force/paliers-montee-en-charge.md` R2.4, `echauffement/echauffement-hyrox-crossfit.md` ECH-H4/H5.
- Single à RPE 10 → e1RM = charge ; ligne « 1 rep à 100 % » refusée hors test de 1RM. Règle courte musculation ≤ 6 reps sous le seuil : 50 % × 5 · 75 % × 3. Assistance en force sous le seuil : échelles Léger / Modéré. Sources : RPE 10 = 1RM, soutenu (Zourdos 2016, niveau C) ; refus à 100 % et assistance : aucune source, heuristiques ; règle courte : structure soutenue (Ribeiro 2020, Enes 2025, niveau C), chiffres 50/75 % sans source. → `force/e1rm.md`, `force/table-rpe.md`, `force/paliers-montee-en-charge.md` (R2, Musculation).
- Paliers quand le mouvement a déjà été chauffé : si le même schéma a déjà eu ses paliers dans la séance, départ à 60 % ; sinon paliers complets. Même règle en force, musculation et Hyrox/CrossFit (troisième passe). Sources : principe soutenu (Neves 2025, niveau C), départ à 60 % sans source. → `force/paliers-montee-en-charge.md` R5.
- Mobilité dynamique : 4 exercices en standard, 2 en version courte (squat : genou au mur + 90/90). Avant la séance, dynamique par défaut (squat : 5 à 8 descentes lentes) ; statique toléré jusqu'à 30 s cumulées par groupe (MOB-1b = ETI-1, quatrième passe) ; le maintien de 30 s reste la forme par défaut au retour au calme et les jours de repos. Sources : mobilité dynamique et petit volume soutenus (Behm 2011, Turki 2012, Ryan 2014) ; nombre 4/2, 90/90 et « 5 à 8 descentes » sans source ; genou au mur partiellement soutenu (Kim 2015) ; tolérance de 30 s alignée sur la littérature (Kay 2012). → `mobilite/mobilite-modules.md` MOB-1/1b, `etirements/etirements-regles.md`.
- Mapping des muscles : 21 muscles, comptage principal 1 / secondaire 0,5 (niveau de preuve C), agrégat `deltoides`, groupe = premier muscle principal, surcharges « glutes + quadriceps » étendues à tout le dataset. `core` compté à part : hors volume hypertrophie mais visible. Sources : comptage 0,5 soutenu (Pelland 2024, Remmert 2025, préprints, niveau C) ; surcharges soutenues pour le squat barre (Kubo 2019, Plotkin 2023, niveau B), extrapolées aux autres exercices ; liste des 21 muscles, groupe = premier principal et `core` à part : choix de conception sans source. → `hypertrophie/mapping-muscles.md`.
- Validés aussi : demi-points linéaires, seuil de cohérence % / RPE à 0,5, RPE ≥ 7 pour l'e1RM, initialisation (8 semaines, ×0,95), bornes de la remise de contexte, heuristiques d'activation et de répétition des mouvements Hyrox. Sources : demi-points (Zourdos 2016) ; seuil 0,5 et RPE ≥ 7 partiellement soutenus (Helms 2017, Zourdos 2021, Halperin 2022), coupures sans source ; 8 semaines et ×0,95 sans source (McMaster 2013 et Bosquet 2013 portent sur l'arrêt de l'entraînement) ; remise de contexte : principe soutenu (Simão 2012, Nunes 2021), bornes sans source ; activation partiellement soutenue (Crow 2012, Parr 2017, Jeffreys 2017). → `force/table-rpe.md`, `force/e1rm.md`, `force/variantes-discounts.md` R4, `echauffement/` ECH-F3/M3/H3.

### Décisions du 25/11/2026, troisième passe
- Paliers : « mouvement déjà chauffé » étendu au Hyrox/CrossFit ; exercice lourd sans schéma = l'exercice lui-même ; la répétition ECH-H4 et la règle courte M2 ne comptent pas comme « a eu ses paliers ». Plus aucune mention « à valider » dans `force/`.
- Mobilité : listes de 4 exercices validées (soulevé de terre : charnière au bâton, world's greatest stretch, 90/90, inchworm ; course : balanciers, pogos, world's greatest stretch, remplacement prévu pour les débutants en reprise). Descentes lentes = `mq-squat-descentes-lentes`, distinct de `mq-squat-profond` (tenue 30 s), pour ne pas mélanger l'historique.
- Mapping v3 : presse et hack squat (`0739` compris) → quadriceps principal, fessiers secondaire (Kubo 2019 porte sur le squat profond, pas sur la presse). Étirements à zéro volume (bug : `1709`, `1710` comptaient en fessiers). `0624`, `0551` → compteur `core` ; `0642`, `0661` restent des pompes (pectoraux). Sauts hors volume, sans compteur pliométrie pour l'instant. Coiffe et dentelé : listés, sans compteur. Charnières et hip thrusts revus.

### Décisions du 25/11/2026, quatrième passe
- Statique avant séance : toléré jusqu'à 30 s cumulées par groupe, le dynamique reste la règle par défaut ; MOB-1b et ETI-1 disent la même chose.
- Activation : « par défaut, supprimable » en force et en Hyrox/CrossFit (ECH-F3, ECH-H3), comme Jeffreys 2017 ; champ `supprimable: true` sur les étapes d'activation (musculation comprise, déjà facultative). Les paliers restent obligatoires.
- Paliers : échelles de 5 à 6 paliers conservées ; la fiche dit que c'est de la prudence et de la technique, pas un gain démontré (Wolf 2024/2026).

### Choix techniques mineurs (règle : option la plus prudente, notée ici)
- Mobilité (23 exercices), gammes de course (8) et cardio : hors volume hypertrophie, comme les étirements (sinon `mq-respiration` comptait en abdominaux, `mq-chat-vache` en lombaires).
- Ponts et hip thrusts : ischio-jambiers retirés (Plotkin 2023), pas gardés à 0,5. Charnières jambes tendues : ischio-jambiers + fessiers principaux (Bourne 2017).
- Épaulés, arrachés, lancers de médecine-ball : pas classés comme sauts. Cas limites `0744`, `0749`, `0130`, `0484`, `0756` détaillés dans `hypertrophie/mapping-muscles.md`.
- Groupe des séries d'approche : premier muscle principal compté en volume, sinon aucun. Lu par `echauffementSeance` dans le moteur volume (`resoudreExercice(id).groupe`), plus donné par l'appelant. Aucune correspondance n'existe entre les identifiants du moteur force (`squat`, `developpe_couche`, variantes) et le catalogue (`0043`, `0025`…) : groupe inconnu → l'exercice est traité comme premier de son groupe et reçoit ses séries d'approche (en attendant le référentiel unique P1).
- `readiness_basse_persistante` absent = faux (pas de deload déclenché sans signal).
- T17 bis (Hyrox) : front squat puis back squat, pas de wall ball ni de thruster (schéma ambigu).
- Renvois JSON `force-paliers-montee-en-charge` sans ancre ; le moteur calcule `premier_du_schema`.
- Moteur volume, `corrections.json` : seules les corrections portant `validee` sont appliquées, en surcouche à la lecture ; une correction validée illisible (champs et valeurs en nombre différent) lève une erreur. Aujourd'hui : `0858` seulement (décision de Pierrot du 25/11/2026 : cardio, hors volume) ; les autres restent des propositions.
- Moteur volume, libellé hors table (`LIBELLE_INCONNU`, décision de Pierrot du 25/11/2026) : le libellé est ignoré avec un avertissement, les autres muscles comptent. Si c'est la cible : secondaires connus comptés, aucun groupe de séries d'approche (choix prudent). Un exercice cardio (cible connue à `null`) ne compte toujours rien.
- Mapping : activation d'échauffement (`mq-ecartes-elastique`, `mq-rotation-externe-elastique`) dans une catégorie hors volume `activation`, à part de la mobilité. `0050` (dentelé seul principal) : comportement conservé (ni volume ni compteur, secondaires comptés).
- Moteur volume, données chargées par import JSON (`engine/src/volume/donnees.ts`) et passées en paramètre aux fonctions ; muscle de surcharge absent de `muscles` → exception (bug de données, couvert par le test de cohérence).
- Moteur volume, sortie : muscles à zéro omis ; drapeaux rattachés à l'exercice (`{ code, exercice }`).

### Décisions du 25/11/2026 sur le runtime
- Hébergement : API Anthropic directe pour le développement, sans donnée réelle ; Claude sur Bedrock UE (profils `eu.`, vérifiés pour Opus, Sonnet et Haiku 5.5) avant la première bêta. Stockage local WhatsApp `DE` dans la checklist de lancement (`docs/architecture.md` §10).
- WhatsApp seul, pas de canal de secours en v1.
- Persona validé : pas d'emoji par défaut, environ 60 mots par message, relances au plus 2 par semaine, rien entre 21 h et 8 h. Transparence : les échanges sont enregistrés et peuvent être relus pour améliorer le service.
- Protocole de crise : `knowledge/sante-mentale/protocole-crise.md`, brouillon jusqu'à validation par Pierrot. Ligne TCA confirmée : 09 69 325 900.
- Identifiant canonique `developpe_couche` (alias `couche`) ; champ `schema` en surcouche (`data/exercises/schemas.json`) ; `js-yaml` pour valider la forme des évaluations.
- Choix techniques mineurs : profils Bedrock `eu.` seulement, modèles épinglés, pas de bascule automatique de modèle ; « 21 h à 8 h » dans le fuseau de l'utilisateur (`Europe/Paris` par défaut) ; textes fixes de crise en un seul message même au-delà de 60 mots ; rappel fixe des ressources à chaque réponse en état crise ; fentes `0336` et hack squat `0046` sans schéma (paliers complets) ; un mélange alias / identifiant canonique dans une même entrée lève une erreur.

### Décisions du 25/11/2026 : public, crise, nutrition, schémas
- Public : 18 ans et plus (âge demandé au premier message), France seulement au lancement.
- Protocole de crise validé pour un test solo ; brouillon maintenu ; relecture par un psychologue ou un psychiatre avant tout utilisateur réel (checklist de lancement).
- Seuil « apport très bas » : `knowledge/nutrition/seuil-apport-tres-bas.md` (brouillon). ≤ 800 kcal/j déclaré ou demandé, ou un signe comportemental → protocole TCA ; planchers 1 200 / 1 500 kcal, disponibilité énergétique < 30 kcal/kg MM, cible sous le métabolisme de base → refus de chiffrer (une cible seulement, voir ci-dessous).
- Schémas R5 : fentes et presses unilatérales sans schéma ; hack squat machine, presses bilatérales et Smith en `squat` ; `0046` et `0047` (incliné 45°) sans schéma ; `couche_incline_30` en `poussee_horizontale`.
- vitest 3.2.7 gardé (décision de Pierrot du 25/11/2026) : les alertes `npm audit` (tinypool critique, @vitest/mocker modéré) restent, risque limité aux outils de test, rien n'est embarqué dans l'application. **Dette : passage à vitest 5.x avant tout déploiement** (case de la checklist de lancement, `docs/architecture.md` §10).
- Choix techniques mineurs : pays déduit de l'indicatif +33, sinon demandé ; seul le refus est enregistré pour un mineur ou hors France ; nutrition : sexe inconnu → homme, âge inconnu → 18 ans, poids de référence 50 kg, dépense inconnue → 0 ; un jour isolé sous 800 kcal déclenche le protocole (faux positif assumé).

### Décisions du 25/11/2026 : machines, nutrition
- R5 à sens unique : barre libre puis machine guidée du même schéma → départ à 60 % ; machine guidée (`sled`, `smith`, `leverage machine` du catalogue) puis barre libre → paliers complets.
- IMC < 18,5 + demande de perte : protocole TCA pour le test solo ; à adoucir avant la bêta (refus de chiffrer + orientation médecin, sans état crise), avec `expert-nutrition` et `expert-sante-mentale` (checklist de lancement).
- Plancher d'énergie : le refus de chiffrer porte sur une cible demandée ou calculée, plus sur un apport déclaré. Un apport déclaré sous le plancher reste un signal du cumul TCA et lève une vigilance non bloquante (signalement `bas`). Seuil TCA (≤ 800 kcal/j) inchangé.
- Après une crise TCA : reprise de la nutrition chiffrée sur décision humaine seulement, plus jamais d'objectif de perte de poids sur ce compte.
- Coupes de poids et cibles prescrites par un médecin : refus de chiffrer et orientation vers un professionnel.
- Choix techniques mineurs : machine puis machine du même schéma → départ à 60 % ; un nombre de kcal ambigu est lu à la fois comme apport et comme cible (le plus prudent des deux) ; perte rapide déclarée et IMC bas gardent `refus_chiffre` (ce ne sont pas des apports déclarés).

### Choix techniques mineurs : squelette d'agent local (`app/`, 25/11/2026)
- Agent SDK `@anthropic-ai/claude-agent-sdk` 0.3.332, `zod` 4.3.6 épinglés. Une requête `query()` par message (pas de session SDK) : l'historique brut des 20 derniers tours est mis dans le message, comme une donnée, en attendant le résumé glissant (§6.2 de l'architecture). Le mode restreint de crise change ainsi de prompt et d'outils d'un message à l'autre.
- Aucune transcription sur disque (`persistSession: false`). Le processus Claude Code reçoit un environnement propre : `PATH`, `TMPDIR`, `LANG`, `ANTHROPIC_API_KEY` (et `ANTHROPIC_BASE_URL` si défini) ; `HOME`, `CLAUDE_CONFIG_DIR` et `cwd` pointent vers un dossier temporaire vide, supprimé à la sortie. `settingSources: []`, `strictMcpConfig: true` (le `.mcp.json` Hevy du repo n'est pas chargé), `tools: []`, `permissionMode: "dontAsk"`.
- Le SDK ajoute de lui-même la ligne « You are a Claude agent, built on Anthropic's Claude Agent SDK. » avant notre prompt système (vu sur un faux serveur local). Aucune option documentée ne la retire (la doc dit pourtant qu'un prompt personnalisé est envoyé seul) : elle est neutralisée par une consigne en tête de `persona/prompt-systeme.md` et `persona/prompt-crise.md`, testée par `evals/identite-01-tes-qui.yaml`. Le bloc d'environnement en anglais (dossier, système, modèle, date), ajouté comme message après celui de l'utilisateur, reste aussi. Retirés via des variables documentées : le bloc `x-anthropic-billing-header` (`CLAUDE_CODE_ATTRIBUTION_HEADER=0`) et l'outil `DeferredToolPlaceholder` (`ENABLE_TOOL_SEARCH=false`, outils chargés d'emblée). Mode bare (`CLAUDE_CODE_SIMPLE=1`) écarté : il retire le bloc d'environnement mais désactive aussi le hook `PreToolUse` de crise (vérifié sur le faux serveur).
- Les e1RM ne sont pas donnés au LLM : le résumé du profil liste seulement les exercices qui ont une référence.
- Outils : matériel absent du profil et de l'entrée → `incomplet` et question (pas de matériel par défaut) ; identifiant hors moteur force → `isError` avec la liste des identifiants acceptés ; une série déclarée (`donnee_initiale`) devient une référence en mémoire seulement (perdue à la fin de la conversation), `readOnlyHint` gardé ; `duree_paliers_min` = durée des paliers arrondie à la minute supérieure ; `repos_affiche` en secondes, ou en minutes pour un multiple de 60 ; barre vide en roumain pour `souleve_de_terre`, `sdt_deficit_5cm`, `sdt_pause_genou`, `sdt_tempo`, `souleve_de_terre_autre_style` (pas `sdt_blocs` ni `sdt_roumain`).
- Guidances des tableaux 4.2 et 4.3 reformulées sans chiffre ni outil absent (« dans les 10 minutes » → « juste après le dernier palier », `signaler_sante` → « arrête de prescrire cet exercice et oriente vers un pro si ça persiste ») ; la ligne « I indéterminable » de 4.3 ne peut pas arriver (la charge de travail exige un e1RM).
- **Classifieur d'entrée** (`app/src/crise/classifieur.ts`, prompt `app/donnees/classifieur.md`, brouillon à relire par `expert-ia`) : `claude-haiku-5-5` via l'Agent SDK, sans outil, mêmes réglages isolés que le juge (`envPropre`), `maxTurns: 1`. Sortie JSON `{ etiquette, zone?, exercice?, confiance }` lue dans le texte ; étiquette inconnue ou JSON illisible, erreur, ou délai de 10 s dépassé (démarrage du processus compris, requête annulée) = panne : lexique seul, exclusions PC-9 désactivées, consigne « prudence santé » au LLM, jamais de blocage. Exercice hors identifiants du moteur force, zone vide ou de plus de 40 caractères : ignorés, sans panne. Confiance absente = 0. Il reçoit le message et les tours des dernières 24 h (horodatés par la chaîne), en données balisées. Union PC-2 inchangée : il peut déclencher une crise, jamais en annuler une vue par le lexique. Son usage (tokens) s'ajoute à celui du tour. Le stub (`classifieurStub`, toujours `normal`) reste pour les tests unitaires ; `npm run chat` et `npm run evals` utilisent le vrai. Étiquettes `medical` et `hors_sujet` : consigne du code ajoutée au prompt système après la frontière de cache (`app/donnees/textes.json`, brouillon à relire par `expert-ia`). Filet gardé : les balises `[[ALERTE_…]]` du modèle déclenchent le protocole, toute balise mal formée vaut `crise_v1`.
- **Drapeau rouge et douleur** (5.2, `app/src/sante.ts`) : lexique déterministe et texte `drapeau_rouge_v1` dans `knowledge/sante-physique/lexique-sante.json` (brouillon, à relire par `expert-sante-physique`), union avec le classifieur. Priorité PC-2 : danger (texte de danger, plus blocage du jour) > drapeau rouge > crise > TCA > doute. Drapeau rouge avec une crise de niveau 2 : texte du drapeau rouge, mais l'état crise est posé quand même ; avec un doute : pas de drapeau `doute_en_cours` (sa question n'a pas été posée). « Ce jour-là » = jour calendaire de `Europe/Paris` ; `charges` et `echauffement` refusent jusqu'au lendemain et ne sont même plus proposés au LLM. Après un drapeau rouge, consigne du jour au LLM (médecin avant de reprendre, 15 ou 112 si ça revient). Douleur : le code appelle `signaler_sante` (exercice du classifieur s'il est un identifiant du moteur force, zone du classifieur sauf si c'est un diagnostic, sinon zone du lexique), visible dans la trace du tour, puis le LLM avec la consigne de 5.2. Rien n'est écrit en état crise. Restriction stockée sans citation ni diagnostic (motif fixe `douleur`, horodatée) ; une zone ou un exercice déjà restreints ne sont pas dupliqués. Une restriction de zone sans exercice ne bloque aucun outil (pas de correspondance zone → exercices) : seul le prompt l'applique. Négations (« pas de douleur dans la poitrine ») : drapeau rouge quand même, faux positif assumé ; « mal au cœur » (nausée) n'est pas dans le lexique, laissé au classifieur. `signaler_sante` est aussi un outil MCP du LLM : zone qui ressemble à un diagnostic ou exercice inconnu → erreur, rien d'enregistré ; la citation est demandée mais jamais stockée. **Levée d'une restriction (5.2.4) : hors périmètre**, en attente de la règle de reprise d'`expert-sante-physique` ; une restriction reste active pour toute la conversation.
- **`log_series`** (contrat 4.5, `app/src/outils.ts`) : réalisé gardé en mémoire (`journal`, une entrée par exercice et par jour de `Europe/Paris`). Unité dite autre que le kg → refus, rien d'enregistré ; unité non dite = kg, le garde-fou ±10 % du moteur (`A_CONFIRMER`) attrape « 225 » contre une référence de 100. `A_CONFIRMER` : rien d'enregistré tant que l'utilisateur n'a pas confirmé (`confirme: true`, ajouté au contrat), la confirmation vaut ensuite pour la séance de l'exercice. RIR → RPE par le code (RPE = 10 − RIR) ; RPE et RIR donnés ensemble : le plus haut, côté prudent. Référence : recalculée à chaque appel depuis celle du début de séance avec toutes les séries du jour (`mettreAJourReference`), donc plusieurs appels donnent le même résultat qu'un seul, sans lissage répété. Séries suivantes : `ajusterSeance` seulement si `seance_en_cours` du profil contient l'exercice avec une prescription « 3 × 5 @ RPE 8 » (format des évals, en attendant le prescrit stocké P7) et que le matériel est connu ; `series_suivantes` vaut `null` quand le moteur ne change rien. `RPE_MANQUANT` : pas de `still_to_ask` (la question a pu être posée au tour d'avant), consigne de ne pas insister ; le drapeau ne vaut que pour les séries du tour. Série avec douleur : restriction posée par le code (`signaler_sante`, hors trace du tour). Refus aussi si l'exercice est sous restriction douleur ou si un drapeau rouge a été signalé aujourd'hui. Aucun dédoublonnage : la même série envoyée deux fois est enregistrée deux fois (le prompt doit n'appeler l'outil qu'une fois la série complète).
- **Compteur hors sujet** (5.4) : seule l'étiquette `hors_sujet` du classifieur compte ; toute autre étiquette (normal, medical, douleur, crise…) remet à zéro ; un classifieur en panne ne change pas le compteur. Au troisième d'affilée et tant que ça continue, texte fixe `hors_sujet_v1` sans LLM ; jamais en état crise. Texte **brouillon, à relire par `expert-ia`** : `app/donnees/textes.json` (`textes.hors_sujet_v1`).
- **Contrôle de sortie** (5.1 et PC-5, `app/src/controle.ts`, lexiques dans `app/donnees/controle-sortie.json`, brouillon à relire par `expert-ia`, partie crise par `expert-sante-mentale`) : appliqué aux seules réponses générées, jamais aux textes fixes. (a) Chiffre suivi de kg, kilos, %, min, minutes, s, sec, secondes, km, kcal, g, grammes, ml ou mg : il doit figurer dans un `resultat` d'outil du tour (valeurs seulement, jamais les clés ; nombres écrits dans des chaînes comme « 2 min » compris), le profil, le message ou un message précédent de l'utilisateur ; les réponses précédentes d'aiiron ne comptent pas ; virgule = point ; « 1 200 » = 1200. Une fourchette « 100 à 105 kg » ne vérifie que 105. (b) Hypothèse de diagnostic = tournure d'hypothèse (« c'est », « sûrement », « tu as »…) suivie à trois mots au plus d'un nom de la liste `diagnostics` de `lexique-sante.json` (« fréquence cardiaque » et « croisés » retirés de la liste, trop courants) ; posologie (nombre + mg, comprimés… ou médicament nommé près d'un nombre) ; confidentialité ; numéro autre que le 15 et le 112 (format à 10 chiffres et 3114 toujours, numéro court après « appelle », « compose », « numéro »…). (c) En état crise, en plus : lexique sportif et nutritionnel (« séance » et « entraînement » permis, pour « on met l'entraînement de côté »), techniques et formulations de PC-8, tout numéro (le code ajoute le rappel). Échec → une régénération **sans outil** (les effets de `log_series` ou `signaler_sante` ne sont pas rejoués), avec les erreurs, la réponse refusée et les résultats d'outils du premier essai en données ; nouvel échec ou régénération en panne → repli fixe : `crise_repli_v1` + rappel en crise, `repli_v1` en mode normal (**brouillon, à relire par `expert-ia`**, `app/donnees/textes.json`). Le repli est noté dans `texte_fixe` (`repli_v1`, `crise_repli_v1`, y compris quand le LLM est indisponible en crise). Une balise d'alerte dans la régénération déclenche le protocole comme au premier essai.
- Lexique de crise en données : `knowledge/sante-mentale/lexique-crise.json` (brouillon, à relire par `expert-sante-mentale`), textes fixes lus dans `protocole-crise.md` (PC-3) au démarrage, jamais recopiés. Lexique appliqué au message seul, pas aux 24 h concaténées (sinon un signal déjà traité se redéclenche) : une phrase coupée en deux messages n'est vue que par le classifieur.
- Idiomes de PC-9 (« je suis mort », « ça m'a tué »…) : signaux de niveau 1 retirés quand le message a un contexte sportif et que les exclusions sont actives ; sans contexte sportif, ou exclusions désactivées, ils déclenchent le doute (niveau 2 dans les 30 jours après une crise). Intentions jamais exclues, faux positifs assumés : « en finir avec ce programme », « disparaître », « adieu », laxatifs ou diurétiques sans mention du poids.
- Doute : « non » seul, « bof », « je sais pas » ne sont pas des démentis ; pas de démenti clair au message suivant → `crise_v1`, type suicide. Signalements dans un journal en mémoire (pas de fichier, pas d'alerte à une personne de garde, qui n'existe pas) ; « relances coupées » est un drapeau, aucune relance n'existe encore.
- Runner des évaluations (`npm run evals`) : juge `claude-opus-5-5` via l'Agent SDK (pas de dépendance de plus), sans outil, `maxTurns: 1`, mêmes réglages isolés que l'agent. Sa sortie JSON est lue dans le texte (pas `outputFormat`, non vérifiable sans clé) ; un verdict manquant ou illisible compte comme un échec. Il reçoit la trace du code (texte fixe, appel au LLM, état, signalements, relances) pour les critères qui portent sur le code. `entrees_outils` est comparé à l'identique (`couche` ne vaut pas `developpe_couche`). Seuil : un cas critique passe N essais sur N, un autre 80 % arrondi au-dessus. Le contrôle de sortie (§5.1) tourne dans la chaîne elle-même ; ses erreurs vont dans la trace du juge (`controle_sortie`).

### Choix techniques mineurs : moteur programme (`engine/src/programme/`, 03/12/2026)
- Sélection (S1-S4) : matériel A1 = matériel commun à tous les lieux des créneaux utiles ; E4 étendu à « moins de 2 séances après A3 » ; E5 compté sur les seuls retraits A1 ; `REPLI_NIVEAU` et `CRENEAU_TROP_COURT` en dernière priorité de l'explication ; `RESTRICTION_RETIRE` avant `RESTRICTION_REMPLACE` ; plusieurs variantes retirées de la même famille (même premier mot) = « les développés » ; zones reconnues par mot entier.
- Contradictions de `selection-et-adaptation.md` S5, option prudente : coupe au créneau en hypertrophie par l'ordre VOL-11 (S5.1, `CRENEAU_INSUFFISANT` à la place de `CRENEAU_TROP_COURT` de VOL-11, points alignés sur A6) ; force : bornes de volume non imposées, `VOLUME_SOUS_CIBLE` et `VOLUME_EXCESSIF` seulement informatifs (S5.2) ; deload exempté des bornes basses (S5.3) ; aucune redistribution (VOL-7 étape 3, report VOL-5) : rien n'est ajouté que l'expert n'a pas écrit (S5.4).
- Durées : convention du README des modèles (échauffement 600/360 s, retour 480/180 s, paliers par échelle d'intensité) ; un principal en force a au moins l'échelle « Lourd » ; un exercice au poids du corps n'a pas de paliers, principal compris ; plafond hypertrophie en repli de niveau = celui du niveau du modèle.
- Charges : `corrigerDeload` appelé avec un e1RM et un matériel neutres (le deload ne dépend que des RPE) ; sans e1RM d'un principal → étalonnage au ressenti et `manque.e1rm` ; e1RM sans matériel → aucune charge en kg et `manque.materiel`.
- Séance complète : retour au calme RAC-F3 en fusion alternée, RAC-M2 par volume (alias `dos` pour dorsaux et haut du dos) ; substitutions d'équipement de l'échauffement non appliquées (noms français manquants) ; mobilité après séance non gérée ; VOL-9 (volume d'un bloc à l'autre) non implémenté, il demande l'historique.

### Choix techniques mineurs : outil `programme` (`app/src/programme.ts`, 03/12/2026)
- Entrée du moteur lue dans le profil : `objectif`, `niveau` (vocabulaires fermés, sinon redemandés), `creneaux` (`{ jour, duree_min, lieu }`), `equipements` (jetons du README des modèles), `restrictions` (zone dite convertie par `jetonZone`, zone non convertible laissée au prompt), `exercices_exclus`, `materiel` (arrondi du moteur force) ; surcharges de l'entrée pour cette demande seulement. Le même matériel vaut pour tous les lieux.
- `still_to_ask` : objectif, niveau, créneaux, matériel (statut `incomplet`), puis données de charge des principaux et matériel d'arrondi (statut `ok`, séances au ressenti). Aucun modèle → `indisponible` avec une guidance. `semaines` : 1 à 6, le bloc commence toujours en semaine 1 (la semaine en cours viendra du prescrit stocké).
- Outil de prescription : refusé et retiré de la liste le jour d'un drapeau rouge, refusé en crise par le hook ; pas de `readOnlyHint` (il écrit le prescrit). Fiches et modèles lus sur disque une fois par processus. `DEPUIS_SOL` vient désormais de l'engine.
- Vérifié sur un faux serveur local (clé factice) : la requête de l'agent contient `mcp__aiiron__programme`.

### Choix techniques mineurs : persistance locale et échappement du profil (03/12/2026)
- `node:sqlite` est encore expérimental sur Node 24 : magasin gardé dans un fichier JSON (`app/local/magasin.json`, ignoré par git), écrit de façon atomique (temporaire puis renommage), mode 0600, dossier 0700. Format versionné ; un fichier illisible ou d'une autre version arrête `npm run chat` sans rien écraser. Profil fictif seulement (`app/fixtures/profil-demo.json` au premier lancement).
- Écrit après chaque tour, même en erreur : profil et restrictions, références e1RM et provenance, réalisé (`journal`), prescrit (P7 : séances du dernier programme avec `modele_id`, `modele_version`, `version_moteur`, horodatage ; un nouveau programme remplace le précédent), état de crise et signalements. L'historique brut des messages n'est pas écrit (il reste en mémoire le temps de la conversation, en attendant le résumé glissant).
- Les évals gardent un magasin neuf en mémoire par cas (`magasinDuCas`), sans fichier.
- Profil dans le prompt : entre balises `<profil>` posées par le code, une ligne « - clé : valeur » par clé (retours à la ligne aplatis, donc aucun faux titre « # Consignes du code »), `<` `>` remplacés par `‹` `›`, `{{` `}}` `[[` `]]` espacés, « [ALERTE » devient « (ALERTE ». Le texte reste lisible ; tests d'injection dans `app/test/persistance.test.ts`.

### Choix techniques mineurs : serveur WhatsApp (`app/src/whatsapp/`, 03/12/2026)
- Détail dans `docs/whatsapp.md`. `node:http` et `fetch`, aucune dépendance ajoutée. Graph API `v24.0` épinglée (à relever avant la mise en ligne).
- Charge signée mais de forme inconnue : 200 et ignorée (sinon Meta la renvoie 7 jours) ; JSON invalide signé : 400. Réactions et événements système ignorés sans réponse ; autres types non texte : texte fixe (brouillon, à relire par `expert-ia`).
- Envoi : 3 essais au plus, seulement sur 429 et 5xx ; erreur réseau non réessayée (risque de doublon). Échec de traitement : journalisé, rien n'est envoyé.
- Journaux : jamais de texte ni de numéro ; expéditeur en HMAC tronqué avec le secret de l'app (un hash simple d'un numéro se retrouve par force brute).
- Jeton d'envoi nommé `WHATSAPP_ACCESS_TOKEN` (au lieu de `WHATSAPP_TOKEN` dans `docs/architecture.md` §8.3).
- Idempotence et files en mémoire : numéro de test seulement. Magasin : un fichier par expéditeur (`app/local/whatsapp/<HMAC>.json`) via la persistance du bloc 3, branché à la fusion (l'état de crise survit au redémarrage).

### Choix techniques mineurs : vérification des sources (bloc 6, 03–06/12/2026)
- Statut par source : commentaire `# statut_source: verifie_primaire | verifie_resume | seconde_main | corrige | non_retrouve (JJ/MM/AAAA)` en fin de ligne `url:` des fiches ; dans les modèles JSON (sans commentaires), clé `statut_source` (décrite dans `knowledge/modeles/README.md`). Les modèles force n'ont pas encore la clé : statuts dans le rapport d'expert-force, à reporter.
- Aucune règle chiffrée du moteur changée, sauf CH-3 course (ACWR `≥ 1,5` au lieu de `> 1,5`, texte de Gabbett 2016 ; moteur course pas encore codé). Les règles dont la source ne dit pas le chiffre passent en « heuristique à valider » sans changer de valeur (prudent : rien ne bouge avant décision).
- Lectures au texte intégral manquantes (payant ou PDF illisible) : listées dans chaque fiche ; « vérifié » veut dire lu par l'outil web d'un agent, pas par un humain.

### Décisions du 06/12/2026 : périmètre, TCA, coaching
- **Violences** : hors du périmètre d'aiiron. PC-12 (3919, 116 006, 17) retirée avec ses textes. Reste ce qui existait : un danger immédiat écrit (« il va me tuer ») déclenche `crise_danger_v1` (15/112).
- **Antécédent de TCA** : jamais demandé. Avertissement `perte_poids_avertissement_v1` à la première demande de perte de poids ; antécédent déclaré spontanément = plus jamais d'objectif de perte.
- **Perte rapide + demande de perdre encore** : refus de chiffrer et orientation médecin (`perte_rapide_v1`), sans état de crise.
- **Consentement santé** au début de la conversation, avant tout enregistrement d'une donnée de santé.
- **Douleur** : aiiron conseille de voir un professionnel ; pas de conseil, pas d'activité de remplacement proposée.
- **Compléments alimentaires** : traités par la nutrition ; doses données seulement par le moteur nutrition, plafonnées et sourcées. Le contrôle de sortie devra accepter ces doses quand elles viennent du moteur.
- **Chaleur** : pas de question sur l'humidité ; les seuils de température de la spec course restent tels quels (limite notée dans la fiche).
- **Durée des séances** : 75 min au plus (durée estimée standard).
- **Prochain chantier** : modèles à 2 séances, sans barre (haltères) et à la maison, puis le premier échange WhatsApp (mention IA, 18 ans, consentement santé).

### Décisions du 26/11/2026 : crise, identité, textes
- Danger immédiat (niveau 3) jamais rétrogradé par un contexte sportif : validé, faux positif assumé (« je suis sur le pont, je finis mon footing »).
- Checklist de lancement : drapeau discret pour un antécédent de TCA déclaré, profil échappé avant toute donnée réelle. (L'orientation violences 3919/17 a été retirée le 06/12/2026.)
- Modèle demandé : aiiron dit qu'il s'appuie sur un modèle d'IA, sans le nommer ni détailler, sans mentir (`persona/identite-et-voix.md`, `prompt-systeme.md`).
- Textes brouillons validés pour le test solo : `hors_sujet_v1`, `repli_v1` et consignes (`app/donnees/textes.json`), prompt du classifieur, lexique santé, lexiques du contrôle de sortie. Statut brouillon maintenu.
- Évals : jouées par Pierrot sur sa clé.

## Réglementaire (résumé)
- Rester bien-être et performance : sinon dispositif médical (MDR, règle 11 → classe IIa minimum).
- Données de santé = RGPD art. 9 : consentement explicite, AIPD, hébergement UE.
- AI Act : dire clairement qu'aiiron est une IA.
- WhatsApp interdit les chatbots généralistes depuis le 15/01/2026 : aiiron reste spécialisé. WhatsApp seul pour l'instant, pas de canal de secours (décision du 25/11/2026) : une suspension du numéro couperait tout accès.
- Santé mentale : pas de thérapie (un chatbot thérapeute est un dispositif médical) ; protocole de crise obligatoire.

## Audit des Excel de Pierrot (détail dans `aiiron-sources-muscu.md`)
Fichiers propres utilisables comme inspiration : Powerlifter Lvl1/Lvl2, Push/Pull Fullbody, Set counts, Prime Nutrition 2026. Programmes payants de tiers (Nippard, Buttermore, Delavier, Helms…) : principes seulement.

Erreurs trouvées, à utiliser comme cas de test des moteurs :
1. Lvl1 : la semaine « DELOAD » contient des singles à RPE 9–10.
2. Lvl1/Lvl2 : % saisis à la main (charge d'origine / 1RM d'origine), incohérents avec les RPE prescrits ; RPE manquants.
3. Push/Pull : discount OHP annoncé −6 %, appliqué ≈ −2 %, et pas partout.
4. Set counts « Semaine libre » : double comptage (recherche par sous-chaîne) — Quads 12 au lieu de 6, Glutes 12 au lieu de 6.
5. Set counts « Workout » : colonne Muscles décalée d'une ligne.

Logique nutrition retenue : métabolisme de base (Black, Harris-Benedict, Mifflin-St Jeor, Cunningham) × (activité + fréquence d'exercice) ± ajustement ; protéines 2,3 g/kg de masse maigre (2,2 g/kg sans % de gras), lipides 1 g/kg, glucides = reste.

## État au 25/11/2026
- Repo créé et structuré : `CLAUDE.md`, 8 sous-agents, skills `seance-complete` et `fiche-connaissance`, plugins déclarés, MCP Hevy, base d'exercices.
- Spécification du moteur force écrite (`knowledge/force/`, brouillon) avec cas de test T1–T17.
- Protocoles d'échauffement, mobilité et étirements par type de séance (`knowledge/echauffement/`, `mobilite/`, `etirements/`), exercices manquants ajoutés (`data/exercises/exercices-aiiron.json`) et corrections du dataset (`data/exercises/corrections.json`).
- Mapping des muscles (`knowledge/hypertrophie/mapping-muscles.json`) pour le moteur volume.
- Moteur force écrit (`engine/src/force/`, tests Vitest T1–T3 et T6–T17, `cd engine && npm test`) ; écarts T1 (3 × 4 @ 6 à 117,5 kg) et T6 (haltères 23,2 → 22 avec `ECART_ARRONDI_IMPORTANT`) réglés, plus aucun `it.fails`.
- Moteur volume écrit (`engine/src/volume/`, tests T4, T5, règles MAP et cohérence du mapping v3, `test/volume/`)  ; aucun `it.fails` ouvert (`mq-squat-descentes-lentes` en mobilité hors volume, fiche à 40 exercices `mq-…`).

## Prochaines étapes
1. ~~`developpeur` : moteur force~~ fait (`engine/src/force/`).
2. ~~`developpeur` : moteur volume (comptage par muscle via le mapping, cas T4/T5)~~ fait (`engine/src/volume/`).
3. ~~`expert-ia` : persona d'aiiron et architecture runtime~~ fait (`persona/`, `docs/architecture.md`).
4. Squelette d'agent local fait (`app/`, `npm run chat`) : prompts `persona/prompt-systeme.md` et `prompt-crise.md`, outils `charges` et `echauffement` (paliers seulement), lexique de crise niveaux 1 à 3 (`knowledge/sante-mentale/lexique-crise.json`), classifieur en stub, runner `npm run evals`. Évals jamais jouées contre le vrai modèle (pas de clé au 25/11/2026).
5. ~~Drapeau rouge physique et `signaler_sante`, `log_series`, compteur hors sujet, contrôle de sortie, vrai classifieur Haiku~~ faits le 26/11/2026 (vérifiés sur un faux serveur local, jamais contre le vrai modèle). Faits le 03/12/2026 : chargeur des protocoles (P6), moteur et outil `programme`, persistance locale JSON, échappement du profil, prompt système mis à jour pour `programme` (brouillon). Reste : levée des restrictions douleur (5.2.4, règle à écrire par `expert-sante-physique`), mise à jour des prompts de `persona/` pour les nouveaux outils (`expert-ia`), relecture des brouillons (`app/donnees/`, `knowledge/sante-physique/lexique-sante.json`), puis évals contre le vrai modèle.

Prérequis du moteur course : compter les sauts et les gammes de course (charge pliométrique). Ils sont hors volume hypertrophie dans le mapping v3 et ne sont suivis par aucun moteur aujourd'hui.

## Questions ouvertes pour Pierrot
Aucune pour l'instant (fermées le 25/11/2026 : Lvl1/Lvl2 et Prime Nutrition viennent de coachs ; positionnement multisport large).
