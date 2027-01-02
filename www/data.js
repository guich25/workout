// Exercices, programme et sources. Aucune logique d'affichage ici.
const MUS = {pec:'Pectoraux et triceps', dos:'Dos et biceps', jam:'Cuisses', fes:'Fessiers et ischios', epa:'Épaules', abd:'Abdominaux'};

/* ph : phases d'une répétition [consigne, secondes, position départ, position fin]
   ecc : index de la phase de descente (celle que l'on ralentit pour progresser)
   lvls : variantes, de la plus facile à la plus dure
   sans : rythmes jamais proposés, le régulier les remplace ; « pause » retire aussi celle du contrôlé (docs/audit-durees.md) */
const EXO = {
  rope:{n:'Corde à sauter',kind:'interval',pose:'rope',need:'rope',lvls:['30 s / 30 s','40 s / 20 s','45 s / 15 s','50 s / 10 s'],
    iv:[[30,30],[40,20],[45,15],[50,10]],rounds:10,bpm:110,
    cue:['Saute à 2 ou 3 cm du sol, sur l’avant du pied','La corde tourne avec les poignets, coudes près du corps','Garde un rythme où tu peux encore dire quelques mots'],err:'Sauter trop haut : les mollets et les genoux encaissent pour rien.'},
  swing:{n:'Swing kettlebell',mus:'fes',kind:'reps',pose:'swing',kb:1,sets:6,lo:10,hi:20,start:12,rest:60,lvls:['Swing à deux mains'],
    ph:[['Monte',.7,0,1],['Accompagne',.8,1,0]],
    cue:['Le mouvement vient des hanches, pas des bras','Dos plat, bas du ventre serré','Fessiers contractés en haut, la charge flotte à hauteur d’épaules'],err:'Transformer le swing en squat ou tirer avec les épaules.'},
  goblet:{n:'Squat goblet',mus:'jam',kind:'reps',pose:'goblet',kb:1,sets:3,lo:8,hi:20,start:10,rest:90,ecc:0,lvls:['Squat goblet'],
    ph:[['Descends',2,0,1],['Tiens',1,1,1],['Pousse',1,1,0]],
    cue:['Kettlebell contre la poitrine, coudes vers le bas','Descends entre tes genoux, talons au sol','Remonte en poussant le sol'],err:'Laisser les genoux rentrer vers l’intérieur.'},
  lunge:{n:'Fentes alternées',mus:'jam',kind:'reps',pose:'lunge',kb:1,sets:3,lo:6,hi:14,start:8,rest:90,side:1,ecc:0,lvls:['Fentes, kettlebell à la poitrine'],
    ph:[['Descends',2,0,1],['Remonte',1,1,0]],
    cue:['Grand pas, buste droit','Le genou arrière s’arrête juste avant le tapis','Pousse dans le talon avant'],err:'Un pas trop court qui charge le genou avant.'},
  rdl:{n:'Soulevé de terre roumain',mus:'fes',kind:'reps',pose:'rdl',kb:1,sets:3,lo:10,hi:20,start:12,rest:90,ecc:0,lvls:['Kettlebell à deux mains'],
    ph:[['Descends',3,0,1],['Remonte',1,1,0]],
    cue:['Recule les hanches, genoux souples','La charge glisse le long des jambes','Arrête-toi quand l’arrière des cuisses tire'],err:'Arrondir le dos pour descendre plus bas.'},
  pushup:{n:'Pompes',mus:'pec',kind:'reps',pose:'pushup',sets:3,lo:6,hi:20,start:10,rest:90,ecc:0,lvls:['Pompes sur les genoux','Pompes'],poses:['pushupK','pushup'],lvl0:1,
    ph:[['Descends',2,0,1],['Tiens',.5,1,1],['Pousse',1,1,0]],
    cue:['Corps aligné de la tête aux talons','Coudes à environ 45° du buste','Poitrine à quelques centimètres du tapis'],err:'Laisser tomber le bassin en fin de série.'},
  dips:{n:'Dips',mus:'pec',kind:'reps',pose:'dips',need:'dipbars',alt:'pushup',sets:3,lo:4,hi:15,start:5,rest:90,ecc:0,sans:['pause'],lvls:['Dips négatifs (remonte avec les pieds)','Dips à la chaise romaine'],
    ph:[['Descends',3,0,1],['Pousse',1,1,0]],
    cue:['Épaules basses, loin des oreilles','Descends jusqu’à avoir le bras parallèle au sol','Buste légèrement penché vers l’avant'],err:'Descendre trop bas et forcer sur l’épaule.'},
  press:{n:'Développé kettlebell',mus:'epa',kind:'reps',pose:'press',kb:1,sets:3,lo:5,hi:15,start:6,rest:90,side:1,ecc:2,lvls:['Développé à un bras'],
    ph:[['Pousse',1,0,1],['Tiens',.5,1,1],['Descends',2,1,0]],
    cue:['Serre les fessiers, côtes rentrées','Pousse vers le plafond, bras près de l’oreille','Contrôle la descente jusqu’à l’épaule'],err:'Cambrer le bas du dos pour finir le mouvement.'},
  pullup:{n:'Tractions',mus:'dos',kind:'reps',pose:'pullup',need:'bar',alt:'row',sets:4,lo:3,hi:12,start:3,rest:90,ecc:1,poses:['pullup','pullupS','pullup'],lvls:['Tractions négatives (monte avec un appui)','Tractions en supination','Tractions en pronation'],
    // position des mains, selon la démonstration de la variante
    mains:{pullup:'Mains un peu plus écartées que les épaules, paumes vers l’extérieur, face à l’avant',pullupS:'Mains à largeur d’épaules, paumes vers l’intérieur, face à toi'},
    ph:[['Tire',1,0,1],['Descends',3,1,0]],
    cue:['Abaisse les épaules avant de tirer','Amène la poitrine vers la barre','Descends lentement, bras presque tendus'],err:'Se balancer pour passer le menton.'},
  row:{n:'Rowing kettlebell',mus:'dos',kind:'reps',pose:'row',kb:1,sets:3,lo:8,hi:20,start:10,rest:75,side:1,ecc:2,lvls:['Rowing à un bras'],
    ph:[['Tire',1,0,1],['Tiens',1,1,1],['Descends',2,1,0]],
    cue:['Buste penché, main libre en appui','Tire le coude vers la hanche','Dos immobile pendant tout le mouvement'],err:'Tourner le buste pour aider le bras.'},
  knee:{n:'Relevés de genoux',mus:'abd',kind:'reps',pose:'knee',need:'armrest',alt:'deadbug',sets:3,lo:6,hi:18,start:8,rest:75,ecc:2,sans:['dynamique'],lvls:['Relevés de genoux'],
    ph:[['Monte',1,0,1],['Tiens',.5,1,1],['Descends',2,1,0]],
    cue:['Dos plaqué contre le dossier','Enroule le bassin en fin de montée','Redescends sans élan'],err:'Balancer les jambes.'},
  deadbug:{n:'Dead bug',mus:'abd',kind:'reps',pose:'deadbug',sets:3,lo:6,hi:16,start:8,rest:60,side:1,ecc:0,lvls:['Bras et jambe opposés'],
    ph:[['Allonge',2,0,1],['Reviens',2,1,0]],
    cue:['Bas du dos collé au tapis','Allonge la jambe sans toucher le sol','Expire quand tu t’allonges'],err:'Laisser le dos se creuser.'},
  plank:{n:'Gainage',mus:'abd',kind:'hold',pose:'plank',sets:3,lo:20,hi:75,start:30,rest:60,lvls:['Planche sur les avant-bras'],
    cue:['Coudes sous les épaules','Fessiers et ventre serrés','Respire normalement'],err:'Bassin trop haut ou qui s’affaisse. Tenir ainsi fait monter la tension : si la tienne est élevée, demande un avis médical avant.'},
  mob:{n:'Mobilité',kind:'flow',pose:'catcow',lvls:['Quatre mouvements au tapis'],
    flow:[['Chat-vache','catcow',45,'Alterne dos rond et dos creux'],['Fente basse, côté gauche','hipflex',45,'Avance le bassin, fessier serré'],['Fente basse, côté droit','hipflex',45,'Avance le bassin, fessier serré'],['Bras au plafond','reach',45,'Grandis-toi, puis relâche'],['Posture de l’enfant','child',60,'Relâche le dos, respire lentement']],
    cue:['Reste dans une amplitude confortable','Respire lentement par le nez'],err:'Forcer sur une douleur vive.'},
};

