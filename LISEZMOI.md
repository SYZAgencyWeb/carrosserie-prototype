# Site carrosserie (prototype)

Ouvrir `index.html` d'un double-clic : tout marche sans installation.

## Mettre les infos du client
Tout est dans `infos.js` : nom, ville, téléphone, email, adresse, horaires, services, questions, photos, teinte.
Mettre ses photos dans `images/` et noter leur nom dans `infos.js`.
Le jour de la mise en ligne : `prototype: false`.

## Avant la mise en ligne
- Brancher l'envoi des demandes de devis (dans le prototype, rien n'est envoyé).
- Remplacer les avant/après et les photos d'exemple par celles du garage.
- Faire relire les services, les délais et les réponses aux questions par le garage.
- Ajouter les mentions légales et la politique de confidentialité.
- Retirer la ligne `noindex` et mettre le vrai titre dans `index.html`.
- Garder le crédit de la voiture 3D en bas de page : la licence CC BY 4.0 l'exige.

## Fichiers
- `index.html`, `style.css`, `site.js` : la page.
- `3d/` : la voiture et la scène, prêtes à l'emploi.
- `source/scene.js` : le code de la scène. Après une modification, dans `source/` : `npm install` puis `npm run scene`.
- `source/images/` : refait toutes les images d'exemple. Changer `#0a3cff` dans `essai.html` pour la teinte du client, puis `node source/images/images.mjs`.
