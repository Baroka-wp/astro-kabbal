// La lecture détaillée de l'année. Chaque ligne est choisie d'après le ciel de naissance et les passages réels de l'année.
const table = (t, n) => Object.fromEntries(t.trim().split('\n').map((l) => { const [k, ...v] = l.split('|'); if (v.length !== n) throw new Error(`Ligne incomplète : ${l.slice(0, 60)}`); return [k, v]; }));

// Domaine > sphère de sa porte d'entrée : comment vous fonctionnez ici depuis toujours | l'habitude qui vous coûte.
export const TERRAIN = table(`
identite>Binah|On vous prend au sérieux dès la première rencontre. Vous parlez peu, vous tenez parole, et l’on vous confie ce qui doit durer.|Vous attendez d’être prêt à cent pour cent avant de vous montrer. Pendant ce temps, d’autres moins préparés prennent la place.
identite>Chesed|Vous entrez dans une pièce et l’ambiance se détend. Les gens vous racontent leur vie, et vous leur donnez du courage.|Vous dites oui avant d’avoir regardé votre agenda. Votre générosité finit alors en retard ou en fatigue.
identite>Geburah|Vous allez droit au but. Dans une urgence, c’est vers vous que l’on se tourne, parce que vous décidez vite.|Vous partez avant que les autres aient compris. Ensuite vous leur reprochez de traîner.
identite>Tiferet|Votre présence compte, même quand vous ne dites rien. Vous avez besoin de faire les choses avec cœur, sinon vous vous éteignez.|Vous cachez vos moments de doute. Les autres croient que tout va bien et ne vous proposent pas d’aide.
identite>Netzach|Vous mettez les gens à l’aise. Votre goût, votre voix ou votre façon d’accueillir ouvrent des portes sans forcer.|Pour garder la paix, vous taisez votre avis. On finit par décider à votre place.
identite>Hod|Vous comprenez vite et vous reliez les idées. On vous consulte pour y voir clair.|Vous réfléchissez encore quand il faudrait essayer. Une bonne idée reste alors dans un carnet.
identite>Yesod|Vous sentez l’humeur d’un lieu avant tout le monde. Les gens se sentent protégés près de vous.|L’humeur des autres devient la vôtre. Vous rentrez avec une fatigue qui ne vous appartient pas.
argent>Binah|Vous savez faire durer l’argent. Vous préférez une petite somme sûre à une grande promesse.|Vous fixez vos prix trop bas, puis vous travaillez davantage pour compenser.
argent>Chesed|L’argent circule facilement avec vous. Il arrive par les relations, les recommandations et la confiance.|Vous prêtez et vous offrez sans noter. À la fin du mois, vous ne savez pas où la somme est partie.
argent>Geburah|Vous gagnez par l’initiative : une affaire lancée vite, une vente conclue dans la journée.|Vous dépensez aussi vite que vous gagnez, surtout après une colère ou une victoire.
argent>Tiferet|Vous gagnez mieux quand votre nom est associé à ce que vous faites. Votre image a une valeur.|Vous dépensez pour tenir votre rang, même quand le compte demande une pause.
argent>Netzach|L’argent vient par le goût, le contact et la qualité. Vous savez rendre une chose désirable.|Un petit plaisir après l’autre, la réserve ne se constitue jamais.
argent>Hod|Vous gagnez avec votre tête : conseil, commerce, écriture, organisation. Vous repérez les bons calculs.|Vous avez plusieurs petites sources et aucune n’a le temps de grossir.
argent>Yesod|Votre argent suit votre humeur et votre famille. Vous êtes capable de grands efforts pour mettre les vôtres à l’abri.|Vous achetez pour vous rassurer, ou vous payez pour quelqu’un sans oser fixer de limite.
relations>Binah|Vous cherchez des liens qui tiennent dans le temps. Votre fidélité se voit dans les actes plus que dans les mots.|Vous restez dans un lien froid par devoir, et personne ne sait que vous y êtes seul.
relations>Chesed|Vous attirez des personnes généreuses, ou des personnes à aider. Vous voyez le meilleur chez l’autre.|Vous promettez plus que vous ne pouvez tenir, puis vous évitez la discussion.
relations>Geburah|Vous aimez avec intensité. Un désaccord franc vous rapproche, un silence vous éloigne.|Vous testez l’autre au lieu de lui poser la question.
relations>Tiferet|Vous avez besoin d’admirer la personne qui partage votre vie, et de vous sentir choisi.|Vous attendez que l’autre remarque ce qui manque. Vous le dites seulement quand la blessure est là.
relations>Netzach|Vous savez créer de la douceur et de l’accord. La beauté des petits moments nourrit vos liens.|Vous repoussez la conversation difficile pour ne pas gâcher la soirée.
relations>Hod|Un lien vit pour vous par la conversation. Vous aimez rire, apprendre et comprendre ensemble.|Vous expliquez vos sentiments au lieu de les montrer.
relations>Yesod|Vous soignez, vous nourrissez, vous vous souvenez de tout. Vos proches ont un refuge.|Vous devinez les besoins de l’autre et vous lui en voulez de ne pas deviner les vôtres.
profession>Binah|Vous montez lentement et vous tenez longtemps. On vous donne les dossiers que les autres ne finissent pas.|Vous portez le travail de deux personnes sans demander le titre qui va avec.
profession>Chesed|Vous réussissez en ouvrant la voie : former, conseiller, rassembler, voir loin.|Vous commencez de grands projets et vous laissez les détails manger vos nuits.
profession>Geburah|Vous excellez quand il faut lancer, réparer ou défendre. La pression vous réveille.|Vous vous ennuyez dès que cela tourne, et vous créez parfois un conflit pour retrouver de l’élan.
profession>Tiferet|Vous êtes fait pour un travail où l’on vous voit. Vous donnez envie de suivre.|Une critique sur votre travail vous touche comme une critique sur vous.
profession>Netzach|Vous réussissez par la qualité, le goût et la relation. Les clients reviennent pour vous.|Vous acceptez un tarif d’ami trop souvent.
profession>Hod|Votre métier passe par les mots, les chiffres, la technique ou la transmission. Vous apprenez plus vite que la moyenne.|Vous corrigez encore un travail qui était déjà bon hier.
profession>Yesod|Vous travaillez bien là où l’on prend soin : des gens, d’un lieu, d’une tradition, d’une équipe.|Votre motivation suit l’ambiance. Une remarque froide suffit à gâcher la semaine.
sante>Binah|Votre corps aime les horaires. Repas, coucher et marche à heure fixe vous réussissent mieux que n’importe quel programme.|Vous serrez les dents. Vous signalez la fatigue une fois qu’elle vous a arrêté.
sante>Chesed|Vous récupérez vite quand vous avez de l’espace, de l’air et du bon temps.|Trop de table, trop d’invitations, trop de projets : l’excès est votre vraie fatigue.
sante>Geburah|Vous avez besoin de dépenser votre énergie. Un jour sans mouvement vous rend irritable.|Vous forcez, puis vous vous arrêtez net pendant des semaines.
sante>Tiferet|Votre vitalité dépend de votre moral. Un projet qui vous plaît vous remet debout.|Vous gardez le sourire en public et vous vous effondrez en rentrant.
sante>Netzach|La douceur vous soigne : bonne nourriture, musique, beauté, contact.|Vous négociez avec vous-même : « demain je commence ».
sante>Hod|Votre système nerveux est rapide. Le sommeil et le calme de l’esprit règlent presque tout le reste.|Vous mangez, travaillez et répondez aux messages en même temps.
sante>Yesod|Votre ventre et votre sommeil parlent pour vous. Ils réagissent avant votre tête.|Vous avalez une contrariété, et le corps la garde.
energie>Binah|Vous vous rechargez en construisant : un objet, un savoir, une œuvre qui avance un peu chaque semaine.|Vous transformez vos loisirs en travail, avec des objectifs et des reproches.
energie>Chesed|Le voyage, l’étude, la prière ou une grande tablée vous remplissent. Vous avez besoin d’horizon.|Vous planifiez dix sorties et vous rentrez plus fatigué qu’avant.
energie>Geburah|Le défi vous recharge : un sport, un jeu, une chose que l’on disait impossible.|Sans adversaire, vous perdez l’envie.
energie>Tiferet|Créer et être vu vous redonnent vie. La scène, même petite, vous fait du bien.|Vous attendez un public pour vous autoriser à créer.
energie>Netzach|L’art, la musique, l’amour et la nature sont vos vraies batteries.|Vous passez votre temps libre à organiser le plaisir des autres.
energie>Hod|Apprendre, lire, plaisanter, fabriquer : votre joie est dans la curiosité.|L’écran remplit le temps sans vous nourrir.
energie>Yesod|La maison, l’enfance, la cuisine, l’eau : ce qui est familier vous recharge.|Vous vous repliez si longtemps que le retour vers les autres devient difficile.
`, 2);

