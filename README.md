# CAPEDS — site institutionnel

Centre d'Accueil pour Enfants en Difficultés Sociales d'Angondjé (Libreville, Gabon).
Landing page statique : HTML/CSS/JS, aucune dépendance de build.

## Arborescence

```
centre-4ds/
├─ index.html            page d’accueil (carrousel à six volets)
├─ le-centre.html        présentation, missions, parcours, locaux, équipe, gouvernance
├─ actions.html          les quatre domaines, programmes en cours, indicateurs
├─ soutenir.html         parrainage, dons, matériel, bénévolat, familles d’accueil
├─ contact.html          signalement, coordonnées, accès, formulaire
├─ charte.html           charte de protection de l’enfance
├─ mentions-legales.html
├─ accessibilite.html
├─ plan-du-site.html
├─ serveur.js             petit serveur local : `node serveur.js` → http://localhost:4173
├─ assets/
│  ├─ css/style.css       jetons + composants + animations
│  ├─ js/main.js          en-tête, menu, onglet actif, apparitions, compteurs, parallaxe
│  └─ img/
│     ├─ logo-capeds.jpg  logo fourni par le centre
│     └─ photos/          photographies (Pexels)
└─ README.md
```

## Les pages

Neuf pages, toutes statiques, toutes à la racine. La navigation principale en expose quatre ; les quatre pages d’information sont en pied de page.

| Page | Ce qu’elle contient |
|---|---|
| `index.html` | Vitrine. Carrousel de six volets, puis des blocs courts qui renvoient vers les pages. |
| `le-centre.html` | Présentation, quatre missions, parcours en cinq étapes, locaux, équipe, gouvernance, transparence. |
| `actions.html` | Accueil d’urgence, protection et droits, éducation, insertion, programmes, indicateurs. |
| `soutenir.html` | Parrainage, dons affectés, matériel, bénévolat, familles d’accueil, partenariats, engagements. |
| `contact.html` | **Signalement** en tête, coordonnées, accès, formulaire, autres demandes. |
| `charte.html` | Charte de protection de l’enfance : principes, conduite, image, vérification, alerte, sanctions. |
| `mentions-legales.html` | Éditeur, hébergement, propriété intellectuelle, photographies, données, traceurs. |
| `accessibilite.html` | Engagement, dispositions prises, **limites connues**, signalement d’une difficulté. |
| `plan-du-site.html` | Toutes les pages et leurs sections. |

**Navigation.** Le centre · Nos actions · Soutenir · Contact, plus un bouton **Signaler un enfant** qui mène à `contact.html#signaler`. Dans un établissement de protection de l’enfance, c’est le signalement qui mérite le bouton, pas le formulaire de contact.

**Sommaire collé.** Les pages longues portent un sommaire à gauche, qui suit la lecture : il réemploie le même repère que la navigation de la page d’accueil (`IntersectionObserver` sur `.nav a[href^="#"], .sommaire a[href^="#"]`). Sur mobile il devient une rangée de pastilles.

**En-tête et pied répétés.** Il n’y a pas d’étape de compilation : l’en-tête et le pied de page sont copiés à l’identique dans les neuf fichiers. Si vous modifiez un lien de navigation, faites-le dans les neuf. Le balisage est strictement identique d’un fichier à l’autre, donc un rechercher-remplacer sur l’ensemble du dossier suffit.

## Architecture (reprise de la référence Pinterest « APEX Strategy »)

