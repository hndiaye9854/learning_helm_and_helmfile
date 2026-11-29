# Cadrage du webinaire : « Comprendre parfaitement Helm et Helmfile »

> Document de travail. Il sert de référence pour construire les slides et le projet fil rouge.

**Décisions validées**

| Sujet | Choix |
|---|---|
| Format des slides | Fichier PowerPoint `.pptx` dans `slides/` |
| Application fil rouge | Python / Flask |
| Cluster local | `kind` |

---

## 1. Le public et les objectifs

**Public visé** : développeurs, ops ou curieux qui ont **peu ou pas** de pratique de Docker / Kubernetes.
On suppose seulement qu'ils savent utiliser un terminal.

**À la fin des 2 heures, un participant doit être capable de :**

1. Expliquer en une phrase ce que font Docker, Kubernetes, Helm et Helmfile, et **pourquoi chacun existe**.
2. Lire et comprendre la structure d'un chart Helm (`Chart.yaml`, `values.yaml`, `templates/`).
3. Installer, mettre à jour, revenir en arrière et désinstaller une application avec Helm.
4. Créer un chart simple pour sa propre application et le paramétrer par environnement.
5. Décrire plusieurs releases et plusieurs environnements dans un `helmfile.yaml`, puis les déployer avec `helmfile diff` / `helmfile apply`.

**Ce qu'on ne couvre volontairement pas** (trop avancé pour 2 h) : écriture de Dockerfile optimisé, réseau Kubernetes en profondeur, RBAC, opérateurs, GitOps (ArgoCD / Flux), tests de charts, signature de charts. On les cite en fin de session comme « pour aller plus loin ».

---

## 2. Le fil narratif : « chaque outil résout la douleur du précédent »

C'est l'idée maîtresse de la présentation. On ne présente pas une liste d'outils, on raconte une histoire :

| Étape | Situation | Douleur | Outil qui la résout |
|---|---|---|---|
| 1 | « Ça marche sur ma machine » | Environnements différents, dépendances | **Docker** (image = application + dépendances) |
| 2 | J'ai des conteneurs, comment les faire tourner à plusieurs, les redémarrer, les exposer ? | Gestion manuelle, pas de résilience | **Kubernetes** (orchestration déclarative) |
| 3 | J'ai 6 fichiers YAML par application, copiés-collés pour dev / staging / prod | Duplication, pas de versionnement, pas de rollback simple | **Helm** (templates + valeurs + releases versionnées) |
| 4 | J'ai 5 charts (mon app, une base PostgreSQL, un outil de supervision…) × 3 environnements | 15 commandes `helm upgrade` à la main, ordre, oublis | **Helmfile** (état désiré déclaré dans un seul fichier) |

Chaque partie de la présentation se termine par la **douleur** qui introduit la partie suivante. Le public comprend le « pourquoi » avant le « comment ».

---

## 3. Format retenu : théorie courte + démo fil rouge à chaque étape

Plutôt que « 1 h 30 de slides puis 30 min de démo », on **alterne** : chaque bloc théorique est immédiatement suivi d'une étape du projet fil rouge en live. Pourquoi :

- l'attention d'un public débutant chute après ~15 min de slides ;
- la démo ancre le concept qu'on vient d'expliquer ;
- le projet est réellement construit « de A à Z » sous leurs yeux.

Répartition visée : **~50 % slides / ~50 % démo live**.

---

## 4. Déroulé minuté (120 min)