/* Banque : exercices en plus de la semaine type. On les lance quand on veut, on les ajoute à une journée,
   ou l'IA les choisit dans le programme adapté.
   g : famille affichée ; bruit : sauts, à éviter en visio ou au-dessus d'un voisin ; st : position de l'image fixe */
const HI=[[20,40],[30,30],[40,20]],HL=['20 s / 40 s','30 s / 30 s','40 s / 20 s'];
Object.assign(EXO,{
  climb:{n:'Mountain climbers',g:'cardio',kind:'interval',pose:'climb',iv:HI,lvls:HL,rounds:6,ph:[['Gauche',.4,0,1],['Droite',.4,1,0]],go:'Alterne les genoux',st:0,
    cue:['Mains sous les épaules, bras tendus','Ramène un genou vers la poitrine, puis l’autre','Garde le bassin à hauteur des épaules'],err:'Monter les fesses pour aller plus vite.'},
  burpee:{n:'Burpees',g:'cardio',bruit:1,kind:'interval',pose:'burpee',iv:HI,lvls:HL,rounds:5,ph:[['Descends',1,1,2],['Planche',.6,2,4],['Ramène les pieds',.7,4,2],['Relève-toi',.7,2,1],['Saute',.4,1,0],['Retombe',.6,0,1]],go:'Enchaîne',st:0,
    cue:['Pose les mains avant de lancer les pieds','Gaine le ventre en planche','Atterris souplement, genoux fléchis'],err:'Laisser le bas du dos se creuser en planche. Sans saut, l’exercice reste utile et silencieux.'},
  jack:{n:'Jumping jacks',g:'cardio',bruit:1,kind:'interval',pose:'jack',iv:HI,lvls:HL,rounds:6,ph:[['Ouvre',.45,0,1],['Ferme',.45,1,0]],go:'Ouvre et ferme',st:1,
    cue:['Petits sauts sur l’avant du pied','Bras tendus jusqu’au-dessus de la tête','Genoux souples à la réception'],err:'Atterrir jambes raides.'},
  high:{n:'Montées de genoux',g:'cardio',bruit:1,kind:'interval',pose:'high',iv:HI,lvls:HL,rounds:6,ph:[['Gauche',.35,0,1],['Droite',.35,1,0]],go:'Alterne les genoux',st:0,
    cue:['Genou à hauteur de hanche','Buste droit, bras actifs','Appuis légers sur l’avant du pied'],err:'Se pencher en arrière pour monter les genoux.'},
  squat:{n:'Squats',g:'jambes',mus:'jam',kind:'reps',pose:'squat',sets:3,lo:8,hi:30,start:12,rest:75,ecc:0,lvls:['Au poids du corps'],ph:[['Descends',2,0,1],['Tiens',.5,1,1],['Remonte',1,1,0]],
    cue:['Pieds à la largeur des épaules','Descends comme pour t’asseoir, talons au sol','Bras devant toi pour l’équilibre'],err:'Laisser les genoux rentrer vers l’intérieur.'},
  fentes:{n:'Fentes sans charge',g:'jambes',mus:'jam',kind:'reps',pose:'lungec',sets:3,lo:6,hi:20,start:8,rest:75,side:1,ecc:0,lvls:['Au poids du corps'],ph:[['Descends',2,0,1],['Remonte',1,1,0]],
    cue:['Grand pas, buste droit','Le genou arrière s’arrête juste avant le tapis','Pousse dans le talon avant'],err:'Un pas trop court qui charge le genou avant.'},
  jsquat:{n:'Squats sautés',g:'jambes',bruit:1,mus:'jam',kind:'reps',pose:'jsquat',sets:3,lo:5,hi:15,start:6,rest:90,ecc:0,lvls:['Au poids du corps'],ph:[['Descends',1.5,1,0],['Saute',.5,0,2],['Retombe',.6,2,1]],st:2,
    cue:['Descends jusqu’à la hauteur d’une chaise','Pousse fort dans le sol','Amortis en pliant les genoux'],err:'Enchaîner avec des genoux qui rentrent.'},
  wallsit:{n:'Chaise contre le mur',g:'jambes',mus:'jam',kind:'hold',pose:'wallsit',sets:3,lo:20,hi:90,start:30,rest:75,lvls:['Dos au mur'],
    cue:['Dos plaqué au mur','Genoux au-dessus des chevilles','Respire sans bloquer'],err:'Appuyer les mains sur les cuisses pour tricher. Tenir ainsi fait monter la tension : si la tienne est élevée, demande un avis médical avant.'},
  bulg:{n:'Fentes bulgares',g:'jambes',mus:'jam',kind:'reps',pose:'bulg',kb:1,sets:3,lo:5,hi:12,start:6,rest:90,side:1,ecc:0,lvls:['Kettlebell à la poitrine'],ph:[['Descends',2,0,1],['Remonte',1,1,0]],
    cue:['Pied arrière sur un support stable','Descends à la verticale','Pousse dans le talon avant'],err:'Utiliser une chaise à roulettes. Prends un support qui ne bouge pas.'},
  calf:{n:'Extensions des mollets',g:'jambes',kind:'reps',pose:'calf',sets:3,lo:10,hi:30,start:15,rest:60,ecc:2,lvls:['Debout'],ph:[['Monte',1,0,1],['Tiens',1,1,1],['Descends',2,1,0]],
    cue:['Monte le plus haut possible','Marque l’arrêt en haut','Garde une main près d’un appui'],err:'Rebondir en bas du mouvement.'},
  bridge:{n:'Pont fessier',g:'jambes',mus:'fes',kind:'reps',pose:'bridge',sets:3,lo:10,hi:25,start:12,rest:60,ecc:2,lvls:['Deux pieds au sol'],ph:[['Monte',1,0,1],['Serre',1,1,1],['Descends',2,1,0]],
    cue:['Talons proches des fessiers','Pousse dans les talons','Genoux, hanches et épaules alignés en haut'],err:'Cambrer le dos au lieu de serrer les fessiers.'},
  thruster:{n:'Thruster kettlebell',g:'complet',mus:'jam',kind:'reps',pose:'thruster',kb:1,sets:3,lo:5,hi:15,start:6,rest:90,ecc:0,lvls:['Kettlebell à deux mains'],ph:[['Descends',2,1,0],['Pousse',1.2,0,2],['Ramène',1,2,1]],st:2,
    cue:['Squat complet, dos droit','Utilise l’élan des jambes pour pousser','Ramène la charge à la poitrine avec contrôle'],err:'Pousser avec les bras avant d’avoir tendu les jambes.'},
  inch:{n:'Inchworm (marche en planche)',g:'complet',kind:'reps',pose:'inch',sets:3,lo:4,hi:12,start:5,rest:60,ecc:0,lvls:['Debout, planche, debout'],ph:[['Penche-toi',1.5,0,1],['Avance les mains',2,1,3],['Reviens',2,3,1],['Redresse-toi',1.5,1,0]],st:1,
    cue:['Pose les mains, genoux souples si besoin','Avance les mains jusqu’à la planche','Ventre serré pendant tout le trajet'],err:'Laisser le bassin tomber en planche.'},
  closep:{n:'Pompes serrées',g:'poussee',mus:'pec',kind:'reps',pose:'closep',sets:3,lo:4,hi:20,start:6,rest:90,ecc:0,lvls:['Mains sous les épaules'],ph:[['Descends',2,0,1],['Tiens',.5,1,1],['Pousse',1,1,0]],
    cue:['Mains à largeur d’épaules ou un peu moins','Coudes le long du corps','Corps gainé'],err:'Écarter les coudes en fatigue.'},
  pike:{n:'Pompes piquées',g:'poussee',mus:'epa',kind:'reps',pose:'pike',sets:3,lo:4,hi:15,start:5,rest:90,ecc:0,lvls:['Pieds au sol'],ph:[['Descends',2,0,1],['Pousse',1,1,0]],
    cue:['Bassin haut, corps en V inversé','La tête descend devant les mains','Pousse le sol loin de toi'],err:'Aplatir le dos et en faire une pompe classique.'},
  floorp:{n:'Développé au sol',g:'poussee',mus:'pec',kind:'reps',pose:'floorp',kb:1,sets:3,lo:6,hi:20,start:8,rest:75,side:1,ecc:2,lvls:['Kettlebell à un bras'],ph:[['Pousse',1,0,1],['Tiens',.5,1,1],['Descends',2,1,0]],
    cue:['Allongé, genoux pliés','Poignet droit au-dessus du coude','Le coude touche le sol en douceur'],err:'Laisser le poignet se casser vers l’arrière.'},
  halo:{n:'Halo kettlebell',g:'poussee',kind:'reps',pose:'halo',kb:1,sets:2,lo:5,hi:12,start:6,rest:60,lvls:['Autour de la tête'],ph:[['Passe derrière',1.5,0,2],['Reviens devant',1.5,2,0]],
    cue:['Tiens la kettlebell par les côtés de l’anse','Fais le tour de la tête, au plus près','Change de sens à chaque répétition'],err:'Bouger la tête ou cambrer le dos. Commence lentement, 15 kg c’est lourd pour ce mouvement.'},
  hang:{n:'Suspension à la barre',g:'tirage',kind:'hold',pose:'hang',need:'bar',alt:'superman',sets:3,lo:10,hi:60,start:15,rest:75,lvls:['Bras tendus'],
    cue:['Prise ferme, pouces autour de la barre','Épaules légèrement abaissées','Descends en posant les pieds, sans sauter'],err:'Se laisser pendre malgré une douleur à l’épaule.'},
  superman:{n:'Superman',g:'tirage',kind:'reps',pose:'superman',sets:3,lo:6,hi:20,start:10,rest:60,ecc:2,sans:['dynamique'],lvls:['Bras et jambes levés'],ph:[['Lève',1,0,1],['Tiens',1.5,1,1],['Descends',1.5,1,0]],
    cue:['Regard vers le tapis','Lève bras et jambes de quelques centimètres','Allonge-toi au lieu de monter haut'],err:'Casser la nuque vers l’arrière.'},
  side:{n:'Gainage latéral',g:'abdos',mus:'abd',kind:'hold',pose:'side',sets:2,lo:15,hi:60,start:20,rest:45,side:1,lvls:['Sur l’avant-bras'],
    cue:['Coude sous l’épaule','Corps aligné des pieds à la tête','Pousse la hanche vers le plafond'],err:'Laisser la hanche s’affaisser.'},
  bicycle:{n:'Crunch bicyclette',g:'abdos',mus:'abd',kind:'interval',pose:'bicycle',iv:HI,lvls:HL,rounds:4,ph:[['Gauche',.8,0,1],['Droite',.8,1,0]],go:'Pédale lentement',st:0,
    cue:['Bas du dos collé au tapis','Approche l’épaule du genou opposé','Mouvement lent et complet'],err:'Tirer sur la nuque avec les mains.'},
  legraise:{n:'Relevés de jambes au sol',g:'abdos',mus:'abd',kind:'reps',pose:'legraise',sets:3,lo:6,hi:18,start:8,rest:60,ecc:1,sans:['dynamique'],lvls:['Jambes presque tendues'],ph:[['Monte',1,0,1],['Descends',3,1,0]],
    cue:['Mains le long du corps','Arrête la descente avant que le dos se creuse','Plie les genoux si c’est trop dur'],err:'Décoller le bas du dos.'},
  twist:{n:'Russian twist',g:'abdos',mus:'abd',kind:'reps',pose:'twist',kb:1,sets:3,lo:8,hi:24,start:10,rest:60,lvls:['Avec kettlebell'],ph:[['D’un côté',1,0,1],['Reviens',1,1,0]],
    cue:['Buste incliné, dos long','Tourne les épaules, pas seulement les bras','Change de côté à chaque répétition'],err:'Arrondir le dos. Fais-le sans charge si tu sens tes lombaires.'},
  bear:{n:'Planche de l’ours',g:'abdos',mus:'abd',kind:'hold',pose:'bear',sets:3,lo:15,hi:60,start:20,rest:60,lvls:['Genoux à 3 cm du sol'],
    cue:['Genoux sous les hanches, décollés du tapis','Dos plat','Respiration courte et régulière'],err:'Monter les fesses.'},
  tap:{n:'Planche, touches d’épaules',g:'abdos',mus:'abd',kind:'reps',pose:'tap',sets:3,lo:8,hi:24,start:10,rest:60,lvls:['Pieds écartés'],ph:[['Touche',.8,0,1],['Repose',.8,1,0]],
    cue:['Écarte les pieds pour rester stable','Touche l’épaule opposée, puis change de main','Le bassin ne bouge pas'],err:'Se balancer d’un côté à l’autre.'},
  march:{n:'Marche valise sur place',g:'abdos',mus:'abd',kind:'hold',pose:'march',kb:1,sets:2,lo:20,hi:60,start:30,rest:60,side:1,lvls:['Kettlebell d’une main'],
    cue:['Kettlebell d’un seul côté, bras tendu','Reste droit, sans pencher','Lève les genoux lentement'],err:'Se laisser tirer par la charge.'},
  // Étapes vers une figure : jamais proposées au hasard (avance)
  declin:{n:'Pompes pieds surélevés',g:'poussee',mus:'pec',kind:'reps',pose:'declin',avance:1,sets:3,lo:5,hi:20,start:6,rest:90,ecc:0,lvls:['Pieds sur une chaise'],ph:[['Descends',2,0,1],['Pousse',1,1,0]],
    cue:['Chaise stable, calée contre un mur','Corps droit de la tête aux pieds','Coudes à 45 degrés du buste'],err:'Laisser le bassin tomber.'},
  archer:{n:'Pompes archer',g:'poussee',mus:'pec',kind:'reps',pose:'archer',avance:1,sets:3,lo:4,hi:16,start:4,rest:120,ecc:0,lvls:['Un côté, puis l’autre'],ph:[['Descends d’un côté',2,0,1],['Pousse',1,1,0]],
    cue:['Mains très écartées','Descends vers une main, l’autre bras reste presque tendu','Change de côté à chaque répétition'],err:'Tourner le bassin pour s’aider.'},
  pistolc:{n:'Squat sur une jambe, avec chaise',g:'jambes',mus:'jam',kind:'reps',pose:'pistolc',avance:1,side:1,sets:3,lo:4,hi:12,start:4,rest:90,ecc:0,lvls:['Jusqu’à la chaise'],ph:[['Descends',3,0,1],['Remonte',1.5,1,0]],
    cue:['Chaise stable derrière toi','Effleure l’assise sans t’asseoir','Genou dans l’axe du pied'],err:'Se laisser tomber sur la chaise.'},
  pistol:{n:'Pistol squat',g:'jambes',mus:'jam',kind:'reps',pose:'pistol',avance:1,side:1,sets:3,lo:2,hi:10,start:2,rest:120,ecc:0,lvls:['Sans appui'],ph:[['Descends',3,0,1],['Remonte',1.5,1,0]],
    cue:['Bras devant pour l’équilibre','Talon au sol jusqu’en bas','L’autre jambe reste tendue devant'],err:'Décoller le talon ou laisser rentrer le genou.'},
  pikeup:{n:'Pompes piquées, pieds surélevés',g:'poussee',mus:'epa',kind:'reps',pose:'pikeup',avance:1,sets:3,lo:3,hi:12,start:4,rest:120,ecc:0,lvls:['Pieds sur une chaise'],ph:[['Descends',2,0,1],['Pousse',1,1,0]],
    cue:['Chaise stable, calée contre un mur','Bassin au-dessus des épaules','Le crâne descend devant les mains'],err:'Poser la tête au sol pour se reposer.'},
  atr:{n:'Équilibre sur les mains au mur',g:'poussee',mus:'epa',kind:'hold',pose:'atr',avance:1,sets:3,lo:10,hi:60,start:10,rest:120,lvls:['Ventre vers le mur'],
    cue:['Dégage l’espace autour de toi','Monte en marchant avec les pieds sur le mur','Pousse le sol, côtes rentrées'],err:'Creuser le bas du dos. Redescends avant d’être épuisé.'},
  lsitg:{n:'Tenue genoux groupés',g:'abdos',mus:'abd',kind:'hold',pose:'lsitg',need:'armrest',alt:'legraise',avance:1,sets:3,lo:10,hi:40,start:10,rest:75,lvls:['Genoux à hauteur des hanches'],
    cue:['Avant-bras à plat, épaules basses','Genoux à hauteur des hanches','Respire sans relâcher'],err:'Se balancer.'},
  lsit:{n:'Tenue en équerre',g:'abdos',mus:'abd',kind:'hold',pose:'lsit',need:'armrest',alt:'legraise',avance:1,sets:3,lo:5,hi:30,start:5,rest:90,lvls:['Jambes tendues'],
    cue:['Jambes tendues à l’horizontale','Épaules basses, dos contre l’appui','Pointe les pieds'],err:'Laisser descendre les jambes.'},
  calme:{n:'Retour au calme',g:'mob',kind:'flow',pose:'genoux',lvls:['Cinq mouvements'],flow:[['Avant de cuisse, côté gauche','quad',25,'Genoux serrés, une main sur un appui'],['Avant de cuisse, côté droit','quad',25,'Genoux serrés, une main sur un appui'],['Arrière de cuisse, côté gauche','isch',25,'Dos long, sans forcer'],['Arrière de cuisse, côté droit','isch',25,'Dos long, sans forcer'],['Posture de l’enfant','child',40,'Expire longtemps, relâche le dos']],
    cue:['Reste dans une tension supportable','Respire lentement par le nez'],err:'Donner des à-coups.'},
  etbas:{n:'Étirements des jambes',g:'mob',kind:'flow',pose:'isch',lvls:['Neuf mouvements'],flow:[['Mollet, côté gauche','fente',35,'Talon arrière au sol, jambe tendue'],['Mollet, côté droit','fente',35,'Talon arrière au sol, jambe tendue'],['Arrière de cuisse, côté gauche','isch',40,'Dos long, pointe du pied vers toi'],['Arrière de cuisse, côté droit','isch',40,'Dos long, pointe du pied vers toi'],['Avant de cuisse, côté gauche','quad',40,'Genoux serrés, bassin droit'],['Avant de cuisse, côté droit','quad',40,'Genoux serrés, bassin droit'],['Fente basse, côté gauche','hipflex',45,'Avance le bassin, fessier serré'],['Fente basse, côté droit','hipflex',45,'Avance le bassin, fessier serré'],['Genoux sur la poitrine','genoux',45,'Relâche le bas du dos']],
    cue:['Tension supportable, jamais de douleur','Respire lentement'],err:'Donner des à-coups.'},
  ethaut:{n:'Étirements du haut du corps',g:'mob',kind:'flow',pose:'triceps',lvls:['Six mouvements'],flow:[['Ouvre la poitrine','ouvre',40,'Serre les omoplates, puis relâche'],['Triceps, côté gauche','triceps',35,'Tire doucement le coude'],['Triceps, côté droit','triceps',35,'Tire doucement le coude'],['Bras au plafond','reach',40,'Grandis-toi, puis relâche'],['Chat-vache','catcow',45,'Alterne dos rond et dos creux'],['Posture de l’enfant','child',50,'Relâche le dos, respire lentement']],
    cue:['Épaules basses','Respire lentement'],err:'Forcer sur une épaule douloureuse.'},
  etbur:{n:'Pause au bureau',g:'mob',kind:'flow',pose:'ouvre',lvls:['Six mouvements debout'],flow:[['Bras au plafond','reach',25,'Grandis-toi, puis relâche'],['Ouvre la poitrine','ouvre',30,'Serre les omoplates'],['Triceps, côté gauche','triceps',20,'Tire doucement le coude'],['Triceps, côté droit','triceps',20,'Tire doucement le coude'],['Penche-toi, dos plat','penche',30,'Bassin en arrière, dos long'],['Squats sans charge','squat',30,'Lentement, talons au sol',3]],
    cue:['Sans tapis, en chaussures','Lentement'],err:'Aller trop vite.'},
  // Placés à la fin, car l’application propose le premier exercice qui convient, et jamais choisis d’office comme remplaçants (choix) : un programme déjà en place ne change pas.
  scissor:{n:'Corde, pas en ciseaux (scissor)',g:'cardio',bruit:1,kind:'interval',pose:'scissor',need:'rope',iv:HI,lvls:HL,rounds:6,bpm:110,go:'Alterne les pieds',st:0,
    cue:['Retombe un pied devant, l’autre derrière','Inverse les pieds à chaque saut, 20 à 30 cm entre les deux','Buste droit, épaules immobiles'],err:'Ouvrir trop grand : la corde accroche le pied arrière.'},
  altfoot:{n:'Corde, pied alterné (alternate foot)',g:'cardio',bruit:1,kind:'interval',pose:'altfoot',need:'rope',iv:HI,lvls:HL,rounds:6,bpm:120,go:'Cours sur place',st:0,
    cue:['Cours sur place, un seul pied au sol par tour de corde','Genou levé juste assez pour laisser passer la corde','Appuis brefs sur l’avant du pied'],err:'Lancer les pieds vers l’arrière : ils accrochent la corde.'},
  swingkick:{n:'Corde, coups de pied balancés (swing kick)',g:'cardio',bruit:1,kind:'interval',pose:'swingkick',need:'rope',iv:HI,lvls:HL,rounds:6,bpm:110,go:'Alterne les jambes',st:0,
    cue:['Saute sur un pied, balance l’autre jambe tendue vers l’avant','Change de jambe à chaque tour de corde','Garde le pied bas, sous la hauteur du genou'],err:'Monter la jambe très haut et partir en arrière.'},
  boxer:{n:'Corde, pas du boxeur (boxer step)',g:'cardio',bruit:1,kind:'interval',pose:'boxer',need:'rope',iv:HI,lvls:HL,rounds:6,bpm:110,go:'D’un pied sur l’autre',st:0,
    cue:['Passe ton poids d’un pied sur l’autre à chaque saut','Le pied libre effleure le sol, talon levé','Sauts bas, chevilles et épaules relâchées'],err:'Taper du pied libre : il ne porte presque rien.'},
  offstep:{n:'Corde, pas décalé (off step)',g:'cardio',bruit:1,kind:'interval',pose:'offstep',need:'rope',iv:HI,lvls:HL,rounds:6,bpm:110,go:'Avant, arrière',st:0,
    cue:['Un pied reste un peu devant l’autre','Passe ton poids du pied avant au pied arrière, un saut chacun','Change de pied avant au tour suivant'],err:'Écarter les pieds de plus en plus : la corde n’a plus la place de passer.'},
  twister:{n:'Corde, torsions (twister)',g:'cardio',bruit:1,kind:'interval',pose:'twister',need:'rope',iv:HI,lvls:HL,rounds:6,bpm:110,go:'Tourne les hanches',st:0,
    cue:['Pieds joints, tourne les hanches et les pieds d’un côté, puis de l’autre','Les épaules restent face à toi','Tourne en l’air, jamais pied posé'],err:'Tourner les genoux alors que les pieds sont déjà au sol.'},
  skijump:{n:'Corde, sauts de ski (ski jump)',g:'cardio',bruit:1,kind:'interval',pose:'skijump',need:'rope',iv:HI,lvls:HL,rounds:6,bpm:110,go:'D’un côté à l’autre',st:0,
    cue:['Pieds joints, saute d’un côté à l’autre d’une ligne','20 à 30 cm suffisent','Genoux souples à la réception'],err:'Partir trop loin sur le côté : la corde ne suit plus.'},
  buttkick:{n:'Corde, talons-fesses (butt kickers)',g:'cardio',bruit:1,kind:'interval',pose:'buttkick',need:'rope',iv:HI,lvls:HL,rounds:6,bpm:110,go:'Talons vers les fesses',st:0,
    cue:['Cours sur place, un talon vers les fesses à chaque tour','Genoux pointés vers le sol','Buste droit, regard devant'],err:'Se pencher en avant pour monter les talons.'},
  slunge:{n:'Fentes sautées (switch lunges)',g:'cardio',bruit:1,kind:'interval',pose:'slunge',iv:HI,lvls:HL,rounds:5,ph:[['Change',.6,0,1],['Amortis',.3,1,1],['Change',.6,1,0],['Amortis',.3,0,0]],go:'Change de jambe',st:0,
    cue:['Saute et inverse les jambes en l’air','Retombe sur un grand pas, buste droit','Le genou arrière s’arrête juste avant le sol'],err:'Laisser le buste s’effondrer vers l’avant. Sans saut, recule une jambe après l’autre.'},
  skier:{n:'Pas du skieur (skier)',g:'cardio',bruit:1,kind:'interval',pose:'skier',iv:HI,lvls:HL,rounds:6,ph:[['Gauche',.35,0,1],['Droite',.35,1,0]],go:'Glisse et alterne',st:0,
    cue:['Petits sauts, un pied devant, l’autre derrière','Le bras opposé au pied avant part devant','Genoux souples, buste un peu penché'],err:'Atterrir jambes raides, à plat sur les talons.'},
  popsquat:{n:'Squats ouverts-fermés (pop squats)',g:'cardio',bruit:1,kind:'interval',pose:'popsquat',iv:HI,lvls:HL,rounds:5,ph:[['Ouvre',.5,0,1],['Amortis',.25,1,1],['Ferme',.5,1,0]],go:'Ouvre et ferme',st:1,
    cue:['Saute pieds écartés et descends en squat','Ressaute pieds joints, presque debout','Genoux dans l’axe des pieds'],err:'Laisser les genoux rentrer à la réception.'},
  sprint:{n:'Sprint sur place (spot sprint)',g:'cardio',bruit:1,kind:'interval',pose:'sprint',iv:HI,lvls:HL,rounds:6,ph:[['Gauche',.24,0,1],['Droite',.24,1,0]],go:'Accélère',st:0,
    cue:['Cours sur place le plus vite possible','Buste un peu penché vers l’avant','Les bras donnent le rythme, coudes pliés'],err:'Se redresser vers l’arrière et poser les talons.'},
  slrdl:{n:'Soulevé de terre sur une jambe (single leg RDL)',g:'jambes',mus:'fes',kind:'reps',pose:'slrdl',kb:1,sets:3,lo:5,hi:15,start:6,rest:90,side:1,ecc:0,lvls:['Kettlebell dans la main opposée'],ph:[['Descends',3,0,1],['Remonte',1,1,0]],
    cue:['Kettlebell dans la main opposée à la jambe d’appui','Recule la hanche, la jambe libre monte avec le buste','Bassin face au sol, genou d’appui souple'],err:'Arrondir le dos ou ouvrir la hanche. Pose le bout du pied arrière si tu perds l’équilibre.'},
  brow:{n:'Rowing explosif (ballistic row)',g:'tirage',mus:'dos',kind:'reps',pose:'brow',kb:1,sets:3,lo:8,hi:20,start:8,rest:75,side:1,lvls:['Rowing explosif à un bras'],ph:[['Tire',.6,0,1],['Accompagne',.9,1,0]],
    cue:['Buste penché, dos plat, pieds à largeur des hanches','Pousse des hanches et tire vite le coude vers l’arrière','Freine la charge, bras souple en bas'],err:'Tourner le buste pour lancer la charge. Apprends d’abord le rowing classique.'},
  gcurl:{n:'Curl goblet (goblet curl)',g:'tirage',mus:'dos',kind:'reps',pose:'gcurl',kb:1,sets:3,lo:5,hi:15,start:6,rest:60,ecc:1,lvls:['Kettlebell à deux mains'],ph:[['Monte',1,0,1],['Descends',2,1,0]],
    cue:['Tiens l’anse par les côtés, paumes face à face','Coudes fixes, le long du corps','Redescends jusqu’à avoir les bras presque tendus'],err:'Partir en arrière pour lancer la charge.'},
  triext:{n:'Extension des triceps (overhead extension)',g:'poussee',mus:'pec',kind:'reps',pose:'triext',kb:1,sets:3,lo:5,hi:15,start:6,rest:75,ecc:0,lvls:['Kettlebell à deux mains'],ph:[['Descends',2,0,1],['Tends',1,1,0]],
    cue:['Tiens l’anse par les côtés, bras tendus au-dessus de la tête','Plie les coudes, la charge descend derrière la tête','Coudes vers l’avant, côtes rentrées'],err:'Cambrer le dos. Commence lentement, 15 kg c’est lourd pour ce mouvement.'},
  crushp:{n:'Pompes sur kettlebell (crush push-ups)',g:'poussee',mus:'pec',kind:'reps',pose:'crushp',kb:1,sets:3,lo:3,hi:15,start:4,rest:90,ecc:0,lvls:['Mains sur la boule'],ph:[['Descends',2,0,1],['Pousse',1,1,0]],
    cue:['Kettlebell couchée, une paume de chaque côté de la boule','Serre la boule pendant toute la série','Coudes près du corps, corps aligné'],err:'Laisser le bassin s’affaisser. Cale la kettlebell pour qu’elle ne roule pas.'},
});
for(const x of 'scissor altfoot swingkick boxer offstep twister skijump buttkick slunge skier popsquat sprint slrdl brow gcurl triext crushp'.split(' '))EXO[x].choix=1;
const GRP={cardio:'Cardio',jambes:'Jambes',poussee:'Poussée',tirage:'Dos et tirage',abdos:'Abdos',complet:'Corps entier',mob:'Mobilité'};
for(const[g,l]of Object.entries({cardio:'rope',jambes:'goblet lunge rdl swing',poussee:'pushup dips press',tirage:'pullup row',abdos:'knee deadbug plank',mob:'mob'}))for(const x of l.split(' '))EXO[x].g=g;
EXO.rope.bruit=1;

