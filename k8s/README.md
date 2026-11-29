# Étape 2 : Kubernetes

On déploie l'image de l'étape 1 dans un cluster Kubernetes local (kind),
avec de simples fichiers YAML, dans deux environnements : **dev** et **prod**.

## Contenu

```
k8s/
├── kind-config.yaml        # Cluster local : ports 8080 (dev) et 8081 (prod) publiés
├── dev/
│   ├── 00-namespace.yaml   # Isole l'environnement
│   ├── configmap.yaml      # Configuration (environnement, version, couleur)
│   ├── deployment.yaml     # Image, nombre de Pods, sondes, ressources
│   └── service.yaml        # Adresse stable + répartition du trafic
└── prod/                   # Copie de dev/ avec quelques valeurs changées
```

Le préfixe `00-` garantit que le namespace est créé en premier :
`kubectl apply -f <dossier>` traite les fichiers par ordre alphabétique.

## Démo

### 1. Créer le cluster et y charger l'image

```bash
kind create cluster --config k8s/kind-config.yaml
kind load docker-image compteur:1.0.0 --name webinaire
kubectl get nodes
```

`kind load` copie l'image locale dans le nœud du cluster : pas besoin de registre pour la démo.

### 2. Déployer l'environnement dev

```bash
kubectl apply -f k8s/dev/
kubectl get all -n compteur-dev
```

Ouvrir http://localhost:8080 : page verte, environnement `dev`.

### 3. Montrer l'auto-réparation

```bash
kubectl get pods -n compteur-dev
kubectl delete pod -n compteur-dev -l app=compteur
kubectl get pods -n compteur-dev
```

Le Deployment recrée immédiatement un nouveau Pod : c'est l'état désiré qui est maintenu.

### 4. Passer à l'échelle

```bash
kubectl scale deployment compteur -n compteur-dev --replicas=3
kubectl get pods -n compteur-dev
```

En rafraîchissant la page, la ligne « Servi par » change : le Service répartit le trafic.

### 5. Déployer la prod... et voir apparaître la douleur

```bash
kubectl apply -f k8s/prod/
```

Ouvrir http://localhost:8081 : page bleue, environnement `prod`, 3 réplicas.

Puis montrer ce qu'il a fallu faire pour obtenir la prod :

```bash
diff -r k8s/dev k8s/prod
```

## Message à faire passer

Kubernetes maintient l'état désiré : il redémarre, réplique et expose l'application.
Mais pour un deuxième environnement, on a **copié 4 fichiers** pour changer **9 lignes** (dont 4 rien que pour le nom du namespace).
Il reste plusieurs problèmes :

- **Duplication** : une correction dans `deployment.yaml` doit être reportée à la main dans chaque copie.
- **Aucune notion de version de l'ensemble** : qu'est-ce qui est déployé en prod, et depuis quand ?
- **Retour arrière partiel** : `kubectl rollout undo` revient sur un Deployment, mais pas sur la ConfigMap modifiée en même temps.
- **Désinstallation manuelle** : il faut savoir quelles ressources supprimer.

C'est exactement ce que résout Helm (étape 3).

## Nettoyer

```bash
kubectl delete -f k8s/prod/
kubectl delete -f k8s/dev/
```

Pour supprimer complètement le cluster : `kind delete cluster --name webinaire`.
