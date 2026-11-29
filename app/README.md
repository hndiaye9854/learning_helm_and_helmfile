# Étape 1 : Docker

L'application fil rouge est une page web Flask qui affiche :

- le nom de l'**environnement** (`local`, `dev`, `prod`...) ;
- la **version** déployée ;
- une **couleur** de fond ;
- le nom du **conteneur** qui a répondu (utile plus tard pour voir les réplicas Kubernetes) ;
- un **compteur de visites** stocké dans PostgreSQL, si une base est configurée.

## Configuration

Toute la configuration passe par des variables d'environnement, validées au démarrage (`configuration.py`).
Une valeur invalide arrête le conteneur immédiatement avec un message explicite.

| Variable | Défaut | Valeurs acceptées |
|---|---|---|
| `APP_ENVIRONNEMENT` | `local` | minuscules, chiffres, `-` (20 caractères max) |
| `APP_VERSION` | `1.0.0` | format `X.Y.Z` |
| `APP_COULEUR` | `bleu` | `bleu`, `vert`, `orange`, `rouge`, `violet` |
| `DB_HOTE` | vide | nom d'hôte PostgreSQL ; vide = compteur désactivé |
| `DB_PORT` | `5432` | 1 à 65535 |
| `DB_NOM` | vide | nom de la base |
| `DB_UTILISATEUR` | vide | utilisateur PostgreSQL |
| `DB_MOT_DE_PASSE` | vide | mot de passe (jamais écrit dans le code) |

Points d'entrée :

| Chemin | Rôle |
|---|---|
| `/` | la page |
| `/sante` | sonde de vivacité (le processus répond) |
| `/pret` | sonde de disponibilité (la base répond, si configurée) |

## Démo

Construire l'image :

```bash
cd app
docker build -t compteur:1.0.0 .
```

Lancer le conteneur, puis ouvrir http://localhost:8080 :

```bash
docker run -d --name compteur -p 8080:8080 compteur:1.0.0
```

Changer la couleur et l'environnement sans reconstruire l'image :

```bash
docker rm -f compteur
docker run -d --name compteur -p 8080:8080 -e APP_COULEUR=vert -e APP_ENVIRONNEMENT=demo compteur:1.0.0
```

Montrer qu'une configuration invalide est refusée :

```bash
docker run --rm -e APP_COULEUR=noir compteur:1.0.0
```

Ajouter PostgreSQL pour activer le compteur (deux conteneurs sur un même réseau) :

```bash
docker rm -f compteur
docker network create demo
docker run -d --name postgres --network demo \
  -e POSTGRES_DB=compteur -e POSTGRES_USER=compteur -e POSTGRES_PASSWORD=changez-moi \
  postgres:17-alpine
docker run -d --name compteur --network demo -p 8080:8080 \
  -e DB_HOTE=postgres -e DB_NOM=compteur -e DB_UTILISATEUR=compteur -e DB_MOT_DE_PASSE=changez-moi \
  compteur:1.0.0
```

Nettoyer :

```bash
docker rm -f compteur postgres
docker network rm demo
```

## Message à faire passer

Avec Docker, l'application et ses dépendances voyagent ensemble dans une image.
Mais déjà avec deux conteneurs, il faut tout lancer, relier et surveiller à la main.
Et si l'un d'eux s'arrête, personne ne le redémarre : c'est le rôle de Kubernetes (étape 2).
