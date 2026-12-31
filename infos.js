/* ============================================================
   TOUT CE QUI CHANGE POUR LE CLIENT EST ICI.
   Remplacer les textes entre guillemets, enregistrer, c'est tout.
   ============================================================ */
window.INFOS = {
  prototype: true,                       // false le jour de la mise en ligne

  nom: ['CARROS', 'SERIE'],              // en deux morceaux : le premier plein, le second en contour
  nomColle: true,                        // true : les deux morceaux forment un seul mot ; false : espace entre les deux
  nomComplet: 'Carrosserie',
  ville: 'Votre ville',
  telephone: '01 99 00 12 34',           // numéro fictif
  email: 'contact@exemple.fr',
  whatsapp: '',                          // ex. '33612345678' ; vide = pas de bouton
  adresse: ['12 rue de l’Exemple', '75000 Votre ville'],
  itineraire: '',                        // lien Google Maps ; vide = pas de bouton
  avisGoogle: '',                        // lien vers les avis ; vide = emplacement d'exemple

  teinte: 'bleu',                        // bleu, cuivre, rouge, vert, jaune ou nacre

  horaires: {                            // [] = fermé
    Lundi:    ['08:30-12:00', '14:00-18:30'],
    Mardi:    ['08:30-12:00', '14:00-18:30'],
    Mercredi: ['08:30-12:00', '14:00-18:30'],
    Jeudi:    ['08:30-12:00', '14:00-18:30'],
    Vendredi: ['08:30-12:00', '14:00-18:00'],
    Samedi:   ['09:00-12:00'],
    Dimanche: []
  },

  services: [
    { titre: 'Carrosserie et redressage', texte: 'Portière enfoncée, aile froissée, pare-chocs arraché : on redresse ce qui peut l’être, on remplace le reste.', image: 'images/service-tole.webp' },
    { titre: 'Peinture en cabine', texte: 'Un élément ou la voiture entière, à la teinte exacte de votre code peinture.', image: 'images/service-peinture.webp' },
    { titre: 'Débosselage sans peinture', texte: 'Grêle, coup de portière, petit impact : la bosse repart par l’intérieur, la peinture d’origine reste.', image: 'images/service-debosselage.webp' },
    { titre: 'Vitrage et optiques', texte: 'Pare-brise, vitre latérale, phares ternis ou cassés.', image: 'images/service-vitrage.webp' },
    { titre: 'Jantes', texte: 'Rayures de trottoir, voile, changement de couleur.', image: 'images/service-jantes.webp' },
    { titre: 'Polissage et protection', texte: 'Micro-rayures, voile terne, protection de la peinture.', image: 'images/service-polissage.webp' }
  ],

  // Remplacer par de vraies réparations du garage : même angle, avant puis après.
  avantApres: [
    { titre: 'Portière', avant: 'images/avant-portiere.webp', apres: 'images/apres-portiere.webp' },
    { titre: 'Aile avant', avant: 'images/avant-aile.webp', apres: 'images/apres-aile.webp' },
    { titre: 'Aile arrière', avant: 'images/avant-arriere.webp', apres: 'images/apres-arriere.webp' }
  ],

  photos: [
    { image: 'images/atelier-1.webp', legende: 'Ici, la façade du garage' },
    { image: 'images/atelier-2.webp', legende: 'Ici, la cabine de peinture' },
    { image: 'images/atelier-3.webp', legende: 'Ici, l’équipe au travail' },
    { image: 'images/atelier-4.webp', legende: 'Ici, une voiture prête à partir' }
  ],

  faq: [
    ['Combien coûte une réparation ?', 'Tout dépend de la surface touchée, de la teinte et des pièces à changer. Envoyez vos photos : elles donnent une première idée. Le devis définitif se fait devant la voiture.'],
    ['Combien de temps dure la réparation ?', 'Un débosselage sans peinture peut se faire dans la journée. Dès qu’il y a de la peinture, il faut compter la préparation, la pose et le séchage. Le délai est noté sur le devis.'],
    ['La nouvelle peinture se verra-t-elle ?', 'La teinte est préparée d’après le code peinture de la voiture, puis ajustée à l’œil, car une peinture change avec les années. On déborde sur les panneaux voisins pour fondre le raccord.'],
    ['Suis-je obligé d’aller dans le garage de mon assurance ?', 'Non. La loi vous laisse choisir votre réparateur, même si votre assureur vous en propose un autre. Vérifiez seulement dans votre contrat si l’avance des frais ou la franchise changent.'],
    ['Que dois-je apporter ?', 'La carte grise, et en cas de sinistre le constat et le numéro de dossier donné par votre assurance.'],
    ['Prêtez-vous une voiture ?', 'Réponse à compléter avec le garage.']
  ]
};
