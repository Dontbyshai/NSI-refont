# OpenSpec — Refonte v2 Alkhwarizmique (NSI)

## 1. Direction (unslop)

- **Product.** Plateforme de cours, d'exercices interactifs Python et de projets pour les élèves de spécialité NSI (Première et Terminale) des lycées Saint-Alyre et Sévigné-Saint-Louis, tenue par M. Laveissière.
- **Character.** Calme, précis, studieux.
- **World.** Un cahier de travail papier crème et crayon graphite, posé sur un bureau clair, avec une touche de lavande pour marquer la page active et les exercices en cours.
- **Moments.** Les barres de progression d'activité (remplissage discret lavande sur piste pierre) et la console d'exercice Python (éditeur lisible, boutons nets, sortie claire sur surface papier).
- **Signature.** Un filet vertical lavande de 2px sur la section active de la barre latérale et sur les encadrés d'exercice, sans aucune autre décoration.

## 2. Audit du site d'origine (signs of slop / dette visuelle)

- Fond sombre Discord (#282b30) avec bordures épaisses 4px bleu saturé (#7289da) et légendes jaune vif avec `text-shadow`.
- Barre supérieure lourde avec ombre diffuse et menu mobile séparé incohérent.
- Cartes d'activité à hauteur et espacements irréguliers, police hétérogène (`DM Sans`, `A Big Deal`, polices système).
- Formulaires de connexion / inscription à largeurs fixes rigides (`360px` / `346px`) qui débordent sur petit écran.
- Blocs de code avec bordures jaune/rouge/bleu criardes et console Python à ombre noire lourde.

## 3. Système de couleurs (palette 4 gouttes imposée)

| Rôle | Valeur Hex | Usage | Contraste |
| --- | --- | --- | --- |
| Toile principale (goutte 3 — crème) | `#FAF9ED` | Fond de page global | Référence |
| Surface secondaire (goutte 2 — pierre) | `#DFDFD6` | Bordures 1px, pistes, survols | Hairline neutre |
| Barre latérale / surface douce | `#F2F1E6` | Sidebar 256px, fonds de code | Étape entre crème et pierre |
| Carte / champ élevé | `#FFFFFF` | Cartes, fieldsets, inputs, console | Net sur `#FAF9ED` |
| Texte principal (ardoise profonde) | `#23272B` | Titres, corps de texte | 14.1:1 sur `#FAF9ED` |
| Texte secondaire (goutte 4 — ardoise) | `#555C63` | Descriptions, icônes, labels | 6.5:1 sur `#FAF9ED` |
| Texte discret | `#687078` | Métadonnées, pied de page | 4.7:1 sur `#FAF9ED` |
| Accent lavande (goutte 1 — base) | `#A393DC` | Filet signature 2px, focus, bordure douce | Accent graphique |
| Accent lavande foncé (texte / CTA) | `#6151A6` | Bouton principal, liens, étape active | 6.3:1 avec `#FFFFFF`, 5.9:1 sur `#FAF9ED` |
| Accent lavande survol | `#4E408E` | Survol bouton principal | 8.2:1 avec `#FFFFFF` |
| Lavande pâle (voile) | `#EFEBF9` | Progression réalisée, fond actif subtil | Surface douce |
| Sémantique positif (sauge) | `#2D7A52` / `#E6F2EC` | Étapes terminées, sauvegarde OK | ≥ 5.0:1 |
| Sémantique négatif | `#B83B3B` / `#F9EAEA` | Déconnexion, suppression, alertes | ≥ 5.1:1 |

## 4. Rythme et style (référence `kedge.notianote.fr`)

- **Grille 4px stricte** : marges, paddings et gaps multiples de 4px (`4, 8, 12, 16, 20, 24, 32, 40, 48`).
- **Coquille applicative** : barre latérale fixe `256px` à gauche sur desktop (`>= 960px`) obtenue en CSS pur sur `nav#headernav`, contenu fluide `max-width: 1120px` avec `padding: 32px 40px 48px`, pied de page discret aligné.
- **Navigation** : lignes de `36px`, rayon `10px`, icônes linéaires SVG 16px (trait 1.5px, aucun emoji) injectées proprement en CSS `mask-image` selon `button[value="..."]`.
- **Typographie** : `-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", system-ui, "Segoe UI", Roboto, sans-serif` (et mono `ui-monospace, "SF Mono", Menlo, Consolas, monospace`), graisses `400` à `600`, casse normale (zéro majuscule espacée), `tabular-nums` sur les chiffres.
- **Rayons emboîtés** : contrôles `8px–10px`, cartes `14px`, modales `16px`.
- **Mouvement** : une seule courbe `cubic-bezier(0.22, 1, 0.36, 1)`, `140ms` sur `background-color, border-color, color, opacity, transform` uniquement.

## 5. Contrainte d'architecture « Copier-Coller » (zéro nouveau fichier requis)

- L'enseignant n'a pas besoin de modifier son PHP, ni son HTML, ni d'ajouter des polices ou des scripts.
- `css/team.css` est déjà la dernière feuille chargée dans `<head>` sur les 12 pages du site.
- Il suffit de coller `refonte-v2.css` à la fin de `css/team.css` (0 nouveau fichier) — ou de l'ajouter via un seul `<link rel="stylesheet" href="css/refonte-v2.css">`.
- Toutes les fonctionnalités existantes restent intactes : `#nav_form`, `#hamburger` / `#sidenav` mobile, `#menu_progression`, `#console`, `#save_button`, Skulpt Python, Prism.js, `copy-btn`, `#unsavedModal`.

## 6. Critères de validation

- Aucun débordement horizontal sur desktop (1440×900) et mobile (390×844).
- Contraste WCAG AA (≥ 4.5:1) vérifié sur tous les textes, boutons et champs.
- Les 12 pages du site d'origine rendent proprement sans modifier une seule ligne de leur HTML.
- Déployé en HTTPS 200 sur `https://nsi.shai.biz`.
