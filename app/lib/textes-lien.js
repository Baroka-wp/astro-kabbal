// La relation entre deux arbres. {X} = le prénom du proche. Aucun texte ne suppose le genre de la personne.
export const LIENS = { partenaire: 'Partenaire', enfant: 'Enfant', parent: 'Parent', ami: 'Ami ou amie', collegue: 'Collègue', autre: 'Autre' };

// Le titre dépend du côté où penche chacun des deux arbres (vous, puis {X}).
export const ACCORD = {
  'Rigueur-Rigueur': ['Deux bâtisseurs sous le même toit.', 'Vous tenez tous les deux le cadre. Le lien est solide, et il manque parfois de légèreté.'],
  'Rigueur-Miséricorde': ['Vous solidifiez, {X} élargit.', 'Vous cherchez ce qui tient, {X} cherche ce qui s’ouvre. Bien réglé, c’est un duo complet.'],
  'Rigueur-Équilibre': ['Vous cadrez, {X} relie.', '{X} sent l’ambiance pendant que vous posez les règles. Vous avancez bien quand vous écoutez ce signal.'],
  'Miséricorde-Rigueur': ['Vous lancez, {X} solidifie.', 'Votre élan va vite. {X} a besoin de temps pour dire oui, et ne dit pas toujours non.'],
  'Miséricorde-Miséricorde': ['Deux élans, peu de freins.', 'Vous vous donnez du courage et des idées. Il vous manque quelqu’un pour dire « on finit d’abord ».'],
  'Miséricorde-Équilibre': ['Vous ouvrez, {X} recentre.', '{X} ramène vos projets vers l’essentiel. Votre élan lui donne de l’air.'],
  'Équilibre-Rigueur': ['Vous reliez, {X} tranche.', 'Vous sentez les nuances, {X} veut une décision. Chacun protège l’autre d’un excès.'],
  'Équilibre-Miséricorde': ['Vous apaisez, {X} entraîne.', '{X} vous sort de votre réserve. Votre présence lui évite de s’éparpiller.'],
  'Équilibre-Équilibre': ['Deux cœurs au milieu de l’arbre.', 'Vous vous comprenez sans tout dire. Le risque est de laisser passer ce qui devrait être dit.'],
};
// Une même sphère habitée chez les deux.
export const COMMUN = {
  Binah: ['Construire à deux', 'Binah est habitée chez vous deux : vos projets tiennent dans la durée.'], Chesed: ['La confiance', 'Chesed est habitée chez vous deux : vous voyez grand ensemble, et vous vous encouragez.'],
  Geburah: ['Le courage', 'Geburah est habitée chez vous deux : vous savez vous dire les choses et vous battre pour ce qui compte.'], Tiferet: ['La fierté partagée', 'Tiferet est habitée chez vous deux : chacun a besoin de briller, et sait applaudir l’autre.'],
  Netzach: ['Le plaisir partagé', 'Netzach est habitée chez vous deux : les bons moments réparent beaucoup entre vous.'], Hod: ['La conversation', 'Hod est habitée chez vous deux : vous ne manquez jamais de sujets, et parler vous rapproche.'],
  Yesod: ['La sécurité', 'Yesod est habitée chez vous deux : vous sentez ce que l’autre vit avant les mots.'],
};
// Une sphère au repos chez l'un et habitée chez l'autre. [chez vous vide, chez X habitée] puis l'inverse.
export const APPORT = {
  Binah: ['{X} vous donne un cadre, et le goût de finir.', 'Vous donnez à {X} un cadre, et le goût de finir.'], Chesed: ['{X} vous ouvre à plus de confiance.', 'Vous ouvrez {X} à plus de confiance.'],
  Geburah: ['{X} vous aide à poser vos limites.', 'Vous aidez {X} à poser ses limites.'], Tiferet: ['{X} vous encourage à vous montrer.', 'Vous encouragez {X} à se montrer.'],
  Netzach: ['{X} remet du plaisir dans vos journées.', 'Vous remettez du plaisir dans les journées de {X}.'], Hod: ['{X} met des mots là où vous ressentez.', 'Vous mettez des mots là où {X} ressent.'],
  Yesod: ['{X} vous offre un endroit où souffler.', 'Vous offrez à {X} un endroit où souffler.'],
};
// Selon la sphère à travailler du proche : ce qui frotte, comment l'aider, comment {X} peut vous aider, ce qu'il faut éviter.
export const TRAVAIL = {
  Binah: { choc: ['Le poids non dit', '{X} porte beaucoup et ne le dit pas. Vous le découvrez quand la fatigue est déjà là.'], aide: 'Proposez une aide précise plutôt que « dis-moi si tu as besoin ». Par exemple : « Je m’occupe de cela jusqu’à vendredi. »', recoit: '{X} vous aide à penser long terme. Demandez-lui ce qui, selon son expérience, tiendra dans trois ans.', evite: ['Ajouter une tâche quand {X} soupire', 'Traiter son sérieux de froideur'] },
  Chesed: { choc: ['Le compte caché', '{X} donne sans rien dire, puis se sent peu payé de retour. Vous n’aviez pas vu le compte s’ouvrir.'], aide: 'Donnez avant que {X} ne demande, et faites-lui dire ce qui lui ferait plaisir. Puis laissez {X} recevoir sans plaisanter.', recoit: '{X} vous aide à croire à vos projets. Racontez-lui votre idée avant qu’elle soit parfaite.', evite: ['Refuser ses cadeaux ou les minimiser', 'Profiter d’un oui donné trop vite'] },
  Geburah: { choc: ['La colère froide', '{X} accumule puis tranche. Vous découvrez le problème trop tard.'], aide: 'Posez une question fermée, puis laissez une nuit : « Est-ce que cela te va, oui ou non ? Tu me réponds demain. »', recoit: '{X} vous aide à trancher. Demandez-lui de choisir avec vous une seule priorité.', evite: ['Insister quand {X} se tait', 'Rouvrir une vieille dispute pendant une nouvelle'] },
  Tiferet: { choc: ['Le masque', '{X} dit que tout va bien. Vous sentez le contraire, et la question directe ferme la porte.'], aide: 'Dites d’abord ce que vous appréciez, avec un exemple précis. Puis parlez de vous : {X} parlera de soi ensuite.', recoit: '{X} vous aide à prendre votre place. Laissez {X} vous dire où vous brillez.', evite: ['Reprendre {X} devant d’autres personnes', 'Comparer {X} avec quelqu’un de plus visible'] },
  Netzach: { choc: ['L’envie remise à plus tard', '{X} fait passer le reste avant le plaisir, puis perd l’envie. Vous le prenez pour vous.'], aide: 'Fixez une date pour un moment simple et agréable, et tenez-la. {X} a besoin de la certitude que le plaisir aura lieu.', recoit: '{X} vous rappelle ce que vous aimez vraiment. Demandez-lui de choisir une activité à deux.', evite: ['Se moquer de ses envies', 'Annuler au dernier moment un bon moment prévu'] },
  Hod: { choc: ['Trop de mots, ou aucun', '{X} analyse tout, puis se tait. Vous ne savez plus ce qui est décidé.'], aide: 'Résumez en une phrase : « Donc, on fait ceci, c’est bien cela ? » Écrivez la décision si elle compte.', recoit: '{X} vous aide à y voir clair. Présentez-lui votre problème et demandez-lui trois questions, pas trois réponses.', evite: ['Répondre à une analyse par une émotion trop forte', 'Changer de sujet au milieu d’une explication'] },
  Yesod: { choc: ['L’inquiétude qui déborde', '{X} sent un malaise et l’imagine plus grand. Un silence de votre part suffit à l’inquiéter.'], aide: 'Prévenez {X} quand vous avez besoin de calme, et dites quand vous reviendrez. Tenez cette petite promesse.', recoit: '{X} sent ce que vous cachez. Demandez-lui ce qui vous a paru différent chez vous ces jours-ci.'.replace('ce qui vous a paru différent chez vous', 'ce qui lui a semblé différent chez vous'), evite: ['Dire « tu te fais des idées »', 'Partir pendant une dispute sans dire quand vous revenez'] },
};
// Ce que change le type de lien.
export const TYPE = {
  partenaire: { cadre: 'Dans le couple, ce que vous n’avez pas dit pèse plus que ce que vous avez dit.', choc: ['Le rythme à deux', 'L’un veut décider maintenant, l’autre demain. Vous lisez un refus là où il y a une réflexion.'], evite: 'Décider sans l’autre parce que l’attente vous pèse', faire: ['Dix minutes à deux, sans téléphone. Chacun dit une limite qu’il n’a pas osé poser ce mois-ci.', 'Choisissez ensemble une soirée de la semaine qui reste à vous deux, et protégez-la.', 'Chacun écrit trois gestes de l’autre qui lui font du bien. Échangez les listes.'] },
  enfant: { cadre: 'Votre enfant lit vos actes avant vos paroles. Une règle claire l’apaise plus qu’une longue explication.', choc: ['Les changements de dernière minute', 'Vous improvisez, {X} se raidit et refuse en bloc.'], evite: 'Comparer avec un frère, une sœur ou vous au même âge', faire: ['Créez ensemble une règle de la maison, écrite avec ses mots, valable pour tout le monde.', 'Laissez {X} vous apprendre quelque chose pendant quinze minutes. Suivez ses consignes.', 'Inventez un petit rituel du soir, le même chaque jour de la semaine.'] },
  parent: { cadre: 'Entre générations, l’inquiétude prend souvent la forme d’un reproche.', choc: ['Le jugement', 'Un conseil sonne comme une critique. Vous vous justifiez, et l’échange se ferme.'], evite: 'Annoncer une grande décision devant toute la famille', faire: ['Demandez-lui de vous raconter une décision difficile prise à votre âge. Écoutez sans commenter.', 'Commencez une conversation par ce que vous avez reçu, puis dites votre choix sans demander la permission.', 'Faites ensemble une chose simple : cuisiner, marcher, trier des photos.'] },
  ami: { cadre: 'Une amitié tient sur la loyauté. Elle se fatigue quand tout repose sur la même personne.', choc: ['L’initiative', 'C’est souvent la même personne qui propose. L’autre finit par compter en silence.'], evite: 'Raconter ses confidences à d’autres', faire: ['Laissez {X} choisir le lieu et le moment de votre prochaine sortie.', 'Dites à {X} une chose précise que cette amitié a changée pour vous.', 'Demandez à {X} ce qui l’a gêné ces derniers mois, et remerciez pour la réponse.'.replace('ce qui l’a gêné', 'ce qui a été gênant')] },
  collegue: { cadre: 'À deux, vous couvrez tout un projet, à condition de dire qui décide.', choc: ['La vitesse', 'L’un annonce avant que l’autre ait vérifié. Le retour arrive tard et paraît sec.'], evite: 'Corriger {X} devant l’équipe', faire: ['Écrivez ensemble qui décide quoi sur votre prochain projet. Cinq lignes suffisent.', 'Avant le prochain lancement, demandez à {X} les deux risques principaux.', 'Finissez la semaine par dix minutes à deux : ce qui a marché, ce qui change lundi.'] },
  autre: { cadre: 'Vos rythmes diffèrent. Le lien devient simple quand chacun dit le sien.', choc: ['Le malentendu', 'Un silence paraît froid. Il ne parle peut-être pas de vous.'], evite: 'Deviner à sa place', faire: ['Au prochain échange, posez une question et laissez dix secondes de silence.', 'Demandez à {X} comment vous pouvez lui faciliter la vie cette semaine.', 'Dites clairement une chose que vous attendez, et une chose que vous n’attendez pas.'] },
};
// Rencontre de deux planètes personnelles : [accord, frottement]. Ordre alphabétique des deux noms.
export const RENCONTRE = Object.fromEntries(`
Lune-Lune|Vos humeurs se comprennent. Vous savez quand l’autre a besoin de calme.|Vos besoins ne tombent pas au même moment : l’un veut parler, l’autre se retirer.
Lune-Mars|L’un sent, l’autre agit : vous réagissez vite et bien ensemble.|Une parole vive touche une corde sensible. Laissez passer une heure avant de répondre.
Lune-Mercure|Vous arrivez à mettre des mots sur ce qui est ressenti.|L’un explique pendant que l’autre voudrait seulement être entendu.
Lune-Soleil|La volonté de l’un rassure le cœur de l’autre. C’est un accord profond.|L’un avance pendant que l’autre a besoin d’être rassuré. Dites les deux à voix haute.
Lune-Vénus|La tendresse circule facilement, surtout dans les petites attentions.|Vous ne montrez pas l’affection de la même façon. Demandez ce qui touche l’autre.
Mars-Mars|Vos énergies se renforcent. Un projet commun avance vite.|Deux volontés, un seul volant. Partagez les terrains au lieu de partager chaque décision.
Mars-Mercure|L’idée devient vite une action.|Le ton monte sur des détails. Écrivez avant de débattre.
Mars-Soleil|Vous vous donnez du courage.|Une rivalité discrète peut s’installer. Applaudissez d’abord, proposez ensuite.
Mars-Vénus|L’attirance et l’envie de faire ensemble sont vives.|L’un va vite, l’autre veut de la douceur. Ralentissez le début, tout le reste suit.
Mercure-Mercure|Vous pensez au même rythme. Les conversations vous nourrissent.|Vous entendez les mêmes mots, mais pas le même sens. Reformulez.
Mercure-Soleil|L’un éclaire ce que l’autre veut devenir.|Une remarque peut être prise pour un jugement. Commencez par ce qui est réussi.
Mercure-Vénus|Vous savez vous dire des choses agréables et vraies.|L’un veut du précis, l’autre du délicat. Une phrase peut être les deux.
Soleil-Soleil|Vos directions vont dans le même sens.|Chacun veut être reconnu en premier. Donnez à chacun son domaine.
Soleil-Vénus|Vous vous plaisez, et vous vous mettez en valeur.|Vos goûts et vos priorités diffèrent. Alternez, sans tenir de compte.
Vénus-Vénus|Vous aimez les mêmes choses, ou presque. Le plaisir est facile.|Vous n’aimez pas de la même façon. Ce n’est pas un manque d’amour.
`.trim().split('\n').map((l) => { const [k, a, b] = l.split('|'); return [k, [a, b]]; }));
// Comment parler à {X} : son Mercure (la parole) donne la manière, sa colonne donne le bon moment.
export const PARLER = {
  Bélier: ['Allez droit au but. {X} écoute mieux une phrase courte qu’une longue introduction.', '« J’ai une chose à te demander. »'], Taureau: ['Parlez calmement et donnez un exemple concret. {X} a besoin de temps avant de répondre.', '« Réfléchis-y tranquillement, on en reparle demain. »'],
  Gémeaux: ['Faites de l’échange un vrai dialogue. {X} pense en parlant et aime les questions.', '« Qu’est-ce que tu en penses, toi ? »'], Cancer: ['Commencez par rassurer. {X} entend d’abord le ton, ensuite les mots.', '« Tout va bien entre nous. Je voudrais juste te parler de quelque chose. »'],
  Lion: ['Reconnaissez d’abord ce qui est bien fait. {X} s’ouvre quand le respect est clair.', '« J’ai aimé la façon dont tu as fait cela. »'], Vierge: ['Soyez précis : un fait, une date, une demande. Le flou fatigue {X}.', '« Voici exactement ce qui m’aiderait. »'],
  Balance: ['Présentez les deux côtés, sans hausser la voix. {X} se ferme dans le conflit.', '« Cherchons ce qui serait juste pour nous deux. »'], Scorpion: ['Dites la vérité, même difficile. {X} sent tout de suite ce que vous cachez.', '« Je préfère te le dire franchement. »'],
  Sagittaire: ['Donnez le sens avant les détails. {X} suit quand le but lui parle.', '« Voilà où je voudrais que l’on arrive. »'], Capricorne: ['Préparez votre idée et respectez son temps. {X} écoute ce qui est sérieux et utile.', '« J’ai besoin de dix minutes, pour une décision. »'],
  Verseau: ['Laissez de la place aux idées différentes. {X} refuse surtout qu’on lui impose une réponse.', '« Tu verrais cela comment, à ta façon ? »'], Poissons: ['Choisissez un moment doux et parlez de ce que vous ressentez. {X} comprend mieux une image qu’un argument.', '« Je me sens un peu comme si… »'],
};
export const MOMENT = {
  Rigueur: 'Le bon moment : quand sa tâche est finie. Prévenez avant, plutôt que d’arriver par surprise.', Miséricorde: 'Le bon moment : pendant une activité, en marchant ou en cuisinant. Le face-à-face trop solennel refroidit l’échange.', Équilibre: 'Le bon moment : quand l’ambiance est calme. Si l’air est tendu, remettez la discussion au lendemain.',
};
// Le signal d'alerte selon la sphère à travailler du proche : ce que l'on voit, puis ce que l'on fait.
export const ALERTE = {
  Binah: ['{X} soupire, répond par un mot, et reprend encore une charge de plus.', 'N’attendez pas une demande. Retirez-lui une tâche précise le jour même.'],
  Chesed: ['{X} plaisante sur tout ce que les autres lui doivent, ou cesse soudain de proposer son aide.', 'Remerciez pour une chose précise, puis donnez à votre tour, sans condition.'],
  Geburah: ['Ses réponses deviennent courtes et très polies. Le calme semble trop net.', 'Demandez : « Quelle limite ai-je dépassée ? » Écoutez sans vous défendre.'],
  Tiferet: ['{X} répète que tout va bien, et se montre de moins en moins.', 'Proposez un moment à deux, loin des regards. Ne demandez pas de bilan.'],
  Netzach: ['{X} n’a plus envie de rien, même de ce qui lui plaisait.', 'Proposez une petite joie, courte et facile, à une date fixe.'],
  Hod: ['{X} revient sans cesse sur le même détail, ou ne dit plus rien du tout.', 'Aidez à poser les choses par écrit : un problème, un choix, une date.'],
  Yesod: ['{X} vérifie plusieurs fois si vous allez bien, ou s’isole sans explication.', 'Rassurez avec des mots simples, puis dites quand vous vous reverrez.'],
};
// Un geste de plus pour renforcer le lien, choisi pour la sphère que {X} travaille.
export const GESTE_LIEN = {
  Binah: 'Prenez une charge à sa place pendant une semaine, et dites laquelle.', Chesed: 'Offrez à {X} une petite chose sans raison, et refusez tout retour.', Geburah: 'Demandez à {X} une limite que vous devez mieux respecter, et tenez-la un mois.', Tiferet: 'Dites à {X}, devant quelqu’un, une qualité que vous admirez.',
  Netzach: 'Organisez une sortie que {X} aime, et occupez-vous de tout.', Hod: 'Écrivez à {X} une lettre d’une page : ce que vous n’avez jamais pris le temps de dire.', Yesod: 'Appelez ou voyez {X} à heure fixe, une fois par semaine, sans jamais l’oublier.',
};
// Ce que chaque lien peut faire de concret, en plus du geste de la semaine.
export const RENFORCER = {
  partenaire: ['Demandez-vous chaque dimanche : « De quoi as-tu besoin cette semaine ? »', 'Après une dispute, revenez l’un vers l’autre avant de dormir, même sans avoir tout réglé.', 'Choisissez un projet à deux pour les trois prochains mois.'],
  enfant: ['Donnez-lui dix minutes par jour, sans téléphone et sans consigne.', 'Quand une règle est cassée, parlez de l’acte, jamais de sa personne.', 'Le soir, demandez son meilleur moment de la journée, puis racontez le vôtre.'],
  parent: ['Appelez {X} une fois par semaine, même cinq minutes.', 'Demandez-lui une recette, une histoire ou un conseil, et servez-vous-en vraiment.', 'Dites merci pour une chose précise reçue pendant votre enfance.'],
  ami: ['Prenez des nouvelles sans rien demander, au moins une fois par mois.', 'Souvenez-vous d’une date qui compte pour {X}, et écrivez ce jour-là.', 'Créez un rendez-vous qui revient : un repas, une marche, un appel.'],
  collegue: ['Dites devant l’équipe une chose que {X} a bien faite.', 'Prévenez {X} d’un retard avant qu’on ne vous le demande.', 'Prenez un café ensemble sans parler du travail.'],
  autre: ['Prenez de ses nouvelles une fois ce mois-ci, sans rien attendre.', 'Retenez un détail important pour {X}, et parlez-en la prochaine fois.', 'Proposez une chose simple à faire ensemble.'],
};