| Horaire | Durée | Bloc | Contenu | Démo fil rouge |
|---|---|---|---|---|
| 0:00 | 5 min | **Ouverture** | Présentation, objectifs, déroulé, présentation du projet fil rouge | Montrer l'application finale qui tourne (« voilà où on va ») |
| 0:05 | 12 min | **Docker : rappel** | Conteneur vs VM, image, conteneur, registre, Dockerfile en 5 lignes | **Étape 1** : construire l'image de l'app, la lancer avec `docker run` |
| 0:17 | 20 min | **Kubernetes : l'essentiel** | Cluster, nœud, Pod, Deployment, Service, ConfigMap/Secret, `kubectl apply` | **Étape 2** : déployer l'app avec des YAML bruts… puis tenter de faire une version « prod » → copier-coller, la douleur apparaît |
| 0:37 | 35 min | **Helm** | Chart, release, repository, values ; structure d'un chart ; templating (`{{ .Values }}`, helpers) ; cycle de vie `install / upgrade / rollback / uninstall` ; `helm template`, `helm lint` ; dépendances et Artifact Hub | **Étape 3** : transformer les YAML en chart, `helm install`, changer une valeur → `helm upgrade`, casser volontairement → `helm rollback` |
| 1:12 | 5 min | **Pause / questions** | | |
| 1:17 | 30 min | **Helmfile** | Le problème N charts × M environnements ; `helmfile.yaml` ; releases, repositories, environments ; superposition de values ; `needs` (ordre) ; `helmfile diff / apply / sync / destroy` ; gestion des secrets (aperçu) | **Étape 4** : déployer l'app + sa base de données via Helmfile, en **dev** puis en **prod** avec des valeurs différentes, `helmfile diff` avant chaque `apply` |
| 1:47 | 8 min | **Bonnes pratiques & récap** | Récap visuel des 4 outils, bonnes pratiques (versionner les charts, ne jamais `kubectl edit` une ressource gérée par Helm, `diff` avant `apply`…), pour aller plus loin (GitOps) | |
| 1:55 | 5 min | **Q&R & clôture** | Ressources, lien du dépôt, quiz rapide | |

> Marge de sécurité : les 5 min de Q&R finales servent de tampon si une démo prend du retard.

---

## 5. Plan des slides (≈ 40 slides)

**Ouverture (4)**
1. Titre
2. Qui suis-je
3. Objectifs du webinaire / ce que vous saurez faire
4. Déroulé + présentation du projet fil rouge

**Docker (6)**
5. Le problème : « ça marche sur ma machine »
6. Conteneur vs machine virtuelle (schéma)
7. Image, conteneur, registre (schéma du cycle build → push → run)
8. Un Dockerfile en 5 lignes
9. Les 4 commandes à retenir (`build`, `run`, `ps`, `push`)
10. Transition : « Et si j'ai 50 conteneurs sur 10 serveurs ? »

