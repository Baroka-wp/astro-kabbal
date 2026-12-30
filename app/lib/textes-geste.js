// Renforcer le lien : chaque exercice part des deux cartes, jamais du seul type de lien.
// {X} = le prénom du proche. Aucun texte ne suppose le genre de la personne.
const table = (s, n) => Object.fromEntries(s.trim().split('\n').map((l) => { const c = l.split('|'); if (c.length !== n + 1) throw new Error(`Ligne à revoir : ${l}`); return [c[0], c.slice(1)]; }));

// Comment amener l'exercice, selon le lien.
export const INVITER = {
  partenaire: 'Un seul exercice par semaine. Annoncez-le, ne le glissez pas au milieu d’une dispute.',
  enfant: 'N’expliquez pas l’exercice à {X}. C’est vous qui changez d’abord, {X} suivra. Adaptez les mots à son âge.',
  parent: 'Ne présentez pas cela comme un travail sur votre relation. Commencez par votre part, et laissez {X} vous rejoindre.',
  ami: 'Dites simplement : « J’ai envie d’essayer quelque chose avec toi. » Une amitié accepte bien les jeux.',
  collegue: 'Restez sur le terrain du travail. Parlez de méthode, pas de sentiments, et commencez par votre part.',
  autre: 'Commencez par votre part. Si {X} s’y intéresse, proposez la suite.',
};

// La boucle : ce que vous faites sous tension | votre part.
export const BOUCLE_MOI = table(`
Binah|vous prenez tout en charge, sans le dire|Nommez une seule charge et confiez-la : « Peux-tu prendre ceci jusqu’à jeudi ? » Ne repassez pas derrière.
Chesed|vous donnez davantage, en espérant que cela se voie|Avant d’aider, dites ce que vous attendez en retour, même si c’est « rien ». Un retour espéré en silence devient une dette.
Geburah|vos phrases deviennent courtes et votre ton très poli|Dites la gêne dans les vingt-quatre heures, en une phrase : « Là, je n’étais pas d’accord. » Après ce délai, elle se transforme en dossier.
Tiferet|vous dites que tout va bien|Remplacez « ça va » par une note sur dix et une raison : « Quatre sur dix, j’ai mal dormi. »
Netzach|vous renoncez à ce qui vous ferait plaisir, et l’entrain disparaît|Dites une envie précise avant qu’elle ne tourne au reproche : « Samedi, j’ai envie de… »
Hod|vous expliquez, vous argumentez, vous reprenez depuis le début|Accordez-vous trois phrases. À la place de la quatrième, posez une question.
Yesod|vous guettez les signes que quelque chose ne va pas|Vérifiez au lieu d’interpréter : « J’imagine que tu m’en veux. C’est vrai ? »
`, 2);
// Ce que {X} en fait | ce qui arrête la boucle de son côté | le signe que cela marche.
export const BOUCLE_LUI = table(`
Binah|{X} en conclut qu’il faut tenir sans aide, et porte encore un peu plus|Offrez-lui ensuite une sortie : « Qu’est-ce que je peux enlever de ta liste, là, maintenant ? »|{X} vous confie une tâche sans s’excuser.
Chesed|{X} a l’impression que ses efforts ne comptent pas, et ouvre un compte en silence|Soldez ensuite ce compte : « Qu’as-tu fait pour moi que je n’ai pas vu ? »|{X} vous demande un service, simplement.
Geburah|{X} y voit une limite franchie, ne dit rien, et garde la facture pour plus tard|Demandez ensuite : « Qu’est-ce que tu n’as pas osé me dire cette semaine ? » Comptez jusqu’à dix avant de reparler.|{X} vous dit non sur une petite chose, sans colère.
Tiferet|{X} le prend comme un jugement, et remet son masque|Citez ensuite un fait précis de la semaine que vous avez admiré. Ne demandez rien juste après.|{X} vous parle d’un échec sans le déguiser.
Netzach|{X} perd l’envie de proposer quoi que ce soit|Dites ensuite : « Choisis, je suis. » Et suivez vraiment, sans négocier.|{X} propose de nouveau quelque chose, sans que vous le demandiez.
Hod|{X} analyse chaque mot, puis se tait faute de conclusion|Fermez ensuite le sujet à voix haute : « On décide ceci, et on n’y pense plus jusqu’à lundi. »|Le même sujet ne revient pas deux fois dans la semaine.
Yesod|{X} imagine une distance bien plus grande que la vraie|Si vous avez besoin de calme, donnez l’heure de votre retour : « Je reviens à 20 h. » Puis soyez à l’heure.|{X} vous laisse partir sans vérifier trois fois que tout va bien.
`, 3);

