# Étape 3 : Helm

Les manifests de l'étape 2 deviennent **un seul chart** paramétrable.
Chaque environnement ne décrit plus que ses **différences** dans un petit fichier de valeurs.

## Contenu

```
charts/
├── compteur/                  # Le chart
│   ├── Chart.yaml             # Carte d'identité : nom, version du chart, version de l'application
│   ├── values.yaml            # Valeurs par défaut
│   ├── values.schema.json     # Schéma : valeurs autorisées, vérifiées avant tout déploiement
│   └── templates/
│       ├── _helpers.tpl       # Fonctions réutilisables (nom, labels, tag)
│       ├── configmap.yaml
│       ├── deployment.yaml
│       ├── service.yaml
│       └── NOTES.txt          # Message affiché après install / upgrade
└── environnements/
    ├── dev.yaml               # 5 lignes utiles
    └── prod.yaml              # Seulement ce qui diffère du défaut
```

## Ce que le chart apporte par rapport à l'étape 2

| Problème de l'étape 2 | Réponse de Helm |
|---|---|
| 4 fichiers copiés par environnement | 1 chart + 1 petit fichier de valeurs par environnement |
| Pas de version de l'ensemble | Chaque déploiement crée une **révision** numérotée (`helm history`) |
| Retour arrière partiel | `helm rollback` restaure **toutes** les ressources de la révision choisie |
| ConfigMap modifiée sans redémarrage des Pods | L'annotation `checksum/config` redémarre les Pods quand la configuration change |
| Valeurs fausses découvertes au démarrage | `values.schema.json` refuse la valeur **avant** d'envoyer quoi que ce soit au cluster |
| Désinstallation manuelle | `helm uninstall` supprime tout ce que la release a créé |

## Démo

Prérequis : le cluster kind de l'étape 2, avec l'image chargée.

### 0. Repartir d'un cluster propre

```bash
kubectl delete -f k8s/prod/ -f k8s/dev/
```

Helm refuse de prendre en charge des ressources qu'il n'a pas créées : on supprime celles de l'étape 2.

### 1. Lire le chart et voir le rendu

```bash
helm lint charts/compteur
helm template compteur charts/compteur -f charts/environnements/dev.yaml
```

`helm template` affiche les manifests générés **sans rien déployer** : on retrouve les YAML de l'étape 2.

### 2. Installer dev et prod avec le même chart

```bash
helm install compteur charts/compteur -n compteur-dev --create-namespace \
  -f charts/environnements/dev.yaml --wait
helm install compteur charts/compteur -n compteur-prod --create-namespace \
  -f charts/environnements/prod.yaml --wait
helm list -A
```

Ouvrir http://localhost:8080 (dev, vert) et http://localhost:8081 (prod, bleu, 3 réplicas).

### 3. Le schéma protège des erreurs

```bash
helm upgrade compteur charts/compteur -n compteur-dev -f charts/environnements/dev.yaml --set couleur=noir
```

Refusé immédiatement : `value must be one of 'bleu', 'vert', 'orange', 'rouge', 'violet'`. Rien n'a été envoyé au cluster.

### 4. Mettre à jour : nouvelle version, nouvelle couleur

Pour la démo, la version 1.1.0 est la même image avec un autre tag :

```bash
docker tag compteur:1.0.0 compteur:1.1.0
kind load docker-image compteur:1.1.0 --name webinaire

helm upgrade compteur charts/compteur -n compteur-dev -f charts/environnements/dev.yaml \
  --set couleur=orange --set image.tag=1.1.0 --wait
```

La page devient orange et affiche la version 1.1.0.

### 5. Une mise à jour qui échoue

```bash
helm upgrade compteur charts/compteur -n compteur-dev -f charts/environnements/dev.yaml \
  --set image.tag=9.9.9 --wait --timeout 40s
kubectl get pods -n compteur-dev
```

L'image 9.9.9 n'existe pas : le nouveau Pod reste en `ImagePullBackOff`.
Point important : **la page continue de répondre**, car Kubernetes garde l'ancien Pod tant que le nouveau n'est pas prêt.

### 6. Historique et retour arrière

```bash
helm history compteur -n compteur-dev
helm rollback compteur 1 -n compteur-dev --wait
helm history compteur -n compteur-dev
```

La page redevient verte en version 1.0.0. Le rollback crée une **nouvelle** révision : l'historique n'est jamais réécrit.

Variante automatique (Helm 4, remplace l'option `--atomic` de Helm 3) :

```bash
helm upgrade compteur charts/compteur -n compteur-dev -f charts/environnements/dev.yaml \
  --set image.tag=9.9.9 --rollback-on-failure --timeout 40s
```

### 7. Désinstaller

```bash
helm uninstall compteur -n compteur-dev
```

Toutes les ressources de la release sont supprimées en une commande.

## À savoir

- **Deux versions dans Chart.yaml** : `version` est celle du chart (le paquet), `appVersion` celle de l'application par défaut. Dans `helm list`, la colonne APP VERSION affiche `appVersion`, même si un autre tag d'image a été passé avec `--set`.
- **Les clés de valeurs de ce chart sont en français** (`couleur`, `replicas`, `image.depot`). Les charts publics utilisent des conventions anglaises (`replicaCount`, `image.repository`) : toujours lire le `values.yaml` d'un chart avant de l'utiliser.
- **Le mot de passe PostgreSQL** n'apparaît jamais dans les valeurs : le chart lit un Secret Kubernetes existant (`base.secret.nom`). Il sera utilisé à l'étape 4.

## Message à faire passer

Un chart, des fichiers de valeurs, des révisions et un retour arrière en une commande : chaque application devient un paquet versionné.
Mais notre application a maintenant besoin d'une base PostgreSQL, dans deux environnements.
Cela fait plusieurs `helm install` à lancer dans le bon ordre, avec les bonnes valeurs, à chaque fois : c'est le rôle de Helmfile (étape 4).