// Planète principale > domaine : à quoi vous le reconnaissez, en trois scènes | la question de l'année.
export const SCENES = table(`
Jupiter>identite|On vous propose de parler devant un groupe.;Vous achetez un vêtement que vous n’auriez pas osé porter l’an dernier.;Quelqu’un vous présente en disant plus de bien de vous que vous ne le feriez.|Qu’est-ce que je ferais cette année si je me croyais déjà légitime ?
Jupiter>argent|Une personne vous recommande sans que vous l’ayez demandé.;On accepte votre prix sans discuter : il était trop bas.;Une dépense de confort s’installe et devient mensuelle.|Quelle part de ce que je gagne travaille déjà pour l’année d’après ?
Jupiter>relations|Un ancien contact revient avec une bonne raison.;On vous invite dans un cercle nouveau.;Un proche vous parle d’avenir plus clairement.|À qui est-ce que je veux vraiment faire plus de place ?
Jupiter>profession|On cite votre nom dans une réunion où vous n’étiez pas.;Une formation, un poste ou un client plus grand se présente.;Vous manquez de temps, plus d’idées.|Quel poste ou quel client est-ce que je n’ose pas demander ?
Jupiter>sante|Vous retrouvez de l’élan dès le matin.;Les invitations se suivent et les repas aussi.;Vous vous engagez dans une activité avec un enthousiasme énorme.|Quelle bonne habitude puis-je tenir même la semaine la plus chargée ?
Jupiter>energie|Une passion d’enfance revient par hasard.;Vous riez plus.;On vous demande de montrer ce que vous créez.|Qu’est-ce que j’aimais faire à dix ans que je ne fais plus ?
Saturne>identite|Vous dites non à une demande que vous acceptiez toujours.;Vous vous sentez plus seul dans une décision, et plus net après.;On vous donne un rôle de référence, avec le poids qui va avec.|Quelle responsabilité est vraiment la mienne, et laquelle je porte pour quelqu’un d’autre ?
Saturne>argent|Une vieille dette ou un vieux dossier revient sur la table.;Une entrée prend plus de temps que prévu.;Vous relisez un contrat et vous voyez ce que vous aviez laissé passer.|Si je devais vivre six mois avec moins, qu’est-ce que je garderais ?
Saturne>relations|Une promesse vague doit devenir une date ou s’arrêter.;Vous voyez qui se déplace pour vous.;Une distance s’installe, et elle dit la vérité.|Quel accord entre nous n’a jamais été dit à voix haute ?
Saturne>profession|On vous contrôle, on vous évalue, on vous confie plus lourd.;Un projet mal préparé doit être repris depuis le début.;Votre travail est cité comme exemple, tard, mais durablement.|Qu’est-ce que je veux avoir bâti dans sept ans ?
Saturne>sante|Une petite gêne ancienne se rappelle à vous.;Vous récupérez moins vite d’une nuit courte.;Une routine toute simple donne des résultats en trois semaines.|Quel contrôle ou quel repos est-ce que je repousse depuis plus d’un an ?
Saturne>energie|Une activité qui vous amusait vous lasse.;Vous préférez un petit cercle à une grande fête.;Un talent demande enfin de la pratique régulière.|Quel plaisir mérite que je lui réserve un jour fixe ?
Uranus>identite|Vous changez d’avis sur vous-même en quelques semaines.;Un proche vous dit : « Je ne te reconnais plus. »;Un détail visible change : coiffure, prénom d’usage, manière de vous présenter.|Quelle étiquette est-ce que je porte encore par habitude ?
Uranus>argent|Une source s’arrête, une autre apparaît par un chemin inattendu.;Une facture imprévue vous oblige à vous organiser autrement.;Un outil ou un service en ligne devient un revenu.|Si ma source principale s’arrêtait un mois, qu’est-ce que je vendrais ?
Uranus>relations|Une rencontre arrive par un lieu où vous n’allez jamais.;L’un des deux demande plus d’air.;Une règle du couple ou d’une association ne tient plus.|Quelle liberté est-ce que je n’ose pas demander, et est-ce que je l’accorde à l’autre ?
Uranus>profession|Votre poste change de contenu sans changer de nom.;Un nouvel outil bouscule votre façon de faire.;Une envie d’indépendance revient chaque dimanche soir.|Qu’est-ce que je sais faire que l’on pourrait m’acheter directement ?
Uranus>sante|Votre sommeil devient irrégulier.;Vous démarrez vite et vous retombez d’un coup.;Une méthode nouvelle vous réussit mieux que les classiques.|Qu’est-ce qui excite mes nerfs après vingt heures ?
Uranus>energie|Une idée vous réveille la nuit.;Vous avez envie d’essayer un art ou un sport inconnu.;Un plan annulé vous offre votre meilleure soirée.|Quand ai-je fait quelque chose pour la première fois ?
Neptune>identite|Vous avez du mal à répondre à « Et toi, tu fais quoi ? ».;Des inconnus vous confient leurs secrets.;Un rêve ou une musique vous touche plus que d’habitude.|Quelle part de moi est à moi, et laquelle vient du regard des autres ?
Neptune>argent|Un abonnement oublié court depuis des mois.;Une promesse reste orale.;Vous donnez, puis vous regrettez de ne pas avoir compté.|Quel chiffre est-ce que j’évite de regarder ?
Neptune>relations|Vous imaginez ce que l’autre pense au lieu de demander.;Un artiste, un malade ou une âme perdue entre dans votre cercle.;Un moment de tendresse silencieuse compte plus qu’un discours.|Est-ce que j’aime cette personne, ou ce qu’elle pourrait devenir ?
Neptune>profession|Votre motivation dépend du sens, plus du salaire.;Une consigne reste floue et l’on vous reproche le résultat.;Un projet d’aide, d’art ou de soin vous appelle.|À qui mon travail fait-il réellement du bien ?
Neptune>sante|Vous absorbez l’ambiance d’une pièce.;Le bruit vous fatigue plus qu’avant.;Une heure près de l’eau ou en silence vous remet d’aplomb.|De quoi ou de qui est-ce que je reviens toujours fatigué ?
Neptune>energie|La musique, la prière ou l’image vous nourrissent.;Vous perdez la notion du temps en créant.;Un divertissement facile vous laisse vide.|Qu’est-ce qui m’apaise, et qu’est-ce qui m’endort seulement ?
Pluton>identite|Vous ne supportez plus de faire semblant.;Un ancien rôle de famille vous serre comme un vieux vêtement.;Certaines personnes s’éloignent quand vous dites la vérité.|Qui est-ce que je deviens quand je n’ai plus peur de déplaire ?
Pluton>argent|Un héritage, une dette ou un compte commun demande une décision.;Vous découvrez qui décide vraiment dans la maison.;Vous coupez une dépense qui durait depuis des années.|Où est-ce que l’argent me tient, ou tient quelqu’un d’autre ?
Pluton>relations|Un secret ou un non-dit remonte.;La jalousie, la vôtre ou celle de l’autre, montre un besoin réel.;Un lien se termine, ou repart sur une vérité nouvelle.|Qu’est-ce que je sais déjà et que je ne dis pas ?
Pluton>profession|Une hiérarchie bouge autour de vous.;On vous confie un dossier sensible.;Vous perdez l’envie d’un pouvoir que vous aviez cherché.|Qu’est-ce que je veux pouvoir changer grâce à ma place ?
Pluton>sante|Une habitude ancienne montre son vrai prix.;Vous éliminez : objets, aliments, engagements.;Après un creux, une force nouvelle arrive.|Quelle habitude me calme sur le moment et m’épuise ensuite ?
Pluton>energie|Un désir ancien revient avec force.;Vous créez à partir d’une blessure.;Vous jouez tout ou rien.|Qu’est-ce que je veux vraiment, si je n’ai à le justifier devant personne ?
`, 2);

