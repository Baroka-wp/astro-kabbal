import { JOURS } from './anges-jour.js';
// Textes de fond : signes, maisons, planètes, sphères et les 72 anges. Gardés sur le serveur.

export const SIGNS = [
  ['Bélier', 'avec élan et franchise, parfois plus vite que nécessaire'],
  ['Taureau', 'avec patience et constance, en prenant le temps de sentir les choses'],
  ['Gémeaux', 'par la parole, la curiosité et le mouvement'],
  ['Cancer', 'avec sensibilité, en protégeant ce qui compte'],
  ['Lion', 'avec chaleur et générosité, et un besoin d’être reconnu'],
  ['Vierge', 'avec précision, par le service et le souci du détail'],
  ['Balance', 'dans la relation, en cherchant l’accord et la justesse'],
  ['Scorpion', 'avec intensité, en allant au fond des choses'],
  ['Sagittaire', 'avec confiance, en visant plus loin et plus large'],
  ['Capricorne', 'avec sérieux, étape par étape, en vue du long terme'],
  ['Verseau', 'librement, avec des idées à soi et le goût du collectif'],
  ['Poissons', 'par l’intuition, la compassion et l’imaginaire'],
];

export const HOUSES = [
  'votre façon d’être et de vous présenter', 'l’argent, vos talents et ce que vous valorisez', 'la parole, l’apprentissage, les frères et sœurs, l’entourage',
  'la famille, le foyer et vos racines', 'la création, le plaisir, l’amour naissant et les enfants', 'le travail quotidien, les habitudes et le soin de vous',
  'le couple, les associations et le face-à-face', 'les crises, les héritages et ce qui vous transforme', 'les études, les voyages, la foi et la recherche de sens',
  'la vocation, la réussite et votre place dans la société', 'les amis, les groupes et les projets communs', 'la solitude, le repos, la vie intérieure et ce qui reste caché',
];

// nom, article, ce que la planète porte, ce qu'elle demande quand elle entre en tension avec une sphère
export const POINTS = {
  Soleil: ['Soleil', 'le Soleil', 'votre identité et votre élan de vie', 'Le Soleil demande que vous soyez pleinement vous-même.'],
  Lune: ['Lune', 'la Lune', 'vos émotions et vos besoins profonds', 'La Lune demande de la sécurité et du temps pour ressentir.'],
  Mercure: ['Mercure', 'Mercure', 'votre pensée et votre parole', 'Mercure demande de comprendre, de nommer, de relier les idées.'],
  Vénus: ['Vénus', 'Vénus', 'votre façon d’aimer et de désirer', 'Vénus demande de la douceur, du plaisir et de l’accord.'],
  Mars: ['Mars', 'Mars', 'votre force d’action et votre capacité à dire non', 'Mars demande d’agir, de trancher, de se défendre.'],
  Jupiter: ['Jupiter', 'Jupiter', 'votre confiance et votre générosité', 'Jupiter demande de voir plus grand et d’ouvrir les portes.'],
  Saturne: ['Saturne', 'Saturne', 'votre sens de la durée et de la responsabilité', 'Saturne demande du temps, de l’ordre et des limites.'],
  Uranus: ['Uranus', 'Uranus', 'votre besoin de liberté et de nouveauté', 'Uranus demande de rompre avec l’habitude.'],
  Neptune: ['Neptune', 'Neptune', 'votre part de rêve et votre lien à plus grand que vous', 'Neptune demande de lâcher les contours et de faire confiance.'],
  Pluton: ['Pluton', 'Pluton', 'votre pouvoir de transformation', 'Pluton demande de laisser mourir ce qui a fait son temps.'],
};

