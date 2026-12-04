# Étape 4 : Helmfile

L'application a maintenant besoin d'une base PostgreSQL. Il y a donc **2 releases** (postgresql et compteur)
à déployer dans **2 environnements** (dev et prod), dans le bon ordre et avec les bonnes valeurs.
Helmfile décrit tout cela dans un seul fichier.

## Contenu

```
helmfile/
├── helmfile.yaml.gotmpl          # Environnements, options communes, releases
├── environnements/
│   ├── dev.yaml.gotmpl           # Valeurs Helmfile propres à dev (cluster cible, taille du volume)
│   └── prod.yaml.gotmpl          # Valeurs Helmfile propres à prod
└── valeurs/
    ├── postgresql.yaml.gotmpl    # Valeurs du chart postgresql (mot de passe lu dans l'environnement)
    └── compteur.yaml             # Connexion de l'application à la base

charts/
├── compteur/                     # Le chart de l'étape 3, inchangé
├── environnements/               # Les valeurs dev et prod de l'étape 3, réutilisées
└── postgresql/                   # Chart PostgreSQL minimal (image officielle postgres)
```

L'extension `.gotmpl` signale à Helmfile que le fichier contient des expressions de template
(`{{ .Environment.Name }}`, `{{ requiredEnv ... }}`).

## Ce que Helmfile apporte par rapport à l'étape 3

| Avec Helm seul | Avec Helmfile |
|---|---|
| Une commande `helm upgrade --install` par release et par environnement | `helmfile -e dev apply` |
| L'ordre de déploiement est à retenir | `needs` : compteur attend que postgresql soit prêt |
| Les options (`-n`, `-f`, `--wait`...) sont à retaper à chaque fois | Écrites une fois dans le fichier, versionnées dans Git |
| On ne voit pas ce qui va changer avant de l'appliquer | `helmfile diff` montre l'écart exact avec le cluster |
| Supprimer un environnement complet demande plusieurs commandes | `helmfile -e dev destroy` |

## Prérequis

- Le cluster kind de l'étape 2, avec l'image de l'application chargée :

  ```bash
  kind load docker-image compteur:1.0.0 --name webinaire
  ```

  L'image `postgres:17-alpine` ne se charge pas avec `kind load` (échec sur cette image
  multi-architecture) : le nœud la télécharge lui-même au premier déploiement.
  Pour éviter cette attente, on peut la télécharger à l'avance directement dans le nœud :

  ```bash
  docker exec webinaire-control-plane crictl pull docker.io/library/postgres:17-alpine
  ```

- Helmfile et le plugin helm-diff (utilisé par `helmfile diff` et `helmfile apply`), voir ci-dessous.
- Aucune release de l'étape 3 encore installée :

  ```bash
  helm uninstall compteur -n compteur-dev
  helm uninstall compteur -n compteur-prod
  ```

## Installer helm-diff avec Helm 4

Helm 4 vérifie la signature des plugins avant de les installer. Il faut donc d'abord importer
la clé publique du mainteneur de helm-diff et contrôler son empreinte
(procédure décrite dans le README du projet helm-diff). Commandes en Git Bash :

```bash
curl -sL https://github.com/databus23.gpg | gpg --import
gpg --list-keys --with-fingerprint EA17A2A206AFF8CD
# Empreinte attendue : C564 5EF4 7482 257A 1F80 6D2B EA17 A2A2 06AF F8CD
```

Helm 4 lit un trousseau au format classique (`~/.gnupg/pubring.gpg`). S'il n'existe pas encore :

```bash
gpg --export EA17A2A206AFF8CD > ~/.gnupg/pubring.gpg
```

Puis télécharger l'archive **et** son fichier de signature `.prov`, en gardant leur nom d'origine, et installer :

```bash
VERSION=3.15.15
curl -LO https://github.com/databus23/helm-diff/releases/download/v${VERSION}/diff-${VERSION}-windows-amd64.tgz
curl -LO https://github.com/databus23/helm-diff/releases/download/v${VERSION}/diff-${VERSION}-windows-amd64.tgz.prov
helm plugin install ./diff-${VERSION}-windows-amd64.tgz
helm diff version
```

Helm affiche `Plugin Hash Verified` si la signature est valide.
Sous Windows, si un message réclame `pwsh` (PowerShell 7) à la fin de l'installation,
le plugin est malgré tout installé : `helm diff version` doit répondre.
Sous Linux ou macOS, remplacer `windows-amd64` par `linux-amd64`, `macos-arm64`, etc.

## Le mot de passe PostgreSQL

Il n'est écrit dans **aucun fichier**. Helmfile le lit dans la variable d'environnement
`POSTGRES_MOT_DE_PASSE` (12 caractères minimum, vérifiés par le schéma du chart).
Si la variable est absente, Helmfile s'arrête avant tout déploiement.

```bash
# Git Bash
export POSTGRES_MOT_DE_PASSE="<mot de passe de votre choix>"
```

```powershell
# PowerShell
$env:POSTGRES_MOT_DE_PASSE = "<mot de passe de votre choix>"
```

Le chart postgresql le range dans un Secret Kubernetes (`postgresql-identifiants`),
que l'application lit à son tour.

## Démo

Toutes les commandes se lancent depuis le dossier `helmfile/`.

### 1. Lire l'état désiré

```bash
cd helmfile
helmfile -e dev list
helmfile -e dev template
```

`template` affiche tous les manifests générés, pour les 2 releases, sans rien déployer.

### 2. Déployer dev

```bash
helmfile -e dev apply
helm list -n compteur-dev
```

Helmfile installe d'abord postgresql, attend qu'il soit prêt, puis installe compteur.
Ouvrir http://localhost:8080 : le compteur de visites s'incrémente à chaque rafraîchissement.

