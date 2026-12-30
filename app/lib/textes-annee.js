// L'année lue sur l'arbre de naissance : six domaines, cinq planètes lentes. titre | ce qui se passe | le geste | à éviter
export const DOMAINES = {
  identite: ['Identité personnelle', 'Votre place, votre image, votre façon d’être'], argent: ['Argent', 'Ce que vous gagnez, gardez et partagez'], relations: ['Relations', 'Le couple, les proches, les associés'],
  profession: ['Profession', 'Le métier, la réputation, les projets'], sante: ['Santé', 'Le rythme, le corps, le repos'], energie: ['Source d’énergie', 'Ce qui vous recharge et vous donne envie'],
};
const lire = (t) => Object.fromEntries(t.trim().split('\n').map((l) => { const [k, titre, texte, geste, evite] = l.split('|'); return [k, { titre, texte, geste, evite }]; }));
export const CARTES = {
  Jupiter: lire(`
identite|L’année où vous prenez plus de place.|Jupiter agrandit ce qu’il touche. Votre présence s’affirme, et l’on vient vers vous plus facilement.|Présentez-vous autrement : une nouvelle photo, une phrase claire sur ce que vous faites, une première prise de parole.|Promettre plus que ce que vos journées peuvent contenir.
argent|Les portes s’ouvrent, à condition de compter.|Jupiter soutient votre sphère de l’argent. Une occasion, une hausse ou un soutien peut se présenter. Il agrandit aussi les dépenses.|Fixez votre prix avant qu’on vous le demande. Mettez de côté une part fixe de chaque entrée.|Dépenser une rentrée avant qu’elle arrive.
relations|Le cercle s’agrandit.|Jupiter ouvre vos liens : une rencontre utile, une réconciliation, un engagement plus généreux.|Dites oui à une invitation que vous refusez d’habitude. Présentez deux personnes l’une à l’autre.|Idéaliser une personne nouvelle en une semaine.
profession|Une année pour viser plus haut.|Jupiter éclaire votre métier. Votre travail devient plus visible et des responsabilités peuvent suivre.|Demandez un bilan, un titre ou un tarif à la hauteur. Montrez trois résultats précis.|Dire oui à chaque projet parce que l’élan est là.
sante|Le corps suit, si vous gardez la mesure.|Jupiter apporte de la vitalité et du confort. Il pousse aussi à l’excès : trop de table, trop d’engagements.|Ajoutez une bonne habitude à la fois. Une marche de vingt minutes, à heure fixe, suffit pour commencer.|Remplacer un avis médical par cette lecture.
energie|L’envie revient.|Jupiter touche votre source de joie. Ce que vous aimiez enfant, l’art, le jeu ou l’amour, reprend de la couleur.|Réservez deux heures par semaine à une activité sans but utile.|Remplir chaque moment libre avec un projet.
`),
  Saturne: lire(`
identite|L’année où vous devenez plus vous-même.|Saturne retire ce qui ne vous ressemble plus. Une décision peut vous revenir entièrement : elle vous rend plus solide.|Choisissez une seule chose que vous voulez être capable de faire dans un an, et avancez chaque semaine.|Prendre une fatigue passagère pour un échec.
argent|L’année où l’on met les comptes au clair.|Saturne demande de l’ordre : dettes, prêts, contrats, prix trop bas. Ce que vous rangez maintenant tient longtemps.|Écrivez ce que vous devez et ce que l’on vous doit. Réglez une ligne par mois.|Prêter ou emprunter sans écrit, même avec un proche.
relations|Le lien solide reste, le reste se clarifie.|Saturne met vos liens à l’épreuve du réel. Vous voyez ce que chacun donne vraiment, vous compris.|Dites une limite que vous taisez depuis longtemps, avec une phrase courte.|Rompre à chaud, ou rester par peur du vide.
profession|Plus de responsabilités, et des preuves à donner.|Saturne traverse votre métier. Le travail bien fini compte plus que les annonces.|Terminez ce qui est promis avant d’ajouter quoi que ce soit.|Accepter un poste flou pour le prestige.
sante|Un rythme simple plutôt qu’un grand programme.|Saturne rappelle les limites du corps. La régularité vous réussit mieux que l’effort.|Choisissez une heure de coucher fixe, cinq soirs sur sept. Faites les contrôles que vous repoussez.|Remplacer un avis médical par cette lecture.
energie|Une joie plus sobre, qui dure.|Saturne trie vos plaisirs. Ceux qui restent sont ceux qui vous nourrissent vraiment.|Gardez une seule passion et donnez-lui un jour fixe.|Vous interdire tout repos tant que tout n’est pas fini.
`),
  Uranus: lire(`
identite|L’année où vous changez de peau.|Uranus réveille votre besoin de liberté. Une ancienne image de vous ne tient plus.|Essayez une nouveauté visible pendant un mois, puis décidez si vous la gardez.|Vouloir tout changer en une semaine.
argent|Des revenus moins réguliers, des idées neuves.|Uranus bouscule vos habitudes d’argent. Une source inattendue peut apparaître, une autre s’arrêter.|Préparez une réserve de deux mois et testez une deuxième source de revenu, en petit.|Miser une somme importante sur une promesse rapide.
relations|Plus d’air dans vos liens.|Uranus demande de la liberté. Un lien figé se réveille, ou s’ouvre autrement.|Proposez à l’autre une façon nouvelle de passer du temps ensemble.|Couper un lien sur un coup de tête.
profession|Le métier prend un virage.|Uranus apporte de l’imprévu : un nouvel outil, une autre équipe, une envie d’indépendance.|Apprenez une compétence nouvelle, une heure par semaine, et montrez-la.|Démissionner sans plan pour les trois mois suivants.
sante|Vos nerfs demandent du calme.|Uranus accélère le rythme. Le sommeil et les écrans deviennent vos vrais réglages.|Éteignez les écrans une heure avant le coucher. Bougez un peu chaque jour.|Remplacer un avis médical par cette lecture.
energie|L’inattendu vous recharge.|Uranus réveille votre créativité. L’envie vient en dehors des chemins habituels.|Faites une chose pour la première fois, chaque mois.|Chercher la surprise pour fuir une question sérieuse.
`),
  Neptune: lire(`
identite|Une image de vous s’adoucit.|Neptune rend les contours flous. Vous vous cherchez un peu, et votre sensibilité devient une force.|Tenez un carnet : une ligne par jour sur ce que vous avez vraiment ressenti.|Vous décrire uniquement avec les mots des autres.
argent|Le sens compte, les chiffres aussi.|Neptune brouille les comptes : oublis, promesses vagues, générosité mal placée.|Regardez vos comptes à jour fixe, chaque semaine, dix minutes.|Signer ce que vous n’avez pas compris.
relations|Aimer la personne réelle.|Neptune apporte de la tendresse et des illusions. Vous pouvez attendre de l’autre ce qui n’a jamais été dit.|Demandez clairement une chose, une seule, au lieu d’espérer que l’autre devine.|Vouloir sauver une personne malgré elle.
profession|Le sens compte autant que le titre.|Neptune passe sur votre vocation. Un métier vide de sens fatigue, une cause vous redonne de l’élan.|Écrivez à quoi sert votre travail, en une phrase. Ajustez une tâche dans ce sens.|Accepter un rôle mal défini parce que l’idée est belle.
sante|Le repos est votre premier soin.|Neptune vous rend sensible à l’ambiance, au bruit, à la fatigue des autres.|Prenez un vrai moment de silence chaque jour, même dix minutes.|Remplacer un avis médical par cette lecture.
energie|Une source plus intérieure.|Neptune vous recharge par la musique, l’eau, la prière ou la création.|Gardez un rendez-vous par semaine avec ce qui vous dépasse et vous apaise.|Vous évader au lieu de vous reposer.
`),
  Pluton: lire(`
identite|Une ancienne version de vous s’achève.|Pluton travaille lentement et en profondeur. Vous ne voulez plus faire semblant.|Nommez une habitude qui appartient à votre ancienne vie, et arrêtez-la.|Tout contrôler pour ne pas sentir le changement.
argent|Reprendre la main sur l’argent partagé.|Pluton touche le pouvoir de l’argent : héritage, dettes, comptes communs, dépendance.|Mettez par écrit qui paie quoi, et qui décide de quoi.|Utiliser l’argent pour garder quelqu’un.
relations|Un lien se transforme en profondeur.|Pluton fait remonter ce qui était caché. La vérité demande du courage, puis elle libère.|Parlez d’un seul sujet difficile, avec une date et une heure choisies ensemble.|Le silence qui punit.
profession|Votre pouvoir au travail change de forme.|Pluton défait une position pour en préparer une autre. Votre influence peut grandir.|Repérez ce que vous savez faire mieux que personne, et transmettez une partie du reste.|Entrer dans une lutte de pouvoir sans but clair.
sante|Aller à la racine d’une habitude.|Pluton montre ce qui épuise en silence. Un vrai changement de rythme devient possible.|Choisissez une habitude à arrêter, et dites-le à quelqu’un qui vous soutient.|Remplacer un avis médical par cette lecture.
energie|Une force qui remonte de loin.|Pluton réveille un désir ancien. Il demande de l’honnêteté sur ce que vous voulez vraiment.|Écrivez ce que vous feriez si personne ne devait l’apprendre. Gardez-en une part.|Brûler toutes vos forces pour un seul but.
`),
};
export const TEMPS = [
  ['Semer', 'Yod', 'Décidez. Lancez une seule chose.', 'C’est le temps du feu et de l’intention. Ce que vous commencez maintenant donne sa couleur à toute l’année.'],
  ['Nourrir', 'Hé', 'Entourez-la de soin et de monde.', 'C’est le temps de l’eau. Votre projet a besoin de liens, de patience et d’attention.'],
  ['Montrer', 'Vav', 'Rendez-la visible, faites-la grandir.', 'C’est le temps de l’air. Parlez, partagez, laissez les autres vous répondre.'],
  ['Récolter', 'Hé final', 'Gardez ce qui marche, préparez la suite.', 'C’est le temps de la terre. Comptez, rangez, remerciez, puis laissez reposer.'],
];
export const MOIS_SPHERE = {
  Binah: 'Mettez de l’ordre et tenez un cadre simple.', Chesed: 'Ouvrez, demandez, faites confiance.', Geburah: 'Tranchez une chose, et bougez votre corps.', Tiferet: 'Montrez ce que vous faites et ce que vous êtes.',
  Netzach: 'Faites de la place au plaisir et aux liens.', Hod: 'Écrivez, apprenez, triez vos idées.', Yesod: 'Prenez soin de la maison et de vos émotions.',
};
export const MOIS_MAISON = ['votre image et vos débuts', 'vos revenus et vos dépenses', 'vos échanges et vos déplacements', 'votre foyer et votre famille', 'vos plaisirs, vos enfants et vos créations', 'votre travail quotidien et votre santé', 'votre couple et vos associés', 'l’argent partagé et les grands tris', 'vos études, vos voyages et votre foi', 'votre métier et votre réputation', 'vos amis et vos projets communs', 'votre repos et votre vie intérieure'];