export const ASPECTS = {
  carré: { name: 'Carré', of: 'au carré de', variants: [
    'Les deux se heurtent de front : quand l’une avance, l’autre freine. Cette friction fatigue, mais c’est aussi elle qui pousse à agir.',
    'Ici, rien ne se règle en attendant. Le frottement revient jusqu’à ce que vous posiez un acte, même petit.',
    'Deux besoins légitimes réclament la même place. Donnez à chacun son moment au lieu de choisir un camp.'] },
  opposition: { name: 'Opposition', of: 'à l’opposé de', variants: [
    'Les deux se font face, comme les plateaux d’une balance. Vous risquez d’en vivre une et de rencontrer l’autre chez les gens qui vous agacent.',
    'Vous passez d’un extrême à l’autre. La réponse n’est pas au milieu une fois pour toutes : elle se retrouve chaque jour.',
    'Ce que vous reprochez aux autres sur ce sujet parle souvent de la moitié que vous n’osez pas vivre.'] },
};

// want : ce que la sphère cherche. free : quand l'énergie circule. signs : quand elle est très sollicitée.
export const SPHERES = {
  Keter: { want: 'cherche une seule direction, un sens qui rassemble tout', essence: 'Keter est le point le plus haut de l’arbre : l’intention avant les mots, ce que vous voulez vraiment quand tout le bruit s’est tu.',
    free: 'Vous retrouvez assez facilement votre cap. Quand vous vous taisez un moment, ce qui compte revient tout seul.',
    signs: ['Vous voulez une chose et son contraire', 'Les journées se remplissent sans que vous sachiez pourquoi', 'Vos réussites vous laissent un peu vide'],
    repair: ['Unifier ce que vous voulez', 'La volonté divisée s’épuise contre elle-même. On ne la répare pas en forçant un choix, mais en remontant à l’intention plus profonde qui a fait naître les deux désirs.'],
    act: 'Écrivez deux désirs qui se contredisent en vous. Sous chacun, notez : « et cela, pour obtenir quoi ? » Continuez jusqu’à trouver un mot commun aux deux. Ce mot est votre cap.', days: 40,
    meditation: 'Asseyez-vous en silence. Imaginez un point de lumière blanche juste au-dessus de votre tête. Ne lui demandez rien. À chaque souffle, laissez une préoccupation se poser à terre, jusqu’à ce qu’il ne reste que ce point.', psalm: ['Psaume 16, verset 2', 'reconnaître la source de tout bien'] },
  Chokmah: { want: 'cherche l’idée neuve, l’éclair qui ouvre une voie', essence: 'Chokmah est l’étincelle : l’intuition qui arrive d’un coup, avant l’explication. Elle ne dure qu’un instant, et tout commence là.',
    free: 'Les idées viennent quand vous en avez besoin et vous osez les suivre. Notez-les : c’est une vraie ressource.',
    signs: ['Beaucoup de débuts, peu de suites', 'Vous attendez l’idée parfaite pour commencer', 'Vous vous dites que d’autres l’ont déjà fait'],
    repair: ['Donner un contenant à l’étincelle', 'Une inspiration sans forme s’éteint. Chokmah se répare avec Binah, sa voisine : chaque idée doit trouver tout de suite un endroit où se poser.'],
    act: 'Choisissez un seul projet parmi ceux que vous avez en tête. Annoncez-le à quelqu’un et faites-en un petit morceau chaque jour. Notez les autres idées dans un carnet : elles attendent, elles ne sont pas perdues.', days: 30,
    meditation: 'Fermez les yeux et imaginez un ciel de nuit. Un éclair le traverse et, pendant une seconde, vous voyez tout le paysage. Demandez-vous ce que vous avez vu. Écrivez la première réponse, sans la corriger.', psalm: ['Psaume 111, verset 10', 'le commencement de la sagesse'] },
  Binah: { want: 'cherche à comprendre et à donner une forme qui dure', essence: 'Binah est la matrice : elle reçoit l’idée, la porte et lui donne une structure. C’est aussi la sphère du retour, de la capacité à revenir sur ses pas.',
    free: 'Vous savez aller au bout d’une question et bâtir du solide. On peut compter sur ce que vous avez compris.',
    signs: ['Vous comprenez tout, mais rien ne change', 'Des habitudes suivies sans plus savoir pourquoi', 'Une humeur lourde qui revient par vagues'],
    repair: ['Rendre vie à la forme', 'Une règle vidée de son sens devient une prison. Binah se répare en revenant à la raison première : pourquoi avais-je commencé ?'],
    act: 'Repérez une habitude devenue automatique. Suspendez-la sept jours et observez ce qui manque, ou ce qui se libère. Puis reprenez-la autrement, ou laissez-la partir.', days: 7,
    meditation: 'Imaginez une grande coupe d’eau sombre et calme. Déposez-y une question qui vous pèse. Regardez l’eau se troubler, puis redevenir claire. Restez jusqu’à ce qu’elle soit tout à fait immobile.', psalm: ['Psaume 51, verset 8', 'la vérité au plus profond de soi'] },
  Chesed: { want: 'cherche à donner, à ouvrir, à faire de la place', essence: 'Chesed est la bonté qui se répand sans compter. C’est la main ouverte : elle donne, et elle sait aussi recevoir.',
    free: 'Vous donnez sans calcul et vous recevez sans gêne. Votre présence met les gens à l’aise.',
    signs: ['Il vous est difficile de demander ou d’accepter de l’aide', 'Vous donnez, puis vous en voulez aux autres', 'Vous dites oui avant de savoir si vous pouvez'],
    repair: ['Apprendre à recevoir', 'Donner sans jamais recevoir finit par peser sur tout le monde. Recevoir avec gratitude est aussi un don : on permet à l’autre d’être généreux.'],
    act: 'Pensez à une personne à qui vous n’osez rien demander. Demandez-lui une chose simple et précise cette semaine. Observez votre gêne sans la juger, et dites seulement merci.', days: 30,
    meditation: 'Posez vos mains ouvertes sur vos genoux. À l’inspiration, vous recevez ; à l’expiration, vous donnez. Remarquez lequel des deux mouvements est le plus difficile, et restez-y un peu plus longtemps.', psalm: ['Psaume 23, verset 1', 'ne manquer de rien'] },
  Geburah: { want: 'cherche la limite juste, la force qui tranche', essence: 'Geburah est la rigueur : dire non, couper ce qui est de trop, tenir une discipline. Sans elle, la bonté se dilue.',
    free: 'Vous savez poser une limite sans blesser et vous tenir à ce que vous avez décidé.',
    signs: ['Vous vous jugez plus durement que les autres', 'Vous vous taisez, puis vous explosez', 'Vous dites oui en pensant non'],
    repair: ['Mettre la force au service du juste', 'La colère signale souvent une limite franchie. Elle devient utile quand on se demande : est-ce pour avoir raison, ou pour ce qui est juste ?'],
    act: 'Retrouvez une situation où vous n’avez pas dit non alors qu’il l’aurait fallu. Écrivez ce non, en une phrase calme. À la prochaine occasion, dites-la après trois respirations.', days: 21,
    meditation: 'Imaginez un jardin envahi. Vous tenez un sécateur. Coupez une seule branche morte, lentement, et regardez la lumière entrer. Demandez-vous ce que cette branche représente cette semaine.', psalm: ['Psaume 7, verset 9', 'remettre le jugement à plus grand que soi'] },
  Tiferet: { want: 'cherche l’accord entre ce que vous êtes et ce que vous montrez', essence: 'Tiferet est le cœur de l’arbre. Elle relie le haut et le bas, la bonté et la rigueur, et leur donne un visage vrai.',
    free: 'Vous êtes à peu près le même partout. Les autres sentent que votre parole vient de vous.',
    signs: ['L’impression de jouer un rôle dans votre propre vie', 'Tout va bien vu de l’extérieur, moins à l’intérieur', 'Vous cherchez l’approbation avant de vous écouter'],
    repair: ['Vivre une vérité à la fois', 'Le cœur s’aligne quand on pense ce qu’on dit et qu’on fait ce qu’on pense. Pas d’un seul coup : une parole vraie après l’autre.'],
    act: 'Repérez une chose que vous pensez depuis longtemps sans l’avoir dite. Confiez-la cette semaine à une personne sûre. Notez comment vous vous sentez avant, puis après.', days: 40,
    meditation: 'Posez une main sur le cœur. Imaginez-y un soleil doré, ni trop fort ni trop faible. À chaque souffle, il éclaire un peu plus votre visage, vos mains, puis la pièce où vous êtes.', psalm: ['Psaume 19, verset 15', 'accorder la bouche et le cœur'] },
  Netzach: { want: 'cherche ce qui plaît, ce qui dure, ce qui donne envie', essence: 'Netzach est l’élan qui persévère : le désir, l’art, la passion qui revient chaque matin même quand c’est difficile.',
    free: 'Vous savez ce que vous aimez et vous y revenez. Votre enthousiasme entraîne les autres.',
    signs: ['Le plaisir est toujours remis à plus tard', 'Vous vous excusez de ce que vous désirez', 'Vous répétez les mêmes histoires en espérant une autre fin'],
    repair: ['Écouter le désir sans lui obéir aveuglément', 'Un désir n’est ni bon ni mauvais au départ : c’est sa direction qui compte. Caché, il décide à votre place. Écouté, il devient une force.'],
    act: 'Nommez par écrit un désir dont vous avez un peu honte. Demandez-vous ce qu’il cherche vraiment : du repos, de la tendresse, de la reconnaissance ? Offrez-vous une réponse simple et saine à ce besoin.', days: 49,
    meditation: 'Rappelez-vous un moment où le temps a disparu parce que vous faisiez ce que vous aimiez. Retrouvez l’odeur, la lumière, vos gestes. Laissez cette sensation s’installer dans votre corps pendant dix souffles.', psalm: ['Psaume 42, verset 2', 'la soif de l’âme'] },
  Hod: { want: 'cherche les mots justes et la reconnaissance de ce qui est', essence: 'Hod est la clarté du mental et la gratitude. Nommer précisément, remercier, reconnaître ses torts : trois gestes d’une même sphère.',
    free: 'Vous trouvez les mots qui éclairent. Vous savez remercier et reconnaître une erreur sans vous effondrer.',
    signs: ['Vos pensées tournent en boucle, surtout le soir', 'Vous parlez beaucoup sans dire l’essentiel', 'Vous analysez vos émotions au lieu de les vivre'],
    repair: ['Nommer et remercier', 'Le mental s’apaise quand on lui donne une tâche précise. La gratitude en est une : elle oblige à regarder ce qui est là, au lieu de refaire ce qui manque.'],
    act: 'Chaque soir, écrivez trois détails précis de la journée pour lesquels vous dites merci. Pas de grandes choses : une odeur, une phrase, un geste.', days: 21,
    meditation: 'Imaginez vos pensées comme des oiseaux sur un fil. Ne les chassez pas. Donnez un nom à chacune : souvenir, projet, crainte. Une fois nommée, regardez-la s’envoler.', psalm: ['Psaume 100, verset 4', 'entrer par la gratitude'] },
  Yesod: { want: 'cherche un lien sûr, une base sur laquelle s’appuyer', essence: 'Yesod est le fondement : les émotions, les rêves, la confiance, la parole tenue. Tout ce qui descend de l’arbre passe par elle avant de devenir réel.',
    free: 'Vous sentez les choses et vous pouvez vous y fier. On vous confie facilement ce qui compte.',
    signs: ['Une inquiétude sans objet précis', 'Des relations qui vous vident', 'Une intuition que vous n’osez plus croire'],
    repair: ['Tenir sa parole', 'La confiance se reconstruit avec de petites promesses gardées, envers les autres et envers soi. Chaque engagement tenu renforce le sol sous vos pieds.'],
    act: 'Faites-vous une promesse très petite et tenez-la chaque jour. Puis reprenez contact avec trois personnes à qui vous avez transmis quelque chose, et demandez-leur ce que c’est devenu.', days: 49,
    meditation: 'Imaginez la lune se reflétant dans un puits. L’eau est calme, l’image est nette. Si une émotion fait trembler la surface, ne luttez pas : attendez que l’image revienne.', psalm: ['Psaume 16, verset 8', 'garder un point fixe devant soi'] },
  Malkuth: { want: 'cherche à poser les choses dans le réel', essence: 'Malkuth est le Royaume : le corps, le lieu, le geste accompli. Tout l’arbre aboutit ici. Elle ne produit pas de lumière propre : elle reçoit et réalise.',
    free: 'Malkuth se lit par votre Ascendant : la porte par laquelle votre arbre entre dans le monde et par laquelle les autres vous rencontrent.',
    signs: ['Beaucoup de projets ouverts, peu de choses finies', 'Vous êtes là sans y être', 'Vous remettez au lendemain ce qui prend dix minutes'],
    repair: ['Achever', 'Le Royaume se répare en finissant une chose avant d’en ouvrir une autre, et en étant présent là où l’on se trouve.'],
    act: 'Chaque soir pendant sept jours, notez une chose achevée dans la journée. Pas commencée, pas prévue : achevée. Une seule suffit.', days: 7,
    meditation: 'Tenez-vous debout, pieds nus si possible. Sentez le poids de votre corps descendre dans le sol. Nommez cinq choses que vous voyez, quatre que vous entendez, trois que vous touchez.', psalm: ['Psaume 145, verset 16', 'la main ouverte qui nourrit'] },
};


