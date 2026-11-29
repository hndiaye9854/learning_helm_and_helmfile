# Comprendre parfaitement Helm et Helmfile

Support du webinaire (2 heures) et projet fil rouge construit pas à pas :
Docker, puis Kubernetes, puis Helm, puis Helmfile.

## Contenu du dépôt

| Dossier | Contenu |
|---|---|
| `docs/` | Cadrage du webinaire |
| `slides/` | Présentation PowerPoint et son script de génération |
| `app/` | Étape 1 : application Flask et son `Dockerfile` |
| `k8s/` | Étape 2 : cluster kind et manifests Kubernetes dev/prod |
| `charts/` | Étapes 3 et 4 : charts Helm (application, PostgreSQL) et valeurs par environnement |
| `helmfile/` | Étape 4 : déploiement de l'application et de PostgreSQL en dev et prod |

## Prérequis

- Docker
- kind et kubectl (à partir de l'étape 2)
- Helm (étape 3) et Helmfile avec le plugin helm-diff (étape 4)

## Démarrage rapide

```bash
cd app
docker build -t compteur:1.0.0 .
docker run -d --name compteur -p 8080:8080 compteur:1.0.0
```

Puis ouvrir http://localhost:8080. Le détail de chaque étape est dans le `README.md` de son dossier.