1. En-tête posé sur le hero, qui devient bleu marine opaque au défilement.
2. **Hero en carrousel** : six volets qui défilent toutes les 7 secondes, chacun avec sa photo plein cadre, son surtitre, son titre, son texte et ses deux boutons. En bas, six onglets qualifiés (Notre mission, Mise à l'abri, Soins et santé, École et métier, Retour en famille, Soutenir) dont celui en cours se remplit comme une jauge, deux flèches, et la ligne d'urgence.
3. Trois cartes blanches à cheval sur le bas du hero.
4. « Nos domaines d'action » : quatre colonnes centrées séparées par des filets verticaux.
5. « Le centre » : photo + cartouche marine + texte + liste cochée + trois compteurs.
6. Bande marine « Nos actions » : trois cartes photo avec étiquette.
7. Parcours de l'enfant en cinq étapes reliées par un filet qui se trace.
8. Témoignage avec portrait.
9. Bandeau « Soutenir » sur photo.
10. Contact puis pied de page marine.

## Couleur

Une seule couleur dominante, le **bleu marine du logo** :

| Rôle | Jeton | Valeur |
|---|---|---|
| Fonds marine, pied de page | `--marine-900` / `--marine-800` | `#0a1733` `#102248` |
| Titres | `--marine-700` | `#17305f` |
| Boutons, filets, icônes | `--marine-500` | `#2f58a3` |
| Fonds clairs | `--marine-100` / `--marine-050` | `#e8eefa` `#f4f7fc` |
| Accent rare | `--vert` | `#1f8a3b` |

Le rouge, le jaune, l'orange et le rose du logo restent dans le logo. Le vert ne sert qu'aux coches, au point du bandeau, au filet du haut des cartes au survol et à la fin de la jauge de lecture.

Typographie : **Poppins** (titres, 500–600) + **Source Sans 3** (texte, 17 px / 1.7).

## Barre de navigation

Trois états, enchaînés automatiquement :

| État | Rendu |
|---|---|
| Sans JavaScript | marine translucide (`rgba(10,23,51,.88)`) + flou — toujours lisible |
| En haut de page | dégradé transparent, la photo du hero traverse |
| Dès 24 px de défilement | marine plein (`.96`), ombre portée, barre réduite de 84 à 68 px, logo réduit |

**Pourquoi c'est écrit ainsi.** Certains conteneurs d'affichage (aperçus, cadres, panneaux) font défiler la page sans alimenter `window.scrollY` : la barre restait alors bloquée dans son état « haut de page », donc invisible sur les sections blanches. Le script mesure maintenant la position par `document.body.getBoundingClientRect().top`, qui est juste quel que soit l'élément qui défile, et il la relit dans une boucle `requestAnimationFrame` plutôt que sur l'événement `scroll`. En dernier recours, l'état par défaut du CSS est opaque : même script absent, la barre reste lisible.

## Écran de démarrage

Au chargement, un écran marine plein cadre affiche l’emblème, le nom, le nom complet développé, une jauge de chargement chiffrée et la mention du lieu, puis s’efface vers le haut.

L’emblème y est volontairement **grand** — de 170 à 240 px selon la largeur — parce que le logo du centre porte du texte en anneau (« Centre d’accueil pour enfants en difficultés sociales d’Angondjé ») qui devient illisible en dessous. Il surgit avec une rotation courte, puis respire lentement, entouré de deux anneaux décalés d’une seconde et demie.

Il ne sert pas qu’à faire joli : **il précharge les images qui se voient tout de suite** — le logo et les deux premiers fonds du carrousel. La jauge suit ce chargement réel, pas une minuterie décorative. Les quatre autres fonds se chargent ensuite en arrière-plan, pendant que le visiteur lit le premier volet, donc ils sont prêts bien avant leur tour.

Les garde-fous :

- **La jauge est chiffrée** : le pourcentage s’affiche à droite de la barre et suit une interpolation douce, donc il monte au lieu de sauter par paliers.
- **Durée minimale 900 ms** : l’écran ne clignote pas sur une connexion rapide.
- **Durée maximale 4,2 s** : il ne retient jamais le visiteur sur une connexion lente ; les images finissent de se charger derrière la page.
- **Butoir de 5 s dans le `<head>`** : si `main.js` ne se charge pas du tout, l’écran disparaît quand même.
- Une image absente (`onerror`) compte comme chargée : elle ne bloque rien.

Sans JavaScript, l’écran ne paraît pas : c’est le script d’amorce qui pose `data-demarrage="on"` sur `<html>`, et le CSS ne l’affiche qu’à cette condition.

## Mouvement

**Carrousel du hero.** Rotation toutes les 7 secondes. La jauge de l'onglet actif *est* le minuteur : quand elle est pleine, le volet suivant arrive. Le survol, le focus clavier et le passage dans un autre onglet du navigateur mettent la jauge en pause, donc la rotation avec. Les flèches, le clic sur un onglet et les touches gauche/droite reprennent la main. Transition : fondu croisé des photos avec un lent panoramique, le texte qui glisse depuis la droite pendant que le précédent sort par la gauche. Sans JavaScript, le premier volet reste affiché, complet.

**Miroir du volet 3.** `soins.jpg` place ses sujets à gauche, c'est-à-dire sous la colonne de texte. Le conteneur de ce fond porte `data-miroir="oui"`, qui lui applique `scaleX(-1)` : les visages passent à droite et le texte retrouve un fond calme. Rien n'est écrit dans le cadre, donc le retournement ne se voit pas. À refaire si la photo est remplacée par une vraie photo du centre.

- Onglets : soulignement qui se déploie de la gauche au survol ; l'onglet de la section lue reste souligné en blanc (observé par `IntersectionObserver`).
- Jauge de lecture de 3 px sous la barre, marine vers vert.
- Hero : léger zoom à l'ouverture, parallaxe à 0,16 de la vitesse de défilement, point du bandeau qui bat.
- Blocs : apparition en fondu + 22 px + échelle 0,985, décalée par `data-delai`.
- Filets de section qui s'étirent de 0 à 54 px à l'apparition.
- Cartes piliers : élévation de 8 px, filet vert qui s'ouvre du centre, icône qui pivote et se remplit de marine.
- Domaines : icône ronde qui se remplit, colonne qui se soulève.
- Actions : photo qui zoome, étiquette qui descend, titre qui change de couleur.
- Parcours : pastilles qui apparaissent en rebond, l'une après l'autre.
- Boutons : flèche qui avance, reflet qui balaie le bouton principal.
- Bouton de retour en haut, qui apparaît après 700 px.

**Arrivée sur une section (pages intérieures).** Le sommaire de gauche ne se contente pas de changer de couleur. Quand une section entre dans la zone de lecture :

- un filet vertical marine-vers-vert *grandit* le long de l’entrée du sommaire, du centre vers les deux bouts ;
- l’entrée glisse de 3 px vers la droite et prend un fond marine très clair, en pastille arrondie ;
- une pastille verte apparaît à droite de l’entrée, avec un léger rebond ;
- **le titre de la section lui-même se souligne** : un trait de 64 px, marine vers vert, se déploie sous le `h2` (`.bloc[data-lu="oui"]`).

Les quatre marques partent ensemble, ce qui rend l’arrivée lisible sans qu’aucune ne soit tapageuse. Sur petit écran, le sommaire devient une rangée de pastilles et seules la couleur et le fond subsistent.

Chaque `.bloc` est aussi passé au système d’apparition (`.reveal`) : la section monte de 22 px en se révélant.

Garde-fous : la page est complète sans JavaScript, un garde-fou en ligne retire l'état d'animation au bout de 2,5 s si le script n'a pas démarré, un filet de sécurité révèle tout au bout de 5 s, et `prefers-reduced-motion: reduce` coupe l'ensemble du mouvement.

## Les deux affiches de l’accueil

Deux compositions tiennent la page d’accueil après le carrousel. Ce ne sont pas des images : tout est fait en HTML, en CSS et en SVG, donc tout reste net à n’importe quelle taille et rien ne pèse.

### « Un seul objectif » — le téléphone

Un grand téléphone penché, et l’enfant qui en sort par le haut. L’effet tient en trois pièces :

1. **Une seule photo, affichée deux fois.** `.telephone__photo` est dans l’écran, qui la rogne ; `.telephone__sortie img` est posée par-dessus, hors du rognage.
2. **Les deux couches partagent la même géométrie**, portée par trois variables sur `.telephone` : `--photo-w`, `--photo-t` et `--bord`. C’est ce qui rend le raccord **invisible par construction** : au-dessus du bord, les pixels sont les mêmes des deux côtés.
3. **Le masque est sur l’image, pas sur son conteneur**, et calé en coordonnées d’image : `radial-gradient(ellipse 23% 19.5% at 51% 28.5%)`, c’est-à-dire une ellipse autour du visage. Posé sur le conteneur, le masque se répétait — `mask-repeat` vaut `repeat` par défaut — et la répétition effaçait précisément la partie qui déborde.

Pour changer de photo, il suffit de reprendre les trois pourcentages du masque : ils disent où est le visage dans l’image, en proportion de l’image. Pas d’encoche sur le téléphone : elle tombait en travers du visage.

Les quatre missions sont à droite, en cartes numérotées. Elles remplacent les trois piliers du premier jet, dont elles reprennent le texte mot pour mot, plus le retour en famille.

### « L’établissement » — le portail

Une infographie SVG, dessinée et non photographiée : clôture sur toute la largeur, portail à deux battants, arche, emblème du centre en couronnement et cadre à son nom suspendu dessous. Les barreaux sont engendrés par une boucle, pas écrits à la main.

**Trois plans, trois valeurs de bleu** — le bâtiment au fond en `#2f58a3`, la clôture devant en `#17305f`, le portail plus sombre encore en `#0f2550`. C’est ce qui donne la profondeur sans une seule ombre portée.

**Le dessin se recadre seul.** Il porte `preserveAspectRatio="xMidYMid slice"`, et c’est le CSS qui fixe la proportion du cadre : `1200/510` en grand écran, jusqu’à `1200/1040` sous 420 px. Un cadre plus haut que large montre une bande plus étroite, centrée sur le portail — donc sur un téléphone l’emblème et le nom restent gros et lisibles au lieu de se réduire à un trait. Aucun JavaScript. C’est pour cela que le cadre au nom du centre est passé sous l’arche : tout ce qui compte devait tenir dans la bande centrale.

## Arrondis

Le premier jet était trop raide. Tous les rayons ont été repris à la hausse, depuis les deux jetons de la feuille de style :

| | avant | après |
|---|---|---|
| `--rayon` (cartes, images, formulaires) | 10 px | **22 px** |
| `--rayon-s` (champs, icônes, menu) | 6 px | **12 px** |

Et au-delà des jetons :

- **Boutons et étiquettes** : pastilles complètes (`999px`).
- **Grands blocs** : le hero et l’en-tête des pages intérieures s’arrondissent par le bas, de 26 à 44 px selon la largeur ; les bandes marine sur leurs quatre coins.
- **Cartes** : piliers 26 px, fiches 24 px, témoignage 28 px, formulaire 26 px, encadrés 20 px.
- **Tableaux** : `border-collapse: separate` et `overflow: hidden` pour que le cadre lui-même soit arrondi, en-tête sur fond marine très clair.
- **Sommaire** : chaque entrée est une pastille ouverte à droite.

## Illustrations des pages intérieures

Une page institutionnelle qui n’est qu’une colonne de texte ne se lit pas. Cinq composants cassent le bloc :

| classe | usage | rendu |
|---|---|---|
| `.illustration` | image seule + légende | 16/9, 28 px de rayon, légende précédée d’un tiret vert |
| `.duo` | texte et image côte à côte | deux colonnes, `--inverse` pour passer l’image à gauche |
| `.bande` | photo pleine largeur avec texte posé dessus | dégradé marine du haut vers le bas, titre + phrase |
| `.galerie` | trois vignettes légendées | 4/3, titre en gras, la vignette se soulève au survol |
| `.chiffres` | bandeau de chiffres clés | cartes marine très clair, chiffre en display |

Le texte reste limité à 68 caractères par ligne (`.bloc > p`), mais les images, les grilles et les tableaux prennent toute la colonne : c’est ce décalage qui donne le rythme.

Répartition : **le-centre** 4 illustrations, 1 bande, 1 bandeau de chiffres — **actions** 3 illustrations, 1 bande, 1 galerie — **soutenir** 4 illustrations, 1 bande — **contact** 1 illustration — **charte** 2 illustrations, dont celle de la section « Image et communication », choisie pour montrer exactement la règle qu’elle énonce : deux enfants de dos, en plan large, non identifiables.

## Photographies

Toutes téléchargées sur **Pexels** (licence gratuite, usage commercial autorisé, sans attribution obligatoire) :

| Fichier | Usage |
|---|---|
| `hero-accueil.jpg` | carrousel volet 1 — enfant souriant, lumière chaude |
| `marche.jpg` | carrousel volet 5 — retour en famille |
| `mission.jpg` | section « Le centre » |
| `ecole.jpg` | carrousel volet 4 et action Éducation |
| `protection.jpg` | carrousel volet 2 et action Protection |
| `soins.jpg` | carrousel volet 3 — **retournée en miroir** (voir plus bas) |
| `accompagnement.jpg` | action Insertion |
| `portrait.jpg` | témoignage |
| `groupe.jpg` | carrousel volet 6 et bandeau « Soutenir » |

Spares non utilisés : `chemin.jpg`, `diplome.jpg`.

**Chargement.** Les six fonds du carrousel sont chargés sans `loading="lazy"`. C’est volontaire : ils vivent dans des conteneurs masqués (`opacity:0` ; `visibility:hidden`), et un navigateur ne déclenche pas le chargement paresseux d’une image masquée — les volets 2 à 6 restaient donc vides au premier passage. L’écran de démarrage prend le relais pour que ce chargement ne se voie pas. Les photos des sections, elles, restent en `loading="lazy"` : elles sont loin sous la ligne de flottaison.

**Important** : ce sont des photos de banque, bonnes pour la maquette, pas pour une mise en ligne réelle. Un établissement de protection de l'enfance ne publie que des images dont il détient les droits, et aucun enfant accueilli ne doit être identifiable (silhouette, dos, plan large, flou). C'est ce que la page elle-même annonce dans la section « Le centre ».

Ajoutées pour les pages intérieures : `cour.jpg` (ronde dans une cour d’école), `rentree.jpg` (élèves en uniforme rassemblés), `atelier.jpg` (artisans du bois), `couture.jpg` (mains sur une machine à coudre), `bureau.jpg` (poste de secrétariat).

## À remplacer avant mise en ligne

1. Téléphone `+241 00 00 00 00` (hero, contact, pied) et courriel `contact@capeds.ga`.
2. Adresse postale exacte et horaires d'accueil physique.
3. Chiffres de la section « Le centre » (312 / 87 % / 28 et l'année 2016) — valeurs d'exemple, signalées sur la page.
4. Textes des trois « actions » : de vraies opérations datées.
5. Photographies (voir ci-dessus).
6. Formulaire : sans envoi aujourd'hui. Le brancher sur la messagerie du centre, puis ajouter une mention sur les données personnelles.
7. **Les crochets `[...]`** des mentions légales : éditeur, acte de création, autorité de tutelle, directeur de la publication, hébergeur. Un site public ne se met pas en ligne avec des mentions légales incomplètes.
8. Dates à poser : adoption et révision de la charte, établissement de la déclaration d’accessibilité.
9. Coordonnées bancaires et régime fiscal des dons sur `soutenir.html`, sans lesquels aucun don ne peut être sollicité.
10. Repères d’accès réels sur `contact.html`, et la carte si vous en ajoutez une.
11. Logo : JPEG sur fond blanc, posé dans une pastille blanche ronde. Pour un rendu parfait sur fond marine, demander un PNG détouré ou un SVG.

## Accessibilité

Lien d'évitement, focus visible 3 px, `aria-expanded` sur le menu, `aria-live` sur l'état du formulaire, bouton de retour en haut étiqueté, contrastes AA, images décoratives en `alt=""`.
