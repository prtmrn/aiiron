# Serveur WhatsApp (Cloud API)

Statut : **numéro de test seulement**. Rien ne part vers un utilisateur réel tant que la section « Avant la mise en ligne » n'est pas faite, ainsi que la checklist de lancement (`docs/architecture.md` §10).

Code : `app/src/whatsapp/` (serveur, envoi, configuration, point d'entrée). Tests : `app/test/whatsapp/`.

## Ce que fait le serveur

- `GET /webhook` : vérification Meta. `hub.mode=subscribe` et `hub.verify_token` égal à `WHATSAPP_VERIFY_TOKEN` → 200 avec `hub.challenge` ; sinon 403.
- `POST /webhook` :
  1. lit le corps brut, 1 Mo au plus (413 au-delà) ;
  2. vérifie `X-Hub-Signature-256` (HMAC SHA-256 du corps brut avec `WHATSAPP_APP_SECRET`, comparaison en temps constant) ; 401 si absente ou fausse, rien n'est traité ;
  3. parse le JSON (400 s'il est invalide) et le valide avec zod ; une charge signée mais de forme inconnue reçoit 200 et est ignorée, pour que Meta ne la renvoie pas pendant 7 jours ;
  4. répond 200 tout de suite ; le traitement suit en arrière-plan ;
  5. ignore un `wamid` déjà vu (Meta renvoie parfois le même message) ;
  6. ignore les statuts (`sent`, `delivered`, `read`), les réactions et les événements système ;
  7. répond à un message non texte (image, audio, etc.) par un texte fixe : « Pour l'instant, je ne lis que les messages texte. Tu peux m'écrire ce que tu voulais me dire ? » (brouillon, à valider par `expert-ia`) ;
  8. traite les messages texte avec `traiterMessage` (`app/src/chaine.ts`), une file par expéditeur pour garder l'ordre.
- Envoi : `POST {WHATSAPP_API_BASE}/{WHATSAPP_PHONE_NUMBER_ID}/messages`, `Authorization: Bearer …`, message de type `text`. Jusqu'à 3 essais sur 429 et 5xx (délai de 0,5 s puis 1 s). Une erreur réseau n'est pas réessayée : Meta a pu recevoir le message, et un nouvel essai l'enverrait deux fois.
- Journaux : une ligne JSON par événement, sans texte de message ni numéro. L'expéditeur n'y apparaît que sous forme d'empreinte tronquée (HMAC avec le secret de l'app, donc non réversible sans lui).

## Variables d'environnement

Noms seulement. Les valeurs vont dans `.env` à la racine (ignoré par git) pour le développement, dans le gestionnaire de secrets de l'hébergeur ensuite.

| Variable | Rôle |
| --- | --- |
| `WHATSAPP_VERIFY_TOKEN` | Chaîne aléatoire choisie par nous, recopiée dans la configuration du webhook chez Meta |
| `WHATSAPP_APP_SECRET` | Secret de l'app Meta (signature des webhooks) |
| `WHATSAPP_ACCESS_TOKEN` | Jeton d'utilisateur système (envoi des messages). Remplace le nom `WHATSAPP_TOKEN` de `docs/architecture.md` §8.3 |
| `WHATSAPP_PHONE_NUMBER_ID` | Id du numéro WhatsApp Business (pas le numéro lui-même) |
| `WHATSAPP_API_BASE` | Facultatif. Par défaut `https://graph.facebook.com/v24.0` |
| `PORT` | Facultatif. Par défaut 3000 |
| `ANTHROPIC_API_KEY` | Développement seulement (agent et classifieur), jamais en bêta |

Version de la Graph API : `v24.0`, épinglée dans `VERSION_GRAPH` (`app/src/whatsapp/envoi.ts`). Relever la dernière version stable sur developers.facebook.com avant la mise en ligne, et la changer à un seul endroit.

## Lancer et tester

```
cd app
npm test               # tests sans réseau : faux serveur Graph sur 127.0.0.1, traitement simulé, aucun LLM
npm run whatsapp       # démarre le serveur ; s'arrête avec la liste des variables manquantes
```

Meta n'appelle qu'une URL publique en HTTPS avec un certificat valide : en développement, un tunnel vers le port local ; ensuite, l'hébergement UE.

## Checklist Meta

Détail et ordre : `docs/architecture.md` §8.4.

- [ ] Portefeuille Meta Business et **app Business** sur developers.facebook.com (cas d'usage WhatsApp).
- [ ] **Numéro de test** de l'app ; ton numéro ajouté comme destinataire de test ; `hello_world` envoyé pour vérifier.
- [ ] **Webhook public HTTPS** (certificat valide, pas d'auto-signé) : URL de rappel `…/webhook` et `WHATSAPP_VERIFY_TOKEN`.
- [ ] **Abonnement au champ `messages`** dans la configuration du webhook.
- [ ] **Jeton d'utilisateur système permanent** (`business_management`, `whatsapp_business_messaging`, `whatsapp_business_management`), rangé dans le gestionnaire de secrets, jamais dans un fichier ni un message. Le jeton temporaire de l'écran API Setup expire vite.
- [ ] **Fenêtre de 24 h** : réponse libre seulement dans les 24 h qui suivent le dernier message de l'utilisateur. Au-delà, **modèles de messages** validés par Meta pour toute relance (rappel de séance, reprise après une pause), en français, catégorie vérifiée (utilitaire plutôt que marketing). Le serveur actuel ne fait que répondre : aucune relance.
- [ ] **Vérification Business** du portefeuille (nécessaire pour la production et les volumes).
- [ ] **Politique de confidentialité** publiée, URL renseignée dans l'app Meta.
- [ ] **Opt-in** : l'utilisateur accepte de recevoir des messages d'aiiron sur WhatsApp, et le consentement santé séparé (`docs/architecture.md` §10) est recueilli avant tout enregistrement sensible.
- [ ] Numéro de production dédié, **stockage local `DE` activé avant son enregistrement**.

## Avant la mise en ligne

- **Idempotence persistante** : les `wamid` vus sont en mémoire (10 000 au plus) et perdus au redémarrage. À passer en Postgres UE, avec un enregistrement par (message entrant, rang de réponse) pour ne pas répondre deux fois après un redémarrage du worker.
- **Magasin persistant** : `main.ts` garde un fichier JSON par expéditeur dans `app/local/whatsapp/` (hors git, mode 0600), nommé par HMAC du numéro avec `WHATSAPP_APP_SECRET`, écrit après chaque message même en erreur : l'état de crise survit au redémarrage. Avant la bêta : base chiffrée hébergée dans l'UE (changer le secret de l'app orpheline aujourd'hui les fichiers).
- **File durable** : les files sont en mémoire. Un message reçu (200 renvoyé) mais pas encore traité est perdu si le processus s'arrête. File durable (table Postgres ou équivalent) avant la bêta.
- **Identité BSUID** : la clé d'expéditeur est aujourd'hui `from` (numéro). Depuis 2026 le numéro peut manquer ; passer à `from_user_id` / `user_id` comme clé primaire et gérer `user_changed_number` et `user_changed_user_id` (`docs/architecture.md` §8.1).
- **Premier message** : mention IA, phrase de transparence, opt-in et consentement santé ne sont pas encore envoyés par le serveur.
- **Échec de traitement** : si `traiterMessage` échoue, rien n'est envoyé à l'utilisateur (l'échec est journalisé). Un texte fixe d'excuse est à écrire par `expert-ia`.
- **Regroupement des rafales** (fenêtre de 4 s, `docs/architecture.md` §9) : pas encore fait ; chaque message est traité seul.
- **Longueur** : WhatsApp refuse un texte de plus de 4 096 caractères ; aucune découpe n'est faite (les réponses visent environ 60 mots).
- **Hébergement UE**, HTTPS, secrets dans le gestionnaire de l'hébergeur, Bedrock UE au lieu de l'API Anthropic directe.
- **Journaux** : vérifier chez l'hébergeur que les corps de requête ne sont jamais journalisés par un proxy ou un équilibreur de charge.
- **Version Graph API** à relever, et `Retry-After` à prendre en compte si Meta le renvoie sur un 429.