// La friction la plus serrée entre les deux cartes : votre planète > la sienne | à faire | signe.
export const NOEUD = table(`
Soleil>Soleil|Partagez les territoires. Chacun choisit deux domaines où sa voix tranche, sans recours. Écrivez-les. Pendant un mois, l’autre donne son avis une fois, pas deux.|Vous demandez l’avis de {X} sans craindre de perdre la main.
Lune>Lune|Créez un code à trois positions : « on parle », « à côté, sans parler », « j’ai besoin d’être tranquille ». Chacun annonce la sienne au moment de se retrouver. L’autre s’y tient sans demander pourquoi.|Un besoin de calme n’est plus pris pour un rejet.
Mercure>Mercure|Prenez le sujet qui revient toujours. Chacun écrit en deux lignes ce que l’autre veut vraiment. Comparez, puis corrigez jusqu’à pouvoir signer la version de l’autre.|Vous finissez une discussion avec moins de mots qu’au début.
Vénus>Vénus|Racontez chacun une attention de l’autre qui est tombée à plat, et celle qui aurait touché juste. Personne ne se justifie. Cette semaine, chacun offre à l’autre la bonne.|Vous savez dire ce qui touche {X}, et ce n’est pas ce qui vous touche, vous.
Mars>Mars|Trouvez un adversaire commun : une dette, un chantier, un record. Donnez-lui une date. Deux Mars face à face se battent. Côte à côte, ils avancent.|Vous parlez plus du chantier que de qui a raison.
Soleil>Lune|Avant d’annoncer une décision, dites à {X} ce qu’elle ne changera pas. Une phrase suffit. Annoncez ensuite.|{X} pose des questions sur votre idée au lieu de se fermer.
Lune>Soleil|{X} avance et croit que vous suivez. Parlez au moment où l’inquiétude commence, pas trois jours après : « Avant de continuer, j’ai besoin de savoir une chose. » Une seule.|{X} ralentit pour vous répondre, sans soupirer.
Soleil>Mercure|Demandez à {X} une critique par semaine sur un projet qui vous tient à cœur. Répondez « merci, je regarde », et rien d’autre avant le lendemain.|Une de ses remarques a changé votre projet, et vous le lui avez dit.
Mercure>Soleil|Gardez votre remarque jusqu’à pouvoir la tourner en question : « Que voulais-tu obtenir ? » Si la question suffit, jetez la remarque.|{X} vous montre son travail avant qu’il soit fini.
Soleil>Vénus|Une semaine sur deux, {X} décide du lieu, de l’ambiance et du programme d’un moment commun. Vous ne corrigez rien. Notez ce que vous avez découvert.|Vous avez aimé une chose que vous n’auriez jamais choisie.
Vénus>Soleil|Dites votre préférence avant de demander la sienne : « J’aimerais ceci. Et toi ? » Chaque « comme tu veux » coûte une pièce dans une boîte commune.|La boîte reste vide une semaine entière.
Soleil>Mars|Confiez à {X} un terrain entier, avec le droit de faire à sa façon et de se tromper. Demandez une seule chose : le résultat, à une date.|Vous découvrez une meilleure méthode que la vôtre.
Mars>Soleil|Laissez {X} finir, puis citez ce que vous garderiez de son idée. Ensuite seulement, donnez votre version. Faites-le surtout devant du monde.|{X} vous demande votre avis en premier.
Lune>Mercure|Annoncez la règle dès la première phrase : « Écoute-moi seulement », ou « Aide-moi à résoudre ». {X} n’a pas à deviner laquelle des deux.|{X} vous demande : « Tu veux que j’écoute ou que j’aide ? »
Mercure>Lune|Quand {X} raconte une peine, pas de solution pendant cinq minutes. Vous avez droit à deux phrases : « Et après ? » et « Qu’est-ce qui a été le plus dur ? »|{X} parle plus longtemps que d’habitude, puis va mieux sans votre conseil.
Lune>Vénus|Vous cherchez un refuge, {X} propose du plaisir. Demandez précisément : « Aujourd’hui, j’ai besoin de calme, pas d’une sortie. » La fois suivante, dites oui à sa sortie.|Vos deux façons de vous retrouver ont eu lieu dans le même mois.
Vénus>Lune|Vous offrez de beaux moments, {X} attend une présence régulière. Remplacez une surprise par une habitude minuscule, à la même heure, pendant trois semaines.|{X} vous attend à cette heure-là.
Lune>Mars|Quand une parole de {X} vous pique, dites « aïe », sur le moment, sans explication. {X} apprend où est la limite, sans procès.|{X} se reprend tout de suite, avant que vous ayez mal toute la journée.
Mars>Lune|Vos mots arrivent plus fort que vous ne le croyez. Avant un reproche, baissez la voix et retirez « toujours » et « jamais ». Une heure après, demandez à {X} ce qui lui est resté.|Ce que {X} a retenu ressemble à ce que vous vouliez dire.
Mercure>Vénus|Pendant une semaine, ajoutez une ligne chaleureuse et vraie en tête de chaque message pratique envoyé à {X}. Relisez-le comme si vous le receviez.|{X} répond plus vite, et plus longuement.
Vénus>Mercure|Vous adoucissez tellement que {X} ne voit pas la demande. Dites-la d’abord, toute nue : « Je voudrais que… » La douceur vient après.|{X} fait ce que vous avez demandé, sans demander ce que vous vouliez dire.
Mercure>Mars|Donnez la conclusion en premier. N’expliquez que si {X} le demande. Sur un désaccord, écrivez au lieu de répondre à chaud.|{X} vous écoute jusqu’au bout.
Mars>Mercure|{X} a besoin de comprendre avant d’agir. Accordez-lui trois questions d’avance : trois questions, trois réponses, puis on y va.|Vous partez plus tard, et vous n’avez rien à refaire.
Vénus>Mars|Donnez un feu vert ou un feu rouge, jamais d’orange : « Pas aujourd’hui. Demain, oui. » {X} supporte mieux un non net qu’un silence.|{X} cesse d’insister.
Mars>Vénus|Ralentissez le début. Dix minutes sans but avant de proposer, demander ou décider quelque chose. Laissez {X} choisir le moment de passer à la suite.|{X} vient vers vous en premier.
`, 2);