// Planète de l'année > planète de naissance touchée : quand le passage vous porte | quand il demande un effort.
export const TOUCHE = table(`
Jupiter>Soleil|Votre confiance remonte et cela se voit. Demandez maintenant ce que vous repoussez : un avis favorable a plus de chances d’arriver dans cette fenêtre.|Vous voyez grand, parfois trop. Avant de dire oui, écrivez combien d’heures et combien d’argent la chose demande.
Jupiter>Lune|Le climat à la maison s’adoucit. Bon moment pour recevoir, réunir la famille ou améliorer le logement.|Les émotions gonflent. Attendez une nuit avant de répondre à un message qui vous a blessé.
Jupiter>Mercure|Les idées trouvent des oreilles. Envoyez le dossier, signez, inscrivez-vous, demandez une réponse écrite.|Trop de projets, trop de promesses. Gardez deux sujets et reportez les autres à une date précise.
Jupiter>Vénus|Un moment de grâce : rencontre, réconciliation, bel achat bien choisi. Dites votre affection avec des mots simples.|Le plaisir coûte cher. Fixez le montant avant de sortir, et gardez-le.
Jupiter>Mars|Vous avez de l’élan et de la chance dans l’action. Lancez ce qui demande du courage.|Vous allez trop vite. Vérifiez deux fois avant de partir, de payer ou de répondre.
Jupiter>Jupiter|Vos espoirs trouvent un appui concret. Faites la demande la plus grande de l’année ici.|L’optimisme cache un détail. Faites relire votre projet par une personne prudente.
Jupiter>Saturne|Un effort ancien reçoit enfin une réponse. Présentez vos résultats, demandez l’étape suivante.|Vous hésitez entre avancer et consolider. Agrandissez une seule chose, et finissez-en une autre.
Saturne>Soleil|On vous reconnaît pour votre sérieux. Acceptez une responsabilité claire, avec un cadre écrit.|L’énergie baisse et le doute monte. Réduisez la liste à trois engagements et tenez-les : vous ressortez plus solide.
Saturne>Lune|Vous savez poser des limites avec douceur. Installez à la maison une règle simple qui soulage tout le monde.|Vous vous sentez seul, même entouré. Dites-le à une personne précise au lieu de vous fermer.
Saturne>Mercure|Votre pensée est nette. Parfait pour rédiger, étudier, conclure un accord ou ranger vos papiers.|Une réponse tarde, un écrit coince. Relisez, gardez une copie, relancez à date fixe.
Saturne>Vénus|Un lien prend une forme durable. Vous pouvez parler d’engagement, de budget et d’avenir sans vous disputer.|Vous comptez ce que vous donnez et ce que vous recevez. Demandez une chose précise à l’autre, puis regardez ce qu’il fait.
Saturne>Mars|Votre force devient régulière. Un effort de vingt minutes par jour va plus loin qu’un grand coup.|Vous poussez contre un mur. Changez de méthode, pas de but, et ménagez votre corps.
Saturne>Jupiter|Vos projets trouvent un cadre : un budget, un calendrier, un partenaire fiable.|Une ambition doit rétrécir pour tenir debout. Coupez un tiers du projet et gardez la date.
Saturne>Saturne|Vous récoltez une discipline ancienne. Posez une pierre qui servira pendant sept ans.|Un bilan s’impose. Ce qui repose sur l’habitude seule peut s’arrêter maintenant, proprement.
Uranus>Soleil|Vous osez être vous-même. Une décision libre, prise calmement, vous rajeunit.|Vous voulez tout quitter. Écrivez ce qui vous étouffe exactement, et changez cette seule chose d’abord.
Uranus>Lune|La vie de famille respire autrement. Un aménagement ou une habitude nouvelle fait du bien.|Les humeurs changent d’heure en heure. Prévenez vos proches et gardez un repas fixe comme ancre.
Uranus>Mercure|Une idée neuve arrive d’un coup. Notez-la, testez-la en petit dans la semaine.|Les nerfs sont à vif et les mots partent vite. Relisez chaque message une fois avant d’envoyer.
Uranus>Vénus|Une rencontre ou une envie inattendue réveille le cœur. Proposez une sortie que vous n’avez jamais faite.|L’ennui ou l’attirance vous bouscule. Parlez de votre besoin d’air avant de prendre l’air.
Uranus>Mars|Vous trouvez le raccourci que personne ne voyait. Bon moment pour essayer une technique nouvelle.|L’impatience rend maladroit. Ralentissez en voiture, avec les outils et dans les disputes.
Uranus>Jupiter|Une occasion surprise élargit votre horizon. Répondez vite, puis vérifiez les conditions.|Une promesse brillante peut cacher un vide. Demandez une preuve avant d’investir du temps ou de l’argent.
Uranus>Saturne|Vous modernisez une structure ancienne sans la casser : un outil, un horaire, une règle allégée.|L’ancien et le nouveau se disputent. Gardez le socle, changez la façade, et avancez par étapes d’un mois.
Neptune>Soleil|Votre sensibilité devient une force. Créez, soignez, transmettez : on ressent ce que vous faites.|Vous vous sentez flou. Reportez les grandes décisions sur votre identité et tenez un rythme simple.
Neptune>Lune|L’intuition est juste. Écoutez un rêve, une prière, une musique, et notez ce qui vient.|Vous prenez la peine des autres pour la vôtre. Demandez-vous chaque soir : « Est-ce à moi ? »
Neptune>Mercure|Les mots viennent avec des images. Écrivez, racontez, priez, enseignez avec des histoires.|Les malentendus se multiplient. Confirmez par écrit les rendez-vous, les prix et les promesses.
Neptune>Vénus|Une tendresse rare s’installe. Offrez de l’attention pure, sans rien attendre ce jour-là.|Vous embellissez une personne ou un achat. Demandez l’avis d’un ami honnête avant de vous engager.
Neptune>Mars|Vous agissez avec douceur et vous obtenez davantage. L’eau, la danse ou la marche lente vous réussissent.|L’énergie s’échappe. Faites une tâche complète le matin, avant d’ouvrir votre téléphone.
Neptune>Jupiter|La foi et la générosité vous portent. Une œuvre utile aux autres vous fait du bien aussi.|Vous croyez trop facilement. Aucun argent, aucune signature sans avoir dormi dessus.
Neptune>Saturne|Un rêve ancien prend une forme réelle. Donnez-lui une heure fixe par semaine.|Un cadre se dissout et cela inquiète. Notez ce qui reste sûr : la liste est plus longue que vous ne pensez.
Pluton>Soleil|Vous retrouvez une puissance tranquille. Prenez la décision que vous savez juste depuis longtemps.|Une lutte de pouvoir vous attire. Demandez-vous ce que vous défendez vraiment avant d’y entrer.
Pluton>Lune|Une émotion ancienne se libère. Une conversation avec un parent ou une visite au lieu d’enfance peut réparer beaucoup.|Une vieille peur commande. Nommez-la, avec l’âge que vous aviez quand elle est née, et parlez-en à quelqu’un de sûr.
Pluton>Mercure|Vous voyez sous la surface. Enquêtez, étudiez, posez la question que personne ne pose.|Une idée tourne en boucle. Écrivez-la une fois par jour, dix minutes, puis fermez le carnet.
Pluton>Vénus|Un attachement gagne en profondeur. Dites ce que vous désirez sans le déguiser.|La jalousie ou la dépendance se montre. Rendez à l’autre une liberté, et reprenez-en une.
Pluton>Mars|Votre volonté est immense. Consacrez-la à un seul objectif difficile, avec une date de fin.|La colère couve. Dépensez-la dans le corps avant d’ouvrir la discussion.
Pluton>Jupiter|Vous pouvez convaincre et bâtir grand. Cherchez un allié influent.|Vouloir gagner à tout prix coûte cher. Fixez d’avance la limite que vous ne franchirez pas.
Pluton>Saturne|Vous transformez une charge lourde en autorité réelle. On vous écoute.|Une structure usée s’effondre : tant mieux, si vous avez déjà préparé la suivante. Commencez-en les plans.
`, 2);

