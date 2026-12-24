// Exercices, programme et sources. Aucune logique d'affichage ici.
const MUS = {pec:'Pectoraux et triceps', dos:'Dos et biceps', jam:'Cuisses', fes:'Fessiers et ischios', epa:'Épaules', abd:'Abdominaux'};

/* ph : phases d'une répétition [consigne, secondes, position départ, position fin]
   ecc : index de la phase de descente (celle que l'on ralentit pour progresser)
   lvls : variantes, de la plus facile à la plus dure */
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
  dips:{n:'Dips',mus:'pec',kind:'reps',pose:'dips',need:'dipbars',alt:'pushup',sets:3,lo:4,hi:15,start:5,rest:90,ecc:0,lvls:['Dips négatifs (remonte avec les pieds)','Dips à la chaise romaine'],
    ph:[['Descends',3,0,1],['Pousse',1,1,0]],
    cue:['Épaules basses, loin des oreilles','Descends jusqu’à avoir le bras parallèle au sol','Buste légèrement penché vers l’avant'],err:'Descendre trop bas et forcer sur l’épaule.'},
  press:{n:'Développé kettlebell',mus:'epa',kind:'reps',pose:'press',kb:1,sets:3,lo:5,hi:15,start:6,rest:90,side:1,ecc:2,lvls:['Développé à un bras'],
    ph:[['Pousse',1,0,1],['Tiens',.5,1,1],['Descends',2,1,0]],
    cue:['Serre les fessiers, côtes rentrées','Pousse vers le plafond, bras près de l’oreille','Contrôle la descente jusqu’à l’épaule'],err:'Cambrer le bas du dos pour finir le mouvement.'},
  pullup:{n:'Tractions',mus:'dos',kind:'reps',pose:'pullup',need:'bar',alt:'row',sets:4,lo:3,hi:12,start:3,rest:90,ecc:1,lvls:['Tractions négatives (monte avec un appui)','Tractions en supination','Tractions en pronation'],
    ph:[['Tire',1,0,1],['Descends',3,1,0]],
    cue:['Abaisse les épaules avant de tirer','Amène la poitrine vers la barre','Descends lentement, bras presque tendus'],err:'Se balancer pour passer le menton.'},
  row:{n:'Rowing kettlebell',mus:'dos',kind:'reps',pose:'row',kb:1,sets:3,lo:8,hi:20,start:10,rest:75,side:1,ecc:2,lvls:['Rowing à un bras'],
    ph:[['Tire',1,0,1],['Tiens',1,1,1],['Descends',2,1,0]],
    cue:['Buste penché, main libre en appui','Tire le coude vers la hanche','Dos immobile pendant tout le mouvement'],err:'Tourner le buste pour aider le bras.'},
  knee:{n:'Relevés de genoux',mus:'abd',kind:'reps',pose:'knee',need:'armrest',alt:'deadbug',sets:3,lo:6,hi:18,start:8,rest:75,ecc:2,lvls:['Relevés de genoux'],
    ph:[['Monte',1,0,1],['Tiens',.5,1,1],['Descends',2,1,0]],
    cue:['Dos plaqué contre le dossier','Enroule le bassin en fin de montée','Redescends sans élan'],err:'Balancer les jambes.'},
  deadbug:{n:'Dead bug',mus:'abd',kind:'reps',pose:'deadbug',sets:3,lo:6,hi:16,start:8,rest:60,side:1,ecc:0,lvls:['Bras et jambe opposés'],
    ph:[['Allonge',2,0,1],['Reviens',2,1,0]],
    cue:['Bas du dos collé au tapis','Allonge la jambe sans toucher le sol','Expire quand tu t’allonges'],err:'Laisser le dos se creuser.'},
  plank:{n:'Gainage',mus:'abd',kind:'hold',pose:'plank',sets:3,lo:20,hi:75,start:30,rest:60,lvls:['Planche sur les avant-bras'],
    cue:['Coudes sous les épaules','Fessiers et ventre serrés','Respire normalement'],err:'Bassin trop haut ou qui s’affaisse.'},
  mob:{n:'Mobilité',kind:'flow',pose:'catcow',lvls:['Quatre mouvements au tapis'],
    flow:[['Chat-vache','catcow',45,'Alterne dos rond et dos creux'],['Fente basse, côté gauche','hipflex',45,'Avance le bassin, fessier serré'],['Fente basse, côté droit','hipflex',45,'Avance le bassin, fessier serré'],['Bras au plafond','reach',45,'Grandis-toi, puis relâche'],['Posture de l’enfant','child',60,'Relâche le dos, respire lentement']],
    cue:['Reste dans une amplitude confortable','Respire lentement par le nez'],err:'Forcer sur une douleur vive.'},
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
const PHASES = [
  {a:1,b:4,n:'Bases',d:'Apprendre les rythmes et trouver tes charges de travail. La semaine 4 est allégée.'},
  {a:5,b:8,n:'Volume',d:'Une série de plus sur les exercices de force. La semaine 8 est allégée.'},
  {a:9,b:12,n:'Intensité',d:'Même volume, variantes plus dures et descentes plus lentes. La semaine 12 est allégée et sert de bilan.'},
];

const FOODS = [['Œufs, 2',13,140],['Poulet cuit, 150 g',45,240],['Thon en boîte, 100 g',26,115],['Skyr, 150 g',15,90],['Fromage blanc, 200 g',15,150],['Whey, 30 g',24,115],['Lentilles cuites, 200 g',18,230],['Tofu ferme, 125 g',17,180]];