// La Lune : ce qui apaise | le geste | le signe.
export const LUNE = table(`
Bélier|bouger tout de suite, et parler ensuite|Au prochain mauvais jour, ne demandez pas « qu’est-ce qu’il y a ? ». Proposez dix minutes d’action : sortir, ranger, porter quelque chose. Les mots viendront en route.|{X} se met à parler pendant que vos mains sont occupées.
Taureau|le confort du corps : manger, s’asseoir, ralentir|Avant une discussion sérieuse, réglez le confort : un repas, une chaise, du calme. Essayez deux fois, et comparez avec vos échanges debout, entre deux portes.|La même discussion dure moitié moins longtemps.
Gémeaux|raconter, question après question|Posez trois questions de suite sur sa journée, chacune née de la réponse précédente. Aucun conseil pendant ce temps.|{X} vous apprend une chose que vous ne saviez pas.
Cancer|se rappeler que l’on compte pour quelqu’un|Retrouvez une photo, un message ou un objet d’un moment vécu ensemble. Montrez-le, et racontez ce que {X} faisait ce jour-là.|{X} complète votre souvenir par un détail que vous aviez oublié.
Lion|un regard chaleureux sur l’effort fourni|Choisissez un effort de {X} que personne n’a remarqué. Racontez-le en détail : le jour, le geste, l’effet sur vous. Un simple « bravo » ne compte pas.|{X} se redresse, puis vous raconte la suite.
Vierge|un détail pratique enfin réglé|Repérez une petite chose qui agace {X} depuis des semaines : une fuite, un papier, un réglage. Réparez-la sans l’annoncer.|{X} s’en aperçoit avant vous, et respire.
Balance|sentir que les choses sont justes des deux côtés|Trouvez la décision que vous prenez toujours à la place de {X}, souvent sans y penser. Rendez-la-lui pendant un mois.|{X} donne son avis sans d’abord demander le vôtre.
Scorpion|la certitude que rien ne sera répété|Confiez à {X} une chose vraie que vous n’avez dite à personne. Ne demandez rien en échange. Sa porte s’ouvrira plus tard, à son heure.|{X} vous confie quelque chose, des jours après, sans prévenir.
Sagittaire|un horizon, une date, une suite|Ouvrez une carte ou un calendrier et placez ensemble un point : un lieu, un mois. Même petit, même lointain.|{X} reparle de ce point sans que vous l’ayez rappelé.
Capricorne|une fatigue prise au sérieux, sans apitoiement|Ne dites pas « repose-toi ». Demandez : « Quelle échéance te pèse ? » Puis retirez un obstacle précis avant cette date.|{X} vous parle d’une difficulté avant qu’elle soit réglée.
Verseau|de l’espace, sans soupçon|Offrez à {X} une demi-journée sans nouvelles ni comptes à rendre. Au retour, ne demandez pas « alors ? ». Laissez {X} commencer.|{X} raconte sans que vous ayez posé de question.
Poissons|ne pas avoir à s’expliquer|Partagez vingt minutes sans parler : une musique, de l’eau, une marche. À la fin, une seule question : « Elle était de quelle couleur, ta journée ? »|{X} répond par une image, et vous comprenez.
`, 3);

