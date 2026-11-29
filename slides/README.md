# Présentation du webinaire

`webinaire-helm-helmfile.pptx` : 48 slides, avec les notes de l'orateur sous chaque slide
(timing, points à souligner, préparation des démos).

## Structure

| Section | Slides | Contenu |
|---|---|---|
| Ouverture | 1 à 5 | Objectifs, fil rouge, déroulé, projet compteur |
| 01 Docker | 6 à 13 | Image, conteneur, registre, Dockerfile, démo étape 1 |
| 02 Kubernetes | 14 à 22 | Déclaratif, architecture, objets, kubectl, démo étape 2 |
| 03 Helm | 23 à 35 | Chart, templating, valeurs, schéma, cycle de vie, démo étape 3 |
| 04 Helmfile | 36 à 44 | Environnements, couches de valeurs, needs, diff et apply, secrets, démo étape 4 |
| Clôture | 45 à 48 | Récap, bonnes pratiques, pour aller plus loin, questions |

## Régénérer la présentation

La présentation est générée par un script : pour la modifier, éditer `generer.js` puis relancer.

```bash
cd slides
npm install
npm run generer
```

Le thème (couleurs, polices) est défini en haut de `generer.js`, dans la constante `THEME`.