**Kubernetes (8)**
11. Kubernetes en une phrase : un chef d'orchestre déclaratif
12. Architecture d'un cluster (control plane / nœuds), schéma simple
13. Le Pod
14. Le Deployment (réplicas, auto-réparation)
15. Le Service (exposer l'application)
16. ConfigMap & Secret
17. `kubectl apply -f` : le modèle déclaratif
18. Transition : la douleur des YAML (visuel : 3 dossiers dev/staging/prod quasi identiques)

**Helm (12)**
19. Helm = le gestionnaire de paquets de Kubernetes (analogie apt / npm)
20. Les 4 concepts : Chart, Values, Release, Repository
21. Anatomie d'un chart (arborescence)
22. Le templating : avant / après (YAML brut → template)
23. `values.yaml` et surcharge (`-f`, `--set`)
24. Les helpers (`_helpers.tpl`), juste l'idée
25. Cycle de vie d'une release (schéma install → upgrade → rollback → uninstall)
26. Historique et révisions (`helm history`)
27. Déboguer : `helm template`, `helm lint`, `--dry-run`
28. Utiliser des charts existants : repositories, OCI, Artifact Hub
29. Dépendances entre charts
30. Transition : « 5 charts × 3 environnements = 15 commandes à la main »

**Helmfile (7)**
31. Helmfile : l'état désiré de toute la plateforme dans un fichier
32. Anatomie d'un `helmfile.yaml`
33. Environnements et superposition de valeurs (schéma en couches)
34. Ordonnancement avec `needs`
35. Les commandes : `diff`, `apply`, `sync`, `destroy`
36. Secrets : aperçu (helm-secrets / SOPS)
37. Helm seul vs Helmfile : tableau comparatif

**Clôture (4)**
38. Récap : la pile complète Docker → Kubernetes → Helm → Helmfile
39. Bonnes pratiques
40. Pour aller plus loin (GitOps, tests de charts, Helm 4…)
41. Merci / questions / liens

---

## 6. Le projet fil rouge

### Idée

Une petite application web volontairement simple, mais **visuelle** : la page affiche
**le nom de l'environnement**, **la version**, **une couleur de fond** et un **compteur de visites** stocké dans une base.

Pourquoi ce choix :
- changer la couleur ou la version via `values.yaml` rend un `helm upgrade` **visible à l'écran** ;
- revenir à l'ancienne couleur rend un `helm rollback` **spectaculaire** ;
- afficher « dev » ou « prod » rend les environnements Helmfile **évidents** ;
- le compteur nécessite une base de données → prétexte naturel pour une **dépendance** et pour Helmfile (2 releases).

### Les 4 étapes (une par bloc du webinaire)

| Étape | Ce qu'on construit | Dossier du dépôt | Tag Git |
|---|---|---|---|
| 1. Docker | Code de l'app + `Dockerfile`, image construite et lancée en local | `app/` | `etape-1-docker` |
| 2. Kubernetes | Manifests YAML bruts (Deployment, Service, ConfigMap) | `k8s/` | `etape-2-kubernetes` |
| 3. Helm | Chart de l'application, values par défaut et par environnement | `charts/` | `etape-3-helm` |
| 4. Helmfile | `helmfile.yaml` orchestrant l'app + la base, environnements dev/prod | `helmfile/` | `etape-4-helmfile` |

**Les tags Git sont un filet de sécurité** : si un participant (ou une démo) décroche, il peut repartir de l'étape suivante avec `git checkout etape-3-helm`.

### Arborescence cible du dépôt

```
helm_helmfile/
├── README.md               # Présentation + instructions d'installation
├── docs/
│   ├── cadrage.md          # Ce document
│   └── antiseche.md        # Aide-mémoire des commandes (à distribuer)
├── slides/                 # La présentation
├── app/                    # Étape 1 : code source + Dockerfile
├── k8s/                    # Étape 2 : manifests bruts
├── charts/
│   └── compteur/           # Étape 3 : notre chart Helm
├── helmfile/               # Étape 4 : helmfile.yaml + values par environnement
└── scripts/                # Installation de l'environnement, reset du cluster
```

---

## 7. Environnement technique

- **Cluster local** : `kind` (Kubernetes dans Docker) : léger, rapide à recréer, identique sous Windows / macOS / Linux.
- **Application** : Python 3 / Flask, une seule page, < 50 lignes de code.
- **Outils** : Docker, `kubectl`, `helm` (Helm 4, version actuelle ; les commandes utilisées sont les mêmes qu'en Helm 3), `helmfile` + plugin `helm-diff`.
- **Base de données** : PostgreSQL uniquement (règle du projet). Choix du chart à faire à l'étape 4 : un chart public activement maintenu (vérifier les conditions de distribution des images au moment de la préparation, celles du catalogue Bitnami ayant changé) ou, à défaut, un petit chart PostgreSQL maison.
- **Option confort pour les participants** : un `devcontainer` / GitHub Codespaces avec tous les outils préinstallés, pour qu'ils puissent suivre sans rien installer.

---

## 8. Risques et plans B

| Risque | Parade |
|---|---|
| Démo qui plante en live | Tags Git par étape ; captures/vidéo de secours de chaque démo |
| Téléchargement d'images lent (Wi-Fi) | Pré-charger les images dans `kind` avant le webinaire (`kind load docker-image`) |
| Dépassement de temps | Blocs « optionnels » identifiés (dépendances de charts, secrets) qu'on peut survoler |
| Public perdu sur Kubernetes | Garder 3 objets seulement en mémoire : Pod, Deployment, Service |
| Questions trop avancées | « Parking » des questions, réponse en fin de session ou par écrit |

---

## 9. Prochaines étapes

1. Valider ce cadrage (déroulé, format, projet fil rouge).
2. Construire le projet fil rouge étape par étape (avec les tags Git).
3. Construire les slides en s'appuyant sur le code réel du projet.
4. Rédiger l'antisèche des commandes.
5. Répétition chronométrée.
