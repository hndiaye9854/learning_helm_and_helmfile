// Génère la présentation du webinaire « Comprendre parfaitement Helm et Helmfile ».
// Usage : npm install puis npm run generer (depuis le dossier slides/).

const path = require("path");
const fs = require("fs");
const PptxGenJS = require("pptxgenjs");

const FICHIER = path.join(__dirname, "webinaire-helm-helmfile.pptx");

// Thème : encre marine dominante, teal en couleur de travail, ambre en accent.
const THEME = {
  name: "Webinaire Helm",
  headFontFace: "Calibri",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "0F1C2E", // encre marine : texte et fonds sombres
    lt1: "FFFFFF",
    dk2: "4A5B6E", // ardoise : texte secondaire
    lt2: "EEF3F6", // teinte claire : fond des cartes
    accent1: "0E7C86", // teal : couleur de travail
    accent2: "F2A541", // ambre : accent
    accent3: "D9534F", // corail : problème, erreur
    accent4: "2E9E6B", // vert : succès
    accent5: "8FA3B8", // gris bleu : éléments discrets
    accent6: "1B2E45", // marine clair : fond du code
    hlink: "0E7C86",
    folHlink: "0B5F67",
  },
};

// Couleurs de coloration syntaxique (blocs de code uniquement).
const CODE = { texte: "E6EDF3", commentaire: "8FA3B8", cle: "7FD1D8", commande: "F2C879", fond: "1B2E45" };

const pres = new PptxGenJS();
pres.layout = "LAYOUT_WIDE"; // 13,333 x 7,5 pouces
pres.author = "Hamidou NDIAYE";
pres.title = "Comprendre parfaitement Helm et Helmfile";
pres.subject = "Webinaire : de Docker à Helmfile";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };

const C = pres.SchemeColor;
const S = pres.shapes;
const MONO = "Consolas";

// Typographie française : espace insécable avant ? : ! ; » et après «,
// pour qu'un signe ne se retrouve jamais seul en début de ligne.
const insecables = (t) => t.replace(/ ([?:!;»])/g, " $1").replace(/« /g, "« ");
const ajouterDiapo = pres.addSlide.bind(pres);
pres.addSlide = (options) => {
  const diapo = ajouterDiapo(options);
  const ajouterTexte = diapo.addText.bind(diapo);
  diapo.addText = (t, o) => ajouterTexte(typeof t === "string" ? insecables(t) : t.map((r) => ({ ...r, text: insecables(r.text) })), o);
  return diapo;
};

// Grille commune des slides de contenu.
const G = { x: 0.6, w: 12.13, haut: 1.55, bas: 6.7 };

// ---------------------------------------------------------------------------
// Dispositions (layouts)
// ---------------------------------------------------------------------------

pres.defineSlideMaster({
  title: "TITRE",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.1, w: 11.7, h: 1.7, fontSize: 52, align: "left", bold: true, color: C.background1, valign: "bottom", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "sousTitre", type: "body", x: 0.8, y: 3.95, w: 11.7, h: 0.8, fontSize: 24, color: C.accent2, valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "meta", type: "body", x: 0.8, y: 5.9, w: 11.7, h: 0.5, fontSize: 16, color: C.accent5, valign: "top", margin: 0 }, text: "" } },
  ],
});

pres.defineSlideMaster({
  title: "SECTION",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "numero", type: "body", x: 0.8, y: 1.3, w: 4, h: 1.7, fontSize: 110, bold: true, color: C.accent2, valign: "bottom", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 3.15, w: 11.7, h: 1.1, fontSize: 48, align: "left", bold: true, color: C.background1, valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "sousTitre", type: "body", x: 0.8, y: 4.35, w: 11.0, h: 1.2, fontSize: 20, color: C.background2, valign: "top", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 6.95, w: 0.6, h: 0.3, fontSize: 11, color: C.accent5, align: "right" },
});

pres.defineSlideMaster({
  title: "CONTENU",
  background: { color: C.background1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: G.x, y: 0.4, w: G.w, h: 0.9, fontSize: 36, align: "left", bold: true, color: C.text1, valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 6.95, w: 0.6, h: 0.3, fontSize: 11, color: C.accent5, align: "right" },
});

pres.defineSlideMaster({
  title: "DEMO",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: G.x, y: 1.05, w: G.w, h: 0.8, fontSize: 34, align: "left", bold: true, color: C.background1, valign: "middle", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 12.2, y: 6.95, w: 0.6, h: 0.3, fontSize: 11, color: C.accent5, align: "right" },
});

pres.defineSlideMaster({
  title: "FIN",
  background: { color: C.text1 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 1.4, w: 11.7, h: 1.3, fontSize: 54, align: "left", bold: true, color: C.background1, valign: "bottom", margin: 0 }, text: "" } },
  ],
});

// ---------------------------------------------------------------------------
// Briques réutilisables
// ---------------------------------------------------------------------------

let compteurObjets = 0;
const nomObjet = (prefixe) => `${prefixe}-${++compteurObjets}`;

const ombre = () => ({ type: "outer", color: "0F1C2E", opacity: 0.12, blur: 8, offset: 2, angle: 90 });

const OUTILS = ["Docker", "Kubernetes", "Helm", "Helmfile"];

// Repère de progression en bas à gauche : l'outil en cours est mis en avant.
function repere(slide, actif) {
  OUTILS.forEach((outil, i) => {
    const estActif = i === actif;
    slide.addText(outil, {
      shape: S.ROUNDED_RECTANGLE, rectRadius: 0.15, isTextBox: true,
      x: G.x + i * 1.32, y: 6.95, w: 1.22, h: 0.3, margin: 0,
      fontSize: 11, bold: estActif, align: "center", valign: "middle",
      color: estActif ? C.background1 : C.text2,
      fill: { color: estActif ? C.accent1 : C.background2 },
      objectName: nomObjet("repere"),
    });
  });
}

function contenu(titre, section, actif) {
  const slide = pres.addSlide({ masterName: "CONTENU", sectionTitle: section });
  slide.addText(titre, { placeholder: "title" });
  if (actif !== undefined) repere(slide, actif);
  return slide;
}

// Texte libre positionné.
function texte(slide, contenuTexte, opts) {
  slide.addText(contenuTexte, { isTextBox: true, margin: 0, fontSize: 16, color: C.text1, valign: "top", objectName: nomObjet("texte"), ...opts });
}

// Carte arrondie avec titre et texte facultatifs.
function carte(slide, { x, y, w, h, fond = C.background2, titre, corps, couleurTitre = C.text1, couleurCorps = C.text2, tailleTitre = 18, tailleCorps = 15, marge = 0.22, avecOmbre = false, haut = 0 }) {
  slide.addShape(S.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fond }, line: { color: fond, width: 0 }, shadow: avecOmbre ? ombre() : undefined, objectName: nomObjet("carte") });
  let curseur = y + marge + haut;
  if (titre) {
    texte(slide, titre, { x: x + marge, y: curseur, w: w - 2 * marge, h: 0.45, fontSize: tailleTitre, bold: true, color: couleurTitre, valign: "middle" });
    curseur += 0.55;
  }
  if (corps) {
    texte(slide, corps, { x: x + marge, y: curseur, w: w - 2 * marge, h: y + h - curseur - marge, fontSize: tailleCorps, color: couleurCorps, paraSpaceAfter: 6 });
  }
}

// Pastille ronde numérotée.
function pastille(slide, { x, y, d = 0.5, texteP, fond = C.accent1, couleur = C.background1, taille = 16 }) {
  slide.addText(String(texteP), { shape: S.OVAL, isTextBox: true, x, y, w: d, h: d, margin: 0, fill: { color: fond }, line: { color: fond, width: 0 }, fontSize: taille, bold: true, align: "center", valign: "middle", color: couleur, objectName: nomObjet("pastille") });
}

// Étiquette arrondie.
function etiquette(slide, { x, y, w, h = 0.36, texteE, fond = C.accent1, couleur = C.background1, taille = 13, gras = true, police }) {
  slide.addText(texteE, { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.18, isTextBox: true, x, y, w, h, margin: 0, fill: { color: fond }, line: { color: fond, width: 0 }, fontSize: taille, bold: gras, align: "center", valign: "middle", color: couleur, fontFace: police, objectName: nomObjet("etiquette") });
}

// Flèche horizontale ou verticale.
function fleche(slide, { x, y, w = 0, h = 0, couleur = C.accent5, epaisseur = 2, debut = false }) {
  slide.addShape(S.LINE, { x, y, w, h, line: { color: couleur, width: epaisseur, endArrowType: debut ? undefined : "triangle", beginArrowType: debut ? "triangle" : undefined }, objectName: nomObjet("fleche") });
}