const SRC = [
  {t:'Fractionner la journée',q:'22 études, 994 participants. La condition cardio semble progresser, mais l’effet n’est plus significatif après correction du biais de publication. Aucun effet significatif démontré sur la masse grasse ou le muscle.',u:'L’application compte donc sur les séries de force et sur ton alimentation, pas sur le fractionnement seul.',c:'Qi et al., Frontiers in Nutrition, 2026',l:'https://pubmed.ncbi.nlm.nih.gov/42865602/'},
  {t:'Travailler chaque muscle deux fois par semaine',q:'10 études. À volume égal, deux séances par semaine et par muscle donnent plus de muscle qu’une seule.',u:'Pectoraux, dos, cuisses et abdominaux reviennent au moins deux jours par semaine.',c:'Schoenfeld et al., Sports Medicine, 2016',l:'https://pubmed.ncbi.nlm.nih.gov/27102172/'},
  {t:'Répartir les séries',q:'25 études. À volume hebdomadaire égal, la fréquence ne change pas significativement la prise de muscle.',u:'Tu peux étaler tes séries sur la journée et la semaine : c’est leur total qui guide le programme.',c:'Méta-analyse sur la fréquence, PMID 30558493',l:'https://pubmed.ncbi.nlm.nih.gov/30558493/'},
  {t:'Charges légères',q:'Chez des personnes non entraînées, les charges légères font aussi progresser nettement. Tendance en faveur du lourd, non significative.',u:'Avec 15 kg fixes, tu progresses en répétitions, en lenteur et en variantes.',c:'Méta-analyse charges légères et lourdes, PMID 25530577',l:'https://pubmed.ncbi.nlm.nih.gov/25530577/'},
  {t:'Durée du repos',q:'9 études. Petit avantage probable à se reposer plus de 60 s. Pas de gain net détecté au-delà de 90 s.',u:'Repos réglés entre 60 et 90 s selon l’exercice.',c:'Singer et al., Frontiers in Sports and Active Living, 2024',l:'https://pubmed.ncbi.nlm.nih.gov/39205815/'},
  {t:'Swing kettlebell',q:'21 hommes, 6 semaines. Force au demi-squat en hausse d’environ 10 %, détente verticale d’environ 20 %, comme avec des squats sautés.',u:'Le swing ouvre deux journées par semaine.',c:'Essai swing et squat sauté, PMID 22580981',l:'https://pubmed.ncbi.nlm.nih.gov/22580981/'},
  {t:'Corde à sauter',q:'40 étudiants, 8 semaines. La corde seule n’a pas fait baisser le poids de façon significative. Les groupes en restriction calorique ont perdu environ 1 kg de masse grasse.',u:'La corde sert le cardio. La perte de poids passe d’abord par le déficit calorique.',c:'Tang et al., Nutrients, 2021',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC8467906/'},
  {t:'Protéines',q:'49 études, 1 863 participants. Au-delà d’environ 1,6 g/kg/jour (intervalle de 1,0 à 2,2), pas de gain musculaire supplémentaire visible.',u:'Cible par défaut de 1,8 g/kg, dans cet intervalle, pour garder une marge en déficit.',c:'Morton et al., British Journal of Sports Medicine, 2018',l:'https://pubmed.ncbi.nlm.nih.gov/28698222/'},
  {t:'Protéines en déficit',q:'40 jeunes hommes, 4 semaines de fort déficit et d’entraînement intense. Avec plus de protéines : environ 1,2 kg de masse maigre gagnée et plus de graisse perdue.',u:'Perdre du gras en gagnant du muscle est possible, dans un cadre très encadré et court.',c:'Longland et al., American Journal of Clinical Nutrition, 2016',l:'https://pubmed.ncbi.nlm.nih.gov/26817506/'},
  {t:'Taille du déficit',q:'Un déficit d’environ 500 kcal par jour suffit à bloquer la prise de masse maigre, sans empêcher les gains de force.',u:'Déficit par défaut de 300 kcal, plafonné à 500 dans les réglages.',c:'Méta-analyse, Scand J Med Sci Sports, 2022',l:'https://pubmed.ncbi.nlm.nih.gov/34623696/'},
  {t:'Créatine',q:'Bien tolérée à 3 à 5 g par jour selon un groupe international d’experts.',u:'5 g par jour, tous les jours. Demande un avis médical en cas de maladie rénale ou de traitement.',c:'J Int Soc Sports Nutr, 2021',l:'https://pubmed.ncbi.nlm.nih.gov/33557850/'},
  {t:'Hydratation',q:'Apport conseillé pour un homme adulte : 2,5 L d’eau au total, dont environ 2 L de boissons.',u:'Cible par défaut de 2,5 L de boissons. Les 500 ml de plus sont une marge choisie pour l’entraînement, pas une recommandation officielle.',c:'EFSA, valeurs reprises dans PMC4473081',l:'https://pmc.ncbi.nlm.nih.gov/articles/PMC4473081/table/Tab1'},
  {t:'Dépense au repos',q:'Équation de Mifflin-St Jeor : 10 × poids + 6,25 × taille − 5 × âge + 5 pour un homme.',u:'Sert à estimer tes calories. Le facteur d’activité est une hypothèse à corriger avec ta courbe de poids.',c:'Mifflin et al., American Journal of Clinical Nutrition, 1990',l:'https://agris.fao.org/search/en/providers/122535/records/65de26fe7c7033e84be9ee76'},
];