### 3. Modifier et voir le changement avant de l'appliquer

Dans `charts/environnements/dev.yaml`, remplacer `couleur: vert` par `couleur: violet`, puis :

```bash
helmfile -e dev diff
helmfile -e dev apply
```

`diff` montre uniquement la ligne `APP_COULEUR` et l'empreinte de configuration qui change.
`apply` ne met à jour que la release concernée : postgresql n'est pas touché.

### 4. Déployer prod avec le même fichier

```bash
helmfile -e prod apply
```

Ouvrir http://localhost:8081 : 3 réplicas, et le compteur reste cohérent quel que soit le Pod
qui répond (ligne « Servi par »), car ils partagent la même base.

### 5. Les données survivent au Pod

```bash
kubectl delete pod postgresql-0 -n compteur-prod
kubectl get pods -n compteur-prod -w
```

Le StatefulSet recrée le Pod avec le même volume : le compteur reprend là où il en était.

### 6. Supprimer un environnement

```bash
helmfile -e dev destroy
```

Les releases sont supprimées dans l'ordre inverse de `needs` : d'abord compteur, puis postgresql.

**Attention** : le volume de données est conservé (comportement normal d'un StatefulSet, pour éviter
toute perte accidentelle). Pour repartir de zéro, le supprimer explicitement :

```bash
kubectl delete pvc donnees-postgresql-0 -n compteur-dev
```

C'est aussi nécessaire pour changer de mot de passe : PostgreSQL ne lit `POSTGRES_PASSWORD`
qu'à l'initialisation du volume.

## `apply` ou `sync` ?

| Commande | Comportement |
|---|---|
| `helmfile diff` | Affiche l'écart entre le fichier et le cluster, sans rien modifier |
| `helmfile apply` | Calcule le diff, puis met à jour **uniquement** les releases qui ont changé |
| `helmfile sync` | Lance `helm upgrade --install` sur **toutes** les releases, sans diff (ne nécessite pas helm-diff) |
| `helmfile destroy` | Désinstalle toutes les releases de l'environnement |

Pour un usage quotidien : toujours `diff`, puis `apply`.

## Déployer la prod sur un autre cluster

Chaque release porte un `kubeContext` (le contexte kubectl du cluster cible), lu dans les valeurs
de l'environnement. Par défaut, dev et prod visent tous les deux le cluster local `kind-webinaire`.
Deux variables d'environnement permettent d'en viser un autre, sans modifier aucun fichier :

| Variable | Environnement | Défaut |
|---|---|---|
| `CONTEXTE_DEV` | dev | `kind-webinaire` |
| `CONTEXTE_PROD` | prod | `kind-webinaire` |

Exemple : la prod sur une machine Linux du réseau local, le dev sur son poste.

### 1. Sur la machine distante : un cluster kind ouvert au réseau local

Par défaut, kind n'écoute que sur `127.0.0.1`. On le fait écouter sur l'IP de la machine dans le réseau local :

```yaml
# kind-distant.yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: distant
networking:
  apiServerAddress: "192.168.1.50"   # IP de la machine dans le réseau local
  apiServerPort: 6443
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 30081          # NodePort de la prod
        hostPort: 8081
        listenAddress: "0.0.0.0"
```

```bash
kind create cluster --config kind-distant.yaml
kind get kubeconfig --name distant > kind-distant.kubeconfig
```

### 2. Sur le poste : ajouter le contexte du cluster distant

Copier `kind-distant.kubeconfig` sur le poste (`scp`), puis le fusionner avec le kubeconfig existant, après sauvegarde :

```bash
cp ~/.kube/config ~/.kube/config.sauvegarde
KUBECONFIG=~/.kube/config:kind-distant.kubeconfig kubectl config view --flatten > /tmp/config
mv /tmp/config ~/.kube/config
kubectl --context kind-distant get nodes
```

Sous Windows (PowerShell), le séparateur de `KUBECONFIG` est `;` au lieu de `:`.

### 3. Envoyer l'image de l'application sur la machine distante

`kind load` doit être lancé sur la machine qui héberge le cluster :

```bash
docker save compteur:1.0.0 | ssh machine-distante docker load
ssh machine-distante kind load docker-image compteur:1.0.0 --name distant
```

L'image `postgres:17-alpine` n'a pas besoin d'être chargée : le nœud la télécharge lui-même.
(`kind load` échoue d'ailleurs sur cette image multi-architecture.)

### 4. Déployer

```bash
helmfile -e dev apply                              # sur le poste
CONTEXTE_PROD=kind-distant helmfile -e prod apply  # sur la machine distante
```

La prod est alors accessible sur `http://<IP de la machine>:8081`.

**Sécurité** : le serveur d'API du cluster est joignable par tout le réseau local. À réserver à un réseau
de confiance, jamais exposé sur internet. Avec un pare-feu, limiter le port 6443 au sous-réseau local.

## Utiliser un chart public

Ici, les deux charts sont locaux (`chart: ../charts/...`). Pour un chart publié, on déclare
son dépôt une fois, puis on le référence par `<dépôt>/<chart>` avec une version figée :

```yaml
repositories:
  - name: mon-depot
    url: https://exemple.org/charts

releases:
  - name: ma-release
    chart: mon-depot/mon-chart
    version: 1.2.3
```

Le chart PostgreSQL est volontairement maison : il repose sur l'image officielle `postgres`,
sans dépendre des conditions de distribution d'un éditeur tiers. Pour une base de production
(réplication, sauvegardes), on utiliserait plutôt un opérateur PostgreSQL dédié.

## Message à faire passer

Helm sait déployer **une** application. Helmfile décrit **toute la plateforme**, pour chaque environnement,
dans un fichier versionné : on lit l'état désiré, on vérifie l'écart avec `diff`, on applique avec `apply`.