// Coloration syntaxique simple, ligne par ligne.
function colorer(ligne, langage) {
  const brut = ligne.length ? ligne : " ";
  const idx = brut.indexOf("#");
  const estCommentaire = brut.trim().startsWith("#");
  if (estCommentaire) return [{ text: brut, options: { color: CODE.commentaire, italic: true } }];
  if (langage === "shell") {
    const m = brut.match(/^(\s*)(\S+)(.*)$/);
    if (!m) return [{ text: brut, options: { color: CODE.texte } }];
    return [{ text: m[1] + m[2], options: { color: CODE.commande } }, { text: m[3], options: { color: CODE.texte } }];
  }
  if (langage === "yaml") {
    const m = brut.match(/^(\s*-?\s*)([A-Za-z0-9_.\-\/{}"' ]+?:)(\s.*|)$/);
    if (m && !brut.trim().startsWith("{{")) {
      const reste = m[3];
      const iCom = reste.indexOf(" #");
      if (iCom >= 0) {
        return [
          { text: m[1], options: { color: CODE.texte } },
          { text: m[2], options: { color: CODE.cle } },
          { text: reste.slice(0, iCom), options: { color: CODE.texte } },
          { text: reste.slice(iCom), options: { color: CODE.commentaire, italic: true } },
        ];
      }
      return [{ text: m[1], options: { color: CODE.texte } }, { text: m[2], options: { color: CODE.cle } }, { text: reste, options: { color: CODE.texte } }];
    }
  }
  if (idx > 0 && langage !== "json" && brut[idx - 1] === " ") {
    return [{ text: brut.slice(0, idx), options: { color: CODE.texte } }, { text: brut.slice(idx), options: { color: CODE.commentaire, italic: true } }];
  }
  return [{ text: brut, options: { color: CODE.texte } }];
}

// Bloc de code sur fond marine.
function code(slide, { x, y, w, h, lignes, langage = "yaml", taille = 13, titreBloc }) {
  slide.addShape(S.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: CODE.fond }, line: { color: CODE.fond, width: 0 }, objectName: nomObjet("code-fond") });
  let haut = y + 0.2;
  if (titreBloc) {
    texte(slide, titreBloc, { x: x + 0.25, y: y + 0.14, w: w - 0.5, h: 0.3, fontSize: 12, color: CODE.commentaire, fontFace: MONO });
    haut = y + 0.5;
  }
  const runs = [];
  lignes.forEach((ligne, i) => {
    // PowerPoint refuse les segments de texte vides : on les retire.
    const morceaux = colorer(ligne, langage).filter((m) => m.text.length > 0);
    morceaux.forEach((m, j) => {
      const fin = j === morceaux.length - 1 && i < lignes.length - 1;
      runs.push({ text: m.text, options: { ...m.options, fontFace: MONO, breakLine: fin } });
    });
  });
  slide.addText(runs, { isTextBox: true, x: x + 0.25, y: haut, w: w - 0.5, h: y + h - haut - 0.15, margin: 0, fontSize: taille, valign: "top", fontFace: MONO, lineSpacingMultiple: 1.05, objectName: nomObjet("code") });
}

// Liste à puces.
function puces(slide, elements, opts) {
  const runs = elements.map((el, i) => {
    const base = { bullet: { indent: 18 }, breakLine: i < elements.length - 1 };
    if (Array.isArray(el)) {
      return el.map((r, j) => ({ text: r.text, options: { ...r.options, ...(j === 0 ? base : {}), breakLine: j === el.length - 1 && i < elements.length - 1 } }));
    }
    return [{ text: el, options: base }];
  }).flat();
  slide.addText(runs, { isTextBox: true, margin: 0, fontSize: 16, color: C.text1, valign: "top", paraSpaceAfter: 8, objectName: nomObjet("puces"), ...opts });
}

// Slide de démonstration.
function demo({ section, numero, titre, commandes, aMontrer, tag, notes }) {
  const slide = pres.addSlide({ masterName: "DEMO", sectionTitle: section });
  etiquette(slide, { x: G.x, y: 0.55, w: 2.6, h: 0.4, texteE: `DÉMO EN DIRECT  |  ÉTAPE ${numero}`, fond: C.accent1, taille: 13 });
  slide.addText(titre, { placeholder: "title" });
  code(slide, { x: G.x, y: 2.1, w: 7.4, h: 4.45, lignes: commandes, langage: "shell", taille: 13, titreBloc: "Terminal" });
  texte(slide, "À montrer", { x: 8.4, y: 2.1, w: 4.3, h: 0.45, fontSize: 20, bold: true, color: C.accent2 });
  aMontrer.forEach((item, i) => {
    pastille(slide, { x: 8.4, y: 2.7 + i * 0.78, d: 0.42, texteP: "✓", fond: C.accent4, taille: 14 });
    texte(slide, item, { x: 8.98, y: 2.66 + i * 0.78, w: 3.75, h: 0.7, fontSize: 15, color: C.background1, valign: "middle" });
  });
  texte(slide, [
    { text: "Rattrapage : ", options: { color: C.accent5 } },
    { text: `git checkout ${tag}`, options: { color: C.accent2, fontFace: MONO, bold: true } },
  ], { x: G.x, y: 6.75, w: 8, h: 0.4, fontSize: 14, valign: "middle" });
  slide.addNotes(notes);
  return slide;
}

function section({ titreSection, numero, titre, sousTitre, notes }) {
  const slide = pres.addSlide({ masterName: "SECTION", sectionTitle: titreSection });
  slide.addText(numero, { placeholder: "numero" });
  slide.addText(titre, { placeholder: "title" });
  slide.addText(sousTitre, { placeholder: "sousTitre" });
  slide.addNotes(notes);
  return slide;
}

// ===========================================================================
// OUVERTURE
// ===========================================================================

const SEC_OUV = "Ouverture";
pres.addSection({ title: SEC_OUV });

{
  const s = pres.addSlide({ masterName: "TITRE", sectionTitle: SEC_OUV });
  s.addText("Comprendre parfaitement Helm et Helmfile", { placeholder: "title" });
  s.addText("Du conteneur à la plateforme déclarative", { placeholder: "sousTitre" });
  s.addText("Webinaire  |  2 heures  |  Hamidou NDIAYE", { placeholder: "meta" });
  // Motif : les quatre étapes du parcours, en pastilles.
  OUTILS.forEach((outil, i) => {
    etiquette(s, { x: 0.8 + i * 1.75, y: 1.0, w: 1.55, h: 0.4, texteE: outil, fond: i === 3 ? C.accent2 : C.accent6, couleur: i === 3 ? C.text1 : C.background1, taille: 14 });
    if (i < 3) fleche(s, { x: 0.8 + i * 1.75 + 1.57, y: 1.2, w: 0.16, couleur: C.accent5, epaisseur: 1.5 });
  });
  s.addNotes("Accueil (5 minutes pour l'ouverture complète).\n\nSe présenter en une phrase. Annoncer le principe : chaque outil répond à un problème laissé par le précédent. On alterne théorie courte et démonstration en direct sur un même projet fil rouge.");
}

{
  const s = contenu("Ce que vous saurez faire dans 2 heures", SEC_OUV);
  const objectifs = [
    "Expliquer le rôle de Docker, Kubernetes, Helm et Helmfile, et pourquoi chacun existe",
    "Lire la structure d'un chart Helm : Chart.yaml, values.yaml, templates",
    "Installer, mettre à jour, revenir en arrière et désinstaller avec Helm",
    "Créer un chart pour votre application et le paramétrer par environnement",
    "Décrire plusieurs releases et environnements dans un helmfile.yaml",
  ];
  const w = 2.29, gap = 0.17;
  objectifs.forEach((o, i) => {
    const x = G.x + i * (w + gap);
    carte(s, { x, y: 1.75, w, h: 3.55, fond: C.background2 });
    pastille(s, { x: x + 0.22, y: 2.0, d: 0.6, texteP: i + 1, fond: i === 4 ? C.accent2 : C.accent1, couleur: i === 4 ? C.text1 : C.background1, taille: 20 });
    texte(s, o, { x: x + 0.22, y: 2.85, w: w - 0.44, h: 2.3, fontSize: 17, color: C.text1 });
  });
  carte(s, { x: G.x, y: 5.6, w: G.w, h: 1.0, fond: C.text1 });
  texte(s, [
    { text: "Prérequis : ", options: { bold: true, color: C.accent2 } },
    { text: "savoir utiliser un terminal. Aucune connaissance préalable de Kubernetes ou de Helm n'est nécessaire.", options: { color: C.background1 } },
  ], { x: G.x + 0.3, y: 5.6, w: G.w - 0.6, h: 1.0, fontSize: 17, valign: "middle" });
  s.addNotes("Les cinq objectifs. Insister : à la fin, chacun doit pouvoir écrire son propre chart et son propre helmfile.\n\nHors sujet volontaire : réseau Kubernetes avancé, RBAC, opérateurs, GitOps. On les cite en conclusion.");
}

{
  const s = contenu("Le fil rouge : chaque outil résout une douleur", SEC_OUV);
  const etapes = [
    { outil: "Docker", douleur: "« Ça marche sur ma machine » : environnements différents, dépendances manquantes", reponse: "L'image emporte l'application et ses dépendances" },
    { outil: "Kubernetes", douleur: "Des conteneurs à lancer, relier, surveiller et redémarrer à la main", reponse: "L'état désiré est décrit, le cluster le maintient" },
    { outil: "Helm", douleur: "Des YAML copiés par environnement, sans version ni retour arrière", reponse: "Un chart paramétrable, des révisions, un rollback" },
    { outil: "Helmfile", douleur: "Plusieurs charts × plusieurs environnements, à déployer dans l'ordre", reponse: "Toute la plateforme décrite dans un seul fichier" },
  ];
  const w = 2.75, gap = 0.38;
  etapes.forEach((e, i) => {
    const x = G.x + i * (w + gap);
    carte(s, { x, y: 1.7, w, h: 4.85, fond: C.background2 });
    etiquette(s, { x: x + 0.22, y: 1.92, w: w - 0.44, h: 0.48, texteE: e.outil, fond: C.text1, taille: 18 });
    texte(s, "LE PROBLÈME", { x: x + 0.22, y: 2.62, w: w - 0.44, h: 0.3, fontSize: 12, bold: true, color: C.accent3, charSpacing: 1 });
    texte(s, e.douleur, { x: x + 0.22, y: 2.95, w: w - 0.44, h: 1.6, fontSize: 15, color: C.text1 });
    texte(s, "LA RÉPONSE", { x: x + 0.22, y: 4.6, w: w - 0.44, h: 0.3, fontSize: 12, bold: true, color: C.accent4, charSpacing: 1 });
    texte(s, e.reponse, { x: x + 0.22, y: 4.93, w: w - 0.44, h: 1.4, fontSize: 15, bold: true, color: C.text1 });
    if (i < 3) fleche(s, { x: x + w + 0.05, y: 4.1, w: gap - 0.1, couleur: C.accent1, epaisseur: 2.5 });
  });
  s.addNotes("C'est la slide la plus importante de l'introduction : toute la présentation suit ce fil.\n\nChaque partie se termine par la douleur qui introduit l'outil suivant. Le public comprend le pourquoi avant le comment.");
}

{
  const s = contenu("Déroulé des 2 heures", SEC_OUV);
  const blocs = [
    { h: "0:00", nom: "Ouverture", d: 5 },
    { h: "0:05", nom: "Docker : rappel", d: 12, demo: "Étape 1" },
    { h: "0:17", nom: "Kubernetes : l'essentiel", d: 20, demo: "Étape 2" },
    { h: "0:37", nom: "Helm", d: 35, demo: "Étape 3" },
    { h: "1:12", nom: "Pause et questions", d: 5, pause: true },
    { h: "1:17", nom: "Helmfile", d: 30, demo: "Étape 4" },
    { h: "1:47", nom: "Récap et bonnes pratiques", d: 8 },
    { h: "1:55", nom: "Questions et clôture", d: 5 },
  ];
  const echelle = 4.9 / 35; // pouces par minute
  blocs.forEach((b, i) => {
    const y = 1.65 + i * 0.62;
    texte(s, b.h, { x: G.x, y, w: 0.8, h: 0.48, fontSize: 16, bold: true, color: C.accent1, fontFace: MONO, valign: "middle" });
    texte(s, b.nom, { x: 1.5, y, w: 3.6, h: 0.48, fontSize: 17, color: C.text1, valign: "middle", bold: !!b.demo });
    s.addShape(S.ROUNDED_RECTANGLE, { x: 5.2, y: y + 0.08, w: b.d * echelle, h: 0.32, rectRadius: 0.08, fill: { color: b.pause ? C.accent5 : b.demo ? C.accent1 : C.text2 }, line: { width: 0, color: C.background1 }, objectName: nomObjet("barre") });
    texte(s, `${b.d} min`, { x: 5.3 + b.d * echelle, y, w: 1.0, h: 0.48, fontSize: 14, color: C.text2, valign: "middle" });
    if (b.demo) etiquette(s, { x: 11.35, y: y + 0.06, w: 1.38, h: 0.36, texteE: `Démo ${b.demo.toLowerCase()}`, fond: C.accent2, couleur: C.text1, taille: 12 });
  });
  s.addNotes("Environ la moitié du temps en démonstration. Les 5 minutes de questions finales servent aussi de marge si une démo prend du retard.\n\nBlocs que l'on peut survoler en cas de retard : dépendances de charts, secrets.");
}

{
  const s = contenu("Le projet fil rouge : l'application compteur", SEC_OUV);
  // Maquette de la page de l'application.
  s.addShape(S.ROUNDED_RECTANGLE, { x: G.x, y: 1.65, w: 5.5, h: 4.95, rectRadius: 0.12, fill: { color: C.accent4 }, line: { width: 0, color: C.accent4 }, objectName: "maquette-fond" });
  s.addShape(S.ROUNDED_RECTANGLE, { x: 1.35, y: 2.15, w: 4.0, h: 3.95, rectRadius: 0.12, fill: { color: C.background1 }, line: { width: 0, color: C.background1 }, shadow: ombre(), objectName: "maquette-carte" });
  etiquette(s, { x: 2.75, y: 2.4, w: 1.2, h: 0.38, texteE: "DEV", fond: C.accent4, taille: 14 });
  texte(s, "42", { x: 1.35, y: 2.9, w: 4.0, h: 0.95, fontSize: 54, bold: true, align: "center", valign: "middle" });
  texte(s, "visites enregistrées dans PostgreSQL", { x: 1.35, y: 3.85, w: 4.0, h: 0.4, fontSize: 14, color: C.text2, align: "center" });
  [["Version", "1.0.0"], ["Couleur", "vert"], ["Servi par", "compteur-7d9f-x2k"]].forEach(([k, v], i) => {
    texte(s, k, { x: 1.7, y: 4.45 + i * 0.45, w: 1.2, h: 0.4, fontSize: 14, color: C.text2, valign: "middle" });
    texte(s, v, { x: 2.95, y: 4.45 + i * 0.45, w: 2.3, h: 0.4, fontSize: 14, fontFace: MONO, valign: "middle" });
  });
  // Ce que chaque élément permet de montrer.
  const lignes = [
    { k: "La couleur", v: "rend un upgrade et un rollback visibles à l'écran" },
    { k: "L'environnement", v: "distingue dev et prod au premier coup d'œil" },
    { k: "« Servi par »", v: "montre quel Pod répond : réplicas et répartition" },
    { k: "Le compteur", v: "demande une base PostgreSQL : deuxième release pour Helmfile" },
  ];
  texte(s, "Une page volontairement simple, mais visuelle", { x: 6.7, y: 1.65, w: 6.0, h: 0.45, fontSize: 20, bold: true, color: C.accent1 });
  lignes.forEach((l, i) => {
    const y = 2.35 + i * 1.07;
    pastille(s, { x: 6.7, y: y + 0.05, d: 0.5, texteP: i + 1 });
    texte(s, l.k, { x: 7.4, y, w: 5.3, h: 0.4, fontSize: 18, bold: true });
    texte(s, l.v, { x: 7.4, y: y + 0.4, w: 5.3, h: 0.55, fontSize: 15, color: C.text2 });
  });
  s.addNotes("Montrer l'application finale qui tourne (dev en vert, prod en bleu) : « voilà où on va ».\n\nPython et Flask, moins de 100 lignes. Toute la configuration passe par des variables d'environnement validées au démarrage.");
}

// ===========================================================================
// 01 DOCKER
// ===========================================================================

const SEC_DOC = "01 Docker";
pres.addSection({ title: SEC_DOC });

section({
  titreSection: SEC_DOC, numero: "01", titre: "Docker : rappel",
  sousTitre: "Empaqueter l'application et ses dépendances dans une image\n12 minutes  |  Démo : étape 1",
  notes: "Rappel rapide : le public n'a pas besoin de devenir expert Docker. Trois notions suffisent : image, conteneur, registre.",
});

{
  const s = contenu("Le problème : « ça marche sur ma machine »", SEC_DOC, 0);
  const col = (x, titre, items, couleur) => {
    carte(s, { x, y: 1.7, w: 5.2, h: 3.35, fond: C.background2 });
    texte(s, titre, { x: x + 0.3, y: 1.9, w: 4.6, h: 0.5, fontSize: 20, bold: true, color: couleur });
    items.forEach(([k, v], i) => {
      texte(s, k, { x: x + 0.3, y: 2.55 + i * 0.6, w: 2.0, h: 0.5, fontSize: 16, color: C.text2, valign: "middle" });
      texte(s, v, { x: x + 2.3, y: 2.55 + i * 0.6, w: 2.7, h: 0.5, fontSize: 16, bold: true, fontFace: MONO, valign: "middle" });
    });
  };
  col(G.x, "Sur mon poste", [["Système", "Windows 11"], ["Python", "3.12"], ["Flask", "3.1"], ["Pilote PostgreSQL", "psycopg 3"]], C.accent4);
  col(7.53, "Sur le serveur", [["Système", "Linux"], ["Python", "3.9"], ["Flask", "2.0"], ["Pilote PostgreSQL", "absent"]], C.accent3);
  pastille(s, { x: 6.27, y: 3.07, d: 0.8, texteP: "≠", fond: C.accent3, taille: 30 });
  carte(s, { x: G.x, y: 5.35, w: G.w, h: 1.25, fond: C.text1 });
  texte(s, [
    { text: "Docker ", options: { bold: true, color: C.accent2 } },
    { text: "embarque l'application ", options: { color: C.background1 } },
    { text: "et", options: { bold: true, color: C.background1 } },
    { text: " tout ce dont elle a besoin dans une image : la même image tourne à l'identique partout.", options: { color: C.background1 } },
  ], { x: G.x + 0.35, y: 5.35, w: G.w - 0.7, h: 1.25, fontSize: 19, valign: "middle" });
  s.addNotes("Exemple concret : versions différentes de Python ou des bibliothèques entre le poste du développeur et le serveur. Les valeurs affichées sont un exemple illustratif.");
}

{
  const s = contenu("Conteneur ou machine virtuelle ?", SEC_DOC, 0);
  const pile = (x, titre, couches, apps, appsLabel) => {
    texte(s, titre, { x, y: 1.6, w: 5.6, h: 0.45, fontSize: 20, bold: true, color: C.accent1 });
    // Applications en haut.
    const wApp = (5.6 - (apps - 1) * 0.15) / apps;
    for (let i = 0; i < apps; i++) {
      const xa = x + i * (wApp + 0.15);
      appsLabel.forEach((lab, j) => {
        s.addText(lab, { shape: S.RECTANGLE, isTextBox: true, x: xa, y: 2.15 + j * 0.5, w: wApp, h: 0.45, margin: 0, fontSize: 13, align: "center", valign: "middle", fill: { color: j === 0 ? C.accent1 : j === 1 ? C.accent6 : C.text2 }, color: C.background1, line: { width: 0, color: C.background1 }, objectName: nomObjet("couche") });
      });
    }
    const yBase = 2.15 + appsLabel.length * 0.5 + 0.1;
    couches.forEach((c, i) => {
      s.addText(c, { shape: S.RECTANGLE, isTextBox: true, x, y: yBase + i * 0.5, w: 5.6, h: 0.45, margin: 0, fontSize: 14, align: "center", valign: "middle", fill: { color: C.background2 }, color: C.text1, line: { width: 0, color: C.background1 }, objectName: nomObjet("couche") });
    });
  };
  pile(G.x, "Machine virtuelle", ["Hyperviseur", "Matériel"], 2, ["Application", "Bibliothèques", "Système invité complet"]);
  pile(7.13, "Conteneur", ["Moteur de conteneurs (Docker)", "Système hôte (noyau partagé)", "Matériel"], 3, ["Application", "Bibliothèques"]);
  puces(s, [
    "Embarque un système complet",
    "Démarrage de l'ordre de la minute",
    "Isolation forte, empreinte lourde",
  ], { x: G.x, y: 4.95, w: 5.6, h: 1.6 });
  puces(s, [
    "Partage le noyau du système hôte",
    "Démarrage de l'ordre de la seconde",
    "Léger : on en lance beaucoup sur une machine",
  ], { x: 7.13, y: 4.95, w: 5.6, h: 1.6 });
  s.addNotes("Le conteneur ne virtualise pas le matériel : c'est un processus isolé qui partage le noyau de l'hôte. D'où sa légèreté.\n\nOrdres de grandeur qualitatifs, sans chiffre précis : ils dépendent de l'application et de la machine.");
}

{
  const s = contenu("Image, conteneur, registre", SEC_DOC, 0);
  const noeuds = ["Dockerfile", "Image", "Registre", "Image", "Conteneur"];
  const actions = ["docker build", "docker push", "docker pull", "docker run"];
  const w = 1.9, gap = (G.w - 5 * w) / 4;
  noeuds.forEach((n, i) => {
    const x = G.x + i * (w + gap);
    const fond = n === "Conteneur" ? C.accent2 : n === "Registre" ? C.text1 : C.accent1;
    s.addText(n, { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.12, isTextBox: true, x, y: 1.85, w, h: 0.85, margin: 0, fontSize: 18, bold: true, align: "center", valign: "middle", fill: { color: fond }, color: n === "Conteneur" ? C.text1 : C.background1, line: { width: 0, color: fond }, objectName: nomObjet("noeud") });
    if (i < 4) {
      fleche(s, { x: x + w + 0.08, y: 2.28, w: gap - 0.16, couleur: C.text2 });
      texte(s, actions[i], { x: x + w - 0.1, y: 2.75, w: gap + 0.2, h: 0.35, fontSize: 13, fontFace: MONO, color: C.text2, align: "center" });
    }
  });
  texte(s, "Mon poste", { x: G.x, y: 1.45, w: 4.3, h: 0.3, fontSize: 12, color: C.accent5, align: "center" });
  texte(s, "Le serveur", { x: 8.45, y: 1.45, w: 4.3, h: 0.3, fontSize: 12, color: C.accent5, align: "center" });
  const defs = [
    { t: "Image", c: "Modèle en lecture seule : le code, les bibliothèques et la commande de démarrage. Comme une classe en programmation." },
    { t: "Conteneur", c: "Une instance en cours d'exécution d'une image. On peut en lancer plusieurs à partir de la même image. Comme un objet." },
    { t: "Registre", c: "La bibliothèque où l'on publie et récupère les images : Docker Hub, GitHub Container Registry, registre d'entreprise." },
  ];
  const wc = (G.w - 2 * 0.3) / 3;
  defs.forEach((d, i) => carte(s, { x: G.x + i * (wc + 0.3), y: 3.6, w: wc, h: 2.95, titre: d.t, corps: d.c, couleurTitre: C.accent1, tailleCorps: 16 }));
  s.addNotes("L'analogie classe / objet parle aux développeurs. Pour les autres : la recette (image) et le plat servi (conteneur).");
}

{
  const s = contenu("Un Dockerfile, ligne par ligne", SEC_DOC, 0);
  code(s, {
    x: G.x, y: 1.6, w: 7.3, h: 5.05, langage: "shell", taille: 14, titreBloc: "app/Dockerfile",
    lignes: [
      "FROM python:3.12-slim",
      "WORKDIR /app",
      "",
      "COPY requirements.txt .",
      "RUN pip install --no-cache-dir -r requirements.txt",
      "",
      "COPY . .",
      "",
      "RUN useradd --create-home --uid 10001 appli",
      "USER 10001",
      "",
      "EXPOSE 8080",
      "CMD [\"gunicorn\", \"--bind\", \"0.0.0.0:8080\", \"--preload\", \"app:app\"]",
    ],
  });
  const notes = [
    { k: "FROM", v: "Part d'une image officielle qui contient déjà Python" },
    { k: "COPY + RUN", v: "Les dépendances d'abord : cette couche reste en cache tant qu'elles ne changent pas" },
    { k: "USER 10001", v: "Jamais en root, et un identifiant numérique pour que Kubernetes puisse le vérifier" },
    { k: "CMD", v: "La commande lancée au démarrage du conteneur" },
  ];
  notes.forEach((n, i) => {
    const y = 1.65 + i * 1.27;
    texte(s, n.k, { x: 8.25, y, w: 4.5, h: 0.4, fontSize: 17, bold: true, color: C.accent1, fontFace: MONO });
    texte(s, n.v, { x: 8.25, y: y + 0.42, w: 4.5, h: 0.8, fontSize: 15, color: C.text1 });
  });
  s.addNotes("Le vrai Dockerfile du projet (commentaires retirés).\n\nAnecdote utile : avec USER appli (un nom), Kubernetes refuse de démarrer le Pod quand runAsNonRoot est activé, car il ne peut pas vérifier que ce n'est pas root. D'où l'identifiant numérique.");
}

{
  const s = contenu("Les commandes à retenir", SEC_DOC, 0);
  const cmds = [
    { c: "docker build -t compteur:1.0.0 .", d: "Construire une image à partir du Dockerfile" },
    { c: "docker run -d -p 8080:8080 compteur:1.0.0", d: "Lancer un conteneur et publier son port" },
    { c: "docker ps", d: "Lister les conteneurs en cours d'exécution" },
    { c: "docker logs compteur", d: "Lire la sortie d'un conteneur" },
    { c: "docker rm -f compteur", d: "Arrêter et supprimer un conteneur" },
    { c: "docker push registre/compteur:1.0.0", d: "Publier l'image dans un registre" },
  ];
  const wc = (G.w - 0.3) / 2, hc = 1.5;
  cmds.forEach((cm, i) => {
    const x = G.x + (i % 2) * (wc + 0.3), y = 1.65 + Math.floor(i / 2) * (hc + 0.22);
    carte(s, { x, y, w: wc, h: hc });
    texte(s, cm.c, { x: x + 0.25, y: y + 0.22, w: wc - 0.5, h: 0.5, fontSize: 17, bold: true, fontFace: MONO, color: C.accent1, valign: "middle" });
    texte(s, cm.d, { x: x + 0.25, y: y + 0.8, w: wc - 0.5, h: 0.5, fontSize: 15, color: C.text2, valign: "middle" });
  });
  s.addNotes("Six commandes suffisent pour la suite du webinaire. Point important : -e permet de changer la configuration sans reconstruire l'image.");
}

demo({
  section: SEC_DOC, numero: 1, titre: "Conteneuriser l'application", tag: "etape-1-docker",
  commandes: [
    "cd app",
    "docker build -t compteur:1.0.0 .",
    "",
    "docker run -d --name compteur -p 8080:8080 compteur:1.0.0",
    "# http://localhost:8080",
    "",
    "# Même image, autre configuration",
    "docker rm -f compteur",
    "docker run -d --name compteur -p 8080:8080 \\",
    "  -e APP_COULEUR=vert -e APP_ENVIRONNEMENT=demo compteur:1.0.0",
    "",
    "# Configuration invalide : arrêt immédiat",
    "docker run --rm -e APP_COULEUR=noir compteur:1.0.0",
  ],
  aMontrer: ["L'image se construit en quelques secondes grâce au cache", "La même image change de couleur avec -e", "Une valeur invalide arrête le conteneur avec un message clair", "Bonus : un deuxième conteneur PostgreSQL à relier à la main"],
  notes: "Démo étape 1, environ 5 minutes. Les commandes sont dans app/README.md.\n\nTerminer sur le bonus PostgreSQL : deux conteneurs, un réseau, des variables à recopier. C'est déjà fastidieux : transition vers Kubernetes.",
});

{
  const s = contenu("Et avec 50 conteneurs sur 10 serveurs ?", SEC_DOC, 0);
  const questions = [
    { q: "Qui redémarre un conteneur qui s'arrête à 3 h du matin ?" },
    { q: "Sur quel serveur placer chaque conteneur ?" },
    { q: "Comment répartir le trafic entre plusieurs copies ?" },
    { q: "Comment mettre à jour sans couper le service ?" },
  ];
  const wc = (G.w - 0.3) / 2;
  questions.forEach((q, i) => {
    const x = G.x + (i % 2) * (wc + 0.3), y = 1.7 + Math.floor(i / 2) * 1.6;
    carte(s, { x, y, w: wc, h: 1.38 });
    pastille(s, { x: x + 0.3, y: y + 0.39, d: 0.6, texteP: "?", fond: C.accent3, taille: 22 });
    texte(s, q.q, { x: x + 1.15, y, w: wc - 1.4, h: 1.38, fontSize: 19, valign: "middle" });
  });
  carte(s, { x: G.x, y: 5.05, w: G.w, h: 1.5, fond: C.text1 });
  texte(s, [
    { text: "Il faut un orchestrateur : ", options: { color: C.background1 } },
    { text: "Kubernetes", options: { color: C.accent2, bold: true } },
  ], { x: G.x + 0.4, y: 5.05, w: G.w - 0.8, h: 1.5, fontSize: 28, valign: "middle", align: "center" });
  s.addNotes("Transition. Laisser le public répondre à une ou deux questions avant de révéler la réponse.");
}

// ===========================================================================
// 02 KUBERNETES
// ===========================================================================

const SEC_K8S = "02 Kubernetes";
pres.addSection({ title: SEC_K8S });

section({
  titreSection: SEC_K8S, numero: "02", titre: "Kubernetes : l'essentiel",
  sousTitre: "Décrire l'état désiré, laisser le cluster le maintenir\n20 minutes  |  Démo : étape 2",
  notes: "Objectif : que le public retienne trois objets (Pod, Deployment, Service) et le principe déclaratif. Pas plus.",
});

{
  const s = contenu("Un chef d'orchestre déclaratif", SEC_K8S, 1);
  const etapes = [
    { t: "Vous décrivez", c: "l'état désiré dans un fichier YAML : « 3 copies de compteur:1.0.0 »", f: C.accent1 },
    { t: "Kubernetes compare", c: "en permanence l'état désiré et l'état réel du cluster", f: C.text1 },
    { t: "Il agit", c: "pour combler l'écart : il crée, redémarre ou supprime des conteneurs", f: C.accent2 },
  ];
  const w = 3.6, gap = (G.w - 3 * w) / 2;
  etapes.forEach((e, i) => {
    const x = G.x + i * (w + gap);
    s.addShape(S.ROUNDED_RECTANGLE, { x, y: 1.75, w, h: 2.4, rectRadius: 0.12, fill: { color: e.f }, line: { width: 0, color: e.f }, objectName: nomObjet("boucle") });
    texte(s, e.t, { x: x + 0.3, y: 1.95, w: w - 0.6, h: 0.5, fontSize: 22, bold: true, color: i === 2 ? C.text1 : C.background1 });
    texte(s, e.c, { x: x + 0.3, y: 2.55, w: w - 0.6, h: 1.4, fontSize: 16, color: i === 2 ? C.text1 : C.background1 });
    if (i < 2) fleche(s, { x: x + w + 0.08, y: 2.95, w: gap - 0.16, couleur: C.text2, epaisseur: 2.5 });
  });
  // Boucle de retour.
  s.addShape(S.LINE, { x: G.x + w / 2, y: 4.15, w: 0, h: 0.45, line: { color: C.text2, width: 2.5, beginArrowType: "triangle" }, objectName: "boucle-1" });
  s.addShape(S.LINE, { x: G.x + w / 2, y: 4.6, w: 2 * (w + gap), h: 0, line: { color: C.text2, width: 2.5 }, objectName: "boucle-2" });
  s.addShape(S.LINE, { x: G.x + 2 * (w + gap) + w / 2, y: 4.15, w: 0, h: 0.45, line: { color: C.text2, width: 2.5 }, objectName: "boucle-3" });
  texte(s, "boucle de réconciliation, en continu", { x: 4.2, y: 4.67, w: 5, h: 0.35, fontSize: 13, color: C.text2, align: "center", italic: true });
  carte(s, { x: G.x, y: 5.3, w: G.w, h: 1.25, fond: C.background2 });
  texte(s, [
    { text: "Impératif : ", options: { bold: true, color: C.accent3 } },
    { text: "« lance un conteneur ». ", options: { color: C.text1 } },
    { text: "  Déclaratif : ", options: { bold: true, color: C.accent4 } },
    { text: "« il doit toujours y en avoir 3 ». Si un conteneur tombe, Kubernetes le remplace sans qu'on le lui demande.", options: { color: C.text1 } },
  ], { x: G.x + 0.3, y: 5.3, w: G.w - 0.6, h: 1.25, fontSize: 17, valign: "middle" });
  s.addNotes("Le concept clé de Kubernetes, et aussi celui de Helmfile plus tard : on décrit le résultat attendu, pas les étapes pour y arriver.");
}

{
  const s = contenu("L'architecture d'un cluster", SEC_K8S, 1);
  // Poste de l'utilisateur.
  s.addText("kubectl", { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.12, isTextBox: true, x: G.x, y: 3.35, w: 1.5, h: 0.75, margin: 0, fontSize: 17, bold: true, fontFace: MONO, align: "center", valign: "middle", fill: { color: C.accent2 }, color: C.text1, line: { width: 0, color: C.accent2 }, objectName: "kubectl" });
  fleche(s, { x: 2.15, y: 3.72, w: 0.55, couleur: C.text2, epaisseur: 2.5 });
  // Cluster.
  s.addShape(S.ROUNDED_RECTANGLE, { x: 2.8, y: 1.6, w: 9.93, h: 4.75, rectRadius: 0.12, fill: { color: C.background2 }, line: { color: C.accent5, width: 1, dashType: "dash" }, objectName: "cluster" });
  texte(s, "Cluster", { x: 3.0, y: 1.7, w: 3, h: 0.35, fontSize: 13, bold: true, color: C.text2 });
  // Plan de contrôle.
  s.addShape(S.ROUNDED_RECTANGLE, { x: 3.05, y: 2.15, w: 3.9, h: 3.95, rectRadius: 0.1, fill: { color: C.text1 }, line: { width: 0, color: C.text1 }, objectName: "plan-controle" });
  texte(s, "Plan de contrôle", { x: 3.25, y: 2.25, w: 3.5, h: 0.45, fontSize: 18, bold: true, color: C.accent2 });
  [["API Server", "la porte d'entrée"], ["etcd", "la mémoire de l'état désiré"], ["Scheduler", "choisit le nœud de chaque Pod"], ["Controllers", "comblent les écarts"]].forEach(([k, v], i) => {
    texte(s, [{ text: k, options: { bold: true, color: C.background1, breakLine: true } }, { text: v, options: { color: C.accent5 } }], { x: 3.25, y: 2.8 + i * 0.8, w: 3.5, h: 0.75, fontSize: 14 });
  });
  // Nœuds.
  [0, 1].forEach((n) => {
    const x = 7.2 + n * 2.8;
    s.addShape(S.ROUNDED_RECTANGLE, { x, y: 2.15, w: 2.55, h: 3.95, rectRadius: 0.1, fill: { color: C.background1 }, line: { width: 1, color: C.accent5 }, objectName: nomObjet("noeud-k8s") });
    texte(s, `Nœud ${n + 1}`, { x: x + 0.2, y: 2.25, w: 2.15, h: 0.45, fontSize: 18, bold: true, color: C.accent1 });
    texte(s, "kubelet : lance et surveille les Pods", { x: x + 0.2, y: 2.75, w: 2.15, h: 0.7, fontSize: 13, color: C.text2 });
    const pods = n === 0 ? 3 : 2;
    for (let p = 0; p < pods; p++) {
      s.addText("Pod", { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.08, isTextBox: true, x: x + 0.2, y: 3.6 + p * 0.78, w: 2.15, h: 0.62, margin: 0, fontSize: 14, bold: true, align: "center", valign: "middle", fill: { color: C.accent1 }, color: C.background1, line: { width: 0, color: C.accent1 }, objectName: nomObjet("pod") });
    }
  });
  texte(s, "Le plan de contrôle décide, les nœuds exécutent. Avec kind, tout tient dans un seul conteneur Docker sur votre poste.", { x: G.x, y: 6.4, w: 11.5, h: 0.45, fontSize: 14, color: C.text2, valign: "middle" });
  s.addNotes("Ne pas s'attarder : il suffit de savoir que kubectl parle à l'API Server, et que les Pods tournent sur des nœuds.\n\nPour la démo, kind crée un cluster complet dans un conteneur Docker.");
}

{
  const s = contenu("Les objets à retenir", SEC_K8S, 1);
  const objets = [
    { t: "Pod", c: "La plus petite unité : un ou plusieurs conteneurs qui vivent ensemble. Éphémère.", f: C.accent1 },
    { t: "Deployment", c: "Maintient N copies identiques d'un Pod et gère les mises à jour progressives.", f: C.accent1 },
    { t: "Service", c: "Une adresse stable devant des Pods qui changent, avec répartition du trafic.", f: C.accent1 },
    { t: "ConfigMap", c: "La configuration non sensible, injectée en variables d'environnement ou en fichiers.", f: C.text2 },
    { t: "Secret", c: "Les données sensibles (mots de passe, jetons), séparées de la configuration.", f: C.text2 },
    { t: "Namespace", c: "Un espace isolé dans le cluster : ici un par environnement, dev et prod.", f: C.text2 },
  ];
  const wc = (G.w - 2 * 0.3) / 3, hc = 2.3;
  objets.forEach((o, i) => {
    const x = G.x + (i % 3) * (wc + 0.3), y = 1.65 + Math.floor(i / 3) * (hc + 0.3);
    carte(s, { x, y, w: wc, h: hc });
    etiquette(s, { x: x + 0.22, y: y + 0.25, w: 1.9, h: 0.45, texteE: o.t, fond: o.f, taille: 16 });
    texte(s, o.c, { x: x + 0.22, y: y + 0.9, w: wc - 0.44, h: hc - 1.1, fontSize: 16, color: C.text1 });
  });
  s.addNotes("Les trois premiers (en teal) sont l'essentiel. Les trois autres apparaissent dans les fichiers du projet.\n\nIdée à faire passer : on ne crée presque jamais un Pod directement, on crée un Deployment qui s'en occupe.");
}

{
  const s = contenu("Deployment et Service : qui fait quoi ?", SEC_K8S, 1);
  s.addText("Utilisateur", { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.12, isTextBox: true, x: G.x, y: 3.25, w: 1.7, h: 0.8, margin: 0, fontSize: 16, bold: true, align: "center", valign: "middle", fill: { color: C.accent2 }, color: C.text1, line: { width: 0, color: C.accent2 }, objectName: "utilisateur" });
  fleche(s, { x: 2.38, y: 3.65, w: 0.6, couleur: C.text2, epaisseur: 2.5 });
  s.addShape(S.ROUNDED_RECTANGLE, { x: 3.05, y: 2.65, w: 2.3, h: 2.0, rectRadius: 0.12, fill: { color: C.text1 }, line: { width: 0, color: C.text1 }, objectName: "service" });
  texte(s, [{ text: "Service", options: { bold: true, fontSize: 18, color: C.accent2, breakLine: true } }, { text: "port 80", options: { fontFace: MONO, color: C.background1, breakLine: true } }, { text: "sélecteur :", options: { color: C.accent5, breakLine: true } }, { text: "app=compteur", options: { fontFace: MONO, color: C.background1 } }], { x: 3.25, y: 2.8, w: 2.0, h: 1.75, fontSize: 14 });
  // Deployment englobant.
  s.addShape(S.ROUNDED_RECTANGLE, { x: 6.2, y: 1.65, w: 3.4, h: 4.0, rectRadius: 0.12, fill: { color: C.background2 }, line: { width: 1, color: C.accent5, dashType: "dash" }, objectName: "deployment" });
  texte(s, [{ text: "Deployment ", options: { bold: true, color: C.text1 } }, { text: "replicas: 3", options: { fontFace: MONO, color: C.accent1 } }], { x: 6.4, y: 1.75, w: 3.1, h: 0.4, fontSize: 15 });
  for (let p = 0; p < 3; p++) {
    const y = 2.3 + p * 1.08;
    s.addText([{ text: "Pod", options: { bold: true, breakLine: true } }, { text: "app=compteur", options: { fontFace: MONO, fontSize: 12 } }], { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.08, isTextBox: true, x: 6.6, y, w: 2.6, h: 0.85, margin: 0, fontSize: 15, align: "center", valign: "middle", fill: { color: C.accent1 }, color: C.background1, line: { width: 0, color: C.accent1 }, objectName: nomObjet("pod") });
  }
  // Liens service vers pods.
  [2.72, 3.8, 4.88].forEach((yy) => s.addShape(S.LINE, { x: 5.35, y: Math.min(3.65, yy), w: 1.25, h: Math.abs(yy - 3.65), flipV: yy < 3.65, line: { color: C.accent1, width: 1.75, endArrowType: "triangle" }, objectName: nomObjet("lien") }));
  puces(s, [
    [{ text: "Le Deployment ", options: { bold: true } }, { text: "garantit le nombre de Pods et les remplace s'ils disparaissent" }],
    [{ text: "Le Service ", options: { bold: true } }, { text: "trouve les Pods par leurs labels, pas par leur nom" }],
    [{ text: "Les labels ", options: { bold: true } }, { text: "sont la colle entre les objets" }],
  ], { x: 10.0, y: 1.75, w: 2.73, h: 4.6, fontSize: 15 });
  texte(s, "Dans la démo, la ligne « Servi par » change à chaque rafraîchissement : c'est le Service qui répartit le trafic.", { x: G.x, y: 5.95, w: 9.0, h: 0.6, fontSize: 14, color: C.text2, valign: "middle" });
  s.addNotes("Les Pods ont des noms aléatoires et changent à chaque redémarrage : le Service les retrouve grâce aux labels. Ce mécanisme reviendra dans les templates Helm (helper compteur.selecteur).");
}

{
  const s = contenu("Un manifest Kubernetes", SEC_K8S, 1);
  code(s, {
    x: G.x, y: 1.6, w: 6.9, h: 5.05, langage: "yaml", taille: 13, titreBloc: "k8s/dev/deployment.yaml (extrait)",
    lignes: [
      "apiVersion: apps/v1",
      "kind: Deployment",
      "metadata:",
      "  name: compteur",
      "  namespace: compteur-dev",
      "spec:",
      "  replicas: 1",
      "  selector:",
      "    matchLabels:",
      "      app: compteur",
      "  template:",
      "    metadata:",
      "      labels:",
      "        app: compteur",
      "    spec:",
      "      containers:",
      "        - name: compteur",
      "          image: compteur:1.0.0",
    ],
  });
  const zones = [
    { k: "apiVersion, kind", v: "Quel type d'objet on décrit" },
    { k: "metadata", v: "Son nom, son namespace, ses labels" },
    { k: "spec", v: "L'état désiré : 1 réplica, l'image, la configuration" },
    { k: "template", v: "Le modèle des Pods que le Deployment va créer" },
  ];
  zones.forEach((z, i) => {
    const y = 1.65 + i * 1.25;
    pastille(s, { x: 7.85, y: y + 0.05, d: 0.5, texteP: i + 1 });
    texte(s, z.k, { x: 8.55, y, w: 4.2, h: 0.45, fontSize: 18, bold: true, fontFace: MONO, color: C.accent1 });
    texte(s, z.v, { x: 8.55, y: y + 0.47, w: 4.2, h: 0.7, fontSize: 15 });
  });
  s.addNotes("Tous les objets Kubernetes suivent cette structure en quatre parties. Le public n'a pas besoin de tout retenir : il faut savoir lire, pas écrire de mémoire.");
}

{
  const s = contenu("kubectl : parler au cluster", SEC_K8S, 1);
  const cmds = [
    { c: "kubectl apply -f k8s/dev/", d: "Envoyer l'état désiré : crée ou met à jour" },
    { c: "kubectl get pods -n compteur-dev", d: "Voir l'état réel des objets" },
    { c: "kubectl describe pod <nom>", d: "Comprendre un problème : les événements sont en bas" },
    { c: "kubectl logs <nom>", d: "Lire la sortie de l'application" },
    { c: "kubectl scale deployment compteur --replicas=3", d: "Changer le nombre de copies" },
    { c: "kubectl delete -f k8s/dev/", d: "Supprimer ce qui a été décrit dans les fichiers" },
  ];
  cmds.forEach((cm, i) => {
    const y = 1.65 + i * 0.83;
    s.addShape(S.ROUNDED_RECTANGLE, { x: G.x, y, w: G.w, h: 0.7, rectRadius: 0.1, fill: { color: i % 2 ? C.background1 : C.background2 }, line: { width: 0, color: C.background1 }, objectName: nomObjet("ligne") });
    texte(s, cm.c, { x: G.x + 0.25, y, w: 6.9, h: 0.7, fontSize: 16, bold: true, fontFace: MONO, color: C.accent1, valign: "middle" });
    texte(s, cm.d, { x: 7.9, y, w: 4.7, h: 0.7, fontSize: 15, color: C.text1, valign: "middle" });
  });
  s.addNotes("describe est l'outil de diagnostic numéro un : lire la section Events en bas de la sortie. C'est ainsi qu'on a trouvé le problème de USER non numérique pendant la préparation.");
}

demo({
  section: SEC_K8S, numero: 2, titre: "Déployer sur Kubernetes avec des YAML", tag: "etape-2-kubernetes",
  commandes: [
    "kind create cluster --config k8s/kind-config.yaml",
    "kind load docker-image compteur:1.0.0 --name webinaire",
    "",
    "kubectl apply -f k8s/dev/",
    "kubectl get all -n compteur-dev",
    "# http://localhost:8080",
    "",
    "kubectl delete pod -n compteur-dev -l app=compteur",
    "kubectl get pods -n compteur-dev",
    "",
    "kubectl scale deployment compteur -n compteur-dev --replicas=3",
    "",
    "kubectl apply -f k8s/prod/",
    "diff -r k8s/dev k8s/prod",
  ],
  aMontrer: ["Un Pod supprimé est recréé aussitôt", "Avec 3 réplicas, « Servi par » change", "La prod (port 8081) est une copie de dev", "Le diff : la duplication saute aux yeux"],
  notes: "Démo étape 2, environ 10 minutes. Les commandes sont dans k8s/README.md.\n\nPréparer le cluster avant le webinaire si le réseau est lent (images préchargées).",
});

{
  const s = contenu("La douleur des YAML", SEC_K8S, 1);
  const arbo = (x, nom, couleur) => {
    code(s, { x, y: 1.65, w: 2.85, h: 2.6, langage: "shell", taille: 14, titreBloc: nom, lignes: ["00-namespace.yaml", "configmap.yaml", "deployment.yaml", "service.yaml"] });
  };
  arbo(G.x, "k8s/dev/");
  arbo(3.75, "k8s/prod/");
  texte(s, "4", { x: G.x, y: 4.45, w: 1.2, h: 1.05, fontSize: 60, bold: true, color: C.accent3, valign: "middle" });
  texte(s, "fichiers copiés pour créer la prod", { x: 1.85, y: 4.45, w: 4.75, h: 1.05, fontSize: 17, color: C.text1, valign: "middle" });
  texte(s, "9", { x: G.x, y: 5.5, w: 1.2, h: 1.05, fontSize: 60, bold: true, color: C.accent3, valign: "middle" });
  texte(s, "lignes réellement différentes, dont 4 pour le seul nom du namespace", { x: 1.85, y: 5.5, w: 4.75, h: 1.05, fontSize: 17, color: C.text1, valign: "middle" });
  const pbs = [
    { t: "Duplication", c: "Une correction doit être reportée à la main dans chaque copie." },
    { t: "Aucune version", c: "Qu'est-ce qui tourne en prod, et depuis quand ?" },
    { t: "Retour arrière partiel", c: "rollout undo revient sur le Deployment, pas sur la ConfigMap." },
    { t: "Désinstallation manuelle", c: "Il faut savoir quelles ressources supprimer." },
  ];
  pbs.forEach((p, i) => {
    const y = 1.65 + i * 1.25;
    pastille(s, { x: 7.0, y: y + 0.1, d: 0.55, texteP: "!", fond: C.accent3, taille: 20 });
    texte(s, p.t, { x: 7.75, y, w: 5.0, h: 0.45, fontSize: 18, bold: true });
    texte(s, p.c, { x: 7.75, y: y + 0.45, w: 5.0, h: 0.7, fontSize: 15, color: C.text2 });
  });
  s.addNotes("Chiffres mesurés sur le dépôt du projet avec diff -r k8s/dev k8s/prod.\n\nTransition : imaginez la même chose avec 3 environnements et 10 applications. C'est exactement ce que Helm résout.");
}

// ===========================================================================
// 03 HELM
// ===========================================================================

const SEC_HELM = "03 Helm";
pres.addSection({ title: SEC_HELM });

section({
  titreSection: SEC_HELM, numero: "03", titre: "Helm",
  sousTitre: "Un chart paramétrable, des releases versionnées, un retour arrière en une commande\n35 minutes  |  Démo : étape 3",
  notes: "Le cœur du webinaire. Prendre le temps sur l'anatomie du chart et le cycle de vie d'une release.",
});

{
  const s = contenu("Le gestionnaire de paquets de Kubernetes", SEC_HELM, 2);
  const rows = [
    ["Écosystème", "Outil", "Un paquet", "Installer"],
    ["Debian, Ubuntu", "apt", "un paquet .deb", "apt install nginx"],
    ["Node.js", "npm", "un module", "npm install express"],
    ["Python", "pip", "une distribution", "pip install flask"],
    ["Kubernetes", "helm", "un chart", "helm install compteur ./charts/compteur"],
  ];
  const tab = rows.map((r, i) => r.map((cell, j) => ({
    text: cell,
    options: {
      bold: i === 0 || i === 4, fontSize: i === 0 ? 14 : 16, fontFace: j === 3 && i > 0 ? MONO : undefined,
      color: i === 0 ? C.background1 : i === 4 ? C.background1 : C.text1,
      fill: { color: i === 0 ? C.text1 : i === 4 ? C.accent1 : i % 2 ? C.background2 : C.background1 },
      valign: "middle", margin: [0.04, 0.15, 0.04, 0.15],
    },
  })));
  s.addTable(tab, { x: G.x, y: 1.7, w: G.w, colW: [2.4, 1.5, 2.6, 5.63], rowH: 0.62, border: { type: "none" }, objectName: "tableau-analogie" });
  carte(s, { x: G.x, y: 5.15, w: G.w, h: 1.4, fond: C.background2 });
  texte(s, [
    { text: "Un chart ", options: { bold: true, color: C.accent1 } },
    { text: "regroupe tous les manifests d'une application, avec des valeurs par défaut que chacun peut adapter sans toucher aux fichiers.", options: { color: C.text1 } },
  ], { x: G.x + 0.3, y: 5.15, w: G.w - 0.6, h: 1.4, fontSize: 19, valign: "middle" });
  s.addNotes("L'analogie avec apt ou npm est la porte d'entrée la plus simple.\n\nHelm 4 est la version actuelle. Les commandes vues aujourd'hui sont les mêmes qu'en Helm 3, sauf --atomic renommé --rollback-on-failure.");
}

{
  const s = contenu("Les 4 concepts de Helm", SEC_HELM, 2);
  const cps = [
    { t: "Chart", c: "Le paquet : des templates de manifests et leurs valeurs par défaut.", ex: "charts/compteur/" },
    { t: "Values", c: "Les paramètres qui personnalisent le chart pour un usage donné.", ex: "couleur: vert" },
    { t: "Release", c: "Une installation d'un chart dans un cluster, avec un nom et un historique.", ex: "compteur dans compteur-dev" },
    { t: "Repository", c: "Le dépôt où l'on publie et récupère des charts (HTTP ou registre OCI).", ex: "Artifact Hub, registre OCI" },
  ];
  const wc = (G.w - 0.3) / 2, hc = 2.3;
  cps.forEach((c, i) => {
    const x = G.x + (i % 2) * (wc + 0.3), y = 1.65 + Math.floor(i / 2) * (hc + 0.3);
    carte(s, { x, y, w: wc, h: hc });
    pastille(s, { x: x + 0.25, y: y + 0.25, d: 0.65, texteP: i + 1, taille: 20, fond: i === 2 ? C.accent2 : C.accent1, couleur: i === 2 ? C.text1 : C.background1 });
    texte(s, c.t, { x: x + 1.1, y: y + 0.25, w: wc - 1.35, h: 0.65, fontSize: 24, bold: true, valign: "middle" });
    texte(s, c.c, { x: x + 0.25, y: y + 1.05, w: wc - 0.5, h: 0.75, fontSize: 16 });
    texte(s, c.ex, { x: x + 0.25, y: y + 1.75, w: wc - 0.5, h: 0.38, fontSize: 14, fontFace: MONO, color: C.accent1 });
  });
  s.addNotes("La distinction chart / release est celle qui pose le plus de questions : un même chart peut donner plusieurs releases (dev et prod), comme une classe donne plusieurs objets.");
}

{
  const s = contenu("Anatomie d'un chart", SEC_HELM, 2);
  code(s, {
    x: G.x, y: 1.6, w: 5.6, h: 5.05, langage: "shell", taille: 15, titreBloc: "charts/compteur/",
    lignes: ["Chart.yaml", "values.yaml", "values.schema.json", "templates/", "  _helpers.tpl", "  configmap.yaml", "  deployment.yaml", "  service.yaml", "  NOTES.txt"],
  });
  const fichiers = [
    { k: "Chart.yaml", v: "Carte d'identité : nom, version du chart, version de l'application" },
    { k: "values.yaml", v: "Les valeurs par défaut, documentées" },
    { k: "values.schema.json", v: "Les valeurs autorisées, vérifiées avant tout déploiement" },
    { k: "templates/", v: "Les manifests de l'étape 2, avec des {{ }} à la place des valeurs" },
    { k: "_helpers.tpl", v: "Des fonctions réutilisables : nom, labels, tag" },
    { k: "NOTES.txt", v: "Le message affiché après chaque installation" },
  ];
  fichiers.forEach((f, i) => {
    const y = 1.65 + i * 0.84;
    texte(s, f.k, { x: 6.65, y, w: 6.1, h: 0.38, fontSize: 16, bold: true, fontFace: MONO, color: C.accent1 });
    texte(s, f.v, { x: 6.65, y: y + 0.37, w: 6.1, h: 0.42, fontSize: 15 });
  });
  s.addNotes("helm create génère un squelette similaire. Ici le chart a été écrit à la main pour rester lisible.\n\nDeux versions dans Chart.yaml : version (le paquet) et appVersion (l'application). À distinguer.");
}

{
  const s = contenu("Le templating : avant et après", SEC_HELM, 2);
  code(s, {
    x: G.x, y: 1.6, w: 4.55, h: 3.7, langage: "yaml", taille: 13, titreBloc: "Étape 2 : k8s/dev/configmap.yaml",
    lignes: ["apiVersion: v1", "kind: ConfigMap", "metadata:", "  name: compteur-config", "  namespace: compteur-dev", "data:", "  APP_ENVIRONNEMENT: \"dev\"", "  APP_VERSION: \"1.0.0\"", "  APP_COULEUR: \"vert\""],
  });
  fleche(s, { x: 5.22, y: 3.45, w: 0.5, couleur: C.accent1, epaisseur: 3 });
  code(s, {
    x: 5.83, y: 1.6, w: 6.9, h: 3.7, langage: "yaml", taille: 13, titreBloc: "Étape 3 : templates/configmap.yaml",
    lignes: ["apiVersion: v1", "kind: ConfigMap", "metadata:", "  name: {{ include \"compteur.nom\" . }}-config", "", "data:", "  APP_ENVIRONNEMENT: {{ .Values.environnement | quote }}", "  APP_VERSION: {{ include \"compteur.tag\" . | quote }}", "  APP_COULEUR: {{ .Values.couleur | quote }}"],
  });
  const objs = [
    { k: ".Values", v: "values.yaml, -f et --set" },
    { k: ".Release", v: "la release : nom, namespace" },
    { k: ".Chart", v: "le contenu de Chart.yaml" },
  ];
  const wc = (G.w - 0.6) / 3;
  objs.forEach((o, i) => {
    const x = G.x + i * (wc + 0.3);
    carte(s, { x, y: 5.55, w: wc, h: 1.0 });
    texte(s, [{ text: o.k + "  ", options: { bold: true, fontFace: MONO, color: C.accent1 } }, { text: o.v, options: { color: C.text1 } }], { x: x + 0.25, y: 5.55, w: wc - 0.5, h: 1.0, fontSize: 15, valign: "middle" });
  });
  s.addNotes("Le moteur de templates de Go remplace chaque {{ }} par une valeur. Le namespace disparaît du fichier : il est donné à l'installation avec -n.\n\nquote ajoute des guillemets, include appelle une fonction de _helpers.tpl.");
}

{
  const s = contenu("Les valeurs et leurs surcharges", SEC_HELM, 2);
  const couches = [
    { t: "--set couleur=orange", d: "en ligne de commande", f: C.accent2, c: C.text1, w: 5.0 },
    { t: "-f charts/environnements/dev.yaml", d: "fichier de l'environnement", f: C.accent1, c: C.background1, w: 6.0 },
    { t: "charts/compteur/values.yaml", d: "valeurs par défaut du chart", f: C.text1, c: C.background1, w: 7.0 },
  ];
  couches.forEach((k, i) => {
    const y = 1.75 + i * 1.15;
    const x = G.x + (7.0 - k.w) / 2;
    s.addText([{ text: k.t, options: { bold: true, fontFace: MONO, breakLine: true } }, { text: k.d, options: { fontSize: 13 } }], { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.1, isTextBox: true, x, y, w: k.w, h: 0.95, margin: 0, fontSize: 16, align: "center", valign: "middle", fill: { color: k.f }, color: k.c, line: { width: 0, color: k.f }, objectName: nomObjet("couche") });
  });
  s.addShape(S.LINE, { x: 7.85, y: 1.75, w: 0, h: 3.25, line: { color: C.text2, width: 2.5, beginArrowType: "triangle" }, objectName: "priorite" });
  texte(s, "priorité croissante", { x: 8.0, y: 3.15, w: 2.0, h: 0.4, fontSize: 13, italic: true, color: C.text2 });
  code(s, {
    x: 10.0, y: 1.75, w: 2.73, h: 3.25, langage: "yaml", taille: 14, titreBloc: "Résultat",
    lignes: ["environnement: dev", "couleur: orange", "replicas: 1"],
  });
  carte(s, { x: G.x, y: 5.3, w: G.w, h: 1.25, fond: C.background2 });
  texte(s, [
    { text: "Chaque environnement n'écrit que ses différences. ", options: { bold: true } },
    { text: "dev.yaml tient en 5 lignes utiles, contre 4 fichiers copiés à l'étape 2.", options: { color: C.text2 } },
  ], { x: G.x + 0.3, y: 5.3, w: G.w - 0.6, h: 1.25, fontSize: 18, valign: "middle" });
  s.addNotes("La dernière valeur fournie gagne. --set est pratique en démo, mais en vrai on préfère des fichiers versionnés dans Git.\n\nhelm get values compteur -n compteur-dev montre les valeurs réellement appliquées.");
}

{
  const s = contenu("Valider les valeurs avec un schéma", SEC_HELM, 2);
  code(s, {
    x: G.x, y: 1.6, w: 6.3, h: 3.6, langage: "json", taille: 14, titreBloc: "values.schema.json (extrait)",
    lignes: ["\"couleur\": {", "  \"type\": \"string\",", "  \"enum\": [\"bleu\", \"vert\", \"orange\",", "           \"rouge\", \"violet\"]", "},", "\"replicas\": {", "  \"type\": \"integer\",", "  \"minimum\": 0, \"maximum\": 10", "}"],
  });
  code(s, {
    x: 7.2, y: 1.6, w: 5.53, h: 3.6, langage: "shell", taille: 13, titreBloc: "Terminal",
    lignes: ["helm upgrade compteur charts/compteur \\", "  -n compteur-dev --set couleur=noir", "", "# Refusé avant tout envoi au cluster :", "compteur:", "- at '/couleur': value must be one of", "  'bleu', 'vert', 'orange', 'rouge',", "  'violet'"],
  });
  const pts = [
    "Les erreurs sont détectées avant d'atteindre le cluster",
    "Le schéma documente les valeurs acceptées",
    "Helm le vérifie à chaque install, upgrade, template et lint",
  ];
  pts.forEach((p, i) => {
    const x = G.x + i * ((G.w - 0.6) / 3 + 0.3), w = (G.w - 0.6) / 3;
    carte(s, { x, y: 5.45, w, h: 1.1 });
    pastille(s, { x: x + 0.22, y: 5.72, d: 0.55, texteP: "✓", fond: C.accent4, taille: 16 });
    texte(s, p, { x: x + 0.95, y: 5.45, w: w - 1.15, h: 1.1, fontSize: 15, valign: "middle" });
  });
  s.addNotes("Sans schéma, une couleur invalide ne serait découverte qu'au démarrage du Pod (CrashLoopBackOff). Avec le schéma, l'erreur arrive en une seconde, dans le terminal.");
}

{
  const s = contenu("Le cycle de vie d'une release", SEC_HELM, 2);
  const revs = [
    { r: "1", t: "install", d: "vert  |  1.0.0", f: C.accent4, cmd: "helm install" },
    { r: "2", t: "upgrade", d: "orange  |  1.1.0", f: C.accent2, cmd: "helm upgrade" },
    { r: "3", t: "upgrade échoué", d: "image 9.9.9 absente", f: C.accent3, cmd: "helm upgrade" },
    { r: "4", t: "rollback vers 1", d: "vert  |  1.0.0", f: C.accent4, cmd: "helm rollback" },
  ];
  const w = 2.6, gap = (G.w - 4 * w) / 3;
  s.addShape(S.LINE, { x: G.x + w / 2, y: 2.35, w: G.w - w, h: 0, line: { color: C.accent5, width: 3 }, objectName: "frise" });
  revs.forEach((v, i) => {
    const x = G.x + i * (w + gap);
    pastille(s, { x: x + w / 2 - 0.45, y: 1.9, d: 0.9, texteP: v.r, fond: v.f, couleur: v.f === C.accent2 ? C.text1 : C.background1, taille: 26 });
    texte(s, "révision", { x, y: 2.85, w, h: 0.3, fontSize: 12, color: C.text2, align: "center" });
    carte(s, { x, y: 3.25, w, h: 1.75 });
    texte(s, v.t, { x: x + 0.2, y: 3.4, w: w - 0.4, h: 0.45, fontSize: 18, bold: true, align: "center" });
    texte(s, v.d, { x: x + 0.2, y: 3.85, w: w - 0.4, h: 0.4, fontSize: 15, color: C.text2, align: "center" });
    texte(s, v.cmd, { x: x + 0.15, y: 4.35, w: w - 0.3, h: 0.45, fontSize: 13, fontFace: MONO, color: C.accent1, align: "center" });
  });
  carte(s, { x: G.x, y: 5.3, w: G.w, h: 1.25, fond: C.text1 });
  texte(s, [
    { text: "Un rollback crée une nouvelle révision : ", options: { color: C.background1 } },
    { text: "l'historique n'est jamais réécrit. ", options: { color: C.accent2, bold: true } },
    { text: "helm history le montre en entier.", options: { color: C.background1 } },
  ], { x: G.x + 0.3, y: 5.3, w: G.w - 0.6, h: 1.25, fontSize: 18, valign: "middle" });
  s.addNotes("Exactement le scénario de la démo. Helm restaure toutes les ressources de la révision choisie, ConfigMap comprise : c'est ce qui manquait à kubectl rollout undo.\n\nhelm uninstall supprime la release et tout ce qu'elle a créé.");
}

{
  const s = contenu("Des mises à jour sans risque", SEC_HELM, 2);
  const items = [
    { k: "--wait", v: "Helm attend que les Pods soient prêts avant de déclarer la mise à jour réussie. Sans lui, il rend la main tout de suite." },
    { k: "--rollback-on-failure", v: "En cas d'échec, Helm revient seul à la dernière révision réussie. Nouveau nom, dans Helm 4, de --atomic." },
    { k: "Mise à jour progressive", v: "Kubernetes garde l'ancien Pod tant que le nouveau n'est pas prêt : pendant l'échec de la révision 3, la page répondait toujours." },
    { k: "checksum/config", v: "Une empreinte de la ConfigMap dans le Deployment : changer la configuration redémarre les Pods automatiquement." },
  ];
  const wc = (G.w - 0.3) / 2, hc = 2.3;
  items.forEach((it, i) => {
    const x = G.x + (i % 2) * (wc + 0.3), y = 1.65 + Math.floor(i / 2) * (hc + 0.3);
    carte(s, { x, y, w: wc, h: hc });
    texte(s, it.k, { x: x + 0.25, y: y + 0.22, w: wc - 0.5, h: 0.5, fontSize: 19, bold: true, color: C.accent1, fontFace: i < 2 || i === 3 ? MONO : undefined });
    texte(s, it.v, { x: x + 0.25, y: y + 0.8, w: wc - 0.5, h: hc - 1.0, fontSize: 16 });
  });
  s.addNotes("Toutes ces options ont été vérifiées pendant la préparation sur Helm 4.3.\n\nLe point « la page répondait toujours » est un argument fort pour le public : la mise à jour ratée n'a pas provoqué de coupure.");
}

{
  const s = contenu("Vérifier avant de déployer", SEC_HELM, 2);
  const outils = [
    { c: "helm lint charts/compteur", d: "Contrôle la structure du chart et le schéma des valeurs" },
    { c: "helm template compteur charts/compteur -f dev.yaml", d: "Affiche les manifests générés, sans rien envoyer au cluster" },
    { c: "helm install ... --dry-run", d: "Simule l'installation, validation du cluster comprise" },
    { c: "helm get values compteur -n compteur-dev", d: "Montre les valeurs réellement appliquées à une release" },
    { c: "helm get manifest compteur -n compteur-dev", d: "Montre les manifests réellement déployés" },
  ];
  outils.forEach((o, i) => {
    const y = 1.65 + i * 1.0;
    s.addShape(S.ROUNDED_RECTANGLE, { x: G.x, y, w: G.w, h: 0.85, rectRadius: 0.1, fill: { color: i % 2 ? C.background1 : C.background2 }, line: { width: 0, color: C.background1 }, objectName: nomObjet("ligne") });
    texte(s, o.c, { x: G.x + 0.25, y, w: 6.9, h: 0.85, fontSize: 16, bold: true, fontFace: MONO, color: C.accent1, valign: "middle" });
    texte(s, o.d, { x: 7.85, y, w: 4.75, h: 0.85, fontSize: 15, valign: "middle" });
  });
  s.addNotes("Réflexe à transmettre : helm template avant tout upgrade important. On voit exactement ce qui sera envoyé.");
}

{
  const s = contenu("Réutiliser des charts existants", SEC_HELM, 2);
  const etapes = [
    { c: "helm repo add\n<nom> <url>", d: "Déclarer un dépôt de charts" },
    { c: "helm search repo\n<mot>", d: "Chercher un chart" },
    { c: "helm show values\n<dépôt>/<chart>", d: "Lire les valeurs avant tout" },
    { c: "helm install ...\n--version 1.2.3", d: "Installer une version figée" },
  ];
  const w = 2.85, gap = (G.w - 4 * w) / 3;
  etapes.forEach((e, i) => {
    const x = G.x + i * (w + gap);
    pastille(s, { x, y: 1.7, d: 0.6, texteP: i + 1, taille: 20 });
    carte(s, { x, y: 2.45, w, h: 1.85 });
    texte(s, e.c, { x: x + 0.2, y: 2.6, w: w - 0.4, h: 0.85, fontSize: 14, bold: true, fontFace: MONO, color: C.accent1 });
    texte(s, e.d, { x: x + 0.2, y: 3.5, w: w - 0.4, h: 0.65, fontSize: 15 });
    if (i < 3) fleche(s, { x: x + w + 0.05, y: 3.37, w: gap - 0.1, couleur: C.accent1, epaisseur: 2 });
  });
  const pts = [
    [{ text: "Artifact Hub ", options: { bold: true } }, { text: "référence les charts publics et leurs dépôts" }],
    [{ text: "Les registres OCI ", options: { bold: true } }, { text: "stockent aussi des charts : helm install mon-app oci://registre/chemin/chart" }],
    [{ text: "Toujours figer la version ", options: { bold: true } }, { text: "et lire values.yaml : chaque chart a ses propres conventions" }],
  ];
  puces(s, pts, { x: G.x, y: 4.65, w: G.w, h: 1.95, fontSize: 17 });
  s.addNotes("Les clés de valeurs de notre chart sont en français. Les charts publics suivent des conventions anglaises (replicaCount, image.repository) : toujours lire le values.yaml avant d'installer.\n\nDans le projet, le chart PostgreSQL est volontairement maison, sur l'image officielle postgres, pour ne dépendre d'aucun éditeur tiers.");
}

demo({
  section: SEC_HELM, numero: 3, titre: "Transformer les YAML en chart Helm", tag: "etape-3-helm",
  commandes: [
    "kubectl delete -f k8s/prod/ -f k8s/dev/",
    "helm template compteur charts/compteur \\",
    "  -f charts/environnements/dev.yaml",
    "",
    "helm install compteur charts/compteur -n compteur-dev \\",
    "  --create-namespace -f charts/environnements/dev.yaml --wait",
    "",
    "helm upgrade compteur charts/compteur -n compteur-dev \\",
    "  -f charts/environnements/dev.yaml \\",
    "  --set couleur=orange --set image.tag=1.1.0 --wait",
    "",
    "helm history compteur -n compteur-dev",
    "helm rollback compteur 1 -n compteur-dev --wait",
  ],
  aMontrer: ["helm template : on retrouve les YAML de l'étape 2", "--set couleur=noir est refusé par le schéma", "L'upgrade rend la page orange, version 1.1.0", "Un upgrade raté, puis le rollback"],
  notes: "Démo étape 3, environ 20 minutes. Les commandes complètes sont dans charts/README.md.\n\nPréparer avant : docker tag compteur:1.0.0 compteur:1.1.0 puis kind load docker-image compteur:1.1.0 --name webinaire.\n\nPour l'upgrade raté : --set image.tag=9.9.9 --wait --timeout 40s.",
});

{
  const s = contenu("5 charts × 3 environnements = ?", SEC_HELM, 2);
  const charts = ["postgresql", "api", "web", "ingress", "supervision"];
  const envs = ["dev", "recette", "prod"];
  const wc = 3.1, gap = 0.2;
  envs.forEach((e, j) => {
    const x = G.x + j * (wc + gap);
    texte(s, e, { x, y: 1.5, w: wc, h: 0.4, fontSize: 17, bold: true, color: C.accent1, align: "center" });
    charts.forEach((c, i) => {
      s.addText([
        { text: "helm upgrade --install", options: { color: C.text2, fontSize: 12, breakLine: true } },
        { text: `${c} -n ${e}`, options: { bold: true, color: C.text1, fontSize: 13 } },
      ], { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.06, isTextBox: true, x, y: 1.95 + i * 0.64, w: wc, h: 0.56, margin: 0, fontFace: MONO, align: "center", valign: "middle", fill: { color: C.background2 }, line: { width: 0, color: C.background2 }, objectName: nomObjet("commande") });
    });
  });
  texte(s, "15", { x: 10.7, y: 2.2, w: 2.03, h: 1.2, fontSize: 72, bold: true, color: C.accent3, align: "center", valign: "middle" });
  texte(s, "commandes à lancer à la main", { x: 10.7, y: 3.4, w: 2.03, h: 0.75, fontSize: 15, color: C.text2, align: "center" });
  const pbs = [
    "Dans quel ordre ? La base avant l'application",
    "Avec quelles options ? Namespace, fichiers, attente, version",
    "Qu'est-ce qui va changer ? Impossible à voir avant",
  ];
  pbs.forEach((p, i) => {
    const x = G.x + i * ((G.w - 0.6) / 3 + 0.3), w = (G.w - 0.6) / 3;
    carte(s, { x, y: 5.3, w, h: 1.3 });
    pastille(s, { x: x + 0.22, y: 5.7, d: 0.5, texteP: "!", fond: C.accent3, taille: 18 });
    texte(s, p, { x: x + 0.9, y: 5.3, w: w - 1.1, h: 1.3, fontSize: 16, valign: "middle" });
  });
  s.addNotes("Transition vers Helmfile. Notre projet en a déjà 2 × 2 : postgresql et compteur, en dev et en prod.\n\nLes noms de charts ici sont un exemple de plateforme type.");
}

// ===========================================================================
// 04 HELMFILE
// ===========================================================================

const SEC_HF = "04 Helmfile";
pres.addSection({ title: SEC_HF });

section({
  titreSection: SEC_HF, numero: "04", titre: "Helmfile",
  sousTitre: "L'état désiré de toute la plateforme, pour chaque environnement, dans un fichier\n30 minutes  |  Démo : étape 4",
  notes: "Helmfile applique à Helm le principe déclaratif de Kubernetes : on décrit le résultat, l'outil calcule les actions.",
});

{
  const s = contenu("Un fichier pour toute la plateforme", SEC_HF, 3);
  s.addText([{ text: "helmfile.yaml", options: { bold: true, fontFace: MONO, breakLine: true } }, { text: "versionné dans Git", options: { fontSize: 13 } }], { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.12, isTextBox: true, x: G.x, y: 3.0, w: 2.9, h: 1.3, margin: 0, fontSize: 18, align: "center", valign: "middle", fill: { color: C.accent2 }, color: C.text1, line: { width: 0, color: C.accent2 }, objectName: "fichier-helmfile" });
  const envs = [{ e: "-e dev", y: 1.65 }, { e: "-e prod", y: 4.05 }];
  envs.forEach((env) => {
    s.addShape(S.LINE, { x: 3.55, y: Math.min(3.65, env.y + 1.0), w: 0.9, h: Math.abs(env.y + 1.0 - 3.65), flipV: env.y + 1.0 < 3.65, line: { color: C.text2, width: 2, endArrowType: "triangle" }, objectName: nomObjet("lien") });
    s.addShape(S.ROUNDED_RECTANGLE, { x: 4.5, y: env.y, w: 4.6, h: 2.0, rectRadius: 0.12, fill: { color: C.background2 }, line: { width: 0, color: C.background2 }, objectName: nomObjet("env") });
    texte(s, env.e, { x: 4.7, y: env.y + 0.15, w: 4.2, h: 0.4, fontSize: 16, bold: true, fontFace: MONO, color: C.accent1 });
    ["postgresql", "compteur"].forEach((r, i) => {
      s.addText(r, { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.08, isTextBox: true, x: 4.7 + i * 2.15, y: env.y + 0.75, w: 2.0, h: 0.95, margin: 0, fontSize: 15, bold: true, align: "center", valign: "middle", fill: { color: i === 0 ? C.text1 : C.accent1 }, color: C.background1, line: { width: 0, color: C.background1 }, objectName: nomObjet("release") });
    });
  });
  puces(s, [
    [{ text: "Releases : ", options: { bold: true } }, { text: "quels charts, dans quel namespace, avec quelles valeurs" }],
    [{ text: "Environnements : ", options: { bold: true } }, { text: "un même fichier, des valeurs différentes" }],
    [{ text: "Dépendances : ", options: { bold: true } }, { text: "l'ordre de déploiement est déclaré" }],
    [{ text: "Une commande : ", options: { bold: true } }, { text: "helmfile -e dev apply" }],
  ], { x: 9.5, y: 1.75, w: 3.23, h: 4.8, fontSize: 16 });
  s.addNotes("Helmfile ne remplace pas Helm : il l'appelle. Chaque release reste une release Helm normale, visible avec helm list.");
}

{
  const s = contenu("Anatomie d'un helmfile", SEC_HF, 3);
  code(s, {
    x: G.x, y: 1.6, w: 7.6, h: 5.05, langage: "yaml", taille: 13, titreBloc: "helmfile/helmfile.yaml.gotmpl (extrait)",
    lignes: [
      "environments:",
      "  dev:",
      "    values: [environnements/dev.yaml]",
      "  prod:",
      "    values: [environnements/prod.yaml]",
      "---",
      "helmDefaults:",
      "  wait: true",
      "  createNamespace: true",
      "",
      "releases:",
      "  - name: postgresql",
      "    namespace: compteur-{{ .Environment.Name }}",
      "    chart: ../charts/postgresql",
      "    values: [valeurs/postgresql.yaml.gotmpl]",
      "  - name: compteur",
      "    namespace: compteur-{{ .Environment.Name }}",
      "    chart: ../charts/compteur",
      "    needs: [compteur-{{ .Environment.Name }}/postgresql]",
    ],
  });
  const zones = [
    { k: "environments", v: "Les environnements et leurs valeurs propres" },
    { k: "---", v: "Séparateur obligatoire : les valeurs d'environnement sont chargées avant la suite" },
    { k: "helmDefaults", v: "Les options communes à toutes les releases" },
    { k: "releases", v: "Ce qu'on installe, où, avec quoi, et dans quel ordre" },
  ];
  zones.forEach((z, i) => {
    const y = 1.65 + i * 1.25;
    pastille(s, { x: 8.55, y: y + 0.05, d: 0.5, texteP: i + 1 });
    texte(s, z.k, { x: 9.2, y, w: 3.55, h: 0.45, fontSize: 18, bold: true, fontFace: MONO, color: C.accent1 });
    texte(s, z.v, { x: 9.2, y: y + 0.45, w: 3.55, h: 0.75, fontSize: 15 });
  });
  s.addNotes("L'extension .gotmpl indique que le fichier contient des templates ({{ .Environment.Name }}). C'est la convention de Helmfile 1.x.\n\nLe vrai fichier du projet est commenté ligne par ligne.");
}

{
  const s = contenu("Les valeurs, couche par couche", SEC_HF, 3);
  const couches = [
    { f: "charts/compteur/values.yaml", r: "Défauts du chart", c: C.text1 },
    { f: "charts/environnements/dev.yaml", r: "Différences de l'environnement (étape 3, réutilisé)", c: C.accent1 },
    { f: "helmfile/valeurs/compteur.yaml", r: "Connexion à la base, commune à tous les environnements", c: C.accent2 },
  ];
  couches.forEach((k, i) => {
    const y = 1.7 + i * 1.12;
    s.addText(k.f, { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.1, isTextBox: true, x: G.x, y, w: 5.6, h: 0.9, margin: 0, fontSize: 15, bold: true, fontFace: MONO, align: "center", valign: "middle", fill: { color: k.c }, color: k.c === C.accent2 ? C.text1 : C.background1, line: { width: 0, color: k.c }, objectName: nomObjet("couche") });
    texte(s, k.r, { x: 6.45, y, w: 6.3, h: 0.9, fontSize: 16, valign: "middle" });
  });
  texte(s, "Release compteur : la dernière couche gagne", { x: G.x, y: 1.3, w: 8, h: 0.35, fontSize: 13, color: C.text2, italic: true });
  carte(s, { x: G.x, y: 5.15, w: G.w, h: 1.4, fond: C.background2 });
  texte(s, [
    { text: "Deux sortes de valeurs : ", options: { bold: true } },
    { text: "celles des charts (passées à Helm) et celles des environnements Helmfile, utilisables dans les templates sous la forme ", options: {} },
    { text: "{{ .Values.postgresql.stockage }}", options: { fontFace: MONO, color: C.accent1 } },
    { text: " (1Gi en dev, 2Gi en prod).", options: {} },
  ], { x: G.x + 0.3, y: 5.15, w: G.w - 0.6, h: 1.4, fontSize: 17, valign: "middle" });
  s.addNotes("Point qui embrouille souvent : les valeurs d'environnement Helmfile ne sont pas envoyées aux charts. Elles servent à générer les fichiers de valeurs (.gotmpl).");
}

{
  const s = contenu("Ordonner avec needs", SEC_HF, 3);
  const ligne = (y, titre, a, b, couleurFleche) => {
    texte(s, titre, { x: G.x, y, w: 5, h: 0.4, fontSize: 18, bold: true, color: C.accent1, fontFace: MONO });
    s.addText(a, { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.1, isTextBox: true, x: G.x, y: y + 0.55, w: 3.0, h: 0.95, margin: 0, fontSize: 17, bold: true, align: "center", valign: "middle", fill: { color: C.text1 }, color: C.background1, line: { width: 0, color: C.text1 }, objectName: nomObjet("rel") });
    fleche(s, { x: 3.7, y: y + 1.02, w: 1.5, couleur: couleurFleche, epaisseur: 3 });
    s.addText(b, { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.1, isTextBox: true, x: 5.3, y: y + 0.55, w: 3.0, h: 0.95, margin: 0, fontSize: 17, bold: true, align: "center", valign: "middle", fill: { color: C.accent1 }, color: C.background1, line: { width: 0, color: C.accent1 }, objectName: nomObjet("rel") });
  };
  ligne(1.6, "helmfile apply", "1. postgresql", "2. compteur", C.accent4);
  ligne(3.75, "helmfile destroy", "1. compteur", "2. postgresql", C.accent3);
  code(s, { x: 8.85, y: 1.7, w: 3.88, h: 2.0, langage: "yaml", taille: 14, lignes: ["- name: compteur", "  needs:", "    - compteur-dev/postgresql"] });
  texte(s, "Format : namespace/release", { x: 8.85, y: 3.8, w: 3.88, h: 0.4, fontSize: 14, color: C.text2 });
  carte(s, { x: G.x, y: 5.75, w: G.w, h: 0.85, fond: C.background2 });
  texte(s, "Avec helmDefaults.wait, compteur n'est installé qu'une fois PostgreSQL réellement prêt. La suppression se fait dans l'ordre inverse.", { x: G.x + 0.3, y: 5.75, w: G.w - 0.6, h: 0.85, fontSize: 16, valign: "middle" });
  s.addNotes("Vérifié en préparation : apply installe postgresql puis compteur, destroy supprime compteur puis postgresql.");
}

{
  const s = contenu("Les commandes de Helmfile", SEC_HF, 3);
  const cmds = [
    { c: "helmfile -e dev list", d: "Lister les releases de l'environnement", r: false },
    { c: "helmfile -e dev template", d: "Afficher tous les manifests générés, sans rien déployer", r: false },
    { c: "helmfile -e dev diff", d: "Montrer l'écart exact entre le fichier et le cluster", r: true },
    { c: "helmfile -e dev apply", d: "diff, puis mise à jour des seules releases qui changent", r: true },
    { c: "helmfile -e dev sync", d: "Mettre à jour toutes les releases, sans diff", r: false },
    { c: "helmfile -e dev destroy", d: "Supprimer toutes les releases de l'environnement", r: false },
  ];
  cmds.forEach((cm, i) => {
    const y = 1.6 + i * 0.8;
    const fond = cm.r ? C.accent1 : i % 2 ? C.background1 : C.background2;
    s.addShape(S.ROUNDED_RECTANGLE, { x: G.x, y, w: G.w, h: 0.7, rectRadius: 0.1, fill: { color: fond }, line: { width: 0, color: fond }, objectName: nomObjet("ligne") });
    texte(s, cm.c, { x: G.x + 0.25, y, w: 5.2, h: 0.7, fontSize: 17, bold: true, fontFace: MONO, color: cm.r ? C.background1 : C.accent1, valign: "middle" });
    texte(s, cm.d, { x: 6.1, y, w: 6.5, h: 0.7, fontSize: 15, color: cm.r ? C.background1 : C.text1, valign: "middle" });
  });
  texte(s, "Le réflexe au quotidien : diff, puis apply. diff et apply utilisent le plugin helm-diff.", { x: G.x, y: 6.45, w: 11.0, h: 0.35, fontSize: 14, color: C.text2 });
  s.addNotes("En démo : changer la couleur de dev, lancer diff (une seule ligne APP_COULEUR et l'empreinte changent), puis apply (seule la release compteur passe en révision 2, postgresql n'est pas touché). Un apply sans changement ne fait rien.");
}

{
  const s = contenu("Et les secrets ?", SEC_HF, 3);
  const etapes = [
    { t: "Variable d'environnement", d: "POSTGRES_MOT_DE_PASSE", f: C.accent2, c: C.text1 },
    { t: "requiredEnv", d: "Helmfile s'arrête si elle manque", f: C.text1, c: C.background1 },
    { t: "Secret Kubernetes", d: "postgresql-identifiants", f: C.accent1, c: C.background1 },
    { t: "Pod", d: "lit le Secret au démarrage", f: C.accent4, c: C.background1 },
  ];
  const w = 2.75, gap = (G.w - 4 * w) / 3;
  etapes.forEach((e, i) => {
    const x = G.x + i * (w + gap);
    s.addText([{ text: e.t, options: { bold: true, breakLine: true } }, { text: e.d, options: { fontSize: 13, fontFace: i === 0 || i === 2 ? MONO : undefined } }], { shape: S.ROUNDED_RECTANGLE, rectRadius: 0.12, isTextBox: true, x, y: 1.75, w, h: 1.35, margin: 4, fontSize: 17, align: "center", valign: "middle", fill: { color: e.f }, color: e.c, line: { width: 0, color: e.f }, objectName: nomObjet("secret") });
    if (i < 3) fleche(s, { x: x + w + 0.05, y: 2.42, w: gap - 0.1, couleur: C.text2, epaisseur: 2.5 });
  });
  code(s, { x: G.x, y: 3.45, w: 7.5, h: 1.4, langage: "yaml", taille: 14, titreBloc: "valeurs/postgresql.yaml.gotmpl", lignes: ["motDePasse: {{ requiredEnv \"POSTGRES_MOT_DE_PASSE\" | quote }}"] });
  carte(s, { x: 8.4, y: 3.45, w: 4.33, h: 1.4, fond: C.background2 });
  texte(s, [{ text: "Règle d'or : ", options: { bold: true, color: C.accent3 } }, { text: "aucun mot de passe dans un fichier versionné." }], { x: 8.65, y: 3.45, w: 3.9, h: 1.4, fontSize: 17, valign: "middle" });
  texte(s, "Pour aller plus loin", { x: G.x, y: 5.1, w: 6, h: 0.4, fontSize: 17, bold: true, color: C.accent1 });
  puces(s, [
    [{ text: "helm-secrets et SOPS : ", options: { bold: true } }, { text: "des fichiers de valeurs chiffrés, versionnables" }],
    [{ text: "External Secrets : ", options: { bold: true } }, { text: "les secrets restent dans un coffre (Vault, gestionnaire du cloud)" }],
  ], { x: G.x, y: 5.55, w: G.w, h: 1.1, fontSize: 16 });
  s.addNotes("Le mot de passe n'est lu qu'à l'initialisation du volume PostgreSQL : pour le changer, il faut supprimer le volume (kubectl delete pvc). Le préciser si la question vient.\n\nhelmfile diff détecte un changement de mot de passe dans le Secret.");
}

{
  const s = contenu("Helm seul ou Helmfile ?", SEC_HF, 3);
  const rows = [
    ["", "Helm seul", "Helmfile"],
    ["Déployer", "Une commande par release et par environnement", "helmfile -e dev apply"],
    ["Ordre", "À retenir", "Déclaré avec needs"],
    ["Options", "Retapées à chaque fois", "Écrites une fois, versionnées"],
    ["Voir avant d'appliquer", "helm template, à comparer soi-même", "helmfile diff"],
    ["Supprimer un environnement", "Plusieurs helm uninstall", "helmfile -e dev destroy"],
  ];
  const tab = rows.map((r, i) => r.map((cell, j) => ({
    text: cell,
    options: {
      bold: i === 0 || j === 0, fontSize: i === 0 ? 16 : 15,
      fontFace: j === 2 && i > 0 && cell.startsWith("helmfile") ? MONO : undefined,
      color: i === 0 ? C.background1 : j === 2 ? C.accent1 : C.text1,
      fill: { color: i === 0 ? (j === 2 ? C.accent1 : C.text1) : i % 2 ? C.background2 : C.background1 },
      valign: "middle", margin: [0.04, 0.15, 0.04, 0.15],
    },
  })));
  s.addTable(tab, { x: G.x, y: 1.7, w: G.w, colW: [3.2, 4.6, 4.33], rowH: 0.72, border: { type: "none" }, objectName: "tableau-comparaison" });
  texte(s, "Helm reste indispensable : Helmfile l'appelle pour chaque release. On l'ajoute dès qu'il y a plusieurs releases ou plusieurs environnements.", { x: G.x, y: 6.15, w: G.w, h: 0.5, fontSize: 15, color: C.text2, valign: "middle" });
  s.addNotes("Synthèse avant la démo. Insister : Helmfile n'est pas une alternative à Helm, c'est une couche au-dessus.");
}

demo({
  section: SEC_HF, numero: 4, titre: "Déployer la plateforme avec Helmfile", tag: "etape-4-helmfile",
  commandes: [
    "cd helmfile",
    "export POSTGRES_MOT_DE_PASSE=\"<votre mot de passe>\"",
    "",
    "helmfile -e dev list",
    "helmfile -e dev apply",
    "# http://localhost:8080 : le compteur augmente",
    "",
    "# couleur: violet dans charts/environnements/dev.yaml",
    "helmfile -e dev diff",
    "helmfile -e dev apply",
    "",
    "helmfile -e prod apply",
    "kubectl delete pod postgresql-0 -n compteur-prod",
    "helmfile -e dev destroy",
  ],
  aMontrer: ["postgresql d'abord, puis compteur", "diff : une seule ligne change", "En prod, le compteur est partagé par les 3 réplicas", "Les données survivent au Pod PostgreSQL"],
  notes: "Démo étape 4, environ 15 minutes. Les commandes sont dans helmfile/README.md.\n\nPréparer : images compteur et postgres:17-alpine chargées dans kind, plugin helm-diff installé, releases de l'étape 3 désinstallées.\n\nAprès destroy, le volume de données reste : c'est voulu (kubectl delete pvc pour repartir de zéro).",
});

// ===========================================================================
// CLÔTURE
// ===========================================================================

const SEC_FIN = "Clôture";
pres.addSection({ title: SEC_FIN });

{
  const s = contenu("La pile complète", SEC_FIN);
  const couches = [
    { o: "Helmfile", r: "Orchestrer la plateforme", d: "Toutes les releases, tous les environnements, un fichier", f: C.accent2, c: C.text1, w: 7.0 },
    { o: "Helm", r: "Empaqueter et versionner", d: "Un chart, des valeurs, des révisions, un rollback", f: C.accent1, c: C.background1, w: 8.4 },
    { o: "Kubernetes", r: "Exécuter et maintenir", d: "L'état désiré, maintenu en continu", f: C.text1, c: C.background1, w: 9.8 },
    { o: "Docker", r: "Empaqueter l'application", d: "Une image identique partout", f: C.text2, c: C.background1, w: 11.2 },
  ];
  couches.forEach((k, i) => {
    const y = 1.65 + i * 1.2;
    const x = G.x + (G.w - k.w) / 2;
    s.addShape(S.ROUNDED_RECTANGLE, { x, y, w: k.w, h: 1.02, rectRadius: 0.1, fill: { color: k.f }, line: { width: 0, color: k.f }, objectName: nomObjet("pile") });
    texte(s, k.o, { x: x + 0.3, y, w: 2.3, h: 1.02, fontSize: 22, bold: true, color: k.c, valign: "middle" });
    texte(s, [{ text: k.r, options: { bold: true, breakLine: true } }, { text: k.d, options: { fontSize: 14 } }], { x: x + 2.6, y, w: k.w - 2.9, h: 1.02, fontSize: 17, color: k.c, valign: "middle" });
  });
  texte(s, "Chaque couche s'appuie sur la précédente, et aucune ne remplace l'autre.", { x: G.x, y: 6.5, w: G.w, h: 0.4, fontSize: 15, italic: true, color: C.text2, align: "center" });
  s.addNotes("Récapitulatif visuel, 8 minutes avec la slide suivante.");
}

{
  const s = contenu("Bonnes pratiques", SEC_FIN);
  const bp = [
    { t: "Tout versionner dans Git", d: "Charts, valeurs, helmfile : le dépôt est la source de vérité" },
    { t: "Toujours diff avant apply", d: "On sait ce qui va changer avant que ça change" },
    { t: "Jamais kubectl edit", d: "Sur une ressource gérée par Helm, la modification sera écrasée" },
    { t: "Figer les versions", d: "Des charts publics et des images : pas de latest" },
    { t: "Valider les valeurs", d: "Un values.schema.json pour chaque chart maison" },
    { t: "Aucun secret en clair", d: "Variables d'environnement, SOPS ou coffre de secrets" },
  ];
  const wc = (G.w - 0.6) / 3, hc = 2.25;
  bp.forEach((b, i) => {
    const x = G.x + (i % 3) * (wc + 0.3), y = 1.65 + Math.floor(i / 3) * (hc + 0.3);
    carte(s, { x, y, w: wc, h: hc });
    pastille(s, { x: x + 0.25, y: y + 0.25, d: 0.6, texteP: i + 1, taille: 18 });
    texte(s, b.t, { x: x + 0.25, y: y + 0.98, w: wc - 0.5, h: 0.45, fontSize: 18, bold: true });
    texte(s, b.d, { x: x + 0.25, y: y + 1.45, w: wc - 0.5, h: 0.7, fontSize: 15, color: C.text2 });
  });
  s.addNotes("Six règles simples. La troisième évite la plupart des mauvaises surprises : une modification manuelle disparaît au prochain upgrade.");
}

{
  const s = contenu("Pour aller plus loin", SEC_FIN);
  const pistes = [
    { t: "GitOps", d: "Argo CD ou Flux appliquent automatiquement l'état décrit dans Git, et corrigent les écarts." },
    { t: "Tester ses charts", d: "helm test pour les tests après installation, chart-testing pour l'intégration continue." },
    { t: "Opérateurs", d: "Pour les bases de données en production : réplication, sauvegardes, bascule (par exemple CloudNativePG)." },
    { t: "Publier ses charts", d: "helm package puis helm push vers un registre OCI, pour partager entre équipes." },
  ];
  const wc = (G.w - 0.3) / 2, hc = 2.3;
  pistes.forEach((p, i) => {
    const x = G.x + (i % 2) * (wc + 0.3), y = 1.65 + Math.floor(i / 2) * (hc + 0.3);
    carte(s, { x, y, w: wc, h: hc, titre: p.t, corps: p.d, couleurTitre: C.accent1, tailleTitre: 22, tailleCorps: 17 });
  });
  s.addNotes("Pistes pour ceux qui veulent continuer. GitOps est la suite logique de Helmfile : le même principe déclaratif, appliqué en continu par le cluster lui-même.");
}

{
  const s = pres.addSlide({ masterName: "FIN", sectionTitle: SEC_FIN });
  s.addText("Merci ! Des questions ?", { placeholder: "title" });
  texte(s, "Le dépôt du webinaire : code, charts, helmfile et commandes de chaque démo", { x: 0.8, y: 3.0, w: 11.7, h: 0.45, fontSize: 18, color: C.background2 });
  texte(s, "github.com/hndiaye9854/learning_helm_and_helmfile", { x: 0.8, y: 3.5, w: 11.7, h: 0.6, fontSize: 24, bold: true, color: C.accent2, fontFace: MONO });
  texte(s, "Une étape, un tag Git", { x: 0.8, y: 4.65, w: 11.7, h: 0.4, fontSize: 16, color: C.accent5 });
  ["etape-1-docker", "etape-2-kubernetes", "etape-3-helm", "etape-4-helmfile"].forEach((t, i) => {
    etiquette(s, { x: 0.8 + i * 2.95, y: 5.15, w: 2.75, h: 0.5, texteE: t, fond: C.accent6, couleur: C.background1, taille: 14, police: MONO });
  });
  s.addNotes("Laisser le lien affiché pendant les questions. Rappeler que chaque README de dossier contient les commandes de la démo correspondante.");
}

// ---------------------------------------------------------------------------

// Écrit les couleurs et les polices du thème dans le fichier généré :
// pptxgenjs ne sait pas le faire, et sans cela les couleurs de schéma
// reprendraient la palette par défaut d'Office.
async function appliquerTheme(fichier, theme) {
  const JSZip = require("jszip");
  const zip = await JSZip.loadAsync(fs.readFileSync(fichier));
  const ordre = ["dk1", "lt1", "dk2", "lt2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"];
  const couleurs = ordre.map((k) => `<a:${k}><a:srgbClr val="${theme.colors[k]}"/></a:${k}>`).join("");
  const echapper = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
  const themes = Object.keys(zip.files).filter((f) => /^ppt\/theme\/theme\d+\.xml$/.test(f));
  for (const nom of themes) {
    let xml = await zip.file(nom).async("string");
    xml = xml.replace(/<a:clrScheme name="[^"]*">[\s\S]*?<\/a:clrScheme>/, `<a:clrScheme name="${echapper(theme.name)}">${couleurs}</a:clrScheme>`);
    xml = xml.replace(/(<a:majorFont>\s*<a:latin typeface=")[^"]*"/, `$1${echapper(theme.headFontFace)}"`);
    xml = xml.replace(/(<a:minorFont>\s*<a:latin typeface=")[^"]*"/, `$1${echapper(theme.bodyFontFace)}"`);
    xml = xml.replace(/(<a:theme [^>]*name=")[^"]*"/, `$1${echapper(theme.name)}"`);
    zip.file(nom, xml);
  }
  // Les entrées de dossier gênent l'ouverture du fichier depuis un service cloud.
  // On recopie uniquement les fichiers dans une archive neuve (zip.remove sur
  // un dossier supprimerait aussi son contenu).
  const propre = new JSZip();
  for (const nom of Object.keys(zip.files).filter((f) => !zip.files[f].dir)) {
    propre.file(nom, await zip.file(nom).async("nodebuffer"), { createFolders: false });
  }
  fs.writeFileSync(fichier, await propre.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

(async () => {
  await pres.writeFile({ fileName: FICHIER });
  await appliquerTheme(FICHIER, THEME);
  console.log(`Présentation générée : ${FICHIER}`);
})();
