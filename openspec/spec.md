# OpenSpec — Refonte v2 Alkhwarizmique (NSI)

## 1. Direction (unslop)

- **Product.** Plateforme de cours, d'exercices interactifs Python et de projets pour les élèves de spécialité NSI (Première et Terminale) des lycées Saint-Alyre et Sévigné-Saint-Louis, tenue par M. Laveissière.
- **Character.** Calme, précis, studieux.
- **World.** Un cahier de travail papier crème et crayon graphite, posé sur un bureau clair, avec une touche de lavande pour marquer la page active et les exercices en cours.
- **Moments.** Les barres de progression d'activité (remplissage discret lavande sur piste pierre) et la console d'exercice Python (éditeur lisible, boutons nets, sortie claire sur surface papier).
- **Signature.** Le portrait d'al-Khwârizmî du logo v4, et un filet vertical lavande de 2px sur la section active de la barre latérale et sur les encadrés d'exercice, sans aucune autre décoration.

## 2. Audit du site d'origine (signs of slop / dette visuelle)

- Fond sombre Discord (#282b30) avec bordures épaisses 4px bleu saturé (#7289da) et légendes jaune vif avec `text-shadow`.
- Barre supérieure lourde avec ombre diffuse et menu mobile séparé incohérent.
- Cartes d'activité à hauteur et espacements irréguliers, police hétérogène (`DM Sans`,` A Big Deal`, polices système).
- Formulaires de connexion / inscription à largeurs fixes rigides (`360px` /` 346px`) qui débordent sur petit écran.
- Blocs de code avec bordures jaune/rouge/bleu criardes et console Python à ombre noire lourde.

## 3. Système de couleurs (palette 4 gouttes imposée)

| Rôle | Valeur Hex | Usage | Contraste |
| --- | --- | --- | --- |
| Toile principale (goutte 3 — crème) | `#FAF9ED` | Fond de page global | Référence |
| Surface secondaire (goutte 2 — pierre) | `#DFDFD6` | Bordures 1px, pistes, survols | Hairline neutre |
| Barre latérale / surface douce | `#F2F1E6` | Sidebar 256px, fonds de code | Étape entre crème et pierre |
| Carte / champ élevé | `#FFFFFF` | Cartes, fieldsets, inputs, console | Net sur` #FAF9ED` |
| Texte principal (ardoise profonde) | `#23272B` | Titres, corps de texte | 14.1:1 sur` #FAF9ED` |
| Texte secondaire (goutte 4 — ardoise) | `#555C63` | Descriptions, icônes, labels | 6.5:1 sur` #FAF9ED` |
| Texte discret | `#687078` | Métadonnées, pied de page | 4.7:1 sur` #FAF9ED` |
| Accent lavande (goutte 1 — base) | `#A393DC` | Filet signature 2px, focus, bordure douce | Accent graphique |
| Accent lavande foncé (texte / CTA) | `#6151A6` | Bouton principal, liens, étape active | 6.3:1 avec` #FFFFFF`, 5.9:1 sur` #FAF9ED` |
| Accent lavande survol | `#4E408E` | Survol bouton principal | 8.2:1 avec` #FFFFFF` |
| Lavande pâle (voile) | `#EFEBF9` | Progression réalisée, fond actif subtil | Surface douce |
| Sémantique positif (sauge) | `#2D7A52` /` #E6F2EC` | Étapes terminées, sauvegarde OK | ≥ 5.0:1 |
| Sémantique négatif | `#B83B3B` /` #F9EAEA` | Déconnexion, suppression, alertes | ≥ 5.1:1 |

## 4. Rythme et style (référence `kedge.notianote.fr`)

- **Grille 4px stricte** : marges, paddings et gaps multiples de 4px (`4, 8, 12, 16, 20, 24, 32, 40, 48`).
- **Coquille applicative** : barre latérale fixe `256px` à gauche sur desktop (`>= 960px`) obtenue en CSS pur sur` nav#headernav`, contenu fluide` max-width: 1120px` avec` padding: 32px 40px 48px`, pied de page discret aligné.
- **Navigation** : lignes de `36px`, rayon` 10px`, icônes linéaires SVG 16px (trait 1.5px, aucun emoji) injectées proprement en CSS` mask-image` selon` button[value="..."]`.
- **Typographie** : `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, "Segoe UI", Roboto, sans-serif` (et mono` ui-monospace, "SF Mono", Menlo, Consolas, monospace`), graisses` 400` à` 600`, casse normale (zéro majuscule espacée),` tabular-nums` sur les chiffres.
- **Rayons emboîtés** : contrôles `8px–10px`, cartes` 14px`, modales` 16px`.
- **Mouvement** : une seule courbe `cubic-bezier(0.22, 1, 0.36, 1)`,` 140ms` sur` background-color, border-color, color, opacity, transform` uniquement.

## 5. Contrainte d'architecture « Copier-Coller » (zéro nouveau fichier requis)

- L'enseignant n'a pas besoin de modifier son PHP, ni son HTML, ni d'ajouter des polices ou des scripts.
- `css/team.css` est déjà la dernière feuille chargée dans` <head>` sur les 12 pages du site.
- Il suffit de coller `refonte-v2.css` à la fin de` css/team.css` (0 nouveau fichier) — ou de l'ajouter via un seul` <link rel="stylesheet" href="css/refonte-v2.css">`.
- Toutes les fonctionnalités existantes restent intactes : `#nav_form`,` #hamburger` /` #sidenav` mobile,` #menu_progression`,` #console`,` #save_button`, Skulpt Python, Prism.js,` copy-btn`,` #unsavedModal`.

## 6. Critères de validation

- Aucun débordement horizontal sur desktop (1440×900) et mobile (390×844).
- Contraste WCAG AA (≥ 4.5:1) vérifié sur tous les textes, boutons et champs.
- Les 12 pages du site d'origine rendent proprement sans modifier une seule ligne de leur HTML.
- Déployé en HTTPS 200 sur `https://nsi.shai.biz`.


## 7. Mise à jour v2.1 (demandes de Shaï)

### Logo v4
- Logo retenu en v4 : « C · Silhouette », portrait d'al-Khwârizmî de face + « Alkhwarizmique », commit `d108b4b`, identique dans la v4.1.
- Intégré dans `refonte-v2.css` en image SVG encodée (propriété CSS` content` sur` nav#headernav > img` et` img#logo_nsi`). Aucun fichier image à ajouter. Il passe en clair en mode sombre. Menu replié : seul le portrait reste visible.

### Mode clair / mode sombre
- Clair : palette crème inchangée.
- Sombre, dérivé de l'ardoise : fond `#1B1D21`, barre latérale` #16181B`, cartes` #22252A`, survol` #2C3037`, bordures` #32363D` /` #444A53`, texte` #ECEAE1` /` #A9AEB5` /` #949BA3`, accent lavande` #B9ADEA` (texte sombre` #1B1D21` sur les boutons lavande). Tous les contrastes de texte sont ≥ 4,5:1.
- Automatique avec `prefers-color-scheme: dark`. Choix manuel via` data-theme="dark"` ou` data-theme="light"` sur` <html>`, mémorisé dans` localStorage` (`nsi-v2-theme`).
- Code Prism et consoles lisibles dans les deux modes.

### Menu rétractable
- Bouton à icône « panneau » à côté du logo (ordinateur ≥ 960 px). Le menu se replie en rail de 72 px avec les icônes seules et des infobulles au survol ou au focus clavier. Le contenu s'élargit avec une transition de 200 ms.
- État mémorisé (`nsi-v2-nav`). Sur téléphone, le menu hamburger existant est conservé.

### Icônes
- Un seul jeu d'icônes linéaires, 16 px, trait 1,5 : menu (accueil, ressources, activités, Python, projets, idées), déconnexion, thème, repli du menu, Sauvegarder, Exécuter, correction, précédent / suivant. Aucun emoji.

### Accueil : Ma progression
- Bloc ajouté par `refonte-v2.js` après « Bienvenue » : carte « Progression globale » (pourcentage, terminées sur ouvertes, en cours, à commencer, barre), carte « Par rubrique » (Activités, Python, Projets), liste « À reprendre ».
- Source : l'attribut `percent` des boutons d'activité sur les listes, mémorisé dans` localStorage` lors de la visite. Aucun changement côté serveur. Sans donnée, une phrase invite à ouvrir les listes.

### Installation
- `refonte-v2.css` collé à la fin de` css/team.css` ;` refonte-v2.js` (facultatif mais conseillé) collé à la fin de` js/app-events.js`. 0 nouveau fichier.

## 8. Mise à jour v2.2 (pied du menu + démo cliquable)

- **Pied de la barre latérale** calé en bas sur ordinateur (`margin-top: auto` sur le bouton de thème, sinon sur `#shortmenu`). Même traitement dans le tiroir mobile, qui reçoit aussi le bouton de thème.
- **Avatar** : la silhouette grise par défaut (`avatar.png`) est masquée et remplacée par une pastille lavande (claire) ou ardoise violacée (sombre), jamais blanche. Initiales de l'élève si le nom est connu (« Bienvenue, … »,` #informations p.titre`, ou` localStorage ``nsi-v2-name`), sinon icône utilisateur au trait. Une photo personnelle est conservée.
- **Nom** affiché avec « Mon compte » en sous-titre ; sans nom, « Mon compte » seul.
- **Déconnexion** : bouton 32 px, survol discret, `title` et infobulle « Se déconnecter ».
- **Menu replié 72 px** : thème, pastille et déconnexion empilés et centrés, avec infobulles.
- `#nav_form`,` #menu_progression `et les formulaires ne sont pas modifiés. Toujours deux blocs à coller :` refonte-v2.css `et` refonte-v2.js`.
- **Démo nsi.shai.biz** : `/` ouvre directement la démonstration (`/v2/pages/01-accueil.html`) ; le portail de comparaison et de copier-coller est sur` /portail.html`. Les clics de la démo sont gérés par` v2/demo-nav.js`, chargé uniquement par les pages HTML de démonstration. Ce fichier ne fait pas partie de la refonte et ne doit pas être installé par le professeur.