// Maison traversée : quand Jupiter y passe | quand Saturne y passe.
export const MAISONS_ANNEE = table(`
1|Votre chance passe par votre présence. Montrez-vous : une photo récente, un appel plutôt qu’un message, une porte que vous poussez vous-même.|Votre chantier, c’est vous. Vous choisissez ce que vous ne porterez plus, et vous prenez une allure plus nette.
2|Votre chance passe par vos talents et vos prix. Ce que vous savez faire peut se vendre mieux.|Votre chantier, c’est le budget. Une réserve, même petite, change votre façon de dormir.
3|Votre chance passe par la parole : un message, un cours, un voisin, un frère ou une sœur.|Votre chantier, c’est la parole tenue. Vous étudiez, vous écrivez, vous réglez un vieux malentendu avec un proche.
4|Votre chance passe par la maison : un logement, une famille qui se rapproche, un lieu où l’on se pose.|Votre chantier, c’est le foyer. Réparer, ranger, parler d’un sujet de famille que l’on évite.
5|Votre chance passe par le cœur : la création, un enfant, un amour, un jeu qui devient sérieux.|Votre chantier, c’est la joie. Vous donnez un horaire à un talent, et il cesse d’être un rêve.
6|Votre chance passe par le quotidien : une bonne équipe, un meilleur outil, une habitude qui change tout.|Votre chantier, c’est le rythme. Moins de tâches, mieux faites, et un corps que l’on écoute avant qu’il crie.
7|Votre chance passe par l’autre : un partenaire, un client, une personne qui croit en vous.|Votre chantier, c’est l’engagement. Un accord se précise, se signe ou se termine proprement.
8|Votre chance passe par ce que l’on partage : un prêt obtenu, un soutien, une confiance profonde.|Votre chantier, c’est le grand tri : dettes, héritages, secrets. Chaque dossier fermé vous rend de la force.
9|Votre chance passe par l’horizon : un voyage, une étude, un maître, une foi plus vivante.|Votre chantier, c’est ce que vous croyez. Vous vérifiez vos certitudes, et vous étudiez pour de bon.
10|Votre chance passe par votre métier. On vous voit, on vous nomme, on vous propose plus haut.|Votre chantier, c’est votre place. Le sommet se gagne par le travail fini, et l’on vous attend sur la durée.
11|Votre chance passe par les amis et les groupes. Un réseau s’ouvre, un projet commun prend.|Votre chantier, c’est votre cercle. Vous gardez les amis qui viennent aussi les jours difficiles.
12|Votre chance agit en silence : repos, prière, rêve, aide reçue sans l’avoir demandée.|Votre chantier est intérieur. Vous fermez un cycle, vous dormez davantage, vous pardonnez ou vous laissez partir.
`, 2);

// Le Soleil dans la maison, chaque mois : ce qui se présente | l'action du mois | le signe que cela marche.
export const MOIS_VIE = table(`
1|On vous regarde davantage. C’est votre nouveau départ personnel, quel que soit le calendrier.|Changez un détail visible et dites à trois personnes ce que vous commencez.|Quelqu’un vous dit que vous avez changé, sans savoir quoi.
2|Les questions d’argent deviennent concrètes : un prix, un achat, une dépense qui revient.|Notez chaque sortie d’argent pendant dix jours, puis supprimez-en une.|Vous connaissez votre solde sans ouvrir l’application.
3|Le téléphone sonne, les trajets se multiplient, les idées aussi.|Écrivez ou appelez la personne à qui vous devez une réponse depuis trop longtemps.|Une conversation courte débloque ce qui traînait.
4|La maison vous réclame. Un parent, un souvenir ou un mur à réparer prend de la place.|Videz un placard ou un tiroir, et invitez une personne de la famille à votre table.|Vous avez envie de rentrer chez vous.
5|Le cœur est plus léger. Vous plaisez, vous créez, vous jouez.|Bloquez une demi-journée pour créer ou jouer, avec un enfant ou comme un enfant.|Vous perdez la notion du temps au moins une fois.
6|Les détails s’accumulent et le corps donne son avis.|Choisissez la tâche qui revient chaque semaine et simplifiez-la une fois pour toutes.|Vous terminez une journée avant la fatigue.
7|L’autre prend la parole : partenaire, client, associé, adversaire.|Proposez un moment à deux sans téléphone, et posez une question ouverte.|L’autre vous parle d’une chose que vous ignoriez.
8|Un sujet profond remonte : un compte commun, une peur, un désir, une fin.|Fermez un dossier : payez, rendez, supprimez ou dites la vérité.|Vous vous sentez plus léger, avec un peu de tristesse peut-être.
9|L’envie de partir, d’apprendre ou de croire plus fort revient.|Lisez vingt pages par semaine sur un seul sujet, ou préparez un vrai déplacement.|Vous racontez à quelqu’un ce que vous venez d’apprendre.
10|Votre travail est regardé. Un supérieur, un client ou le public vous évalue.|Montrez un résultat terminé, avec un chiffre ou une image.|On vous confie la suite sans vous faire repasser d’épreuve.
11|Les amis, les groupes et les projets communs vous appellent.|Demandez une aide précise à une personne de votre réseau, et rendez un service en retour.|Un projet avance pendant que vous n’y travaillez pas.
12|Vous avez besoin de retrait. Ce que vous évitiez pendant l’année revient doucement.|Réservez trois soirées sans rien, et finissez une chose en silence avant d’en commencer une autre.|Vous rêvez, ou vous dormez mieux.
`, 3);

// La posture du mois, selon la sphère que le Soleil éclaire.
export const POSTURE = {
  Binah: 'La sphère de la structure est éclairée. Le temps joue pour vous si vous acceptez d’aller lentement : un cadre, une date, une limite. Ce qui est bâclé maintenant devra être refait.',
  Chesed: 'La sphère de la bonté est éclairée. Les portes s’ouvrent plus facilement à celui qui demande et à celui qui donne. Surveillez seulement la mesure : une promesse à la fois.',
  Geburah: 'La sphère de la force est éclairée. L’énergie est franche, parfois tranchante. Coupez ce qui doit l’être, puis utilisez le reste de cette force pour bouger.',
  Tiferet: 'La sphère du cœur est éclairée. Vous êtes au centre de votre arbre : ce que vous montrez avec sincérité touche juste. Un masque, lui, se voit tout de suite.',
  Netzach: 'La sphère du désir est éclairée. Ce qui vous plaît vous guide mieux que ce que vous devez. Prenez soin de la beauté, des liens et de votre corps.',
  Hod: 'La sphère de l’intelligence est éclairée. Les mots, les papiers et les échanges avancent bien. Gardez une heure sans écran pour laisser les idées se poser.',
  Yesod: 'La sphère de la mémoire est éclairée. Le passé, la famille et les rêves parlent plus fort. Écoutez-les sans vous y enfermer.',
};
// Nouvelle lune, pleine lune, selon la maison : ce que l'on commence | ce que l'on termine ou que l'on relâche.
export const LUNES = table(`
1|commencez une chose qui porte votre nom|laissez tomber une exigence envers vous-même
2|ouvrez une épargne ou fixez un nouveau prix|réglez une facture ou une petite dette
3|envoyez le message important, commencez un cours|finissez une conversation restée ouverte
4|changez une chose dans la maison|parlez d’un sujet de famille avec douceur
5|commencez une création ou proposez un rendez-vous|montrez ce que vous avez créé
6|installez une habitude de dix minutes|arrêtez une habitude qui vous fatigue
7|proposez un accord ou une rencontre|dites clairement ce que vous attendez de l’autre
8|prenez une décision sur l’argent partagé|fermez un dossier, pardonnez ou rendez
9|réservez un voyage, une étude ou une retraite|abandonnez une croyance qui vous limite
10|postulez, annoncez, lancez|présentez un résultat et demandez un avis
11|rejoignez un groupe ou lancez un projet commun|quittez un groupe qui vous vide
12|commencez une pratique de silence|reposez-vous, ne décidez rien ce jour-là
`, 2);

