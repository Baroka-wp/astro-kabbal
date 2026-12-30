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
