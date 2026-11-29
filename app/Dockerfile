# Image de base officielle, légère, avec Python préinstallé
FROM python:3.12-slim

# Dossier de travail dans le conteneur
WORKDIR /app

# Les dépendances d'abord : cette couche reste en cache tant que
# requirements.txt ne change pas
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Puis le code de l'application
COPY . .

# Ne jamais exécuter l'application en root.
# L'identifiant est numérique pour que Kubernetes puisse vérifier
# (runAsNonRoot) que l'utilisateur n'est pas root.
RUN useradd --create-home --uid 10001 appli
USER 10001

# Port écouté par l'application
EXPOSE 8080

# Commande lancée au démarrage du conteneur.
# --preload charge l'application avant de créer les workers : une
# configuration invalide arrête alors immédiatement le conteneur.
CMD ["gunicorn", "--bind", "0.0.0.0:8080", "--workers", "2", "--preload", "app:app"]