// L'élément du temps, selon le nombre de planètes que vous y avez à la naissance : aucune | une ou deux | trois ou plus.
export const ELEMENTS = {
  Feu: ['Vous n’avez aucune planète de naissance en feu : l’élan ne vient pas tout seul. Faites-vous accompagner par une personne qui démarre vite, et commencez par un geste de dix minutes.', 'Vous avez {n} en feu : l’élan est là, il lui faut une cible. Dites votre projet à voix haute, à une seule personne, et fixez le premier pas à moins de trois jours.', 'Vous avez {n} en feu : vous démarrez sans effort. Votre vrai travail est de choisir une seule flamme et d’éteindre les autres.'],
  Eau: ['Vous n’avez aucune planète de naissance en eau : vous pouvez passer à côté de ce que les autres ressentent. Demandez chaque semaine à une personne concernée : « Comment tu vis cela ? »', 'Vous avez {n} en eau : votre sensibilité sait nourrir un projet. Entourez-vous de deux personnes qui y croient, et donnez-leur des nouvelles.', 'Vous avez {n} en eau : vous sentez tout. Protégez votre projet des avis inutiles, et gardez un moment de calme chaque jour pour ne pas vous noyer.'],
  Air: ['Vous n’avez aucune planète de naissance en air : parler de ce que vous faites vous coûte. Préparez une phrase de dix mots et répétez-la jusqu’à ce qu’elle soit naturelle.', 'Vous avez {n} en air : vous savez expliquer. Montrez votre travail à trois personnes nouvelles, et notez leurs questions.', 'Vous avez {n} en air : les mots et les contacts viennent facilement. Finissez une phrase, un texte, une présentation, au lieu d’en ouvrir cinq.'],
  Terre: ['Vous n’avez aucune planète de naissance en terre : vous passez vite à la suite sans récolter. Faites la liste écrite de ce que l’année a donné, avec les chiffres.', 'Vous avez {n} en terre : vous savez ranger quand vous vous y mettez. Gardez un après-midi par mois pour compter, classer et remercier.', 'Vous avez {n} en terre : vous savez faire durer. Acceptez aussi de laisser partir ce qui ne produit plus.'],
};
// Lettre du Nom : son geste kabbalistique | ce que l'on fait concrètement | la question.
export const LETTRES = [
  ['י', 'Yod est la plus petite lettre, un simple point : la semence. Tout y est, rien n’est encore visible.', ['Écrivez votre projet en une phrase, avec une date.', 'Renoncez à deux autres idées, par écrit.', 'Faites le premier pas dans les trois jours.'], 'Si je ne pouvais commencer qu’une seule chose, laquelle choisirais-je ?'],
  ['ה', 'Hé ressemble à une maison avec une ouverture : la semence trouve un lieu, de la chaleur, du monde.', ['Donnez une place fixe au projet : une table, un horaire, un carnet.', 'Trouvez deux personnes qui le nourrissent.', 'Mesurez une fois par semaine ce qui a grandi.'], 'De quoi mon projet a-t-il faim en ce moment ?'],
  ['ו', 'Vav est un crochet, un trait qui relie le haut et le bas : ce qui était intérieur descend dans le monde.', ['Montrez le projet, même imparfait.', 'Demandez trois avis francs et corrigez un seul point.', 'Reliez-le à quelqu’un : un client, un public, un partenaire.'], 'Qui a besoin de ce que je garde encore pour moi ?'],
  ['ה', 'Le second Hé est la maison habitée : la récolte, le royaume, ce que l’on touche de la main.', ['Comptez ce que l’année a donné, avec des chiffres.', 'Remerciez trois personnes, une par une.', 'Gardez une graine : l’idée qui ouvrira le prochain cycle.'], 'Qu’est-ce que je garde, et qu’est-ce que je rends à la terre ?'],
];
// Le plan par domaine : préparer avant le mois exigeant | relire à la fin.
export const PLAN = {
  identite: ['Demandez à deux proches le mot qui vous décrit le mieux aujourd’hui. Gardez celui qui vous surprend.', 'Relisez ces deux mots. Lequel est encore vrai, et lequel avez-vous ajouté ?'],
  argent: ['Écrivez vos trois plus grosses dépenses et la somme mise de côté. Baissez une dépense dès maintenant.', 'Comparez la somme mise de côté avec celle du départ.'],
  relations: ['Choisissez une relation à soigner cette année. Dites-le à la personne, simplement.', 'Demandez à cette personne ce qui a changé entre vous.'],
  profession: ['Listez trois résultats précis de l’année passée, avec un chiffre pour chacun.', 'Ajoutez trois nouveaux résultats à la liste et montrez-la à quelqu’un qui décide.'],
  sante: ['Notez l’heure de votre coucher pendant sept jours, sans rien changer. Prenez les rendez-vous de contrôle en retard.', 'Refaites la même semaine de notes et comparez.'],
  energie: ['Faites deux listes : ce qui vous recharge, ce qui vous vide. Barrez une ligne de la seconde.', 'Comptez les heures données ce mois-ci à la première liste.'],
};
// Le même passage, vu depuis le domaine : quand il vous porte | quand il demande un effort.
export const COTE = table(`
Jupiter>identite|Prenez la parole en premier dans une réunion, une seule fois : on s’en souviendra.|Dites un non poli à une invitation flatteuse. Votre image gagne à rester rare.
Jupiter>argent|Annoncez votre prix le plus juste à un nouveau client, sans vous excuser.|Attendez trois jours avant tout achat qui dépasse une journée de revenus.
Jupiter>relations|Invitez quelqu’un que vous admirez. La réponse a des chances d’être oui.|Ne promettez rien pour faire plaisir. Proposez une date, ou rien.
Jupiter>profession|Envoyez une candidature, un devis ou une demande de promotion dans la semaine.|On vous propose plus que vous ne pouvez livrer. Négociez le délai avant le salaire.
Jupiter>sante|Le corps répond bien : installez ici l’habitude que vous voulez garder.|Mangez à table et assis, sans écran, pendant dix jours. L’excès se corrige sans régime.
Jupiter>energie|Offrez-vous une sortie, un spectacle ou une matinée de création sans culpabilité.|Une fête de moins, une nuit de plus. Votre joie a besoin de dormir.
Saturne>identite|Mettez votre nom sur un travail terminé. Il pèsera longtemps.|Choisissez un seul rôle à quitter, et annoncez-le à la personne concernée.
Saturne>argent|Négociez un échéancier, ouvrez une épargne automatique, signez un contrat clair.|Une somme peut arriver en retard. Payez d’abord le logement et la nourriture, puis appelez vos créanciers avant qu’ils ne vous appellent.
Saturne>relations|Fixez ensemble une règle simple, comme un soir par semaine sans téléphone.|Une distance se crée. Demandez : « De quoi as-tu besoin que je ne donne pas ? » et écoutez jusqu’au bout.
Saturne>profession|Demandez par écrit les critères de votre prochaine évaluation.|Reprenez le dossier le plus faible avant que l’on vous le demande.
Saturne>sante|Une routine de quinze minutes installée ici peut tenir des années.|Diminuez la charge d’un tiers pendant deux semaines, et parlez à un soignant si une gêne dure.
Saturne>energie|Inscrivez-vous à un cours régulier pour un talent que vous négligez.|L’envie baisse. Gardez quinze minutes de plaisir par jour, même sans enthousiasme.
Uranus>identite|Présentez-vous d’une façon nouvelle pendant une semaine et observez les réactions.|Avant une décision brusque, racontez-la à une personne calme.
Uranus>argent|Testez une petite vente en ligne ou un service nouveau pendant trente jours.|Gardez de quoi payer une urgence, et reportez tout placement rapide.
Uranus>relations|Changez de décor ensemble : un trajet, un lieu, une activité inconnue.|Un besoin d’air se fait sentir. Donnez-lui un horaire clair plutôt qu’un silence.
Uranus>profession|Proposez une façon plus simple de faire une tâche que tout le monde subit.|Votre poste bouge. Mettez votre CV et vos contacts à jour avant d’en avoir besoin.
Uranus>sante|Essayez un mouvement nouveau : danse, natation, marche rapide.|Coupez les écrans et les excitants après dix-huit heures pendant cette période.
Uranus>energie|Acceptez l’invitation la plus surprenante du mois.|Vous vous dispersez. Une seule nouveauté à la fois, jusqu’au bout.
Neptune>identite|Laissez une photo, un texte ou un chant dire qui vous êtes.|Ne vous définissez pas sur l’avis d’une seule personne cette semaine-là.
Neptune>argent|Donnez une somme choisie d’avance à une cause qui vous touche.|Vérifiez vos abonnements et vos prêts oraux. Écrivez chaque montant.
Neptune>relations|Passez un moment ensemble sans parler d’organisation : musique, eau, prière.|Demandez au lieu de deviner. Une question courte évite une semaine de doute.
Neptune>profession|Racontez pourquoi vous faites ce métier : l’histoire attire les bonnes personnes.|Faites confirmer par écrit ce que l’on attend de vous.
Neptune>sante|L’eau, le silence et le sommeil réparent plus que l’effort.|Quittez dix minutes une pièce bruyante, chaque jour, avant d’être à bout.
Neptune>energie|Écoutez, chantez ou peignez sans but pendant une heure entière.|Choisissez votre repos au lieu de vous laisser avaler par l’écran.
Pluton>identite|Dites la vérité que vous adoucissez depuis longtemps, avec respect.|Laissez partir une image de vous qui ne sert plus qu’à rassurer les autres.
Pluton>argent|Reprenez la main sur un compte, un mot de passe ou une décision que vous aviez laissés.|Une question d’héritage, de dette ou de contrôle se tend. Faites relire tout document avant de signer.
Pluton>relations|Une conversation profonde peut renouveler le lien. Choisissez l’heure et le lieu.|Ne surveillez pas, demandez. Et acceptez d’entendre une réponse difficile.
Pluton>profession|Prenez le dossier que les autres évitent : il vous donne du poids.|Restez hors des clans. Notez les faits, les dates et vos résultats.
Pluton>sante|Vous avez la force d’arrêter une habitude ancienne. Dites-le à un allié.|Vous tirez sur la corde. Posez une vraie journée de repos, sans la justifier.
Pluton>energie|Transformez une peine en création : une lettre, un chant, un objet.|L’obsession fatigue. Alternez une heure intense et une heure légère.
`, 2);
// Domaine > maison éclairée par le Soleil ce mois-là : la lecture croisée du domaine et du mois | le geste.
export const CROISE = table(`
identite>1|C’est votre mois. On vous regarde davantage, et votre énergie revient d’un coup. Ce que vous montrez maintenant colore les onze mois suivants.|Changez une chose visible, coiffure, photo ou tenue, et notez les réactions.
identite>2|Votre valeur se mesure à ce que vous acceptez. Vous sentez vite quand on vous paie trop peu, en argent ou en respect.|Écrivez trois choses que vous faites mieux que votre entourage.
identite>3|On vous juge sur vos mots. Une phrase claire vous ouvre une porte, une plaisanterie de trop la referme.|Préparez votre présentation en deux phrases et dites-la à voix haute.
identite>4|Vous vous retrouvez loin des regards. La famille vous rappelle d’où vous venez, avec sa chaleur et ses étiquettes.|Demandez à un aîné une histoire de votre enfance que vous ne connaissez pas.
identite>5|Vous redevenez joueur, et cela vous rend attirant. Le sérieux cache ce que vous avez de meilleur.|Montrez une création ou un talent à trois personnes.
identite>6|Votre image passe par le détail : l’heure d’arrivée, la tenue, la réponse rendue à temps.|Choisissez une habitude qui vous fait perdre du crédit, et arrêtez-la trente jours.
identite>7|Vous vous voyez dans les yeux de l’autre. Ses reproches parlent parfois de vous, parfois de lui.|Demandez à une personne franche ce qu’elle changerait chez vous.
identite>8|Une ancienne version de vous s’en va. Vous supportez moins les faux-semblants, les vôtres compris.|Quittez un groupe, un rôle ou un surnom qui ne vous ressemble plus.
identite>9|Vous voyez plus grand. Une rencontre, un livre ou un voyage change l’idée que vous avez de vous.|Inscrivez-vous à une formation, même courte.
identite>10|Vous êtes exposé. On associe votre nom à un résultat, bon ou mauvais.|Mettez en avant un seul travail terminé, celui dont vous êtes fier.
identite>11|Vos amis vous disent qui vous devenez. Certains cercles vous grandissent, d’autres vous figent.|Passez une soirée avec quelqu’un qui a déjà fait ce que vous visez.
identite>12|Vous avez envie de disparaître un peu. Ce retrait prépare votre prochain visage.|Gardez une heure par jour sans répondre à personne.
argent>1|L’argent suit votre audace. On vous paie pour votre présence, à condition de l’annoncer.|Donnez votre prix avant qu’on vous le demande.
argent>2|Les comptes sont sur la table. C’est le mois où l’on voit ce qui entre, ce qui sort et ce qui fuit.|Notez chaque dépense pendant sept jours, puis supprimez la plus inutile.
argent>3|Un message peut rapporter. Les petites ventes, les relances et les contacts proches valent mieux qu’un grand projet.|Relancez trois personnes qui vous doivent une réponse ou une somme.
argent>4|La maison coûte : loyer, travaux, aide à la famille. Vous donnez vite, et vous comptez après.|Fixez d’avance le montant que vous pouvez donner aux vôtres ce mois-ci.
argent>5|Le plaisir vide la poche, mais votre créativité peut la remplir. Les deux tentations arrivent ensemble.|Fixez une enveloppe pour les sorties, et proposez une création à la vente.
argent>6|L’argent vient du travail bien fait. Un service rendu proprement amène le client suivant.|Améliorez un détail de votre service, puis dites-le à vos clients.
argent>7|Un accord touche vos revenus : conjoint, associé ou client. Le flou coûte plus cher que la discussion.|Écrivez qui paie quoi, et faites-le relire à l’autre.
argent>8|Dettes, prêts et héritages demandent la vérité. Un compte réglé vous rend plus de force qu’un gain.|Appelez une personne à qui vous devez, et proposez une date.
argent>9|Une compétence nouvelle vaut un placement. L’occasion peut venir de loin ou d’un enseignement.|Calculez ce que rapporterait la formation que vous repoussez.
argent>10|Votre réputation fixe votre prix. Un supérieur ou un gros client peut décider maintenant.|Demandez une augmentation, ou présentez un tarif revu.
argent>11|L’argent circule par le réseau. Une cotisation, une vente groupée ou une recommandation peut compter.|Dites à cinq contacts ce que vous vendez, en une phrase.
argent>12|Des sommes s’en vont sans bruit : abonnements, prêts oubliés, achats de consolation.|Coupez un prélèvement que vous n’utilisez plus.
relations>1|Vous prenez plus de place dans le lien. L’autre le reçoit comme un élan ou comme une pression.|Dites ce que vous voulez, puis demandez ce que l’autre veut.
relations>2|On parle de ce que chacun donne : temps, argent, gestes. Le déséquilibre devient visible.|Nommez une chose que l’autre fait pour vous et que vous n’avez jamais remerciée.
relations>3|Tout passe par la conversation. Un message mal lu peut gâcher trois jours.|Réglez les sujets sensibles de vive voix, jamais par écrit.
relations>4|La famille entre dans le couple ou l’amitié. Chacun défend sa façon de vivre à la maison.|Choisissez ensemble une règle de maison, une seule.
relations>5|Le désir et le jeu reviennent. Une rencontre légère peut compter, un vieux couple peut se retrouver.|Organisez une sortie comme au premier mois.
relations>6|La fatigue du quotidien abîme le lien plus que les grands conflits.|Prenez à l’autre une corvée pendant une semaine, sans l’annoncer.
relations>7|C’est le mois du face-à-face. Un lien s’engage, se clarifie ou se termine.|Posez la question que vous évitez, à une heure choisie ensemble.
relations>8|Jalousie, secrets et désir profond remontent. Ce que vous taisez se sent déjà.|Avouez une peur au lieu de lancer un reproche.
relations>9|Vous avez besoin d’air et d’horizon. Une personne d’un autre milieu ou d’un autre pays peut vous toucher.|Partez une journée ensemble dans un lieu que personne ne connaît.
relations>10|Le travail prend la place du lien. L’autre se sent en second.|Bloquez une soirée sans travail et tenez-la quoi qu’il arrive.
relations>11|L’amitié nourrit l’amour, et le contraire aussi. Un ami peut vous présenter quelqu’un.|Invitez ensemble deux personnes de cercles différents.
relations>12|Une histoire ancienne revient dans vos pensées. Elle demande à être rangée, pas forcément relancée.|Écrivez une lettre que vous n’enverrez pas.
profession>1|On remarque votre initiative. C’est le bon mois pour prendre la tête d’un sujet.|Proposez-vous pour une tâche visible, avec une date de fin.
profession>2|Vous comparez votre effort et votre paie. La question devient sérieuse.|Listez trois résultats chiffrés avant toute négociation.
profession>3|Réunions, appels et écrits font avancer votre place. On retient celui qui résume bien.|Envoyez un compte rendu d’une page après chaque échange important.
profession>4|La vie de famille pèse sur le métier. Travailler depuis chez soi ou changer d’horaires peut se discuter.|Fixez une heure où le travail s’arrête, et dites-la à votre équipe.
profession>5|Votre idée originale trouve son public. Le travail se rapproche du plaisir.|Présentez un essai, même imparfait, à la personne qui décide.
profession>6|C’est le mois des tâches en retard. Ce qui est propre maintenant vous protège plus tard.|Terminez trois dossiers avant d’en ouvrir un nouveau.
profession>7|Un partenaire, un client ou un rival vous oblige à préciser votre rôle.|Mettez un accord par écrit avant de commencer.
profession>8|Un rapport de pouvoir se montre. Quelqu’un sait une chose que vous devriez savoir.|Posez une question directe à la bonne personne, en privé.
profession>9|Un diplôme, un voyage ou un mentor élargit votre métier.|Écrivez à quelqu’un qui occupe la place que vous visez.
profession>10|C’est votre sommet du mois : on vous évalue, on vous nomme ou on vous corrige.|Demandez un rendez-vous à votre supérieur ou à votre meilleur client.
profession>11|Le poste suivant vient souvent d’un ancien collègue.|Reprenez contact avec deux personnes de votre passé professionnel.
profession>12|Votre travail se fait en coulisses. On ne vous voit pas encore, et c’est utile.|Préparez en silence le projet que vous montrerez le mois prochain.
sante>1|Votre énergie remonte. Le corps suit volontiers un nouveau rythme.|Commencez une activité physique de vingt minutes, trois fois par semaine.
sante>2|Vous compensez par la nourriture ou les achats. Le corps réclame surtout de la régularité.|Mangez à heure fixe pendant sept jours.
sante>3|La tête tourne trop vite, et le sommeil en souffre.|Posez le téléphone hors de la chambre, chaque soir.
sante>4|Les émotions de famille se logent dans le ventre et le dos.|Marchez dix minutes après chaque discussion difficile.
sante>5|Le plaisir vous soigne, l’excès vous fatigue. Les deux se ressemblent au départ.|Choisissez un sport qui vous amuse, et abandonnez celui qui vous ennuie.
sante>6|C’est le mois du corps. Une petite gêne ignorée depuis longtemps demande un avis.|Prenez le rendez-vous de contrôle que vous repoussez.
sante>7|Vous prenez la fatigue des autres. Leur humeur devient la vôtre.|Trouvez un partenaire de marche ou de sport.
sante>8|Vous touchez une vieille habitude. Vous avez la force de l’arrêter, à condition de ne pas rester seul.|Dites à une personne sûre ce que vous voulez arrêter.
sante>9|L’air, la nature et le mouvement vous réparent. Rester enfermé vous pèse.|Passez une demi-journée dehors chaque semaine.
sante>10|Vous oubliez votre corps pour vos résultats. Il vous le rappelle par la tension.|Placez une vraie pause au milieu de la journée, dans l’agenda.
sante>11|Le groupe vous entraîne, vers le sport ou vers les nuits courtes.|Rejoignez un groupe qui bouge, et quittez les soirées avant minuit.
sante>12|La fatigue ancienne sort enfin. Dormir plus est ici un travail utile.|Couchez-vous une heure plus tôt pendant dix jours.
energie>1|Votre flamme est haute. Ce que vous lancez avec envie trouve de la force.|Commencez aujourd’hui ce qui vous excite depuis des mois.
energie>2|Vous avez besoin de beau et de bon. Un bel objet ou un bon repas vous recharge plus qu’une sortie bruyante.|Offrez-vous un plaisir simple par semaine, sans dette.
energie>3|La curiosité vous réveille : une lecture, un trajet nouveau, une conversation.|Apprenez une chose inutile et amusante.
energie>4|Votre énergie se refait à la maison. Un coin à vous change tout.|Aménagez un endroit où personne ne vous dérange.
energie>5|C’est votre mois de joie. Création, amour et enfants vous rendent votre lumière.|Réservez deux heures par semaine à ce que vous aimiez à dix ans.
energie>6|Les petites tâches mangent votre feu. L’envie s’éteint sous la liste.|Faites d’abord une chose que vous aimez, puis les corvées.
energie>7|L’autre vous allume ou vous éteint. Vous le sentez dans l’heure qui suit la rencontre.|Notez après chaque visite si vous avez plus ou moins d’élan.
energie>8|Une passion devient intense. Elle peut créer beaucoup, ou tout brûler.|Mettez cette intensité dans une œuvre plutôt que dans une dispute.
energie>9|Un but lointain vous redonne du souffle. Vous avez besoin de croire à quelque chose.|Affichez l’image du lieu ou du projet qui vous fait rêver.
energie>10|Votre énergie part dans la réussite. La joie passe après, puis disparaît.|Fêtez un résultat avant de passer au suivant.
energie>11|Vous vous rechargez en groupe, autour d’un projet commun.|Proposez une activité à vos amis au lieu d’attendre l’invitation.
energie>12|La flamme baisse pour se refaire. Musique, prière et silence la nourrissent.|Écoutez une musique entière sans rien faire d’autre.
`, 2);
// Domaine > lettre du Nom (0 Yod, 1 Hé, 2 Vav, 3 Hé final) : la lecture croisée du domaine et du temps | le geste.
export const CROISE_TEMPS = table(`
identite>0|Vous choisissez qui vous devenez. Une seule facette de vous mérite d’être lancée, les autres attendront.|Écrivez une phrase qui commence par « Cette année, je suis celui ou celle qui… ».
identite>1|Votre nouvelle image est fragile. Elle a besoin de témoins bienveillants, pas de juges.|Racontez votre choix à deux personnes qui vous soutiennent.
identite>2|Il est temps de paraître. Ce que vous avez changé en secret doit se voir.|Montrez-vous dans un lieu ou un groupe où l’on ne vous attend pas.
identite>3|Vous récoltez une réputation. Ce que l’on dit de vous maintenant vient de vos actes de l’année.|Demandez à trois personnes un mot qui vous décrit, et comparez avec le vôtre.
argent>0|Une source de revenus se décide ici. Mieux vaut une petite idée précise qu’un grand rêve flou.|Choisissez une somme à atteindre et la date.
argent>1|La source a besoin de soin : clients rappelés, épargne régulière, dépenses surveillées.|Mettez de côté la même somme chaque semaine, même petite.
argent>2|Vous vendez, vous négociez, vous annoncez vos prix. L’argent vient quand l’offre est visible.|Parlez de votre offre à une personne nouvelle chaque semaine.
argent>3|Vous comptez ce qui est resté. Le vrai gain est ce que vous possédez encore.|Faites le total, puis placez une part avant de dépenser le reste.
relations>0|Un lien commence, ou recommence. L’élan est là, il lui manque une parole claire.|Dites à une personne ce que vous espérez de votre relation.
relations>1|Le lien se nourrit de petites présences. Un repas partagé compte plus qu’une grande promesse.|Fixez un moment régulier avec cette personne.
relations>2|Le lien se montre : présentation à la famille, projet commun, engagement dit devant d’autres.|Faites ensemble une chose que vos proches verront.
relations>3|Vous voyez quels liens ont porté du fruit. Certains se gardent, d’autres se remercient.|Remerciez une personne avec un exemple précis.
profession>0|Une direction se choisit. Dire oui à un projet oblige à en refuser deux.|Notez le poste, le client ou le métier visé, en une ligne.
profession>1|Vous apprenez, vous vous entourez, vous consolidez. Personne ne voit encore l’effort.|Travaillez une compétence précise trente minutes, trois fois par semaine.
profession>2|Vos résultats sortent de l’ombre. C’est le temps des présentations et des candidatures.|Montrez un résultat chiffré à une personne qui décide.
profession>3|On reconnaît le travail tenu, ou l’on voit ce qui manque. Les bilans servent de tremplin.|Rassemblez vos preuves de l’année dans un seul document.
sante>0|Une bonne habitude se plante ici. Elle doit être si petite que vous ne pouvez pas la refuser.|Choisissez un geste de cinq minutes et faites-le dès demain.
sante>1|Le corps apprend par la répétition. Le sommeil et l’eau font la moitié du travail.|Cochez chaque jour tenu sur un calendrier visible.
sante>2|L’effet se voit, et d’autres le remarquent. Le groupe vous aide à tenir.|Bougez une fois par semaine avec quelqu’un.
sante>3|Le corps rend son bilan. Il montre ce qui l’a servi et ce qui l’a usé.|Gardez une habitude, arrêtez-en une.
energie>0|Une envie revient, parfois ancienne. Elle ne demande pas d’être utile.|Donnez-lui une heure cette semaine.
energie>1|La joie grandit au calme, avec de la régularité et peu de témoins.|Protégez ce moment dans votre agenda comme un rendez-vous.
energie>2|Votre plaisir se partage : jouer, chanter, créer ou danser devant d’autres.|Invitez quelqu’un à voir ou à faire avec vous.
energie>3|Vous savez maintenant ce qui vous recharge vraiment, et ce qui vous vidait sous un air de fête.|Gardez une activité pour l’année suivante et lâchez la plus fatigante.
`, 2);
// Domaine > sphère : ce que cette sphère apporte au domaine.
export const CROISE_ARBRE = table(`
identite>Keter|Le sens passe avant l’image. Demandez-vous pour quoi vous voulez être connu.
identite>Chokmah|Votre première intuition sur vous est souvent la bonne. Notez-la avant de la discuter.
identite>Binah|Une identité se construit avec des limites. Ce que vous refusez vous dessine autant que ce que vous acceptez.
identite>Chesed|Votre générosité vous fait connaître. On se souvient de la main que vous avez tendue.
identite>Geburah|Votre force se voit quand vous dites non sans colère.
identite>Tiferet|Le centre de vous-même. Ici, ce que vous montrez et ce que vous êtes se rejoignent.
identite>Netzach|Votre charme naît de vos goûts. Ce que vous aimez sincèrement vous rend reconnaissable.
identite>Hod|Vos mots vous présentent avant vous. Une phrase juste vaut un beau costume.
identite>Yesod|Votre image prend racine dans l’enfance et les souvenirs. Triez ce qui vous appartient vraiment.
identite>Malkuth|Votre identité se prouve par le corps : la voix, la tenue, les actes répétés.
argent>Keter|À quoi sert l’argent dans votre vie ? La réponse règle la moitié de vos choix.
argent>Chokmah|Une idée soudaine peut rapporter. Testez-la petit avant d’y mettre beaucoup.
argent>Binah|Le budget, l’épargne, le contrat écrit. L’argent reste chez ceux qui lui donnent un cadre.
argent>Chesed|L’abondance circule par la confiance. Donnez, mais avec un montant fixé d’avance.
argent>Geburah|Couper une dépense demande du courage. C’est ici que les dettes se règlent.
argent>Tiferet|Vos revenus grandissent quand votre travail vous ressemble.
argent>Netzach|Le plaisir attire l’argent, et le dépense aussi vite. La beauté peut devenir un métier.
argent>Hod|Le commerce, le calcul, le message bien écrit. Une bonne explication vend mieux qu’un rabais.
argent>Yesod|Vous achetez selon l’humeur et la mémoire du manque. Dormez avant de payer.
argent>Malkuth|Le compte en banque, la caisse, la maison. Ici, seuls les chiffres réels parlent.
relations>Keter|Un lien tient quand deux personnes regardent plus haut qu’elles-mêmes.
relations>Chokmah|Le coup de foudre et l’évidence naissent ici. L’élan ouvre, il ne suffit pas.
relations>Binah|La durée, la patience, l’engagement. Un lien solide accepte le temps et les silences.
relations>Chesed|La tendresse et le pardon. Votre bonté répare, à condition de ne pas s’épuiser.
relations>Geburah|Les limites protègent l’amour. Une règle claire évite dix disputes.
relations>Tiferet|L’équilibre entre donner et recevoir. Ici, chacun reste entier dans le lien.
relations>Netzach|Le désir, l’art de plaire, la douceur des gestes. Le lien se nourrit de beauté.
relations>Hod|La parole échangée. Beaucoup de conflits sont des phrases mal comprises.
relations>Yesod|L’intimité et les blessures anciennes. L’autre réveille ici des peurs qui datent d’avant lui.
relations>Malkuth|Le quotidien partagé : repas, clés, factures. L’amour y devient réel.
profession>Keter|La vocation. Demandez-vous qui profite de votre travail quand il est bien fait.
profession>Chokmah|L’idée neuve qui change votre façon de travailler arrive d’un seul coup.
profession>Binah|L’expérience et la méthode. On vous confie plus quand vous tenez les délais.
profession>Chesed|Le soutien d’un supérieur, l’occasion offerte. Acceptez l’aide et rendez-la.
profession>Geburah|La décision difficile et la concurrence. Votre fermeté y gagne le respect.
profession>Tiferet|La reconnaissance. Votre nom et votre œuvre se tiennent au même endroit.
profession>Netzach|Le goût du beau travail et l’art de rassembler. Une équipe heureuse va plus loin.
profession>Hod|Le savoir-faire, l’écrit, la technique. Votre précision est votre carte de visite.
profession>Yesod|L’ambiance et la confiance invisible. On vous choisit aussi parce qu’on se sent bien avec vous.
profession>Malkuth|Le résultat livré. Un travail terminé parle mieux que dix projets.
sante>Keter|Le corps va mieux quand la vie a une direction. Le vide de sens fatigue.
sante>Chokmah|Votre corps vous prévient par éclairs. Écoutez le premier signal, pas le dixième.
sante>Binah|Le rythme, les os, le repos. La régularité soigne ce que l’effort ne répare pas.
sante>Chesed|La mesure dans l’abondance. Ce qui fait du bien en petite quantité pèse en grande.
sante>Geburah|L’effort, la chaleur, l’inflammation. Bougez pour évacuer la colère.
sante>Tiferet|Le cœur et la vitalité. La lumière du matin vous aide plus que le café.
sante>Netzach|Le plaisir du corps. Choisissez un mouvement que vous avez envie de refaire.
sante>Hod|Les nerfs et la pensée qui tourne. Le silence est ici un vrai soin.
sante>Yesod|Le sommeil, l’eau, les émotions. Une mauvaise nuit colore toute la journée.
sante>Malkuth|Les gestes simples : manger, marcher, dormir. La santé commence par eux.
energie>Keter|La source la plus haute : prière, silence, gratitude. Quelques minutes suffisent à la rouvrir.
energie>Chokmah|L’étincelle. Une idée vous réveille à minuit, gardez un carnet près du lit.
energie>Binah|L’énergie se garde en fermant des portes. Un engagement de moins rend de la force.
energie>Chesed|Donner vous recharge, tant que vous donnez par joie et non par devoir.
energie>Geburah|Le feu du combat. Il vous porte loin, puis il réclame du repos.
energie>Tiferet|Votre soleil. Ce qui vous met au centre de vous-même vous rend de la lumière.
energie>Netzach|L’amour, l’art et la nature. Votre joie se nourrit de ce qui est beau.
energie>Hod|La curiosité. Apprendre vous réveille, trop d’informations vous éteint.
energie>Yesod|Les rêves, l’imagination, la mémoire. Une chanson ancienne peut vous relever.
energie>Malkuth|La terre sous vos pieds. Cuisiner, planter ou ranger vous rend présent.
`, 1);
// Le fil conducteur : les questions de chaque domaine. Quels mois ? | plus | moins | De quelles sphères ? | Comment gérer ?
export const QUESTIONS = table(`
identite|Quels mois pourrai-je m’affirmer ?|Je m’affirme le plus|On me met à l’épreuve|De quelles sphères viendra ma force ?|Comment devenir davantage moi-même ?
argent|Quels mois l’argent viendra-t-il le plus ?|L’argent vient le plus|L’argent se tend|De quelles sphères viendra mon argent ?|Comment gérer mon argent ?
relations|Quels mois mes liens seront-ils les plus doux ?|Les liens sont les plus doux|Les liens demandent un effort|Quelles sphères nourriront mes liens ?|Comment prendre soin de mes liens ?
profession|Quels mois vais-je avancer dans mon travail ?|J’avance le plus|Je dois tenir bon|Quelles sphères porteront mon travail ?|Comment conduire mon travail ?
sante|Quels mois serai-je le plus en forme ?|La meilleure forme|La forme à ménager|De quelles sphères viendra ma vitalité ?|Comment prendre soin de ma santé ?
energie|Quels mois aurai-je le plus d’énergie ?|Le plus d’énergie|Le moins d’énergie|De quelles sphères viendra mon énergie ?|Comment gérer mon énergie ?
`, 5);