// La dispute : l'élément de Mars.
export const COLERE = { Feu: 'part vite et retombe vite', Terre: 'monte lentement, puis ne bouge plus', Air: 'passe par les arguments', Eau: 'se cache, puis déborde' };
export const DISPUTE = table(`
Feu-Feu|Deux feux ne règlent rien à chaud. Choisissez aujourd’hui un mot d’arrêt, un peu ridicule. Dès qu’il est dit, vingt minutes chacun de son côté. La reprise est obligatoire.|Le mot vous a fait rire au moins une fois.
Feu-Terre|Le Feu dit son problème en une minute, une seule fois. La Terre répond par une date, jamais par un silence : « Je te réponds demain soir. »|La réponse arrive à la date promise, et le sujet n’a pas été relancé.
Feu-Air|Le Feu veut une réaction, l’Air veut une raison. Le Feu dit d’abord ce qui a fait mal, sans rien prouver. L’Air le répète avec ses mots avant d’avoir le droit d’argumenter.|Vous entendez : « Oui, c’est exactement ça. »
Feu-Eau|Le Feu oublie en une heure, l’Eau s’en souvient des semaines. Le Feu revient réparer le jour même. L’Eau lui dit la phrase exacte qui a blessé, au lieu d’attendre que le Feu devine.|Aucune dispute ancienne ne ressort dans la nouvelle.
Terre-Terre|Deux murs : le premier pas coûte cher aux deux. Décidez-le à l’avance. Les mois pairs, c’est vous. Les mois impairs, c’est {X}. Peu importe qui a raison.|Le premier pas arrive dans la journée.
Terre-Air|L’Air change d’angle, la Terre reste sur un fait. Écrivez sur une feuille le seul fait dont vous discutez. Ce qui n’est pas sur la feuille attend une autre fois.|Vous finissez avec une décision écrite, et non trois sujets ouverts.
Terre-Eau|La Terre répare avec des actes, l’Eau attend des mots. Une réconciliation contient les deux : la Terre dit une phrase sur ce qu’elle a ressenti, l’Eau demande une chose concrète.|Personne ne dit plus : « Tu n’as rien compris. »
Air-Air|Vous gagnez des débats et vous perdez l’essentiel. Pendant dix minutes, chacun défend la position de l’autre. Arrêtez quand chacun reconnaît sa vraie pensée.|L’un de vous change d’avis à voix haute.
Air-Eau|L’Air explique, et l’Eau se sent seule. L’Air commence par une question sur l’émotion, sans « mais ». L’Eau nomme son besoin avant la fin, même maladroitement.|La conversation se termine par une demande, pas par un silence.
Eau-Eau|Chacun attend que l’autre devine. Une fois ce mois-ci, écrivez chacun une phrase qui commence par « Je ne t’ai pas dit que… ». Échangez les papiers, lisez en silence, répondez le lendemain.|Vous apprenez une chose que vous aviez devinée de travers.
`, 2);

// Le troc : une sphère habitée chez l'un, au repos chez l'autre. Ce que vous donnez | ce que vous demandez.
export const TROC = table(`
Binah|Prenez un projet que {X} laisse traîner. Coupez-le ensemble en trois étapes datées.|Montrez à {X} tout ce que vous avez commencé. Demandez-lui ce qu’il faut abandonner pour finir une seule chose.
Chesed|Trouvez une porte que {X} n’ose pas pousser, et présentez-lui la personne qui peut l’ouvrir.|Demandez à {X} jusqu’où oser : un prix, un délai, une place. Puis suivez son chiffre, pas le vôtre.
Geburah|Aidez {X} à écrire un « non » attendu depuis longtemps, et restez là pendant l’envoi.|Décrivez à {X} une situation où vous cédez toujours. Demandez-lui la phrase exacte à dire, et dites-la.
Tiferet|Poussez {X} à montrer un travail resté caché, et soyez au premier rang.|Demandez à {X} ce que vous cachez et qui mérite d’être vu. Montrez-le avant la fin du mois.
Netzach|Emmenez {X} faire une chose sans aucune utilité, et n’en tirez aucune leçon.|Laissez {X} choisir une heure de votre semaine, uniquement pour le plaisir.
Hod|Aidez {X} à mettre au clair une idée confuse : {X} parle, vous écrivez, {X} corrige.|Racontez à {X} un problème embrouillé. Demandez-lui de le résumer en une ligne.
Yesod|Partagez avec {X} votre façon de vous reposer : un lieu, une heure, aucune performance.|Demandez à {X} ce que votre visage dit ces jours-ci, avant vos mots.
`, 2);
