"""Lecture et validation de la configuration de l'application.

Toute la configuration provient de variables d'environnement. Elle est
validée par un schéma au démarrage : une valeur invalide arrête
l'application immédiatement avec un message explicite.
"""

import os
from typing import Literal, Optional

from pydantic import BaseModel, Field, SecretStr, ValidationError

# Couleurs autorisées et leur code hexadécimal pour l'affichage.
COULEURS = {
    "bleu": "#1f6feb",
    "vert": "#2da44e",
    "orange": "#d9822b",
    "rouge": "#cf222e",
    "violet": "#8250df",
}

NomCouleur = Literal["bleu", "vert", "orange", "rouge", "violet"]


class ConfigurationBase(BaseModel):
    """Connexion à la base PostgreSQL qui stocke le compteur de visites."""

    hote: str = Field(pattern=r"^[A-Za-z0-9.-]{1,253}$")
    port: int = Field(default=5432, ge=1, le=65535)
    nom: str = Field(pattern=r"^[A-Za-z0-9_]{1,63}$")
    utilisateur: str = Field(pattern=r"^[A-Za-z0-9_]{1,63}$")
    mot_de_passe: SecretStr = Field(min_length=1)


class Configuration(BaseModel):
    """Configuration complète de l'application."""

    environnement: str = Field(default="local", pattern=r"^[a-z0-9-]{1,20}$")
    version: str = Field(default="1.0.0", pattern=r"^\d+\.\d+\.\d+$")
    couleur: NomCouleur = "bleu"
    base: Optional[ConfigurationBase] = None

    @property
    def code_couleur(self) -> str:
        return COULEURS[self.couleur]


def lire_configuration() -> Configuration:
    """Construit la configuration à partir des variables d'environnement.

    La base de données est facultative : elle n'est configurée que si
    DB_HOTE est définie. Sans base, le compteur de visites est désactivé.
    """
    env = os.environ
    donnees = {
        "environnement": env.get("APP_ENVIRONNEMENT", "local"),
        "version": env.get("APP_VERSION", "1.0.0"),
        "couleur": env.get("APP_COULEUR", "bleu"),
    }
    if env.get("DB_HOTE"):
        donnees["base"] = {
            "hote": env.get("DB_HOTE"),
            "port": env.get("DB_PORT", "5432"),
            "nom": env.get("DB_NOM", ""),
            "utilisateur": env.get("DB_UTILISATEUR", ""),
            "mot_de_passe": env.get("DB_MOT_DE_PASSE", ""),
        }
    try:
        return Configuration.model_validate(donnees)
    except ValidationError as erreur:
        raise SystemExit(f"Configuration invalide :\n{erreur}") from erreur