// Échauffements : trois gestes sans charge de 30 s. Le choix des gestes est celui de l'application, pas d'une étude.
const CHAUFFE={
  bas:[['Montées sur pointes','calf',30,'Monte haut, redescends lentement',2],['Squats sans charge','squat',30,'De plus en plus bas',3],['Penche-toi, dos plat','penche',30,'Bassin en arrière, dos long',3]],
  haut:[['Ouvre la poitrine','ouvre',30,'Grands gestes, sans à-coup',3],['Chat-vache','catcow',30,'Alterne dos rond et dos creux',4],['Pompes sur les genoux','pushupK',30,'Lentes, sans chercher la fatigue',3]],
  dos:[['Bras au plafond','reach',30,'Grandis-toi, puis relâche',3],['Ouvre la poitrine','ouvre',30,'Serre les omoplates',3],['Penche-toi, dos plat','penche',30,'Bassin en arrière, dos long',3]],
  tronc:[['Chat-vache','catcow',30,'Alterne dos rond et dos creux',4],['Penche-toi, dos plat','penche',30,'Bassin en arrière, dos long',3],['Squats sans charge','squat',30,'Lentement, dos droit',3]]};
const CHAUFFE_G={cardio:'bas',jambes:'bas',complet:'bas',poussee:'haut',tirage:'dos',abdos:'tronc'};

