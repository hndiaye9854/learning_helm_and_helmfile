"""Application fil rouge du webinaire Helm et Helmfile.

Une page unique affiche l'environnement, la version, une couleur de fond,
le nom du conteneur qui a répondu et un compteur de visites stocké dans
PostgreSQL (si une base est configurée).
"""

import socket

import psycopg
from flask import Flask, render_template

from configuration import Configuration, lire_configuration

configuration: Configuration = lire_configuration()
app = Flask(__name__)

REQUETE_COMPTEUR = """
    INSERT INTO visites (id, total) VALUES (1, 1)
    ON CONFLICT (id) DO UPDATE SET total = visites.total + 1
    RETURNING total
"""


def connexion_base() -> psycopg.Connection:
    base = configuration.base
    return psycopg.connect(
        host=base.hote,
        port=base.port,
        dbname=base.nom,
        user=base.utilisateur,
        password=base.mot_de_passe.get_secret_value(),
        connect_timeout=3,
    )


def incrementer_compteur() -> int | None:
    """Ajoute une visite et renvoie le total, ou None si la base est indisponible."""
    if configuration.base is None:
        return None
    try:
        with connexion_base() as connexion:
            connexion.execute(
                "CREATE TABLE IF NOT EXISTS visites (id INT PRIMARY KEY, total BIGINT NOT NULL)"
            )
            return connexion.execute(REQUETE_COMPTEUR).fetchone()[0]
    except psycopg.Error as erreur:
        app.logger.warning("Base de données indisponible : %s", erreur)
        return None


@app.get("/")
def accueil():
    return render_template(
        "index.html",
        configuration=configuration,
        conteneur=socket.gethostname(),
        visites=incrementer_compteur(),
    )


@app.get("/sante")
def sante():
    """Sonde de vivacité : le processus répond."""
    return {"statut": "ok"}


@app.get("/pret")
def pret():
    """Sonde de disponibilité : la base répond, si elle est configurée."""
    if configuration.base is not None:
        try:
            with connexion_base() as connexion:
                connexion.execute("SELECT 1")
        except psycopg.Error:
            return {"statut": "base indisponible"}, 503
    return {"statut": "pret"}
