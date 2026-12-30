// Ce que chaque sphère change dans la vie de tous les jours : [travail et argent, relations, énergie].
// h : la sphère porte au moins une planète ; r : elle est au repos.
export const VIE = {
  Malkuth: { h: ['Votre façon d’arriver compte autant que votre compétence. Soignez les cinq premières minutes d’un rendez-vous.', 'Les autres vous connaissent d’abord par vos gestes. Un acte tenu parle mieux qu’une promesse.', 'Le corps est votre premier outil. Marcher, cuisiner ou ranger remet vos idées en place.'] },
  Yesod: {
    h: ['Vous travaillez mieux dans un lieu où vous vous sentez en sécurité. L’ambiance pèse sur vos résultats plus que vous ne le dites.', 'Vous captez l’humeur des autres. Vérifiez avant de conclure : une question évite souvent une peine.', 'Votre énergie suit votre sommeil et vos émotions. Une journée lourde demande une vraie soirée calme.'],
    r: ['Vous séparez facilement le travail et les sentiments. Pensez à regarder aussi le climat de l’équipe.', 'Vos proches ne devinent pas toujours ce qui vous touche. Dites-le avec un mot simple.', 'La fatigue émotionnelle se remarque tard chez vous. Prévoyez du repos avant d’en avoir besoin.'],
  },
  Hod: {
    h: ['Écrire, expliquer, organiser : c’est là que l’on a besoin de vous. Faites payer aussi le temps de réflexion.', 'Vous comprenez vite, parfois avant la fin de la phrase. Laissez l’autre terminer, le lien y gagne.', 'Votre tête se fatigue avant votre corps. Dix minutes sans écran valent mieux qu’un café.'],
    r: ['Votre intuition arrive avant vos arguments. Notez-les ensuite, pour convaincre plus facilement.', 'Les longues explications vous lassent. Demandez à l’autre l’essentiel en une phrase.', 'Votre esprit se repose bien quand les choses sont écrites. Une petite liste suffit.'],
  },
  Netzach: {
    h: ['Vous donnez le meilleur quand l’activité vous plaît. Choisissez vos projets aussi avec l’envie, pas seulement avec le gain.', 'Votre charme ouvre des portes. Montrez aussi ce qui vous déplaît, avant que l’élan ne retombe.', 'Le plaisir vous recharge vraiment. Donnez-lui une place dans la semaine, comme à un rendez-vous.'],
    r: ['Vous pouvez travailler longtemps sans y prendre goût. Ajoutez une petite chose agréable à chaque tâche pénible.', 'Vos proches peuvent douter de votre envie d’être là. Montrez-la par une invitation simple.', 'Vous oubliez de vous faire plaisir, puis tout devient gris. Un moment beau par jour change le ton.'],
  },
  Tiferet: {
    h: ['Vous avez besoin que votre nom soit lié à votre travail. Cherchez les places où l’on voit ce que vous faites.', 'Vous rassemblez les gens autour de vous. Gardez aussi un espace où vous n’avez rien à prouver.', 'Votre énergie monte quand vous êtes en accord avec vous-même. Un rôle joué trop longtemps vous épuise.'],
    r: ['Votre travail parle avant vous. Prenez l’habitude de dire « c’est moi qui l’ai fait ».', 'On peut vous croire sans besoin. Dites une chose personnelle de temps en temps, même petite.', 'Vous vous oubliez dans les projets des autres. Gardez une heure par semaine pour ce qui n’est qu’à vous.'],
  },
  Geburah: {
    h: ['Vous savez agir sous pression et trancher. Fixez vos prix et vos délais dès le début, sans vous excuser.', 'Vous défendez les vôtres avec force. Annoncez vos limites calmement, avant d’être à bout.', 'Vous avez de grandes réserves, puis un arrêt net. Le sport et les pauses fixes évitent la casse.'],
    r: ['Vous évitez les rapports de force, et cela peut vous coûter de l’argent. Préparez votre refus à l’avance, par écrit.', 'On peut prendre votre calme pour un accord. Un « non, pas cette fois » suffit.', 'Votre énergie revient quand vous finissez une chose. Coupez une tâche en deux, et terminez la première moitié.'],
  },
  Chesed: {
    h: ['Vous voyez les occasions et vous entraînez les autres. Comptez avant de promettre : votre générosité a un prix.', 'Vous donnez beaucoup. Laissez aussi les autres vous aider, sans rendre aussitôt.', 'L’espoir vous met en mouvement. Évitez de remplir l’agenda parce que tout semble possible.'],
    r: ['Vous sous-estimez parfois ce que vous pouvez demander. Annoncez un prix un peu plus haut, puis taisez-vous.', 'La confiance vient lentement chez vous. Accordez-la par petites étapes, et dites-le.', 'Le doute vous fatigue plus que l’effort. Relisez ce que vous avez déjà réussi.'],
  },
  Binah: {
    h: ['Vous bâtissez dans la durée : épargne, métier, maison. Choisissez une seule grande construction à la fois.', 'On s’appuie sur vous. Dites ce que cela vous demande, sinon personne ne le verra.', 'Vous tenez longtemps, et la fatigue se cache. Posez un jour de repos avant la fin du projet.'],
    r: ['Les règles et les papiers vous pèsent. Confiez-les, ou donnez-leur une heure fixe dans la semaine.', 'Vous vivez bien sans tout prévoir. Rassurez ceux qui ont besoin d’une date.', 'Votre rythme change souvent. Deux habitudes stables suffisent à vous tenir.'],
  },
  Chokmah: { h: ['Vos bonnes idées arrivent quand vous ne les cherchez pas. Gardez de quoi les noter.', 'Certaines rencontres vous ouvrent l’esprit d’un coup. Donnez-leur du temps.', 'Le silence nourrit cette sphère. Cinq minutes le matin, avant le téléphone, suffisent.'] },
  Keter: { h: ['Un travail sans sens vous vide, même bien payé. Écrivez en une ligne à quoi le vôtre sert.', 'Vous êtes plus que vos rôles. Un lien qui respecte cela vous fait grandir.', 'La prière, la nature ou la musique : revenez souvent à ce qui vous dépasse.'] },
};