// Parcours : la même progression en 12 semaines, avec une répartition différente. Ces répartitions sont un choix, sans promesse de résultat.
const PARCOURS={
  equilibre:{n:'Équilibre',d:'Force, souffle et mobilité à parts proches. C’est ton programme de départ.'},
  muscle:{n:'Muscle d’abord',d:'Au moins quatre blocs de force par journée de télétravail, un peu de corde.',w:[['pushup','goblet','pullup','press','plank'],['rope','rdl','row','dips','knee'],['pullup','lunge','pushup','goblet','mob'],['rope','swing','press','row','legraise'],['dips','goblet','pullup','rdl','plank'],['rope','mob'],['mob']]},
  souffle:{n:'Souffle et dépense',d:'Deux blocs qui font monter le souffle par journée de télétravail. La force reste présente pour garder du muscle.',w:[['rope','pushup','swing','goblet','plank'],['climb','pullup','rope','row','mob'],['rope','lunge','jack','dips','knee'],['swing','pullup','rope','goblet','bicycle'],['rope','pushup','burpee','rdl','mob'],['rope','mob'],['mob']]},
  tronc:{n:'Abdos et dos',d:'Un bloc d’abdos et un bloc de dos presque chaque jour.',w:[['rope','row','plank','goblet','superman'],['pullup','side','pushup','deadbug','mob'],['swing','row','knee','lunge','bear'],['rope','pullup','tap','dips','legraise'],['rdl','row','plank','pushup','mob'],['rope','mob'],['mob']]},
  doux:{n:'Reprise en douceur',d:'Trois blocs par jour, sans saut. Pour revenir après une coupure.',w:[['goblet','pushup','mob'],['row','deadbug','etbas'],['bridge','press','mob'],['pullup','goblet','ethaut'],['rdl','plank','mob'],['mob'],['mob']]},
};
// Blocs par jour de semaine (0 = lundi) en télétravail
const WEEK = [
  ['rope','pushup','goblet','dips','plank'],
  ['swing','pullup','row','knee','mob'],
  ['rope','lunge','press','pushup','plank'],
  ['swing','pullup','goblet','row','knee'],
  ['rope','dips','rdl','pushup','mob'],
  ['rope','mob'],
  ['mob'],
];
const TYPES = {tele:'Télétravail', bureau:'Au bureau', leger:'Légère', repos:'Repos'};
/* Rythmes d'une répétition. Quand un exercice revient dans la semaine, il alterne entre les deux rythmes de la phase (ry).
   desc : descente au moins égale à, ou plus : secondes ajoutées ; tenue : pause à mi-répétition ; eff : temps d'effort multiplié par
   k : part des répétitions gardée, car un rythme lent en laisse faire moins ; repos : secondes de repos en plus, sans dépasser 90
   cad : cadence du cardio par rapport à la cadence de base */
