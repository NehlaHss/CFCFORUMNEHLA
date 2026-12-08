# Site de candidature – Houssous Nehla Baha · CFC 2026/2027

Mini-site statique (HTML + CSS + JavaScript, sans framework ni étape de build) en français, arabe (de droite à gauche) et anglais. Il se conçoit d'abord pour le téléphone.

**Pourquoi ce choix technique ?** Le site n'a besoin d'aucun serveur. Il s'héberge gratuitement sur Vercel ou GitHub Pages, se charge vite et se met à jour en modifiant quelques fichiers texte. Le seul élément « serveur » est le formulaire, et Google Apps Script s'en charge gratuitement, directement dans la feuille Google Sheets.

---

## 1. Structure

```
index.html              Page unique ; les 5 vues sont affichées selon l'adresse (#accueil, #candidature…)
css/styles.css          Toute la mise en forme (mobile d'abord, RTL, thème clair/sombre)
js/config.js            ← FAITS À CONFIRMER : logo, portrait, slogan, date/heure/lieu, LinkedIn, ordre des galeries
js/content.js           ← TOUS LES TEXTES en FR / AR / EN
js/form-config.js       ← QUESTIONS DU FORMULAIRE + adresse du script Google (GOOGLE_SCRIPT_URL)
js/img-dims.js          Tailles des vignettes (généré, ne pas modifier)
js/app.js               Logique : navigation, langues, galeries, agrandissement, envoi du formulaire
assets/photos/          14 photos (pXX-s.webp = vignette, pXX.webp = grande taille)
assets/certs/           13 certificats (même principe)
assets/brand/           Logo CFC, logo Masterclass, portrait (original, détouré, visage), favicon
apps-script/Code.gs     Script à coller dans Google Sheets (réception des réponses)
```

### Pages
Le menu a été simplifié en **5 entrées**, comme le brief le permet (« tu peux le mettre avec une des pages d'avant… que le site soit clair et fluide ») :

| Menu | Contenu |
|---|---|
| Accueil | Présentation, invitation à la présentation, « Déjà au travail pour le CFC » |
| Ma candidature | Présentation personnelle, les 3 « Pourquoi », message aux membres |
| Mon parcours | Parcours académique, galerie photos (sans légendes), certificats, compétences, LinkedIn |
| Vision & club | Page teaser « Ma vision » (rien n'est révélé), puis identité du club et organigramme |
| Vos avis | Formulaire relié à Google Sheets |

Aucune section « Langues », aucun lien vers les réseaux du club, aucun e-mail du club, aucune description de département, comme demandé.

---

## 2. Mettre à jour le contenu

* **Portrait et logos** : fichiers dans `assets/brand/`, chemins en haut de `js/config.js`.
* **Slogan officiel** : « تكوَّنْ لِتكُون » et sa phrase anglaise, affichés tels quels (non traduits) dans la section « Le club ». À modifier dans `slogan` de `js/config.js` (`null` pour le masquer).
* **Date, heure, lieu de la présentation** : remplir `presentation` dans `js/config.js`. Tant qu'un champ vaut `null`, le site affiche « Bientôt annoncé ».
* **Textes** : `js/content.js`. Les textes français et arabes viennent du brief. Les textes anglais, et les quelques libellés arabes que le brief ne traduisait pas (compétences, organigramme, parcours académique), ont été traduits fidèlement : **à faire relire par Nehla**.
* **Photos / certificats** : ajouter les fichiers `.webp` dans le dossier, puis ajouter leur identifiant dans la liste `photos` ou `certificates` de `js/config.js`.

---

## 3. Le formulaire « Vos avis »

Le formulaire suit la feuille Google **CFC_Vos_Avis_Reponses**, onglet **Reponses** : Horodatage · Ancienneté au club · Département · Ce que vous appréciez au CFC · Ce que vous aimeriez voir davantage · Note de communication · Idée pour s'impliquer · Suggestion libre · Nom (facultatif).

* Seules **Ancienneté au club** et **Département** sont obligatoires, comme l'indique l'onglet « Guide ».
* Les valeurs envoyées sont exactement celles que comptent les formules de l'onglet « Resume » : « Moins de 3 mois », « De 3 à 12 mois », « Plus d'un an », FA, RE, HR, MC, IT, « Pas encore de département ». La note est un nombre de 1 à 5.
* La date est écrite au format `08/12/2026 14:35`.

Pour modifier une question : `js/form-config.js` (libellés) et le tableau `ALLOWED` en haut de `apps-script/Code.gs`. Le `column` doit être **exactement** l'en-tête de la ligne 1 de « Reponses ».

### Brancher le formulaire (5 minutes, depuis le compte qui possède la feuille)
1. Ouvrir la feuille Google → **Extensions → Apps Script**.
2. Effacer le contenu de `Code.gs`, coller tout le contenu de `apps-script/Code.gs`, puis **Enregistrer**.
3. *(Facultatif)* Choisir la fonction `testInsert` → **Exécuter** → accepter les autorisations. Une ligne « TEST » apparaît dans « Reponses » : la supprimer ensuite.
4. **Déployer → Nouveau déploiement** → roue dentée → **Application Web**
   * Exécuter en tant que : **Moi**
   * Qui peut accéder : **Tout le monde**
   * **Déployer**, autoriser, puis copier l'**URL de l'application Web** (elle se termine par `/exec`).
5. Coller cette URL dans `js/form-config.js` : `window.GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/…/exec";`

La feuille reste privée : le script écrit au nom de sa propriétaire, les membres n'ont jamais accès à la feuille.
Si le script est modifié plus tard : **Déployer → Gérer les déploiements → modifier → Version : nouvelle version** (l'URL reste la même).

### Ce que fait le script
* Une nouvelle ligne par réponse, juste après la dernière ligne remplie ; chaque valeur va dans sa colonne **selon le nom de l'en-tête**.
* N'écrit que les cellules du formulaire : « Resume » et « Guide » ne sont jamais touchés.
* Refuse les valeurs hors liste, ignore les doubles envois (identifiant unique + verrou), neutralise les textes commençant par `=`, `+`, `-` ou `@`, champ invisible anti-robots.

---

## 4. Mise en ligne

**Vercel** (le plus simple) : se connecter sur vercel.com → *Add New → Project* → importer le dépôt GitHub, ou glisser le dossier avec `npx vercel`. Framework : *Other*, sans commande de build, dossier de sortie : la racine.

**GitHub Pages** : pousser le dossier sur un dépôt → *Settings → Pages* → *Deploy from a branch* → `main` / racine.

---

## 5. Points encore à confirmer
* Date, heure et lieu ou lien de la présentation.
* Déploiement du script Google (section 3) et URL à coller dans `js/form-config.js`.
* Relecture des traductions anglaises et des libellés arabes ajoutés.
* Dans le brief, la phrase arabe sur les visites d'entreprise disait « خمس مؤسسات » (cinq entreprises), alors que le français dit « plus de 5 ». Le site utilise « أكثر من خمس مؤسسات » pour s'accorder avec le français.