export const DIGNITIES = {
  domicile: 'La planète est ici chez elle : son énergie s’exprime simplement.', exaltation: 'Elle est ici mise à l’honneur : ce signe porte le meilleur d’elle.',
  exil: 'La planète est ici loin de chez elle : elle doit apprendre une autre façon de faire, ce qui demande un effort au début et devient une vraie compétence.',
  chute: 'La planète est ici mal à l’aise : on la sous-estime souvent. Elle gagne à être cultivée avec patience.',
};

// Les 72 anges : [nom, trois lettres, verset, thème, ce qu'il soutient, question du jour].
// Noms tirés d'Exode 14, 19-21 ; versets en numérotation hébraïque ; thèmes et questions originaux.
export const ANGES = `
Vehuiah|והו|Psaume 3, 4|Commencer|L’élan du premier pas, quand rien n’existe encore.|Qu’est-ce que je peux commencer aujourd’hui, même en petit ?
Yeliel|ילי|Psaume 22, 20|Rapprocher|La tendresse qui apaise un désaccord et redonne sa place à chacun.|Avec qui puis-je faire un pas vers la paix ?
Sitael|סיט|Psaume 91, 2|Bâtir|La confiance qui permet de construire malgré les vents contraires.|Quelle pierre puis-je poser aujourd’hui ?
Elemiah|עלם|Psaume 6, 5|Redresser|La capacité à corriger le cap après une erreur, sans s’accabler.|Qu’est-ce que cet échec m’a appris ?
Mahasiah|מהש|Psaume 34, 5|Apprendre|Le goût de comprendre et de rectifier ce qui peut l’être.|Que puis-je apprendre de quelqu’un aujourd’hui ?
Lelahel|ללה|Psaume 9, 12|Éclairer|La beauté et la clarté que l’on apporte autour de soi.|Où puis-je mettre un peu de lumière ?
Achaiah|אכא|Psaume 103, 8|Patienter|L’art de laisser les choses mûrir et de percer un problème lentement.|Qu’est-ce qui a besoin de temps, et non d’effort ?
Cahethel|כהת|Psaume 95, 6|Remercier|La reconnaissance pour ce qui pousse, nourrit et tient debout.|De quoi ma vie est-elle déjà riche ?
Haziel|הזי|Psaume 25, 6|Pardonner|La bonté qui allège une vieille dette, envers l’autre ou envers soi.|À quoi puis-je cesser de m’accrocher ?
Aladiah|אלד|Psaume 33, 22|Recommencer|La seconde chance, offerte sans rappeler la première.|À qui, ou à quoi, puis-je redonner une chance ?
Lauviah|לאו|Psaume 18, 47|Vaincre avec mesure|La réussite qui ne monte pas à la tête.|Quelle victoire récente ai-je oublié de saluer ?
Hahaiah|ההע|Psaume 10, 1|Se retirer|Le refuge intérieur où l’on reprend des forces.|Où puis-je trouver dix minutes de vrai silence ?
Yezalel|יזל|Psaume 98, 4|Rester fidèle|La loyauté envers les personnes et les promesses.|Quel engagement ai-je envie d’honorer aujourd’hui ?
Mebahel|מבה|Psaume 9, 10|Rétablir le juste|Le courage de dire vrai quand quelqu’un est lésé.|Où ma parole peut-elle rendre justice ?
Hariel|הרי|Psaume 94, 22|Clarifier|Le tri entre l’essentiel et ce qui encombre.|De quoi puis-je me défaire ?
Hakamiah|הקם|Psaume 88, 2|S’engager|La droiture qui inspire confiance dans les moments importants.|Sur quoi peut-on compter avec moi ?
Lauviah II|לאו|Psaume 8, 2|Écouter la nuit|Les réponses qui viennent dans le repos, le rêve ou la musique.|Quelle question puis-je confier à la nuit ?
Caliel|כלי|Psaume 35, 24|Discerner le vrai|Le regard qui voit clair dans une situation embrouillée.|Quels sont les faits, sans mon interprétation ?
Leuviah|לוו|Psaume 40, 2|Se souvenir|La mémoire qui instruit au lieu d’enfermer.|Quel bon souvenir peut m’aider maintenant ?
Pahaliah|פהל|Psaume 116, 4|Se consacrer|La force de se donner à ce qui a du sens.|À quoi ai-je envie de me donner vraiment ?
Nelchael|נלך|Psaume 31, 15|Étudier|L’ardeur calme de celui qui creuse un sujet.|Quel sujet mérite une heure de mon attention ?
Yeiayel|ייי|Psaume 121, 5|Rayonner|La reconnaissance qui vient d’un travail bien fait.|Quel travail récent mérite que je le salue ?
Melahel|מלה|Psaume 121, 8|Prendre soin|L’attention au corps, à la terre et à ce qui guérit lentement.|De quoi mon corps a-t-il besoin aujourd’hui ?
Haheuiah|חהו|Psaume 147, 11|Protéger|La main posée sur l’épaule de celui qui a peur.|Qui a besoin de se sentir en sécurité près de moi ?
Nith-Haiah|נתה|Psaume 9, 2|Contempler|La sagesse qui vient en se taisant.|Que se passe-t-il si je n’ajoute rien ?
Haaiah|האא|Psaume 119, 145|Parler juste|La parole mesurée qui rapproche des points de vue.|Comment dire cela sans blesser ni mentir ?
Yerathel|ירת|Psaume 140, 2|Transmettre|La joie de partager ce que l’on sait.|À qui puis-je transmettre quelque chose d’utile ?
Seheiah|שאה|Psaume 71, 12|Veiller|La prudence tranquille qui évite l’excès.|Où ai-je intérêt à ralentir ?
Reiyel|ריי|Psaume 54, 6|Se libérer|Le détachement de ce qui tient sans plus nourrir.|De quelle habitude puis-je me passer aujourd’hui ?
Omael|אום|Psaume 71, 5|Faire grandir|La patience de celui qui élève, plante ou encourage.|Qu’est-ce qui grandit grâce à moi ?
Lecabel|לכב|Psaume 71, 16|Résoudre|La méthode qui découpe un problème en étapes.|Quelle est la prochaine étape, une seule ?
Vasariah|ושר|Psaume 33, 4|Juger avec bonté|La clémence qui comprend avant de condamner.|Et si l’autre avait fait de son mieux ?
Yehuiah|יחו|Psaume 94, 11|Trouver sa place|L’aisance de celui qui sait quand diriger et quand suivre.|Est-ce à moi de décider ici ?
Lehahiah|להח|Psaume 131, 3|Apaiser|Le calme qui fait retomber une tempête.|Comment puis-je baisser d’un ton ?
Chavakhiah|כוק|Psaume 116, 1|Réconcilier|Le lien retissé dans une famille ou un groupe.|Quel lien mérite un message aujourd’hui ?
Menadel|מנד|Psaume 26, 8|Travailler avec cœur|La dignité du travail quotidien.|Comment rendre une tâche ordinaire plus vivante ?
Aniel|אני|Psaume 80, 20|Sortir du cercle|Le courage de ne pas répéter la même histoire.|Que vais-je faire autrement cette fois ?
Haamiah|חעם|Psaume 91, 9|Célébrer|Le sens des gestes qui donnent du prix aux moments.|Quel petit rituel puis-je offrir à ma journée ?
Rehael|רהע|Psaume 30, 11|Honorer ses aînés|Le respect entre les générations et la transmission reçue.|Qu’ai-je reçu de ceux d’avant moi ?
Ieiazel|ייז|Psaume 88, 15|Consoler|La douceur après une période rude.|Qu’est-ce qui me réconforte vraiment ?
Hahahel|ההה|Psaume 120, 2|Servir|La vocation, le don de soi qui n’attend pas d’applaudissements.|Qui puis-je aider sans le dire ?
Mikael|מיך|Psaume 121, 7|Mettre de l’ordre|La vision d’ensemble qui organise et protège.|Qu’est-ce qui a besoin d’être mieux rangé ?
Veuliah|וול|Psaume 88, 14|Partager l’abondance|La prospérité qui circule au lieu de s’accumuler.|Que puis-je partager sans me priver ?
Yelahiah|ילה|Psaume 119, 108|Oser|La bravoure calme devant une épreuve.|Quelle petite peur puis-je regarder en face ?
Sealiah|סאל|Psaume 94, 18|Se remettre en mouvement|L’élan qui revient après le découragement.|Quel geste de cinq minutes peut me relancer ?
Ariel|ערי|Psaume 145, 9|Percevoir|L’attention fine à ce que d’autres ne remarquent pas.|Quel détail ai-je ignoré jusqu’ici ?
Asaliah|עשל|Psaume 92, 6|Prendre de la hauteur|La vue d’ensemble qui remet les soucis à leur taille.|Que verrai-je de tout cela dans un an ?
Mihael|מיה|Psaume 98, 2|Accorder le couple|L’entente entre deux êtres différents.|Qu’est-ce que j’apprécie chez l’autre et que je ne dis plus ?
Vehuel|והו|Psaume 145, 3|S’élever|Le désir de devenir un peu meilleur qu’hier.|Quelle qualité ai-je envie d’exercer aujourd’hui ?
Daniel|דני|Psaume 145, 8|Trouver les mots|L’éloquence qui console et décide.|Quelle conversation ai-je trop repoussée ?
Hahasiah|החש|Psaume 104, 31|Chercher la cause|Le regard qui va à la racine plutôt qu’aux effets.|Quelle est la vraie cause de ce qui m’occupe ?
Imamiah|עמם|Psaume 7, 18|Reconnaître|L’honnêteté qui admet une erreur et repart léger.|Quel tort puis-je reconnaître simplement ?
Nanael|ננא|Psaume 119, 75|Méditer|Le dialogue silencieux avec plus grand que soi.|Qu’est-ce qui me dépasse et me rassure ?
Nithael|נית|Psaume 103, 19|Garder sa jeunesse|La fraîcheur du regard, à tout âge.|Quand ai-je joué pour la dernière fois ?
Mebahiah|מבה|Psaume 102, 13|Donner l’exemple|Des actes en accord avec ses valeurs.|Quelle valeur vais-je montrer sans en parler ?
Poyel|פוי|Psaume 145, 14|Soutenir|L’humour et la main tendue qui relèvent.|Qui puis-je faire sourire aujourd’hui ?
Nemamiah|נמם|Psaume 115, 11|Voir loin|L’intelligence qui prépare et prend le bon chemin.|Quelle décision d’aujourd’hui aidera mon futur ?
Yeialel|ייל|Psaume 6, 4|Tenir bon|La fermeté d’esprit quand l’émotion bouscule.|Qu’est-ce qui reste vrai quand je suis triste ?
Harahel|הרח|Psaume 113, 3|Organiser le savoir|Des idées bien classées, qui deviennent utiles.|Qu’ai-je appris que je devrais noter ?
Mitzrael|מצר|Psaume 145, 17|Réparer|Le soin patient de ce qui a été abîmé.|Que puis-je réparer aujourd’hui, objet ou relation ?
Umabel|ומב|Psaume 113, 2|Cultiver l’amitié|Les affinités qui font se sentir chez soi.|À quel ami vais-je donner des nouvelles ?
Iah-Hel|יהה|Psaume 119, 159|Aimer la solitude|La paix de celui qui se suffit un moment.|Qu’est-ce que j’aime faire en solitude ?
Anauel|ענו|Psaume 100, 2|Unir|Le lien entre des personnes ou des idées éloignées.|Qui gagnerait à se rencontrer grâce à moi ?
Mehiel|מחי|Psaume 33, 18|S’inspirer|L’imagination qui trouve ses mots et ses images.|Que puis-je créer, même maladroitement ?
Damabiah|דמב|Psaume 90, 13|Donner sans compter|La générosité simple, comme une source.|Quel service puis-je rendre sans attendre de retour ?
Manakel|מנק|Psaume 38, 22|Se stabiliser|L’équilibre retrouvé entre le corps et l’humeur.|Qu’est-ce qui me ramène au calme ?
Eyael|איע|Psaume 37, 4|Se réjouir|La joie sobre des choses essentielles.|Quelle joie simple est à ma portée ?
Habuhiah|חבו|Psaume 106, 1|Se rééquilibrer|Le retour à un rythme naturel.|Qu’est-ce qui est en trop dans mes journées ?
Rochel|ראה|Psaume 16, 5|Rendre|La restitution : à chacun ce qui lui revient.|Qu’ai-je à rendre, un objet, un merci, une réponse ?
Jabamiah|יבם|Genèse 1, 1|Transformer|Le passage d’une fin à un commencement.|Qu’est-ce qui se termine, et qu’est-ce que cela ouvre ?
Haiyael|היי|Psaume 109, 30|Se défendre|La force protectrice qui n’attaque pas.|Quelle limite ai-je besoin de rappeler ?
Mumiah|מום|Psaume 116, 7|Achever|La fin bien faite, qui prépare la suite.|Que puis-je terminer avant ce soir ?
`.trim().split('\n').map((l, i) => { const [name, heb, verse, theme, gift, question] = l.split('|'); return { n: i + 1, name, heb, verse, theme, gift, question, ...JOURS[i] }; });

// Les cinq tours de l'année personnelle.
export const ROUND_TEXT = {
  Feu: 'Le tour du Feu ouvre votre année personnelle : lancez, essayez, osez.',
  Eau: 'Le tour de l’Eau : écoutez ce que vous ressentez et prenez soin des liens.',
  Air: 'Le tour de l’Air : parlez, apprenez, faites circuler les idées.',
  Terre: 'Le tour de la Terre : réalisez, terminez, posez du concret.',
  Quintessence: 'Le dernier tour, la Quintessence : rassemblez ce que l’année vous a appris.',
};
export const PASSAGE_TEXT = 'Les derniers jours avant votre anniversaire sont hors des cinq tours : un temps de passage, pour faire le bilan et laisser reposer.';