const RYTHMES = {
  controle:{n:'Contrôlé',desc:3,tenue:1,effMin:1.5,k:.9,d:'Descente d’au moins 3 s, le plus souvent suivie d’une courte pause, pour poser le geste.'},
  regulier:{n:'Régulier',k:1,d:'Le rythme de base de l’exercice.'},
  dynamique:{n:'Dynamique',tenue:0,eff:.7,k:1,d:'Descente maîtrisée, puis remontée rapide sans pause.'},
  lent:{n:'Descente lente',plus:2,k:.8,repos:15,d:'Deux secondes de plus à la descente, un peu moins de répétitions.'},
  pause:{n:'Avec pause',tenue:2,k:.85,repos:15,d:'Deux secondes d’arrêt à mi-répétition, en bas ou en haut selon l’exercice.'},
};
const PHASES = [
  {a:1,b:4,n:'Bases',ry:['controle','regulier'],cad:.92,d:'Apprendre les gestes et trouver ton niveau. La semaine 4 est allégée.'},
  {a:5,b:8,n:'Volume',ry:['regulier','dynamique'],cad:1,d:'Une série de plus sur les exercices de force. La semaine 8 est allégée.'},
  {a:9,b:12,n:'Intensité',ry:['lent','pause'],cad:1.08,d:'Autant de séries, sur des rythmes plus lents : en général, 15 à 20 % de répétitions en moins. La semaine 12 est allégée et sert de bilan.'},
];

const FOODS = [['Œufs, 2',13,140],['Poulet cuit, 150 g',45,240],['Thon en boîte, 100 g',26,115],['Skyr, 150 g',15,90],['Fromage blanc, 200 g',15,150],['Whey, 30 g',24,115],['Lentilles cuites, 200 g',18,230],['Tofu ferme, 125 g',17,180]];

// Dépense publiée, en MET (1 MET vaut environ 1 kcal par kg et par heure). Un seul nombre, ou [bas, haut] quand deux méthodes divergent.
// c : le geste n'est pas cité par la source, la valeur est celle de cette catégorie ; n : précision ; cad : paliers [cadence maximale, MET, nom].
// Un exercice absent de cette table n'a pas de valeur publiée trouvée : l'application le dit et n'affiche aucun chiffre.
const LEGER='abdominaux et planche, effort léger',MODERE='poids du corps, effort modéré',CHARGE='musculation, plusieurs exercices en 8 à 15 répétitions',VIF='gymnastique, effort intense';
const MET={
  rope:{cad:[[99,8.3,'Moins de 100 sauts par minute'],[120,11.8,'De 100 à 120'],[160,12.3,'Plus de 120']]},
  swing:{v:9.8},goblet:{v:5,n:'Valeur du squat en musculation.'},rdl:{v:5,n:'Valeur du soulevé de terre en musculation.'},
  lunge:{v:[3.8,7.5],n:'Fentes sans charge : la kettlebell n’est pas comptée.'},pushup:{v:[3.8,6.9]},pullup:{v:[3.8,8]},
  burpee:{v:[7.5,11],n:'Bas : gymnastique intense. Haut : intervalles intenses.'},climb:{v:11,n:'Valeur des intervalles intenses.'},jsquat:{v:11,n:'Valeur des intervalles intenses, avec peu de repos. Ici le repos est plus long.'},jack:{v:7.5},
  calf:{v:[1.8,2.3],n:'Bas : mesuré à 6 répétitions par minute. Haut : calculé par les auteurs pour 10.'},plank:{v:2.8},mob:{v:2.3,n:'Valeur des étirements doux.'},
  squat:{v:3.8,c:MODERE},fentes:{v:[3.8,7.5]},
  dips:{v:3.8,c:MODERE},bulg:{v:3.8,c:MODERE},closep:{v:3.8,c:MODERE},pike:{v:3.8,c:MODERE},high:{v:7.5,c:VIF},slunge:{v:7.5,c:VIF},skier:{v:7.5,c:VIF},popsquat:{v:7.5,c:VIF},sprint:{v:7.5,c:VIF},crushp:{v:3.8,c:MODERE},
  press:{v:3.5,c:CHARGE},row:{v:3.5,c:CHARGE},floorp:{v:3.5,c:CHARGE},brow:{v:3.5,c:CHARGE},gcurl:{v:3.5,c:CHARGE},triext:{v:3.5,c:CHARGE},slrdl:{v:5,c:'soulevé de terre en musculation'},thruster:{v:5,c:'squat en musculation'},
  knee:{v:2.8,c:LEGER},deadbug:{v:2.8,c:LEGER},legraise:{v:2.8,c:LEGER},bicycle:{v:2.8,c:LEGER},twist:{v:2.8,c:LEGER},side:{v:2.8,c:LEGER},bear:{v:2.8,c:LEGER},tap:{v:2.8,c:LEGER},
  bridge:{v:3,c:'poids du corps, en général'},superman:{v:3.5,c:'exercices du dos au sol'},inch:{v:3.5,c:'exercices avec descente au sol'},
};
// Les autres pas de corde n'ont pas de valeur à eux.
for(const x in EXO)if(EXO[x].need==='rope'&&x!=='rope')MET[x]={...MET.rope,c:'corde à pieds joints'};
// Descente lente contre rythme rapide, par minute de mouvement et par série (Scott 2012 : 80,0 kJ en 75 s contre 60,2 kJ en 45 s).
const LENT={min:80/75/(60.2/45),serie:80/60.2};
const SRC = [
  {t:'Fractionner la journée',q:'22 études, 994 participants. La condition cardio semble progresser, mais l’effet n’est plus significatif après correction du biais de publication. Aucun effet significatif démontré sur la masse grasse ou le muscle.',u:'L’application compte donc sur les séries de force et sur ton alimentation, pas sur le fractionnement seul.',c:'Qi et al., Frontiers in Nutrition, 2026',l:'https://pubmed.ncbi.nlm.nih.gov/42865602/'},
  {t:'Travailler chaque muscle deux fois par semaine',q:'10 études. À volume égal, deux séances par semaine et par muscle donnent plus de muscle qu’une seule.',u:'Pectoraux, dos, cuisses et abdominaux reviennent au moins deux jours par semaine.',c:'Schoenfeld et al., Sports Medicine, 2016',l:'https://pubmed.ncbi.nlm.nih.gov/27102172/'},
  {t:'Répartir les séries',q:'25 études. À volume hebdomadaire égal, la fréquence ne change pas significativement la prise de muscle.',u:'Tu peux étaler tes séries sur la journée et la semaine : c’est leur total qui guide le programme.',c:'Méta-analyse sur la fréquence, PMID 30558493',l:'https://pubmed.ncbi.nlm.nih.gov/30558493/'},
  {t:'Charges légères',q:'Chez des personnes non entraînées, les charges légères font aussi progresser nettement. Tendance en faveur du lourd, non significative.',u:'Avec une charge fixe, tu progresses en répétitions, en lenteur et en variantes. Si tu as plus lourd, la charge suivante prend le relais en haut de la fourchette.',c:'Méta-analyse charges légères et lourdes, PMID 25530577',l:'https://pubmed.ncbi.nlm.nih.gov/25530577/'},
  {t:'Durée du repos',q:'9 études. Petit avantage probable à se reposer plus de 60 s. Pas de gain net détecté au-delà de 90 s.',u:'Repos réglés entre 60 et 90 s selon l’exercice.',c:'Singer et al., Frontiers in Sports and Active Living, 2024',l:'https://pubmed.ncbi.nlm.nih.gov/39205815/'},
  {t:'Durée d’une répétition',q:'8 études. La prise de muscle est comparable entre 0,5 et 8 s par répétition. Au-delà de 10 s, le résultat semble moins bon.',u:'Tous les rythmes restent à 8 s par répétition au plus. Les varier entretient l’intérêt et l’apprentissage, ce n’est pas une promesse de muscle en plus.',c:'Schoenfeld et al., Sports Medicine, 2015',l:'https://pubmed.ncbi.nlm.nih.gov/25601394/'},
  {t:'Rythme et prise de muscle',q:'14 études chez des adultes en bonne santé. Un rythme lent (1,7 à 4,5 s) ou rapide (0,3 à 2 s) donne presque la même prise de muscle.',u:'La descente lente sert à rendre une charge fixe plus difficile, pas à prendre plus de muscle.',c:'Enes et al., J Strength Cond Res, 2025',l:'https://pubmed.ncbi.nlm.nih.gov/42709703/'},
  {t:'Durée de la descente',q:'9 études, 166 personnes. Pas d’écart clair entre descente courte et longue pour le muscle ou la force, avec des résultats incertains. La descente courte améliore mieux le saut.',u:'Les rythmes alternent, sans en présenter un comme le meilleur.',c:'Amdi et King, Journal of Sports Sciences, 2025',l:'https://pubmed.ncbi.nlm.nih.gov/40692176/'},
  {t:'Rythme lent et répétitions',q:'Revue de la littérature. Un rythme lent fait baisser le nombre de répétitions possibles. Ses auteurs préfèrent une descente lente et une remontée rapide, mais les deux méta-analyses de 2025 ne confirment pas ce gain de muscle.',u:'Les rythmes « descente lente » et « avec pause » demandent donc moins de répétitions. Les durées précises et leur ordre dans les phases sont mon choix.',c:'Wilk et al., Sports Medicine, 2021',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8310485'},
  {t:'Dips et épaule',q:'13 hommes entraînés. En bas des dips aux barres, l’épaule atteint 88 % de son extension maximale. Les auteurs pensent que cela peut surcharger une épaule peu préparée. Aucune blessure ni aucune pause n’a été étudiée.',u:'Aucune pause en bas des dips, par prudence et non sur preuve.',c:'McKenzie et al., Int J Environ Res Public Health, 2022',l:'https://pubmed.ncbi.nlm.nih.gov/36293792/'},
  {t:'Allure des burpees',q:'9 833 étudiants de 18 à 25 ans, le plus de burpees possible en 3 minutes, sans pompe. En moyenne, 56,7 pour les hommes et 48,8 pour les femmes, soit un toutes les 3,2 et 3,7 s.',u:'La démonstration va à 4 s par burpee, un peu moins vite que ce test à fond. Ce chiffre est mon choix.',c:'Podstawski et al., Journal of Human Kinetics, 2019',l:'https://pubmed.ncbi.nlm.nih.gov/31666896/'},
  {t:'Relevés de jambes et bas du dos',q:'14 hommes. Un relevé de jambes tendues, suspendu à une barre, comprime les lombaires d’environ 3 000 N. La vitesse n’a pas été étudiée.',u:'Les relevés de genoux, les relevés de jambes et le superman ne passent jamais en rythme dynamique. C’est une prudence : aucune étude trouvée ne compare les vitesses sur ces gestes.',c:'McGill et al., Journal of Sports Sciences, 2015',l:'https://pubmed.ncbi.nlm.nih.gov/25111163/'},
  {t:'Tenues et tension',q:'62 adultes en bonne santé. Pendant la planche ou la chaise contre le mur, presque tous ont dépassé 115 mmHg de pression diastolique, après environ 50 s. Aucun incident, mais aucun participant n’était hypertendu.',u:'Les fiches de ces deux exercices conseillent un avis médical en cas de tension élevée. Aucune durée sûre n’est établie.',c:'Jones et al., Journal of Hypertension, 2026',l:'https://pubmed.ncbi.nlm.nih.gov/41252651/'},
  {t:'Swing kettlebell',q:'21 hommes, 6 semaines. Force au demi-squat en hausse d’environ 10 %, détente verticale d’environ 20 %, comme avec des squats sautés.',u:'Le swing ouvre deux journées par semaine.',c:'Essai swing et squat sauté, PMID 22580981',l:'https://pubmed.ncbi.nlm.nih.gov/22580981/'},
  {t:'Corde à sauter',q:'40 étudiants, 8 semaines. La corde seule n’a pas fait baisser le poids de façon significative. Les groupes en restriction calorique ont perdu environ 1 kg de masse grasse.',u:'La corde sert le cardio. La perte de poids passe d’abord par le déficit calorique.',c:'Tang et al., Nutrients, 2021',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8467906/'},
  {t:'Protéines',q:'49 études, 1 863 participants. Au-delà d’environ 1,6 g/kg/jour (intervalle de 1,0 à 2,2), pas de gain musculaire supplémentaire visible.',u:'Cible par défaut de 1,8 g/kg, dans cet intervalle, pour garder une marge en déficit.',c:'Morton et al., British Journal of Sports Medicine, 2018',l:'https://pubmed.ncbi.nlm.nih.gov/28698222/'},
  {t:'Protéines en déficit',q:'40 jeunes hommes, 4 semaines de fort déficit et d’entraînement intense. Avec plus de protéines : environ 1,2 kg de masse maigre gagnée et plus de graisse perdue.',u:'Perdre du gras en gagnant du muscle est possible, dans un cadre très encadré et court.',c:'Longland et al., American Journal of Clinical Nutrition, 2016',l:'https://pubmed.ncbi.nlm.nih.gov/26817506/'},
  {t:'Taille du déficit',q:'Un déficit d’environ 500 kcal par jour suffit à bloquer la prise de masse maigre, sans empêcher les gains de force.',u:'Déficit par défaut de 300 kcal, plafonné à 500 dans les réglages.',c:'Méta-analyse, Scand J Med Sci Sports, 2022',l:'https://pubmed.ncbi.nlm.nih.gov/34623696/'},
  {t:'Créatine',q:'Bien tolérée à 3 à 5 g par jour selon un groupe international d’experts.',u:'5 g par jour, tous les jours. Demande un avis médical en cas de maladie rénale ou de traitement.',c:'J Int Soc Sports Nutr, 2021',l:'https://pubmed.ncbi.nlm.nih.gov/33557850/'},
  {t:'Hydratation',q:'Apport conseillé pour un homme adulte : 2,5 L d’eau au total, dont environ 2 L de boissons.',u:'Cible par défaut de 2,5 L de boissons. Les 500 ml de plus sont une marge choisie pour l’entraînement, pas une recommandation officielle.',c:'EFSA, valeurs reprises dans PMC4473081',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4473081/table/Tab1'},
  {t:'Dépense au repos',q:'Équation de Mifflin-St Jeor : 10 × poids + 6,25 × taille − 5 × âge + 5 pour un homme.',u:'Sert à estimer tes calories. Le facteur d’activité est une hypothèse à corriger avec ta courbe de poids.',c:'Mifflin et al., American Journal of Clinical Nutrition, 1990',l:'https://agris.fao.org/search/en/providers/122535/records/65de26fe7c7033e84be9ee76'},
  {t:'Dépense par exercice',q:'Répertoire de référence des dépenses d’énergie, mis à jour en 2024. Ses auteurs précisent qu’il ne donne pas la dépense précise d’une personne.',u:'Base des kcal par minute : valeur du répertoire × ton poids ÷ 60. Quand le geste n’y figure pas, la fiche indique la catégorie utilisée, ou l’absence de valeur.',c:'Compendium of Physical Activities, 2024',l:'https://pacompendium.com/conditioning-exercise'},
  {t:'Dépense des pompes, tractions et fentes',q:'12 hommes. Quand l’oxygène est mesuré pendant la récupération plutôt que pendant l’effort, la dépense trouvée est nettement plus haute.',u:'Donne le haut de la fourchette pour ces trois exercices.',c:'Vezina et al., J Strength Cond Res, 2014',l:'https://pubmed.ncbi.nlm.nih.gov/24402448/'},
  {t:'Dépense des mollets',q:'15 hommes, gestes lents, de 1 à 6 répétitions par minute. La dépense monte en ligne droite avec le nombre de répétitions par minute.',u:'Donne la fourchette des extensions des mollets.',c:'Nakagata et al., J Strength Cond Res, 2022',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9042340'},
  {t:'Dépense et rythme',q:'10 hommes, développé couché, même nombre de répétitions. Descendre en 4 s au lieu de 1,5 s augmente la dépense de la série d’environ un tiers, récupération comprise. Comme la série dure plus longtemps, la dépense par minute baisse d’environ 20 %.',u:'Sert à estimer la descente lente sur les autres exercices, ce que l’étude n’a pas vérifié. Pour les autres rythmes, je n’ai trouvé aucune mesure.',c:'Scott, Appl Physiol Nutr Metab, 2012',l:'https://doi.org/10.1139/h11-158'},
  {t:'Poids et déficit',q:'Modèle d’adultes en surpoids. Une réduction de 100 kJ par jour (environ 24 kcal) fait perdre environ 1 kg à terme, la moitié en un an et 95 % en trois ans. La règle des 7 700 kcal par kg annonce à peu près le double au bout d’un an.',u:'Donne le bas de la fourchette de poids. La règle des 7 700 kcal donne le haut.',c:'Hall et al., The Lancet, 2011',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3880593'},
  {t:'Répétitions en 12 semaines',q:'130 recrues brésiliennes de 18 à 19 ans, 32 séances de 90 minutes, sans groupe de comparaison. Pompes de 21,5 à 33,7 en moyenne.',u:'Donne le haut de la fourchette des pompes.',c:'Recrues de l’armée de l’air brésilienne, PMC5466411',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC5466411'},
  {t:'Répétitions en 10 semaines',q:'185 cadets grecs. Pompes +27,6 % et tractions +20,8 % en une minute, poids −2,5 %.',u:'Donne le bas de la fourchette des pompes et le haut de celle des tractions.',c:'Cadets de la marine grecque, Military Medicine',l:'https://academic.oup.com/milmed/article/187/11-12/e1396/6238705'},
  {t:'Corde et endurance',q:'59 adultes peu actifs de 18 à 34 ans, 8 semaines de corde, 3 séances intenses ou 5 modérées par semaine. VO2max en hausse d’environ 10,5 % dans les deux groupes.',u:'Donne le haut de la fourchette de la course de 12 minutes.',c:'European Journal of Clinical Nutrition, 2025, résumé de presse',l:'https://www.news-medical.net/news/20250227/New-study-confirms-rope-skipping-as-an-effective-cardio-workout.aspx'},
  {t:'Course de 12 minutes',q:'Équation de Cooper : VO2max = 22,351 × distance en km − 11,288.',u:'Relie un gain d’endurance à une distance.',c:'Bandyopadhyay, Biology of Sport, 2014',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4314605'},
  {t:'Masse grasse estimée',q:'RFM = 64 − 20 × taille ÷ tour de taille pour un homme, 76 pour une femme. Vérifiée sur 3 456 adultes américains, comparée à une absorptiométrie (DXA). 88,9 % des hommes étaient à moins de 20 % de la valeur mesurée.',u:'Donne une estimation à partir de ton tour de taille. Les auteurs signalent qu’elle est moins juste chez les personnes minces, et que le tour de taille se mesure de plusieurs façons.',c:'Woolcott et Bergman, Scientific Reports, 2018',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC6054651'},
  {t:'Nombre de pas',q:'15 cohortes, 47 471 adultes suivis environ 7 ans. Plus de pas est associé à moins de décès, jusqu’à 8 000 à 10 000 pas par jour avant 60 ans.',u:'Objectif par défaut de 8 000 pas, le bas de cette zone. C’est une association, pas une preuve de cause.',c:'Paluch et al., The Lancet Public Health, 2022',l:'https://pubmed.ncbi.nlm.nih.gov/35247352/'},
  {t:'Respiration et stress',q:'12 essais, 785 adultes. Effet petit à moyen sur le stress ressenti (g = −0,35). La plupart des essais présentent des défauts et les auteurs demandent de la prudence.',u:'Exercices proposés pour se détendre, pas comme un traitement. Une autre revue, de 58 études, note que les pratiques efficaces évitaient les séances de moins de 5 minutes, d’où la durée par défaut.',c:'Fincham et al., Scientific Reports, 2023',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC9828383/'},
  {k:'ceto',t:'Une semaine cétogène',q:'9 jeunes sportifs, 7 jours à 40 g de glucides au plus, sans compter les calories. Poids −2,4 kg en moyenne, dont −0,8 kg de graisse. Puissance maximale et VO2max inchangées. Pas de groupe de comparaison.',u:'Donne la baisse attendue sur la balance pendant un cycle, et le plafond proposé.',c:'McSwiney et al., Biology of Sport, 2021',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC7996378'},
  {k:'ceto',t:'Cétogène à calories égales',q:'17 hommes en surpoids, 4 semaines à environ 31 g de glucides par jour et autant de calories qu’avant. En 15 jours, −1,6 kg sur la balance mais seulement −0,2 kg de graisse. Les auteurs attribuent surtout cette baisse à l’eau.',u:'La graisse perdue pendant un cycle est calculée avec ton déficit, sans bonus cétogène.',c:'Hall et al., American Journal of Clinical Nutrition, 2016',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4962163'},
  {k:'ceto',t:'Glycogène et eau',q:'11 personnes, 4 jours de régime très bas en calories. Le glycogène est stocké avec trois à quatre fois son poids d’eau, ce qui exagère la perte puis la reprise de poids.',u:'Les pesées d’un cycle et de la semaine suivante ne comptent pas dans ta tendance.',c:'Kreitzman et al., American Journal of Clinical Nutrition, 1992',l:'https://pubmed.ncbi.nlm.nih.gov/1615908'},
  {k:'ceto',t:'Cétogène et effort intense',q:'16 personnes entraînées, 4 jours à moins de 50 g de glucides contre un régime riche en glucides. Puissance de pointe −7 %, puissance moyenne −6 %, course par à-coups −15 %.',u:'Deux tours de corde ou de cardio en moins pendant le cycle, si tu gardes l’option.',c:'Wroble et al., Journal of Sports Medicine and Physical Fitness, 2019',l:'https://pubmed.ncbi.nlm.nih.gov/29619799/'},
  {k:'ceto',t:'Cétogène et force',q:'6 essais de 8 à 12 semaines chez des personnes entraînées. Aucune différence significative au maximum en squat et au développé couché.',u:'Tes séries de force ne changent pas pendant un cycle.',c:'Vargas-Molina et al., Nutrients, 2024',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11279805/'},
  {k:'ceto',t:'Définition et repères',q:'Prise de position de l’ISSN : moins de 50 g de glucides par jour, ou au moins 0,5 mmol/L de cétones dans le sang.',u:'Repère affiché pour le plafond et les cétones.',c:'Leaf et al., Journal of the International Society of Sports Nutrition, 2024',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC11212571'},
  {k:'ceto',t:'Précautions du régime cétogène',q:'Synthèse des contre-indications et des interactions. Attention avec les traitements du diabète et de la tension, les maladies des reins, du foie et du pancréas, la grossesse. Fatigue, maux de tête et nausées possibles au début.',u:'Liste montrée avant de lancer un cycle.',c:'Dyńka et al., Annals of Medicine, 2026',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC12777878/'},
  {t:'Réponses individuelles',q:'585 personnes, même programme de 12 semaines sur un bras. Les gains de force vont de 0 à +250 %.',u:'Rappelle qu’une moyenne d’étude ne prédit pas ton résultat.',c:'Hubal et al., Medicine and Science in Sports and Exercise, 2005',l:'https://pubmed.ncbi.nlm.nih.gov/15947721/'},
];
