// Généré par scripts/ciqual.py. Source : Anses. 2025. Table de composition nutritionnelle des aliments Ciqual,
// https://doi.org/10.57745/RDMHWY, fichier du 3 novembre 2025, Licence Ouverte 2.0. Extrait arrondi au dixième.
// code|rayon|unité|kcal|protéines|sucres|fibres|nom, pour 100 g. Vide : inconnu.
const CIQUAL=`24999|e|g|255|4.4|21.3|1.7|Dessert (aliment moyen)
8406|p|g|172|8.5|0.6|0.8|Salade de museau de porc, avec sauce, préemballée
8407|p|g|259|7.6|1.3|1.3|Salade de cervelas, avec sauce, préemballée
25600|p|g|114|0.9|1.8|2.2|Salade de céleri rémoulade, préemballée
25601|p|g|117|9.2|3.6|2.7|Salade de thon et légumes, appertisée
25602|p|g|110|8.1|1.9|2|Salade composée avec viande ou poisson, appertisée
25605|p|g|76.3|2.1|2.3|2.4|Champignons à la grecque, préemballés
25606|p|g|127|2.7||1.3|Salade de pommes de terre, faite maison
25608|p|g|179|4.9|4.9|2.5|Taboulé ou salade de semoule aux légumes, préemballé
25609|p|g|130|4.5|1.2|0|Salade de pomme de terre à la piémontaise, préemballée
25610|p|g|118|11.7|0.6|0|Salade de museau de boeuf, avec sauce, préemballée
25614|p|g|127|5.1|1|1.7|Salade de riz, appertisée
25615|p|g|119|4.4|2.1|1.7|Salade de pâtes au fromage et légumes, avec sauce
25619|p|g|160|6.2|1.6|2|Salade de pâtes aux légumes et poisson ou viande, avec sauce, préemballée
25626|p|g|129|2.5|1.6|4|Macédoine de légumes en salade, avec sauce, préemballée
25628|p|g|151|8.1|1.7|2|Salade César au poulet (salade verte, fromage, croûtons, sauce), préemballée
25629|p|g|168|4.1|4.6|3.3|Salade végétarienne à base de boulgour et/ou quinoa et légumes, préemballée
25642|p|g|79.6|1|3.6|3|Salade de céleri et carotte rémoulade, préemballée
25664|p|g|124|5.6|0.7||Salade de pomme de terre au thon, préemballée
25665|p|g|156|3.1|0.9|2.1|Salade de pomme de terre à la saucisse, préemballée
25666|p|g|153|7.5|2.6|2.4|Salade composée à base de crudités, charcuterie et fromage, avec sauce, préemballée
25667|p|g|120|4.8|2.5|1.6|Salade composée à base de crudités et produits de la mer, avec sauce, préemballée
25668|p|g|108|4.8|2|2.8|Salade composée à base de crudités, oeuf et produits de la mer, avec sauce, préemballée
25669|p|g|150|7.1|1.7|1.6|Salade composée à base de crudités, poulet et fromage, avec sauce, préemballée
25670|p|g|88|4.1|2.9|3.1|Salade composée à base de crudités et poulet, avec sauce, préemballée
26257|p|g|74.2|0.8|4.7|2.6|Salade de carottes râpées, avec sauce, préemballée
26258|p|g|59.4|1.4|5|2.7|Salade de betterave, avec sauce, préemballée
26259|p|g|105|0.9|4.7|3|Salade de chou et carotte ou coleslaw, avec sauce, préemballée
26260|p|g|77.9|1.1|0.6|1.5|Salade de concombre à la crème/fromage blanc, préemballée
26261|p|g|177|7|0.9|3.6|Salade de lentilles et saucisse fumée, préemballée
26262|p|g|81.5|2|1.4|2|Salade grecque, avec sauce, préemballée
26263|p|g|145|5.1|1.5|1.8|Salade de riz au thon et légumes, avec sauce, préemballée
26269|p|g|176|5.9|2.6|2.5|Taboulé ou salade de semoule au poulet, préemballé
26276|p|g|208|4.2|1.1|1.7|Salade de pâtes au surimi, avec sauce, préemballée
26277|p|g|170|3.8|3.4|2.3|Salade Alaska au surimi, ananas, carottes, avec sauce, préemballée
26278|p|g|175|8.2|1.5|2.2|Salade de pâtes au poulet, fromage et crudités, avec sauce, préemballée
26279|p|g|167|8.2|1.9|2.2|Salade de pâtes aux poulet, oeuf, fromage et crudités, avec sauce, préemballée
26280|p|g|191|7.3|2.1|2.2|Salade de pâtes au jambon cru, fromage et crudités, avec sauce, préemballée
26281|p|g|103|1.2|3.9|2.2|Salade de chou rouge, avec sauce, préemballée
26282|p|g|131|5.9|2|1.9|Salade de pâtes au poulet et crudités, avec sauce, préemballée
25900|p|g|63.3|3.2|1|1.6|Soupe aux lentilles, préemballée à réchauffer
25901|p|g|30.8|3.1|1.2|0.4|Soupe à la volaille et aux légumes, préemballée à réchauffer
25903|p|g|36.8|0.8|1.6|1.2|Soupe aux légumes variés, préemballée à réchauffer
25904|p|g|50|4.1|0.9|0.8|Soupe de poissons et/ou crustacés, préemballée à réchauffer
25905|p|g|35.5|0.8|1.4|0.7|Soupe aux légumes variés, déshydratée reconstituée
25907|p|g|37.1|0.9|1.2|0.9|Soupe aux poireaux et pommes de terre, préemballée à réchauffer
25908|p|g|23.2|1.2|0.7|0.2|Soupe à la volaille et aux vermicelles, préemballée à réchauffer
25909|p|g|5.8|0.5|0|0|Bouillon de viande et légumes type pot-au-feu, prêt à consommer
25910|p|g|60.8|1.6|2.6|1.4|Soupe à l’oignon, préemballée à réchauffer
25912|p|g|40.3|0.9|0.7|0.6|Soupe aux champignons, préemballée à réchauffer
25913|p|g|35.8|0.7|1.8|1.3|Soupe à la carotte, préemballée à réchauffer
25914|p|g|36.2|0.8|3|0.9|Soupe à la tomate, préemballée à réchauffer
25915|p|g|62.9|3.8|0.9|1.9|Soupe chorba frik, à base de viande et de frik
25916|p|g|46.5|1.5|1.5|1.6|Soupe minestrone, préemballée à réchauffer
25917|p|g|27|1|0.9|0.7|Soupe au pistou, déshydratée reconstituée
25919|p|g|40.9|0.9|1.1|0.4|Soupe de poissons et/ou crustacés, déshydratée reconstituée
25923|p|g|38.4|1.1|1.2|0.5|Soupe asiatique, avec pâtes, déshydratée reconstituée
25924|p|g|39.9|2.1|1.3|1|Soupe marocaine, déshydratée reconstituée
25925|p|g|36.2|0.8|0.9|0.5|Soupe aux poireaux et pommes de terre, déshydratée reconstituée
25928|p|g|27.3|1|0.6|0.5|Soupe à la volaille et aux légumes, déshydratée reconstituée
25930|p|g|6.1|0.8|0|0|Bouillon de boeuf, déshydraté reconstitué
25932|p|g|37.4|0.8|1.2|0.4|Soupe aux asperges, déshydratée reconstituée
25933|p|g|38|1.2|2.1|1|Soupe à la tomate et aux vermicelles, préemballée à réchauffer
25934|p|g|47.8|1.4|1.2|1.2|Soupe aux céréales et aux légumes, déshydratée reconstituée
25935|p|g|39.6|1|2.6|0.7|Soupe à la tomate, déshydratée reconstituée
25936|p|g|37.7|0.7|0.5|0.3|Soupe aux champignons, déshydratée reconstituée
25942|p|g|19.4|0.5|1|0.3|Soupe à l’oignon, déshydratée reconstituée
25945|p|g|36.2|0.7|2.1|1|Soupe au potiron, préemballée à réchauffer
25947|p|g|7.2|1.2|0|0|Bouillon de volaille, déshydraté reconstitué
25948|p|g|4.8|0.3|0.2|0|Bouillon de légumes, déshydraté reconstitué
25949|p|g|27.7|0.8|1.4|0.3|Soupe à la tomate et aux vermicelles, déshydratée reconstituée
25950|p|g|21.2|0.8|0.6|0.3|Soupe à la volaille et aux vermicelles, déshydratée reconstituée
25953|p|g|52.6|1.9|1.3|2.1|Soupe au pistou, préemballée à réchauffer
25954|p|g|36.1|0.7|2|0.8|Soupe au potiron, déshydratée reconstituée
25955|p|g|33.5|1.3|0.6|0.5|Soupe asiatique, avec pâtes, préemballée à réchauffer
25956|p|g|32.4|1.1|1.2|1|Soupe minestrone, déshydratée reconstituée
25957|p|g|25.1|0.4|0.3|0.2|Soupe au cresson, déshydratée reconstituée
25958|p|g|34|1|0.9|0.6|Soupe au cresson, préemballée à réchauffer
25962|p|g|46.3|1.3|1.6|0.9|Soupe aux légumes avec fromage, préemballée à réchauffer
25963|p|g|35|1.1|1.1|1.2|Soupe aux légumes verts, préemballée à réchauffer
25964|p|g|32|0.6|0.6|0.5|Soupe aux légumes verts, déshydratée reconstituée
25965|p|g|48.8|2.5|0.8|1.5|Soupe aux pois cassés, préemballée à réchauffer
25967|p|g|40.2|0.8|2.7|1.1|Soupe froide type gaspacho ou gazpacho, préemballée
25968|p|g|57.6|1.5|1|1.1|Soupe aux asperges, préemballée à réchauffer
25969|p|g|39.5|1.4|1.6|0.9|Soupe (aliment moyen)
25972|p|g|16.5|1.2|0.9|0.1|Soupe miso, déshydratée reconstituée
25973|p|g|35.6|0.8|1.1|0.3|Soupe aux légumes et aux vermicelles, déshydratée reconstituée
25974|p|g|37|1.1|1.8|1|Soupe aux légumes et aux vermicelles, préemballée à réchauffer
25975|p|g|22.6|0.9|0.7|0.3|Soupe au boeuf et aux vermicelles, déshydratée reconstituée
25976|p|g|67.6|4|1.6|0.9|Soupe asiatique, avec poulet et pâtes, préemballée à réchauffer
1033|p|g|220|13.4|1.7|2|Nuggets ou croquette panée de poulet (contenant du soja), préemballé
8601|p|g|120|20.4|0|1.5|Tripes à la mode de Caen (estomac et pied de boeuf, carottes…), préemballées
8612|p|g|100|17.5|0|0|Tripes à la tomate ou à la provençale, préemballées
25001|p|g|113|15.4|0.3|0.8|Blanquette de veau, préemballée
25033|p|g|84.3|10.3|2|1.5|Boeuf bourguignon, préemballé
25058|p|g|145|9.6||0|Canard en sauce (poivre vert, chasseur, etc.), préemballé
25063|p|g|108|14.9|0.5|0.8|Lapin à la moutarde, préemballé
25089|p|g|226|14|2.2|0.8|Cordon bleu de volaille, préemballé
25121|p|g|133|13|1|1|Coq au vin
25125|p|g|181|14.6|2.4|0.7|Paupiette de veau
25126|p|g|163|17.4||1.2|Paupiette de volaille
25163|p|g|217|18.5|2|0.6|Boulettes au boeuf, cuites
25172|p|g|109|11.7|1.9|1.2|Viande en sauce (aliment moyen)
25173|p|g|271|22.9|0.5|0.9|Escalope panée, viennoise ou milanaise, veau, cuite
25174|p|g|125|10.6|1.9|1.1|Poulet au curry et au lait de coco, préemballé
25186|p|g|254|17.4|1.5|0.8|Boulettes au porc et au boeuf (à la suédoise), préemballées, crues
25194|p|g|220|14.9|5|0.8|Boulettes au boeuf et à l’agneau (type kefta), préemballées, crues
25200|p|g|102|13|1|2.5|Palette à la diable, préemballée
25201|p|g|180|9.5|2.5|1|Langue de boeuf sauce madère, préemballée
25207|p|g|136|10|7.9|0.7|Porc au caramel, préemballé
25211|p|g|117|9||0|Boulettes au boeuf, à la sauce tomate, préemballées
25213|p|g|276|22|0.3|0.9|Paupiette de veau, préemballée, rôtie/cuite au four
25221|p|g|235|15.7|1.2|0|Boulettes au boeuf et à l’agneau (type kefta), préemballées, cuites
25222|p|g|258|14.4|0.8|0|Boulettes au porc et au boeuf (à la suédoise), préemballées, cuites
25506|p|g|208|19.7|1|0.3|Brochette mixte de viande
25512|p|g|247|13.1|0.2|1.7|Nuggets ou croquette panée de volaille, préemballé
25538|p|g|271|15.2|0.5|0.4|Carpaccio de boeuf, avec marinade (huile, herbes, fromage), fait maison
25541|p|g|137|13.2|1.6|1.3|Brochette d’agneau
25565|p|g|172|26|6.6|0.6|Yakitori (brochettes japonaises grillées en sauce)
25566|p|g|131|15.6|1.1|1|Brochette de porc, crue
25585|p|g|136|21.9|||Brochette de boeuf, cuite
25586|p|g|134|23.1|||Brochette de volaille, cuite
36027|p|g|250|15.6|1.3|2.4|Nuggets ou croquette panée de poulet, préemballé
36035|p|g|213|22.4|0.6|0.9|Poulet, manchons marinés, préemballés, rôtis/cuits au four
36036|p|g|339|7.2|1.9|3.4|Escalope panée, viennoise ou milanaise, poulet, cuite
36318|p|g|211|14.1|1.1|1.3|Escalope panée, viennoise ou milanaise, dinde, cuite
25009|p|g|138|6|1.5|1.4|Hachis parmentier à la viande, préemballé
25029|p|g|149|8.3|1.4|1.3|Couscous au mouton
25043|p|g|90.7|5.9|2.1|2|Couscous à la viande ou au poulet, allégé en matière grasse, préemballé,
25057|p|g|171|3.2|1.7|2.1|Poêlée de pommes de terre préfrites, lardons ou poulet, et autres, sans légumes verts, préemballée
25127|p|g|132|7.7|1.6|2.1|Couscous royal (avec plusieurs viandes), préemballé
25138|p|g|130|7.5|2.9|1.5|Couscous au poulet
25152|p|g|128|7.6|2|2.5|Couscous à la viande, préemballé
25195|p|g|146|6.8|2|1.6|Parmentier de canard, préemballé, à cuire
25587|p|g|168|7|1.7|1.2|Parmentier de canard, préemballé, cuit
25002|p|g|129|8.1|1.1|3.5|Cassoulet, appertisé
25003|p|g|109|5.1|0.7|2.7|Choucroute garnie, préemballée
25010|p|g|118|8.2|1.5|2.8|Petit salé ou saucisse aux lentilles, préemballé
25013|p|g|77.5|10.9|1.5|1.5|Pot-au-feu, préemballé
25065|p|g|95|13.2||1.1|Boeuf aux carottes, préemballé
25071|p|g|115|7.3|1.2|2.1|Potée auvergnate (chou et porc)
25098|p|g|132|8.3|1.8|4|Cassoulet au porc, appertisé
25099|p|g|161|10.5|1.1|3.9|Cassoulet au canard ou oie, appertisé
25103|p|g|127|6|1.4|2.1|Tomate farcie, préemballée
25106|p|g|94.9|5.3|2|3.1|Chou farci, préemballé
25111|p|g|118|7.1|2.6|3.6|Chili con carne, préemballé
25123|p|g|147|5.8|3|2.8|Moussaka, préemballée
25124|p|g|135|9.7|1.3|1.5|Navarin d’agneau aux légumes
25159|p|g|131|12.8|2.4||Tajine de mouton, préemballé
25164|p|g|102|12.5|1.1|0.6|Osso buco de veau à la milanaise (jarret de porc , légumes, vin blanc)
25175|p|g|189|10.6|1.2|4.7|Meloukhia, plat à base de boeuf et corète, fait maison
25190|p|g|107|9.3|2|1.3|Poulet basquaise, préemballé
25204|p|g|127|7.5|6.8|3|Tajine de poulet, préemballé
25205|p|g|78.2|5||0|Chop suey (porc ou poulet, légumes), préemballé
25511|p|g|91.9|4.7|2.5|1.3|Légumes farcis (sauf tomate)
10082|p|g|91.9|10.3|1.1|0.5|Moules marinières (oignons et vin blanc), préemballées
10083|p|g|283|9.6|0.3|1.5|Moules farcies (matière grasse, persillade…), préemballées, crues
24998|p|g|147|13.2|1.6|1.1|Poisson blanc en sauce, préemballé (aliment moyen)
25037|p|g|105|6.1|2.5|0.5|Gratin ou cassolette de poisson et / ou fruits de mer, préemballé, cru
25038|p|g|117|6.7|1.6|0.7|Gratin ou cassolette de poisson et / ou fruits de mer, préemballé, cuit
25077|p|g|157|9.5|0.5|0.5|Saumon sauce à l’oseille, préemballé
25086|p|g|176|14.8|1.2|1|Poisson blanc à la bordelaise (chapelure, huile…), préemballé
25128|p|g|73.4|9.3|2.5|1.5|Poisson blanc à la provençale ou niçoise (sauce tomate), préemballé
25140|p|g|96|12|2|2|Poisson blanc à la florentine (sauce aux épinards), préemballé
25141|p|g|80|11.5||0|Poisson blanc à la marinière (sauce aux oignons, vin blanc, moules), préemballé
25142|p|g|90.8|9.2||0|Poisson blanc à la sauce moutarde, préemballé
25143|p|g|81.5|9|1.5|1|Poisson blanc à la parisienne (sauce aux champignons), préemballé
25145|p|g|77.2|8.8||0|Poisson blanc à l’estragon, préemballé
25146|p|g|111|11.8|2|1|Poisson blanc sauce oseille, préemballé
25210|p|g|227|18.8|0.4|2.4|Saumon farci, préemballé
25539|p|g|127|18|0.8|0.3|Brochette de poisson
25540|p|g|140|16.4|0.8|0.7|Brochette de crevettes
26140|p|g|142|22.5|0|0|Poisson cuit (aliment moyen)
26249|p|g|114|22|0|0|Poisson blanc, cuit (aliment moyen)
25031|p|g|148|7.9|1.2|1.9|Paëlla, préemballée
25107|p|g|105|7.5|1.7|1.7|Couscous au poisson
25154|p|g|117|6.4|1.6|1.1|Gratin de poisson et purée ou brandade aux pommes de terre ou parmentier de poisson, préemballé
25242|p|g|135|6.4|1|0.8|Paëlla (poulet fruit de mer, chorizo, colin), fait maison
25456|p|g|171|6.7|4.9|0.9|Sushi ou maki aux produits de la mer
8296|p|g|140|6.7|1.3|2.5|Terrine ou mousse de légumes, premballée
8297|p|g|210|5.4|2.1|2.3|Flan de légumes aux oeufs
20194|p|g|80.5|4.8|3|5|Haricots blancs à la sauce tomate, appertisés
20240|p|g|67.8|1.1|4.9|3.4|Piperade basquaise, préemballée
20262|p|g|50.4|2.6|1.5|3.6|Poêlée de légumes assaisonnés sans champignon, surgelée, crue
20273|p|g|73.5|1.8|3.2|2.8|Poêlée de légumes assaisonnés à l’asiatiques ou wok de légumes, surgelée, crue
20274|p|g|48|1.6|2.7|4.1|Poêlée de légumes assaisonnés grillée, méridionale ou méditerranéenne, surgelée, crue
20498|p|g|31.5|1.5|1.5|2.5|Poêlée de légumes assaisonnés aux champignons ("champêtre"), surgelée
25018|p|g|57.1|1.2|3.9|2|Ratatouille cuisinée, préemballée
25026|p|g|57.3|2.5|1.2|1.9|Épinard à la crème, préemballé
25052|p|g|105|1.5|3.5|2.5|Gratin d’aubergine, préemballé
25056|p|g|113|3.4|2.1|1.5|Gratin dauphinois, préemballé
25073|p|g|109|7.4|2|1.5|Endive au jambon, préemballée
25101|p|g|86.3|3|0.9|1.3|Gratin de chou-fleur, préemballé
25162|p|g|106|3.4|3.4|1.7|Gratin de légumes, préemballé
25196|p|g|145|1.1|5.2|2.6|Riste d’aubergines (aubergines, tomates, oignons), préemballée
25199|p|g|101|2.3|3|3|Palet ou galette de légumes, préfrit, surgelé
25208|p|g|105|3.3|3|2.6|Palet ou galette de légumes, préfrit, surgelé, cuit
25220|p|g|75.5|1.4|0|4.5|Choucroute cuisinée aux lardons, sans garniture, égouttée, cuite
25238|p|g|107|3.1|1.9|1.7|Gratin de légumes, fait maison
25524|p|g|75.7|1.6|2.7|2|Tomate à la provençale, fait maison
25556|p|g|140|4|4.5|2|Beignet de légumes
25571|p|g|252|8.2|1.4|7.7|Falafel ou boulette de pois-chiche et/ou fève, vente à emporter
25588|p|g|105|3.6|3.2|1|Gratin de légumes en sauce blanche type béchamel, préemballé, cuit
25590|p|g|211|7.4|3.6|6|Falafel ou boulette de pois-chiche et/ou fève, préemballé
9082|p|g|188|5.2|2.2|2.6|Blé dur précuit, cuisiné, en sachet micro-ondable
9085|p|g|140|5.1|2|2.8|Nouilles asiatiques cuisinées (boeuf, poulet, légumes…) non instantanées
25019|p|g|95.3|4.2|2.2|1.4|Ravioli au boeuf, sauce tomate, appertisé
25081|p|g|134|6.3|2.8|1.9|Lasagnes ou canellonis à la viande (bolognaise), préemballés
25085|p|g|116|5.3|2.6|1.9|Pâtes à la bolognaise (spaghetti, tagliatelles…), préemballées
25088|p|g|164|5.5|1.3|1.7|Riz cantonais, préemballé
25110|p|g|172|5.5|1.1|3.6|Ravioli chinois à la vapeur à la crevette, cuit
25122|p|g|179|7.1|2.2|1|Gratin de pâtes au jambon, préemballé
25131|p|g|120|4.4|3.7|2.2|Lasagnes ou cannellonis aux légumes, préemballées, cuits
25135|p|g|161|5.9|1.8|1.2|Pâtes à la carbonara (spaghetti, tagliatelles…), préemballées
25139|p|g|148|7.3|2|1.7|Lasagnes ou cannellonis au poisson, préemballées
25149|p|g|226|10|4.4|1.9|Pâtes fraîches farcies (ex : raviolis, tortellinis, ravioles du Dauphiné), au fromage, préemballées, cuites
25150|p|g|108|4.3|2.5|2.2|Couscous de légumes, préemballé
25155|p|g|219|7.9|3.5|3.4|Pâtes fraîches farcies (ex : raviolis, tortellinis), au fromage et aux légumes, préemballées, cuites
25157|p|g|265|11.4|3.9|3.1|Pâtes fraîches farcies (ex : raviolis, tortellinis), au boeuf (ex : bolognaise), préemballées, crues
25158|p|g|174|6.9|1|2.1|Pâtes fraîches farcies (ex : raviolis, tortellinis), au boeuf (ex : bolognaise), préemballées, cuites
25181|p|g|268|11.3|3.8|2.2|Pâtes fraîches farcies (ex : raviolis, tortellinis, ravioles du Dauphiné), au fromage, préemballées, crues
25182|p|g|262|10|3.5|2.9|Pâtes fraîches farcies (ex : raviolis, tortellinis), au fromage et aux légumes, préemballées, crues
25183|p|g|104|4.9|1.7|1.6|Nouilles aux crevettes, préemballées, sautées/poêlées
25187|p|g|120|2.9|0.8|0|Risotto, aux légumes, préemballé
25188|p|g|130|5.8|2|1.1|Risotto, aux fruits de mer, préemballé
25189|p|g|195|5.9|0.6|0.7|Risotto, aux fromages, préemballé
25192|p|g|91.1|2.9|2.8|1.7|Ravioli aux légumes, à la sauce tomate, appertisés
25193|p|g|156|5.2|1.9|3.7|Pâtes fraîches farcies (ex : raviolis, tortellinis), aux légumes, préemballées, cuites
25198|p|g|163|7.2|5.8|1.9|Pâtes en sauce aux fromages (spaghetti, tagliatelles…), préemballées
25203|p|g|255|9.4|3.1|3|Pâtes fraîches farcies (ex : raviolis, tortellinis), aux légumes, préemballées, crues
25216|p|g|198|8|2.8|2.5|Pâtes fraîches farcies (ex : raviolis, tortellinis), cuites (aliment moyen)
25217|p|g|150|2.6|0.8|2.6|Feuille de vigne farcie au riz ou dolmas, égouttée, préemballée
25219|p|g|179|7|2.3|1.4|Lasagnes ou cannellonis aux légumes et au fromage de chèvre, préemballés, cuits
25243|p|g|164|3.8||1|Nouilles asiatiques instantanées, aromatisées, cuites
25635|p|g|133|6.1|3.5|1.9|Lasagnes ou cannellonis au fromage et aux épinards, préemballés
4041|p|g|195|8.1|0.6|1.3|Aligot (purée de pomme de terre à la tomme fraîche), préemballé
25020|p|g|185|10.9|2.1|1.1|Soufflé au fromage
25137|p|g|161|6|1.2|0.8|Tartiflette (pommes de terre, reblochon, lardons…), préemballée
25437|p|g|399|16.2|0.6|1.9|Gougère
25509|p|g|237|14.6|0.6|0.2|Préparation à base de fromage(s) pour fondue savoyarde, préemballée
25546|p|g|262|17.4|1.5||Fromage pané au jambon, préemballé
20914|p|g|252|17|2.1|8.8|Galette ou pavé au soja
25223|p|g|157|21.3|2.6|4.9|Bouchées ou émincé végétal au soja et blé (convient aux véganes ou végétaliens), préemballé
25224|p|g|185|19.3|2.1|5.2|Bouchées ou émincé au soja et blé (ne convient pas aux véganes ou végétaliens), préemballé
25225|p|g|284|13.5|1.3|2.5|Nuggets ou croquette panée de blé (sans soja), préemballé
25226|p|g|253|14.1|3.2|4.2|Nuggets ou croquette panée de soja et blé (ne convient pas aux véganes ou végétaliens), préemballé
25227|p|g|251|15.5|1.8|5.4|Nuggets ou croquette panée de soja et blé (convient aux véganes ou végétaliens), préemballé
25228|p|g|260|14.4|1.3|4.4|Pané soja et blé (ne convient pas aux véganes ou végétaliens)
25229|p|g|245|16.9|0|5.4|Bâtonnet pané soja et blé (convient aux véganes ou végétaliens), préemballée
25230|p|g|247|15.2|2|3.3|Pané soja, blé et fromage, type cordon bleu, préemballé
25231|p|g|91.7|3.1|3.1|2.1|Ravioli au tofu, à la sauce tomate, préemballés
25233|p|g|241|7|2.9|4.3|Galette de céréales au fromage (sans soja), préemballée
25234|p|g|211|5.3|3.7|4.4|Galette de céréales aux légumes (sans soja), préemballée
25589|p|g|211|17.6|3.5|5.5|Boulette végétale au soja et/ou blé, préemballée
25591|p|g|170|10.6|2.8|4.8|Galette ou pavé aux lentilles, soja et légumes, préemballé
25592|p|g|208|13.4|4|3.1|Galette ou pavé au blé (seitan) et légumes, préemballé
25593|p|g|215|17.5|1.9|6|Galette ou pavé au blé et soja (convient aux véganes ou végétaliens), préemballé
25594|p|g|201|11.1|2.6|5.4|Galette ou pavé au blé et soja (ne convient pas aux véganes ou végétaliens), préemballé
25595|p|g|204|16.8|0.8|1.8|Galette ou pavé au soja et fromage, préemballé
25596|p|g|175|14.4|3.5|5|Galette ou pavé au soja et légumes, préemballé
25597|p|g|180|15.1|2|2.8|Galette ou pavé au soja, fromage et légumes, préemballé
30181|p|g|143|12.6|4.2|5.2|Haché végétal à base de soja, préemballé
25404|p|g|224|8.7|3.4|2.3|Pizza au fromage ou pizza margherita, préemballée
25405|p|g|269|8.4|2|1.4|Quiche lorraine, préemballée
25409|p|g|199|7.5|2.5|0|Crêpe ou galette béchamel et jambon, préemballée
25410|p|g|179|9.8|1|1.8|Crêpe ou galette béchamel, jambon et fromage, préemballée
25411|p|g|144|4.5|3|0.5|Crêpe ou galette béchamel et champignon, préemballée, surgelée
25417|p|g|216|5|3.2|1.7|Tarte aux légumes, préemballée
25435|p|g|228|10.7|3.7|1.9|Pizza jambon fromage, préemballée
25444|p|g|271|9.4|1.6|1.6|Tarte au fromage, préemballée
25454|p|g|224|5.3|4|1.8|Tarte à la provençale, préemballée
25457|p|g|214|9.7|3.4|2.1|Pizza à la viande, type bolognaise, préemballée
25459|p|g|170|8|1.9|1.9|Burritos au boeuf
25460|p|g|158|12.7|2.2|1.4|Fajita au poulet, préparé maison avec un kit
25462|p|g|236|9.9|3.6|2.1|Pizza au chorizo ou salami, préemballée
25463|p|g|215|9.7|4.6|1.8|Pizza aux fruits de mer, préemballée
25464|p|g|232|9.3|4.2|1.9|Pizza au saumon, préemballée
25468|p|g|253|10.3|6.2|1.4|Pizza au chèvre et lardons, préemballée
25472|p|g|206|7.6|4|2.4|Pizza aux légumes ou pizza 4 saisons, préemballée
25477|p|g|213|8|2|1.8|Pizza champignons fromage, préemballée
25478|p|g|269|11.2|3.6|2.1|Pizza aux fromages, préemballée
25516|p|g|234|10|3.6|2.1|Pizza (aliment moyen)
25528|p|g|265|4.8|6.8|2.5|Pissaladière, préemballée
25529|p|g|280|7|5.6|1.9|Tarte à l’oignon, préemballée
25548|p|g|208|9.5|3.4|2.2|Pizza jambon fromage champignons ou pizza royale, reine ou regina, préemballée
25549|p|g|150|6.5|3.1|1|Crêpe ou galette béchamel et fromage, préemballée
25550|p|g|300|8.8|4.2|1.7|Flammenkueche ou tarte flambée aux lardons, préemballée
25552|p|g|144|6.6|2.2|1.1|Crêpe ou galette béchamel, jambon et fromage et champignon, préemballée
25553|p|g|229|5.3|2.3|2.1|Tarte ou tourte aux poireaux, préemballée
25555|p|g|251|8.4|2.8|0.9|Tarte au saumon, préemballée
25560|p|g|251|10.2|2.2|1.2|Tourte au riesling (porc, riesling, champignons), préemballée
25561|p|g|225|6|4.8|1.6|Tarte à la tomate, préemballée
25562|p|g|219|15.3|1.1|4.5|Crêpe ou galette complète (oeuf, jambon, fromage), préemballée
25564|p|g|222|7.2|2.3|1.4|Tarte aux noix de Saint-Jacques, préemballée
25568|p|g|218|12.3|3.9|1.5|Pastilla au poulet, préemballée
25570|p|g|236|8.2|3.7|1.9|Pizza aux lardons, oignons et fromage, préemballée
25572|p|g|144|6.1|2.3|1|Crêpe ou galette aux noix de Saint-Jacques, préemballée
25573|p|g|268|8|3|1.6|Tarte ou quiche salée (aliment moyen)
25581|p|g|172|5.5|3.2|3.4|Crêpe ou galette béchamel et champignon, préemballée, cuite
25623|p|g|318|14|2.8|2.5|Tarte au maroilles ou flamiche au maroilles, préemballée
25625|p|g|190|7|3|1.5|Crêpe ou galette au poisson et / ou fruits de mer, préemballée
25649|p|g|196|8.1|1.1|1.6|Crêpe ou galette chèvre, lardon, préemballée
25671|p|g|241|9.9|4.6|2.2|Pizza au chèvre, préemballée
26256|p|g|151|8.6|2.7|0.6|Ficelle picarde, préemballée
26267|p|g|233|6.7|2.5|1.5|Tarte épinard chèvre, préemballée
26268|p|g|285|8.5|5.6|1.8|Tielle sétoise, préemballée
26270|p|g|235|10.2|3.6|2.1|Pizza au thon, préemballée
26271|p|g|211|9.4|3|1.9|Pizza kebab, préemballée
26272|p|g|211|9.9|4.1|2.1|Pizza au poulet, préemballée
26273|p|g|246|9.7|3.2|1.9|Pizza type raclette ou tartiflette, préemballée
26274|p|g|234|10.9|3.3|2.2|Pizza au speck ou jambon cru, préemballée
7811|p|g|233|8|4.2|2.2|Focaccia, garnie
7812|p|g|320|9.5|1.6|3.2|Fougasse, garnie
25403|p|g|278|10.9|5.2|1.6|Hot-dog, préemballé
25413|p|g|251|13.3|6|1.8|Hamburger, de restauration rapide
25414|p|g|290|14|3.9|1.4|Cheeseburger, de restauration rapide
25415|p|g|290|15.5|1.3||Double cheeseburger, de restauration rapide
25416|p|g|263|12.2|3.9|1.5|Burger au poisson, de restauration rapide
25428|p|g|232|15.2|1.1|2.3|Sandwich grec ou kebab, pita, crudités
25429|p|g|272|15|3.3|2|Sandwich grec ou kebab, baguette, crudités
25431|p|g|275|10.3|1.4|1.8|Sandwich baguette, thon crudités mayonnaise, fait maison
25434|p|g|237|14.2||1.4|Sandwich panini, jambon cru mozzarella, tomates
25475|p|g|225|10.1|2.6|1.9|Sandwich baguette, jambon, oeuf, crudités, beurre
25476|p|g|263|10.4|2.7|2.2|Sandwich baguette, poulet crudités mayonnaise, fait maison
25485|p|g|284|12.7|2|3|Sandwich baguette, jambon emmental, préemballé
25488|p|g|268|11.5|2.7|2.4|Sandwich baguette, saumon fumé beurre
25490|p|g|193|8.9|2.8|3.9|Sandwich baguette, thon maïs crudités, préemballé
25501|p|g|294|17|0.6||Sandwich panini, trois fromages
25502|p|g|249|12.7|2.9|1.2|Burger au poulet, de restauration rapide
25513|p|g|205|8|3.2|2|Pan bagnat
25517|p|g|285|11.6|2.4|1.9|Sandwich baguette, jambon beurre, fait maison
25518|p|g|341|11.9|2.2|1.9|Sandwich baguette, camembert beurre, fait maison
25519|p|g|304|10.1|2.5|2|Sandwich baguette, pâté cornichons
25520|p|g|374|13.7|2.2|1.9|Sandwich baguette, saucisson beurre, fait maison
25521|p|g|298|13.4|2.3|2.5|Sandwich baguette, jambon emmental beurre
25522|p|g|280|12.4|2|2.1|Sandwich (aliment moyen)
25523|p|g|251|9.1|5.6|2.8|Toasts ou canapés salés, garnitures diverses, préemballés
25530|p|g|224|6.5|2.7|2.2|Sandwich baguette, crudités diverses mayonnaise
25531|p|g|257|12.4|2.3|1.9|Sandwich baguette, dinde crudités mayonnaise
25532|p|g|249|8.5|2.4|1.9|Sandwich baguette, oeuf crudités mayonnaise
25533|p|g|272|12|2.4|1.9|Sandwich baguette, porc crudités mayonnaise
25535|p|g|289|13.1|3|1.8|Sandwich baguette, merguez ketchup moutarde
25536|p|g|381|12.5|2|1.8|Sandwich baguette, salami beurre
25542|p|g|261|13.7|1.4|1.1|Croque-madame, fait maison
25543|p|g|293|11.7|2.2|2.1|Sandwich baguette (aliment moyen)
25547|p|g|253|10.6|2.8|2|Croque-monsieur, préemballé
25575|p|g|207|9.5|2.8|3.2|Sandwich pain de mie complet, thon crudités, préemballé
25576|p|g|240|11.2|3|2.7|Sandwich pain de mie complet, jambon fromage, préemballé
25577|p|g|199|8.8|3.1|3.1|Sandwich pain de mie complet, poulet crudités, préemballé
25599|p|g|246|10.1|3.6|2.7|Sandwich pain de mie complet, jambon, préemballé
25632|p|g|232|9.3|2.3|1.8|Sandwich baguette, thon crudités mayonnaise, vente à emporter
25633|p|g|254|10.4|2.1|1.4|Sandwich baguette, jambon beurre, vente à emporter
25634|p|g|263|12|2.4|1.2|Sandwich baguette, jambon emmental, vente à emporter
25638|p|g|223|10.3|2.8|1.3|Sandwich baguette, poulet crudités mayonnaise, vente à emporter
25639|p|g|293|10.4|1.9|1.2|Sandwich baguette, saucisson beurre, vente à emporter
25640|p|g|303|11.4|1.3|1.4|Sandwich baguette, camembert beurre, vente à emporter
25641|p|g|336|11.9|2.7|3.5|Sandwich pain de mie complet, saucisson ou rosette, préemballé
25643|p|g|230|12.4|3.3|2|Burger au poulet, préemballé
25644|p|g|265|13.6|4.5|1.5|Cheeseburger, préemballé
25645|p|g|257|9.3|3.2|2.6|Sandwich pain de mie complet, bacon crudités, préemballé
25646|p|g|246|9.3|3.2|3.7|Wrap végétarien fromage crudités
25647|p|g|222|9.6|2.2|2.9|Wrap poulet crudités
25648|p|g|234|8.6|2.2|3.1|Wrap jambon crudités
25650|p|g|196|9.8|2.7|2.6|Sandwich pain de mie complet, thon oeuf crudités, préemballé
25651|p|g|206|8.6|2.9|2.7|Sandwich pain de mie complet, saumon fumé, préemballé
25652|p|g|213|9|2.9|3.2|Sandwich pain de mie complet, jambon oeuf crudités, préemballé
25653|p|g|227|9.8|3.3|3.4|Sandwich pain de mie complet, jambon fromage crudités, préemballé
25654|p|g|197|8.5|3.4|2.7|Sandwich pain de mie complet, jambon crudités, préemballé
25655|p|g|236|9.2|4.6|2.2|Sandwich pain viennois, jambon oeuf crudités, préemballé
25656|p|g|229|9.7|3.9|2.5|Sandwich pain viennois, thon oeuf crudités, préemballé
25657|p|g|218|9.9|3.9|2.3|Sandwich pain viennois, poulet oeuf crudités, préemballé
25658|p|g|234|10.1|4.2|2.2|Sandwich pain viennois, poulet crudités, préemballé
25659|p|g|218|9.8|5.1|1.9|Sandwich pain polaire, poulet crudités, préemballé
25660|p|g|238|10.7|4.7|2.2|Sandwich pain polaire, saumon, préemballé
25661|p|g|266|10.5|5.3|2.3|Sandwich pain polaire, jambon fromage, préemballé
25662|p|g|229|11.2|3.1|3.4|Sandwich pain de mie complet, poulet, préemballé
25663|p|g|216|9|2.8|2.2|Sandwich baguette, poulet crudités, préemballé
7814|p|g|321|11.6|2.7|2.3|Cake salé (garniture : fromage, légumes, viande, poisson, volaille, etc.), préemballé
25108|p|g|230|9.3|2.5|1.8|Samossa ou samoussa ou brick garni, préemballé, cuit
25151|p|g|260|6.5|4.3|2.9|Feuilleté ou friand au poisson et/ou fruits de mer, préemballé, à cuire
25169|p|g|149|5.9|3.9|0.2|Spécialité chinoise type bouchée à la vapeur, préemballée, cuite
25396|p|g|278|8.5|3.6|1.9|Feuilleté ou friand jambon fromage, préemballé
25398|p|g|283|6.1|2.9|1.2|Feuilleté ou friand au fromage, préemballé, à cuire
25399|p|g|321|6.7|1.1|1.7|Feuilleté ou friand aux escargots, préemballé
25401|p|g|302|8.2|3.9|1.3|Feuilleté ou friand au fromage, préemballé, cuit
25402|p|g|354|9.6|1.2|1.6|Feuilleté ou friand à la viande, préemballé
25412|p|g|296|6.1|2.6|1.6|Bouchée à la reine, à la viande/volaille/quenelle
25418|p|g|264|7.9|2.6|1|Croissant au jambon fromage, fait maison
25419|p|g|103|4.6|3.6|1.2|Rouleau de printemps
25438|p|g|187|12.2|0.7|0.6|Samoussa ou samossa ou brick garni, fait maison, cuit
25503|p|g|208|6.7|2.4|1.1|Bouchée à la reine, au poisson et fruits de mer, faite maison
25508|p|g|338|8.8|2.9|1.4|Feuilleté ou friand jambon fromage, fait maison
25551|p|g|238|18.7|0.9|0.4|Beignet de viande, volaille ou poisson, fait maison, cuit
25557|p|g|255|10.4|1.6|0.5|Brick à l’oeuf, fait maison, cuit
25558|p|g|342|10.4|3.2|6.8|Samossa ou samoussa ou brick au boeuf, fait maison, cuit
25559|p|g|215|3.2|1.5|1.7|Brick à la pomme de terre, fait maison, cuit
25578|p|g|311|8.4|2.9|1.6|Feuilleté ou friand salé (aliment moyen)
25580|p|g|252|6.4|2.5|1.4|Bouchée à la reine, garnie (aliment moyen)
25582|p|g|197|8.1|1.9|3.3|Nem ou pâté impérial, au poulet, préemballé, cuit
25583|p|g|237|6.9|1.9|2.4|Nem ou pâté impérial, au porc, préemballé, cuit
25584|p|g|213|7.4|2.4|2.7|Nem ou pâté impérial, aux crevettes et/ou au crabe, préemballé, cuit
25674|p|g|216|7.5|2.1|2.8|Nem ou pâté impérial, préemballé, cuit (aliment moyen)
26266|p|g|258|8.9|2.8|2|Croissant au jambon fromage, préemballé
13004|l|g|203|1.6|0.4|3.6|Avocat, chair sans peau, sans noyau, cru
13128|l|g|19.1|0.8|1.7|1.7|Chayote ou christophine ou chouchou, crue
15029|l|g|29.2|4|0.2|1.9|Graine germée de luzerne, crue
20004|l|g|12.8|1|1.2|1.8|Bette ou blette, côte (sans feuille), crue
20009|l|g|30.2|0.8|4.8|2.9|Carotte, crue
20010|l|g|24.3|2.4|1.7|1.6|Champignon, tout type, cru
20012|l|g|26|1.7|0.7|4|Salade ou chicorée frisée, crue
20014|l|g|26.4|1.1|3.9|2.8|Chou rouge, cru
20016|l|g|24.9|1.8|1.7|2.2|Chou-fleur, cru
20019|l|g|16.8|0.7|1.7|0.5|Concombre, chair et peau, cru
20020|l|g|16.7|1.2|1.7|1|Courgette, chair et peau, crue
20022|l|g|15.5|2.3|0.2|0.5|Cresson de fontaine, cru
20023|l|g|15.4|0.6|1.3|2.2|Céleri branche, cru
20026|l|g|16.6|1.2|2.4|1.1|Endive, crue
20028|l|g|18.2|1|2.2|2.6|Fenouil, cru
20031|l|g|14.7|1.4|0.7|1.1|Laitue, crue
20034|l|g|39|1.1|4.8|1.7|Oignon, cru
20038|l|g|48.5|2.7|0.7|3.5|Pissenlit, cru
20039|l|g|30.4|1.5|3.9|1.8|Poireau, cru
20041|l|g|22.6|0.8|1.5|1.5|Poivron, vert, jaune ou rouge, cru
20044|l|g|20.1|1.1|1.9|0.5|Potiron, cru
20045|l|g|11|0.9|1.1|1.4|Radis rouge, cru
20052|l|g|45.4|3.3|1|5.4|Artichaut, cru
20053|l|g|22.9|1|2.7|3|Aubergine, crue
20054|l|g|13.7|0.7|1.5|1.6|Cardon, cru
20055|l|g|26.3|1.4|1.6|4.5|Céleri-rave, cru
20056|l|g|21|2.1|1.6|1|Champignon de Paris ou champignon de couche, cru
20057|l|g|31.9|2.9|1.7|2.6|Brocoli, cru
20058|l|g|43.9|3.4|2.2|3.8|Chou de Bruxelles, cru
20059|l|g|33.3|2.7|0.5|2.6|Épinard, cru
20061|l|g|31.9|1.8|3.3|2.7|Haricot vert, cru
20064|l|g|25.6|0.9|3.7|1.8|Navet, pelé, cru
20065|l|g|25.1|1.7|2.4|3.6|Chou-rave, cru
20069|l|g|24.4|1.4|2.7|2.5|Chou vert, cru
20070|l|g|33.1|1.8|2.2|2.6|Haricot vert, surgelé, cru
20072|l|g|81.2|5.4|5.7|5.1|Petits pois, crus
20082|l|g|25.1|2|2.2|2.3|Chou-fleur, surgelé, cru
20083|l|g|28|3.3|0.8|3|Epinard, haché ou purée ou en branches, surgelé, cru
20084|l|g|77.9|5.9|3.8|6.5|Petits pois, surgelés, crus
20085|l|g|22.5|0.8|3|3.2|Poivron vert, cru
20087|l|g|33.6|1.1|4.8|3.2|Poivron rouge, cru
20089|l|g|28.2|0.9|4.3|1.2|Radis noir, cru
20090|l|g|20.5|1.4|0.7|2.3|Scarole, crue
20091|l|g|40.2|1.6|6.3|2.8|Betterave rouge, crue
20097|l|g|61.7|1.8|3.3|2.6|Échalote, crue
20099|l|g|15|2|0|2.3|Mâche, crue
20101|l|g|65.1|2.3|2.2|4.7|Légumes, mélange surgelé, crus
20103|l|g|24.7|1.5|1.2|3.8|Champignon, chanterelle ou girolle, crue
20105|l|g|23.5|3.1|0.1|2.8|Champignon, morille, crue
20108|l|g|97.4|3.4|2.7|2.6|Maïs doux, en épis, surgelé, cru
20111|l|g|23.4|1.9|1.5|1.8|Oseille, crue
20114|l|g|26.8|3.3|1.1|2.3|Champignon, pleurote, crue
20116|l|g|35.2|1.4|4.2|3.5|Chou blanc, cru
20119|l|g|24.8|1.2|4|1.1|Tomate verte, crue
20123|l|g|14.9|1.2|1.1|2.1|Batavia, crue
20128|l|g|23.5|0.6||1|Courge musquée, chair sans peau, crue
20132|l|g|22.1|0.9|1.7|1.7|Potimarron, chair sans peau, cru
20134|l|g|56.1|1.4||2.6|Courge hokkaïdo, chair sans peau, crue
20136|l|g|30.8|0.8||1.4|Courge melonnette, chair sans peau, crue
20138|l|g|30.5|1|2.2|2|Courge butternut (doubeurre), chair sans peau, crue
20139|l|g|14.4|0.9|1.6|1.5|Courge, crue
20145|l|g|32.3|0.6|2.8|1.5|Courge spaghetti, chair sans peau, crue
20151|l|g|37.4|1.9|4|1.5|Piment, cru
20160|l|g|28.8|3.2|1.3|2.1|Champignon, cèpe, cru
20162|l|g|18.9|1.4|1.6|3|Chicorée rouge, crue
20163|l|g|16.1|1.9|0.5|1|Chicorée verte, crue
20166|l|g|29.7|1|2.8|0.5|Citrouille, chair sans peau, crue
20167|l|g|16.4|1.2|0.8|0.7|Chou chinois pé-tsaï, cru
20168|l|g|29.4|0.9|4.3|1.2|Poivron jaune, cru
20171|l|g|17.2|1.2|1.2|2.1|Laitue romaine, crue
20172|l|g|31.8|1.3|4.8|1.2|Tomate cerise, crue
20173|l|g|43|2.8|4|2.6|Pois mange-tout ou pois gourmand, cru
20181|l|g|67.9|1.2|4.8|4.9|Panais, cru
20183|l|g|28.3|2.8|3.4|1.7|Graine germée de haricot mungo ou pousse de "soja", crue
20192|l|g|17.4|0.5|3|0.9|Tomate côtelée ou coeur de boeuf, crue
20195|l|g|37.6|1.8||3.4|Haricot beurre, cru
20197|l|g|83|3.1||3.3|Salsifis noir, ou scorsonère d’Espagne, cru
20198|l|g|29.1|2.6|2.6|2.2|Bambou, pousse, crue
20199|l|g|23.8|2.6|1.2|1.1|Cresson alénois, cru
20200|l|g|17.3|0.9|1.2|1.1|Laitue iceberg, crue
20201|l|g|33.2|1.1|4.5|2.3|Rutabaga, cru
20203|l|g|33.1|1.8|2.5|2.8|Haricot beurre, surgelé, cru
20204|l|g|26.4|2.8|1.2|2.8|Brocoli, surgelé, cru
20206|l|g|45.2|3.8|2.4|3.8|Chou de Bruxelles, surgelé, cru
20208|l|g|33.6|0.8|4.7|3.3|Carotte, surgelée, crue
20210|l|g|11.1|0.6|1.8|0.8|Concombre, chair sans peau, cru
20214|l|g|53|3.4|3.4|3.4|Petits pois et carottes, surgelés, crus
20217|l|g|27.9|2.6|2|1.6|Roquette, crue
20218|l|g|49.5|4.3|2.3|3.6|Chou frisé, cru
20228|l|g|16.1|1.9|0.2|2|Champignon de Paris ou champignon de couche, surgelé, cru
20230|l|g|16.5|1.1|1.1|1.5|Courgette, chair et peau, surgelée, crue
20231|l|g|51.8|7.4|0.5|0|Crosne, surgelé, cru
20232|l|g|54.5|1.9|1.9|7.5|Artichaut, fond, surgelé, cru
20233|l|g|105|3.3|3.8|2.8|Maïs doux, surgelé, cru
20234|l|g|20.4|1|1.9|1.8|Navet, surgelé, cru
20235|l|g|30.3|0.9|3.8|2.6|Oignon, surgelé, cru
20236|l|g|26.6|1.5|3|2.5|Poireau, surgelé, cru
20237|l|g|41.1|2.3|2.5|5.8|Salsifis, surgelé, cru
20238|l|g|35|1.3|5.2|2.5|Oignon rouge, cru
20239|l|g|35.9|1.2|0.2|2.6|Oignon jaune, cru
20263|l|g|33.9|1.3|3.2|2.7|Légumes pour potages, surgelés, crus
20265|l|g|27.9|1.2|3.1|2.3|Julienne ou brunoise de légumes, surgelée, crue
20266|l|g|21|1|2.9|1.7|Légumes pour ratatouille, surgelés
20267|l|g|51.3|2.4|2.6|3.6|Printanière ou jardinière de légumes, surgelée, crue (petits pois, pommes de terre, haricots verts, carottes, oignon)
20269|l|g|32.4|1.9|1.3|3|Haricot plat, cru
20270|l|g|17|2.1|0|2.4|Épinard, jeunes pousses pour salades, cru
20272|l|g|22|2|0|2|Mesclun ou salade, mélange de jeunes pousses
20276|l|g|17.5|0.5|3|1|Tomate ronde, crue
20279|l|g|24.7|2.5|1.5|2.1|Asperge, verte, crue
20280|l|g|29.7|3|2.2|3.2|Chou romanesco ou brocoli à pomme, cru
20282|l|g|21|2.2|1.6|2.1|Asperge, blanche ou violette, pelée, crue
20283|l|g|13.1|1|0|1.8|Salicorne (Salicornia sp.), crue
20288|l|g|16.6|1.1|1.8|0.8|Salade sucrine, crue
20295|l|g|10.7|1.1|0.6|1.8|Salade feuille de chêne, crue
20340|l|g|14.6|1.5|1.2|1|Chou chinois pak choï ou pak choy (feuilles vertes ressemblant à des blettes), cru
20346|l|g|34.6|2.9|0.3|4.1|Chou kale, cru
20385|l|g|19.2|0.6|3.2|1|Tomate sans précision, crue (aliment moyen)
20496|l|g|44.3|1.9|3|2.5|Légumes pour couscous, surgelés, crus
20521|l|g|123|9||3.1|Graine germée de lentille, fraîche, crue
20584|l|g|19.8|0.5|3.2|1.5|Tomate grappe, crue
25604|l|g|13.5|1|0.8|1.3|Salade verte, crue, sans assaisonnement
25616|l|g|27.7|0.9|2.5|1.6|Crudité, sans assaisonnement (aliment moyen)
53100|l|g|132|1.3||2.3|Banane plantain, crue
58100|l|g|31|1.9|1.5|3.2|Gombo, fruit, cru
13177|l|g|21.6|0.6||2.8|Chayote ou christophine ou chouchou, bouillie/cuite à l’eau
19999|l|g|33|1.1|5.1|2|Poivron, vert, jaune ou rouge, cuit (aliment moyen)
20000|l|g|33.2|2.5|1|8.3|Artichaut, cuit
20002|l|g|27.1|0.8|3.2|2.5|Aubergine, cuite
20003|l|g|41.5|1.4|6.7|2.5|Betterave rouge, cuite
20005|l|g|11.2|0.7|0.8|2.5|Bette ou blette, côte (sans feuille), cuite
20007|l|g|21.8|0.7|2.5|1.9|Carotte, appertisée, égouttée
20011|l|g|24.9|1.9|2.2|2.4|Champignon, tout type, appertisé, égoutté
20015|l|g|24.1|1|2.8|2.4|Chou vert, cuit
20017|l|g|20.9|1.6|0|2|Chou-fleur, bouilli/cuit à l’eau
20018|l|g|41.5|2.5|1.5|2.2|Coeur de palmier, appertisé, égoutté
20021|l|g|15.5|0.9|0|1.5|Courgette, chair et peau, cuite
20025|l|g|36.5|1.3|2.8|2.6|Céleri-rave, cuit
20027|l|g|19.6|3.2|0|2.7|Épinard, cuit
20029|l|g|22.4|1.6|2.1|1.8|Graine germée de haricot mungo ou pousse de "soja", appertisée, égouttée
20030|l|g|29.4|2|0|4|Haricot vert, cuit
20033|l|g|25|0.9|2.9|2.2|Navet, cuit
20035|l|g|34.6|1.3|4|1.4|Oignon, cuit
20036|l|g|92.5|4.9|3.6|5.8|Petits pois, appertisés, égouttés
20037|l|g|61.4|5.8|1.7|5.8|Petits pois, cuits
20046|l|g|67.7|2.7|2.9|3.1|Salsifis, cuit
20048|l|g|16.4|0.9|1.6|1.3|Tomate, pelée, appertisée, égouttée
20049|l|g|106|3.4|4.5|2.4|Maïs doux, en épis, cuit
20051|l|g|40.4|2.3|1.7|3.2|Macédoine de légumes, appertisée, égouttée
20060|l|g|24.5|2.8|0.4|2.4|Épinard, appertisé, égoutté
20062|l|g|23.2|1.3|0.8|3.4|Haricot vert, appertisé, égoutté
20063|l|g|23.2|1.2|0.9|1.8|Haricot beurre, appertisé, égoutté
20066|l|g|105|2.7|2.4|3.1|Maïs doux, appertisé, égoutté
20067|l|g|39.8|1.5|1.5|3|Artichaut, appertisé, égoutté
20068|l|g|99.2|4.4|13.3|4.2|Tomate, concentré, appertisé
20071|l|g|33.7|1.5|1.2|3|Haricot vert, surgelé, cuit
20074|l|g|46.4|2.6|1.9|10.9|Artichaut, cuit à la vapeur sous pression
20076|l|g|20.3|1.6|1|1.6|Asperge, appertisée, égouttée
20077|l|g|37.8|2.5|2.5|3.3|Chou de Bruxelles, appertisé, égoutté
20078|l|g|13.1|0.6|0.8|2|Céleri branche, appertisé, égoutté
20079|l|g|18.3|2|0|2.5|Champignon de Paris ou champignon de couche, appertisé, égoutté
20081|l|g|29.2|1.3|1|2.5|Salsifis, appertisé, égoutté
20086|l|g|17.3|0.9|2.4|1.2|Poivron vert, cuit
20088|l|g|37.9|1.2|6|2.2|Poivron rouge, cuit
20093|l|g|53.8|2.5|3.3|3.1|Petits pois et carottes, appertisés, égouttés
20094|l|g|28|1.8|2.8|1.1|Chou-rave, bouilli/cuit à l’eau
20095|l|g|25.3|1.5|3.3|2.6|Chou rouge, bouilli/cuit à l’eau
20096|l|g|26.1|0.8|3.1|2|Potiron, cuit
20102|l|g|28.7|2.2|2.3|2.2|Champignon de Paris ou champignon de couche, bouilli/cuit à l’eau
20118|l|g|11.7|1.1|0.5|2|Fenouil, bouilli/cuit à l’eau
20124|l|g|65.8|5.2|4.7|5.5|Petits pois, surgelés, cuits
20125|l|g|38.4|4.4|0|0.9|Champignon de Paris ou champignon de couche, sauté/poêlé, sans matière grasse
20135|l|g|58.4|1.1||3.6|Fondue de poireau, préemballée
20137|l|g|21.8|0.8|2.5|1.9|Tomate, pelée, appertisée, au jus, non égouttée
20141|l|g|28.2|0.7|4.5|2.4|Courge butternut (doubeurre), chair sans peau, bouillie/cuite à l’eau
20143|l|g|28|0.7|2.5|1.4|Courge spaghetti, chair sans peau, cuite
20155|l|g|24.2|1.8|1.2|3.2|Artichaut, coeur, appertisé, égoutté
20156|l|g|23.4|1.2|0.8|2.6|Artichaut, fond, appertisé, égoutté
20158|l|g|13.5|1.3|0.2|1.4|Tétragone cornue, cuite
20165|l|g|26|0.9|4|1.8|Rutabaga, cuit
20169|l|g|22.6|1.2|3.2|1.8|Tomate, chair, appertisée
20170|l|g|47.6|1.5|3.3|1.6|Tomate, purée, appertisée
20188|l|g|19.3|1.6|1.9|1.2|Bambou, pousses, appertisées, égouttées
20212|l|g|60.9|1.6|3.8|2.1|Champignon, lentin comestible ou shiitaké, cuit
20216|l|g|30.9|2.2|2.3|2.8|Pois mange-tout ou pois gourmand, bouilli/cuit à l’eau
20219|l|g|29.7|1.9|1.2|2|Chou frisé, cuit
20221|l|g|18.9|1.1|2.7|1.6|Chou chinois pé-tsaï, sauté/poêlé
20241|l|g|22|0.8||1.7|Cardon, cuit
20242|l|g|17.4|0.9|2.5|0.7|Tomate, chair et peau, bouillie/cuite à l’eau
20243|l|g|47.3|3.5|4.8|3.1|Pois mange-tout ou pois gourmands, cuits
20255|l|g|69.3|2.1|6.3|3.4|Échalote, cuite
20257|l|g|56.3|1.7|1.5|3.3|Haricots verts, purée
20258|l|g|61.2|1.9|2.4|3.3|Légumes (3-4 sortes en mélange), purée
20259|l|g|29|2.5|1.6|2.4|Brocoli, purée
20260|l|g|45.5|2|5.5|2.6|Tomate, coulis, appertisé (purée de tomates mi-réduite à 11%)
20261|l|g|30.1|0.9|4.8|3.1|Carotte, purée
20264|l|g|57.3|2.8|2.3|1.5|Courgette, purée
20268|l|g|99.5|3.8|19.3|1.5|Tomate, double concentré, appertisé
20271|l|g|62.4|4|3.5|6|Macédoine de légumes, précuite, à finir de cuire, surgelée
20275|l|g|26.3|1|3.2|1.4|Poivron rouge, appertisé, égoutté
20277|l|g|17.3|1.4|1.2|1.3|Asperge blanche, bouillie/cuite à l’eau
20278|l|g|26.2|1.4|2.1|4|Céleri-rave, purée
20284|l|g|86|4.8|3|4.8|Petits pois, purée
20289|l|g|24|1|3.1|1.9|Tomate, chair et peau, rôtie/cuite au four
20290|l|g|34.5|3|1.6|4.3|Chou romanesco ou brocoli à pomme, cuit
20291|l|g|44.2|1.3|4.5|3.3|Potimarron, chair sans peau, cuit à l’étouffée
20292|l|g|28.9|1.1|4|1.8|Courge butternut (doubeurre), chair sans peau, cuite
20298|l|g|43.7|1.4|4.4|3|Carotte, purée cuisinée à la crème, préemballée
20299|l|g|25.3|2.7|1.3|2.2|Asperge verte, bouillie/cuite à l’eau
20300|l|g|31.1|1.3|3.4|1.9|Aubergine, chair et peau, rôtie/cuite au four
20301|l|g|15.6|0.9|1|2.5|Bette ou blette, côte et feuille, bouillie/cuite à l’eau
20302|l|g|22.2|2.5|0.8|2.6|Brocoli, bouilli/cuit à l’eau, croquant
20303|l|g|21.8|2.2|0.6|3|Brocoli, bouilli/cuit à l’eau, fondant
20304|l|g|38|4.1|1.5|2.2|Brocoli, cuit à la vapeur
20305|l|g|33.1|0.8|5.9|3.2|Carotte, bouillie/cuite à l’eau, croquante
20306|l|g|29.6|0.2|5.1|3.3|Carotte, bouillie/cuite à l’eau, fondante
20307|l|g|40.3|0.6|6.9|3.7|Carotte, cuite à la vapeur
20308|l|g|20.8|1|2.8|2.7|Chou blanc, bouilli/cuit à l’eau
20309|l|g|44.4|3.2|4.1|4.8|Chou de Bruxelles, bouilli/cuit à l’eau
20310|l|g|33.9|1.2|4.5|3|Chou rouge, cuit à l’étouffée
20311|l|g|19|1.6|1.4|3.3|Chou vert, bouilli/cuit à l’eau
20312|l|g|30.5|2.6|2.4|1.8|Chou-fleur, cuit à la vapeur
20313|l|g|20.3|1.5|2.7|1.7|Courgette, chair et peau, rôtie/cuite au four
20314|l|g|14.7|0.8|1.7|1.5|Céleri branche, cuit à l’étouffée
20315|l|g|26.2|0.9|1.2|2.6|Céleri rave, bouilli/cuit à l’eau
20316|l|g|22|1.1|3.2|0|Endive, rôtie/cuite au four
20317|l|g|11.8|0.2|1.3|1.8|Fenouil, cuit à l’étouffée
20318|l|g|35|2.2|2.2|2.7|Haricot beurre, bouilli/cuit à l’eau
20320|l|g|27|1.8|2.5|3.2|Haricot vert, bouilli/cuit à l’eau
20321|l|g|18.4|0.8|2.8|2.1|Navet, bouilli/cuit à l’eau
20322|l|g|39.2|1.6|5|2.8|Oignon blanc ou jaune, sauté/poêlé sans matière grasse
20323|l|g|28|1.1|2.8|3.1|Oignon nouveau ou oignon frais ou cébette, sauté/poêlé sans matière grasse
20324|l|g|41.5|1.7|6.7|2.1|Oignon rouge, sauté/poêlé
20325|l|g|91.2|1.9|6.2|5.6|Panais, cuit à l’étouffée
20326|l|g|80.7|6.4|1.6|4.8|Petits pois, bouillis/cuits à l’eau
20327|l|g|24.7|2.6|1.8|3.4|Poireau, bouilli/cuit à l’eau
20328|l|g|34.5|1|4.9|2.2|Poivron jaune, sauté/poêlé
20329|l|g|33|0.9|6.1|2|Poivron rouge, sauté/poêlé
20330|l|g|27.3|1.2|3.1|3|Poivron vert, sauté/poêlé
20331|l|g|38.6|1.1|3.5|1.8|Potimarron, chair sans peau, bouilli/cuit à l’eau
20332|l|g|28.2|0.2|4.8|2|Potiron, rôti/cuit au four
20333|l|g|56.9|2.6|2.3|4.5|Salsifis, bouilli/cuit à l’eau
20335|l|g|67.3|2|3.8|2.9|Échalote, sautée/poêlée sans matière grasse
20336|l|g|26.8|3.4|0|3.5|Épinard, bouilli/cuit à l’eau
20339|l|g|12.8|1.6|0.8|1|Chou chinois pak choï ou pak choy (feuilles vertes ressemblant à des blettes), cuit
20349|l|g|20.7|2|1.2|1.7|Asperge, bouillie/cuite à l’eau (aliment moyen)
20350|l|g|21.8|2.2|0.6|3|Brocoli, bouilli/cuit à l’eau (aliment moyen)
20351|l|g|30|3.2|1.1|2.6|Brocoli, cuit (aliment moyen)
20352|l|g|29.6|0.2|5.1|3.3|Carotte, bouillie/cuite à l’eau (aliment moyen)
20353|l|g|33|0.4|5.7|3.4|Carotte, cuite (aliment moyen)
20354|l|g|13.1|0.6|0.8|2|Céleri branche, cuit (aliment moyen)
20355|l|g|31.8|1.3|4.2|2.9|Chou rouge, cuit (aliment moyen)
20356|l|g|11.8|0.4|1.2|1.8|Fenouil, cuit (aliment moyen)
20357|l|g|38.6|1.1|3.5|1.8|Potimarron, chair sans peau, cuit (aliment moyen)
20358|l|g|19.8|1|2.7|1.1|Tomate, chair et peau, cuite (aliment moyen)
20497|l|g|29.6|1.6|2.1|2.3|Légumes pour couscous, cuits
20499|l|g|28.7|1.7|2|2.6|Légume cuit (aliment moyen)
20590|l|g|49|2.1|0.2|1.9|Crosne, cuit
58103|l|g|22.4|1.9|2|2.5|Gombo, fruit, cuit
20092|l|g|317|8.1|38.8|23.6|Carotte, déshydratée
20180|l|g|355|8.9|37.4|9.2|Oignon, séché
20211|l|g|316|9.6|2.2|11.5|Champignon, lentin comestible ou shiitaké, séché
20823|l|g|88.9|1.6||3.9|Igname cousse-couche, pulpe, cuit à la vapeur, prélevé à la Martinique
20824|l|g|127|2||2.7|Igname jaune, pulpe, cuit à la vapeur, prélevé à la Martinique
20825|l|g|93.3|2.2||3.9|Igname saint martin, pulpe, cuit à la vapeur, prélevé à la Martinique
20832|l|g|126|1.5||9.2|Patate douce, pulpe, cuite à la vapeur, prélevée à la Martinique
20296|l|g|16.4|1.7|0.4|1.3|Brèdes chou de Chine ou bok choy ou pak choï, tiges et feuilles, cuites à la vapeur, prélevées à La Réunion (Brassica rapa subsp. Chinensis)
20297|l|g|20.9|0.6|2.8|1.4|Chayote ou christophine ou chouchou, chair sans peau, sans noyau, cuite à la vapeur, prélevée à La Réunion (Sechium edule)
4000|l|g|354|0.2|3.4|0.9|Tapioca ou perles du Japon, cru
4002|l|g|91.9|2|1.7|1.5|Pomme de terre, sans peau, rôtie/cuite au four
4003|l|g|81|1.8|0.9|1.8|Pomme de terre, bouillie/cuite à l’eau
4004|l|g|532|6|1.5|4.7|Chips de pommes de terre nature ou aromatisées
4007|l|g|71.6|1.4|1|1.6|Pomme de terre nouvelle ou primeur, bouillie/cuite à l’eau
4008|l|g|80|2|0.8|2.2|Pomme de terre, sans peau, crue
4011|l|g|57.2|1.6|0.7|2.1|Pomme de terre, appertisée, égouttée
4013|l|g|179|2.4|0.6|2.4|Pomme de terre noisette, surgelée, à cuire
4014|l|g|76|1.8|0.5|2|Pomme de terre vapeur, sous vide
4015|l|g|137|2.5|2.2|2.6|Pomme de terre poêlée, avec matière grasse
4016|l|g|376|10|6|8|Flocons de pomme de terre, au lait ou à la crème, déshydratés
4017|l|g|107|1.9|1.7|1.5|Purée de pomme de terre, à base de flocons, reconstituée avec lait entier et matière grasse
4018|l|g|94.8|1.9|1.5|1.5|Purée de pomme de terre, avec lait et beurre, sans sel ajouté
4019|l|g|68.5|2.6|1.8|1.8|Purée de pomme de terre, à base de flocons, reconstituée avec lait demi-écrémé et eau, non salée
4020|l|g|242|4.2|3.2|2.3|Pomme de terre dauphine, surgelée, à cuire
4021|l|g|302|4.5|3.5|2|Pomme de terre dauphine, surgelée, cuite
4022|l|g|346|8|2.4|8.1|Flocons de pomme de terre, nature, déshydratés
4023|l|g|76.4|1.9|0.2|1.4|Pomme de terre nouvelle ou primeur, crue
4025|l|g|175|3.2|0|3.4|Potatoes ou wedges ou quartiers de pommes de terre épicés, surgelées, cuites
4026|l|g|91.4|2.5|1.2|2.2|Pomme de terre, rôtie/cuite au four
4027|l|g|156|2.8|0|4|Pomme de terre sautée/poêlée/rissolée, préfrite, surgelée, cuite
4028|l|g|72.6|1.8|0|1.9|Pomme de terre de conservation, sans peau, bouillie/cuite à l’eau
4029|l|g|71.1|1.8||2.1|Pomme de terre nouvelle ou primeur, bouillie/cuite à l’eau, sans peau
4030|l|g|213|3.8|0.2|4.2|Frites de pommes de terre, surgelées, rôties/cuites au four
4032|l|g|258|3.3|0.6|3.9|Frites de pommes de terre, surgelées, cuites en friteuse
4034|l|g|218|3.4|0|4.8|Pomme de terre duchesse, surgelée, cuite
4035|l|g|191|2.8|0.2|3.4|Pomme de terre noisette, surgelée, cuite
4036|l|g|200|2.4|1.5|2.3|Pomme de terre sautée/poêlée/rissolée à la graisse de canard
4037|l|g|551|5.6|1|4.7|Chips de pommes de terre nature ou aromatisées, à l’ancienne
4038|l|g|481|6.6|1.4|4.8|Chips de pommes de terre nature ou aromatisées, allégées en matière grasse (et assimilés )
4039|l|g|182|2.4|0.2|3.3|Rostis ou galette de pomme de terre
4040|l|g|117|2|1.3|1.8|Purée de pomme de terre, avec lait et beurre, salée
4042|l|g|157|2.4|0.4|2.5|Pomme de terre duchesse, surgelée, à cuire
4043|l|g|137|2.4|0.6|2.5|Pomme de terre sautée/poêlée/rissolée, préfrite, surgelée, à cuire
4044|l|g|142|2.4|0.4|2.8|Frites de pommes de terre, surgelées, préfrites, pour cuisson au four
4045|l|g|223|3.3|0.4|4.4|Frites de pommes de terre, surgelées, préfrites, pour cuisson micro-onde
4046|l|g|244|3.1|0.5|3.4|Frites de pommes de terre, surgelées, préfrites, pour cuisson en friteuse
4047|l|g|96.8|2.1|1.5|1.6|Purée de pomme de terre (aliment moyen)
4048|l|g|94.9|2|0.8|2.1|Pomme de terre, cuite (aliment moyen)
4049|l|g|164|2.5|0.6|2.4|Croquette de pomme de terre, surgelée, à cuire
4050|l|g|503|6.2|0.8|5|Chips de pommes de terre nature ou aromatisées, sans sel ajouté
4051|l|g|203|2.3|1.2|2.8|Poêlée de pommes de terre à la sarladaise (graisse de canard, ail et persil), surgelée, à cuire
4052|l|g|141|2.5|0.5|2.6|Potatoes ou wedges ou quartiers de pommes de terre épicés, surgelées, à cuire
4053|l|g|133|2.4|2.2|2.2|Pomme de terre grenaille, préfrite, surgelée, à cuire
4101|l|g|81.2|1.6|4.2|3|Patate douce, crue
4102|l|g|79.1|1.7|6.1|2.9|Patate douce, cuite
4103|l|g|79.8|1.1|7.5|4.5|Patate douce, purée, cuisinée à la crème
20050|l|g|69.3|1.8|1.7|2.2|Topinambour, cuit
20196|l|g|74.7|2|9.6|1.6|Topinambour, cru
53101|l|g|125|0.8|14|2.3|Banane plantain, cuite
53200|l|g|105|1.5|0.4|4.1|Taro, tubercule, cru
53201|l|g|131|0.5|0.5|5.1|Taro, tubercule, cuit
53502|l|g|111|1.5|0.5|4.1|Igname, pelée, crue
53503|l|g|109|1.5|0.5|3.9|Igname, épluchée, bouillie/cuite à l’eau
53672|l|g|111|1.2||4.1|Igname, crue
54031|l|g|157|1.4|1.7|1.8|Manioc, racine crue
54034|l|g|135|0.7||0.4|Manioc, racine cuite
20293|e|g|130|9.6|1.1|15.8|Haricot coco, bouilli/cuit à l’eau
20360|e|g|125|10.1|0.2|8.4|Lentille, bouillie/cuite à l’eau (aliment moyen)
20500|e|g|83.3|8.1|0.4|3.1|Fève, bouillie/cuite à l’eau
20502|e|g|112|6.8|0.3|13.8|Haricot blanc, bouilli/cuit à l’eau
20503|e|g|116|9.6|0.5|11.6|Haricot rouge, bouilli/cuit à l’eau
20506|e|g|129|8.6|3.9|8|Pois cassé, bouilli/cuit à l’eau
20507|e|g|148|8.3|0.3|8.2|Pois chiche, bouilli/cuit à l’eau
20508|e|g|92.9|6.1|0|6.3|Haricot flageolet, appertisé, égoutté
20510|e|g|90.4|6.8|0.7|4|Lentille, cuisinée, appertisée, égouttée
20511|e|g|85.5|5.9|0.8|7|Haricot blanc, appertisé, égoutté
20513|e|g|112|6.8|0.3|13.8|Haricot flageolet, bouilli/cuit à l’eau
20524|e|g|108|8.3|1|7|Haricot rouge, appertisé, égoutté
20531|e|g|95.7|7.5|2|6.4|Haricot mungo, frais, bouilli/cuit à l’eau
20532|e|g|122|6.7|0.5|5.5|Pois chiche, appertisé, égoutté
20540|e|g|115|8.5|0.7|10.2|Haricot flageolet, vert, bouilli/cuit à l’eau
20542|e|g|71.9|6.4|0|2.9|Fève, pelée, fraîche, surgelée, bouillie/cuite à l’eau
20543|e|g|63.6|5.6|1|5.8|Fève, fraîche, surgelée, bouillie/cuite à l’eau
20587|e|g|125|10.1|0.2|8.4|Lentille verte, bouillie/cuite à l’eau
20588|e|g|122|9.7|0.4|6|Lentille blonde, bouillie/cuite à l’eau
20589|e|g|123|10.6|0.3|8.2|Lentille corail, bouillie/cuite à l’eau
20700|e|g|113|8.2|0.2|9.5|Légume sec, cuit (aliment moyen)
20517|e|g|61.5|6.8|0.4|5.8|Fève à écosser, fraîche, crue
20527|e|g|129|7.2|3|5.1|Pois d’Angole vert, frais, cru
20529|e|g|105|6.8|1.5|4.9|Haricot de Lima ou pois savon ou pois du Cap ou pois souche, cru
20537|e|g|153|9.3|0.4|4.4|Haricot flageolet, frais, surgelé, cru
20541|e|g|99.3|9.6|2.1|5|Fève, pelée, fraîche, surgelée, crue
20359|e|g|327|25.1|1.1|16.3|Lentille, sèche (aliment moyen)
20501|e|g|307|23.4||15.2|Haricot blanc, sec
20515|e|g|347|23.8|2.6|25.5|Pois cassé, sec
20516|e|g|350|20.5|2.3|12.2|Pois chiche, sec
20518|e|g|301|26.1|5.7|25|Fève, sèche
20525|e|g|314|22.5|2.1|15.2|Haricot rouge, sec
20530|e|g|343|25.2||18.3|Haricot mungo, sec
20534|e|g|356|36.2||18.9|Lupin, graine, sec
20535|e|g|328|27.7|1.3|15.4|Lentille corail, sèche
20539|e|g|315|19.1||23.4|Haricot flageolet, vert, sec
20585|e|g|327|25.1|1.1|16.4|Lentille verte, sèche
20586|e|g|339|26.1|1.4|12.1|Lentille blonde, sèche
13000|l|g|44.1|0.8|6.7|1.7|Abricot, dénoyauté, cru
13002|l|g|51.6|0.2|10.5|1.2|Ananas, chair sans peau, cru
13005|l|g|87.6|1.1|15.6|2.7|Banane, chair sans peau, crue
13007|l|g|70.2|1.4|9.7|7.1|Cassis, cru
13008|l|g|53.7|0.8|10|1.6|Ceriser, chair et peau, sans noyau, crue
13009|l|g|24.3|0.2|0.8|0|Citron, chair sans peau, sans pépins, cru
13010|l|g|59|0.4|6.3|1.9|Coing, cru
13012|l|g|67.6|1.2|12.2|4.1|Figue, crue
13014|l|g|35.1|0.6|5.6|3.8|Fraise, crue
13015|l|g|47.9|1.2|5.4|4.3|Framboise, crue
13016|l|g|102|2.1|8.5|6.8|Fruit de la passion ou maracudja, chair sans peau, avec pépins, cru
13018|l|g|81|1.4|13.3|2.3|Grenade, chair sans peau, avec pépins, crue
13019|l|g|67.2|1.6|6.6|4.6|Groseille, crue
13020|l|g|39.4|0.9||4.3|Groseille à maquereau, crue
13021|l|g|60.9|0.9|8.9|2.4|Kiwi, chair sans peau, avec pépins, cru
13023|l|g|77.5|1.1|15.7|2|Litchi, chair sans peau, sans noyau, cru
13024|l|g|45.5|0.8|8.6|1.7|Clémentine ou mandarine, chair sans peau, sans pépins, crue
13025|l|g|71.1|0.6|12.9|1.6|Mangue, chair sans peau, sans noyau, crue
13026|l|g|59.8|1.1|10.6|1.3|Melon cantaloup (par ex.: Charentais), chair sans peau, sans pépins, cru
13027|l|g|74.6|0.6|13.3|2.2|Prune mirabelle, sans noyau, crue
13028|l|g|57.7|0.9|10|2.4|Myrtille, crue
13029|l|g|46|1.1|6.1|5.2|Mûre (de ronce), crue
13034|l|g|42|0.8|7.6|2.7|Orange, chair sans peau, sans pépins, crue
13035|l|g|39.6|0.8|8.1|1.8|Papaye, chair sans peau, crue
13036|l|g|35.4|0.7|7.9|0.5|Pastèque, chair sans peau, sans pépins, crue
13037|l|g|56.6|0.4|9.8|2.9|Poire, chair et peau, crue
13039|l|g|54|0.2|10.6|1.4|Pomme, chair et peau, crue
13040|l|g|33.5|0.8|5.9|1.1|Pomelo (dit Pamplemousse), chair sans peau, sans pépins, cru
13041|l|g|69|0.9|10.4|1.7|Prune Reine-Claude, sans noyau, crue
13043|l|g|37.9|0.9|6.8|1.5|Pêche, chair et peau, sans noyau, crue
13044|l|g|71.6|0.8|15.5|1|Raisin blanc, à gros grain (type Italia ou Dattier), cru
13045|l|g|69.5|0.6|15.3|1.4|Raisin noir, cru
13047|l|g|18.1|0.7|1.1|1.8|Rhubarbe, tige, crue
13054|l|g|28.4|1|3.8|2.8|Carambole, chair et peau, crue
13056|l|g|80|1.6|12.9|3|Anone ou chérimole, chair sans peau, crue
13063|l|g|51.5|0.1|1|5.3|Figue de Barbarie, chair et peau, avec pépins, crue
13066|l|g|66|0.9|13.9|3.4|Kaki, chair et peau, cru
13067|l|g|39.3|1.1|2.1|4.3|Citron vert ou lime, chair sans peau, sans pépins, cru
13083|l|g|68.3|2.5|8.9|5.4|Goyave, chair sans peau, crue
13085|l|g|51.1|0.4|11|1.6|Pomme Canada, chair sans peau, crue
13086|l|g|50.4|0.2|11.3|2.5|Pomme Golden, chair sans peau, crue
13100|l|g|51.6|0.7|9.9|1.4|Prune, sans noyau, crue
13101|l|g|77.8|0.8|16.5|2|Raisin Chasselas, cru
13121|l|g|51|0.2|10.6|2.6|Pomme Granny Smith, chair sans peau, crue
13122|l|g|48.6|0.2|10.1|2.8|Pomme Granny Smith, chair et peau, crue
13134|l|g|79.3|0.6|14.2|1.4|Salade de fruits, crue
13148|l|g|49.5|0.7|8.8|0.6|Nectarine ou brugnon, jaune, chair et peau, sans noyau, crue
13149|l|g|49.5|0.8|8.9|0|Nectarine ou brugnon, blanche, chair et peau, sans noyau, crue
13188|l|g|49.1|0.2|9.4|3.1|Poire Conférence, chair sans peau, crue
13189|l|g|50.2|0.2|9.4|3.1|Poire Williams, chair sans peau, crue
13190|l|g|47.2|0.2|10.8|1.9|Pomme Chantecler, chair sans peau, crue
13191|l|g|51.6|0.2|11.1|1.9|Pomme Gala, chair sans peau, crue
13192|l|g|57.3|0.2|12.3|2.9|Pomme Pink lady, chair sans peau, crue
13193|l|g|44.3|0.7|8.7|2.1|Pêche blanche, chair et peau, sans noyau, crue
13194|l|g|44.3|0.6|7.8|1.1|Pêche blanche, chair sans peau, sans noyau, crue
13195|l|g|44.5|0.7|7.6|1|Pêche jaune, chair sans peau, sans noyau, crue
13395|l|g|71|0.7|15.4|1.1|Raisin cru (aliment moyen)
13396|l|g|51.3|0.3|11.4|2.4|Pomme, chair sans peau, crue (aliment moyen)
13397|l|g|49.7|0.2|9.4|3.1|Poire, chair, crue (aliment moyen)
13398|l|g|44.4|0.7|7.7|1|Pêche, chair sans peau, sans noyau, crue (aliment moyen)
13399|l|g|49.5|0.7|8.8|0.5|Nectarine ou brugnon, chair et peau, sans noyau, crue (aliment moyen)
13564|l|g|48.1|0.4|6.1|1.7|Nèfle du Japon, chair et peau, sans noyau, crue
13583|l|g|46.4|0.8|9.6|1.9|Prune violette, sans noyau, crue
13614|l|g|38.4|0.8||1|Pamplemousse chinois, chair sans peau, sans pépins, cru
13620|l|g|54.1|0.2|11.5|1.4|Pomme Golden, chair et peau, crue
13621|l|g|86.6|0.7|19.6|2.7|Raisin noir Muscat, cru
13742|l|g|22.2|0.5|4.2|0.8|Melon miel ou melon honeydew, chair sans peau, sans pépins, cru
13999|l|g|56.6|0.7|10.4|2|Fruit cru (aliment moyen)
13038|l|g|107|0.2|22.6|1.5|Compote de pomme, préemballée
13129|l|g|63.8|0.2|14.1|1.9|Compote, tout type de fruits, allégée en sucres, préemballée, rayon frais
13151|l|g|64.3|0.2|14.3|1.3|Compote de pomme, allégée en sucres, rayon ambiant
13152|l|g|89.3|0.3|17.4|1.9|Dessert de fruits, tout type de fruits (en taux de sucres : compotes allégées en sucres < desserts de fruits < compotes), préemballé, rayon ambiant
13153|l|g|56.4|0.2|11.3|1.7|Purée de fruits, tout type de fruits, type "compote sans sucres ajoutés", rayon ambiant
13154|l|g|72.7|0.3|15.1|1.7|Spécialité de fruits, tout type de fruits, sucrée (mélange chairs et/ou purées de fruits, mais toujours avec autre ingrédient), préemballée, rayon ambiant
13174|l|g|58.3|0.3|11.5|1.9|Spécialité de fruits, tout type de fruits, sans sucres ajoutés (mélange chairs et/ou purées de fruits, mais toujours avec autre ingrédient), préemballée, rayon ambiant
13175|l|g|52.7|0.2|12.6||Pomme, chair sans peau, rôtie/cuite au four
13176|l|g|54|0.3|11|2.4|Pomme, chair sans peau, bouillie/cuite à l’eau
13185|l|g|80.2|0.3|17.2|1.6|Compote ou assimilé, tout type de fruits, sans précision sur la teneur en sucres (allégée en sucres ou non, sans sucres ajoutés…) ni sur le rayon (aliment moyen)
13187|l|g|56.4|1.1|11.6|1.7|Purée de pommes, type "compote sans sucres ajoutés", rayon ambiant
13199|l|g|65.7|0.2|14.6|1.6|Compote, tout type de fruits autres que pomme seule, allégée en sucres, préemballée, rayon ambiant
13203|l|g|18.8|0.9|1.3|2.3|Rhubarbe, tige, cuite
13204|l|g|106|0.6|24.3|1.6|Compote de pêche, préemballée
13205|l|g|103|0.7|23.3|1.5|Compote d’abricot, préemballée
13206|l|g|111|0.6|24.4|2.4|Compote de rhubarbe, préemballée
13207|l|g|77.3|0.3|17.1|1.8|Dessert de fruits, tout type de fruits (en taux de sucres : compotes allégées en sucres < desserts de fruits < compotes), préemballé, rayon frais
13208|l|g|79.2|0.4|17.1|1.9|Spécialité de fruits divers, sucrée (mélange chairs et/ou purées de fruits, mais toujours avec autre ingrédient), préemballée, rayon frais
13209|l|g|55.6|0.4|11.2|1.8|Spécialité de fruits, tout type de fruits, sans sucres ajoutés (mélange chairs et/ou purées de fruits, mais toujours avec autre ingrédient), préemballée, rayon frais
13210|l|g|58.7|0.4|11.5|2|Purée de fruits, tout type de fruits, type "compote sans sucres ajoutés", préemballée, rayon frais
13211|l|g|101|0.2|23.1|2|Compote, autres fruits, préemballée
13212|l|g|93.5|0.2|20|1.5|Compote de pomme, sans précision sur la teneur en sucres ni sur le rayon (aliment moyen)
13213|l|g|84.4|0.3|17.3|1.9|Dessert de fruits, tout type de fruits (en taux de sucres : compotes allégées en sucres < desserts de fruits < compotes), préemballé, sans précision sur le rayon (aliment moyen)
13214|l|g|56.4|0.2|11.3|1.7|Purée de fruits, tout type de fruits, type "compote sans sucres ajoutés", sans précision sur le rayon (aliment moyen)
13215|l|g|72.7|0.3|15.1|1.7|Spécialité de fruits, tout type de fruits, (mélange chairs et/ou purées de fruits, mais toujours avec autre ingrédient), sans précision sur la teneur en sucres ni sur le rayon (aliment moyen)
13704|l|g|67.9|0.6|14.9|1.4|Abricot au sirop (sans précision sur léger ou classique), appertisé, égoutté (aliment moyen)
13705|l|g|64.9|0.2|13|2|Macédoine ou cocktail ou salade de fruits, au sirop (sans précision sur léger ou classique), appertisé, égouttée (aliment moyen)
13706|l|g|71.3|0.2|13.8|2.1|Macédoine ou cocktail ou salade de fruits, au sirop, appertisé, égoutté
13707|l|g|74.8|0.2|14.3|1.3|Macédoine ou cocktail ou salade de fruits, au sirop, appertisé, non égoutté
13708|l|g|59.1|0.2|12.2|1.9|Macédoine ou cocktail ou salade de fruits, au sirop léger, appertisé, égoutté
13709|l|g|59.7|0.2|12.3|1.2|Macédoine ou cocktail ou salade de fruits, au sirop léger, appertisé, non égoutté
13712|l|g|61.1|0.9|13.1|1.4|Abricot au sirop léger, appertisé, égoutté
13713|l|g|62.5|0.8|14|0.8|Abricot au sirop léger, appertisé, non égoutté
13714|l|g|69.6|0.5|15.3|1.4|Abricot au sirop, appertisé, égoutté
13715|l|g|69.7|0.3|15.1|0.8|Abricot au sirop, appertisé, non égoutté
13716|l|g|56|0.2|12.8|1.4|Ananas au jus d’ananas, appertisé, égoutté
13717|l|g|55|0.2|12.6|0.9|Ananas au jus d’ananas, appertisé, non égoutté
13718|l|g|65.8|0.2|15.3|1.6|Ananas au sirop léger, appertisé, égoutté
13719|l|g|66.5|0.2|15.6|1|Ananas au sirop léger, appertisé, non égoutté
13724|l|g|62.8|0.6|14|1.1|Litchi, chair sans peau, sans noyau, au sirop léger, appertisé, égoutté
13730|l|g|59|0.5|13.1|1.5|Pêche, sans noyau, au sirop léger, appertisée, égouttée
13731|l|g|60|0.3|12.9|0.9|Pêche, sans noyau, au sirop léger, appertisée, non égouttée
13734|l|g|63.9|0.2|11.5|2.6|Poire au sirop léger, appertisée, égouttée
13735|l|g|62.6|0.3|12.8|1.2|Poire au sirop léger, appertisée, non égouttée
13001|l|g|239|2.9|34.3|8.3|Abricot, dénoyauté, sec
13011|l|g|287|1.8|64.7|7.3|Datte, chair et peau, sans noyau, sèche
13013|l|g|261|2.9|48.4|8.2|Figue, sèche
13042|l|g|229|1.6|38.1|5.1|Pruneau, sans noyau, sec
13046|l|g|322|3|70.3|4.2|Raisin sec
13051|l|g|389|2.2|59.4|3.4|Mélange apéritif de fruits exotiques, sec
13089|l|g|365|3.9|47.3|9.9|Banane, chair sans peau, sèche
13111|l|g|247|0.9|52.5|8.7|Pomme, sèche
13118|l|g|329|5|51.1|14.3|Pêche, chair et peau, sans noyau, sèche
13178|l|g|332|0.2|72.8|5.7|Canneberge ou cranberry, séchée, sucrée
13183|l|g|300|12.1|48.4|11.8|Baie de goji, séchée
13623|l|g|200|2.3|29.9|3.5|Abricot, dénoyauté, sec, moelleux (réhydraté à 35-45%)
13996|l|g|267|2.1|52.1|6.4|Fruit séché (aliment moyen)
13417|l|g|42.1|0.6|8.6|0|Jus de mandarine commune, pur jus filtré, prélevée à la Martinique
13418|l|g|45.5|0.6|3.9|0|Jus de mandarine macaque, pur jus filtré, prélevée à la Martinique
13421|l|g|33.4|0.3|4.3|1|Jus de prune de cythère verte "géante" (variété locale), fruit mûr, pur jus filtré, prélevée à la Martinique
13422|l|g|32|0.4|0|0.8|Jus de prune de cythère verte "géante" (variété locale), fruit vert, pur jus filtré, prélevée à la Martinique
13423|l|g|46.4|0.7|6.1|0.9|Jus de prune de cythère verte "naine" (variété hybride), fruit mûr, pur jus filtré, prélevée à la Martinique
13424|l|g|31.9|0.7|0.2|0.8|Jus de prune de cythère verte "naine" (variété hybride), fruit vert, pur jus filtré, prélevée à la Martinique
13200|l|g|88.8|0.8|18.4|1.8|Mangue José, chair sans peau, sans noyau, crue, prélevée à La Réunion (Mangifera indica L.)
13201|l|g|69.8|0.9|14.9|2.4|Ananas Victoria ou Queen Victoria, chair sans peau, crue, prélevé à La Réunion
13202|l|g|38|0.6|7.7|2.2|Papaye Colombo (fruit mûr), chair sans peau, sans pépins, crue, prélevée à La Réunion (Carica papaya L.)
15000|e|g|615|22.6|4.2|12.5|Amande, avec peau, sans sel ajouté
15001|e|g|623|26.1|5.9|8.6|Cacahuète, sans sel ajouté
15002|e|g|635|26.2|4.2|8.1|Cacahuète, grillée, salée
15004|e|g|632|17|4.9|11.6|Noisette, sans sel ajouté
15005|e|g|709|15.7|3|6.7|Noix, cerneau, séchée
15006|e|g|369|4.1|4.7|10.6|Noix de coco, chair, fraîche
15007|e|g|692|8.1|6.9|13.7|Noix de coco, chair, sèche
15008|e|g|701|16.4|2.3|7.5|Noix du Brésil ou noix d’Amazonie, sans sel ajouté
15009|e|g|617|22.3|7.6|9.3|Pistache, grillée, salée
15010|e|g|606|20.9|0.3|11.8|Sésame, graine
15011|e|g|653|25.1|2.6|6.4|Tournesol, graine
15014|e|g|360|3.9|6.2|9|Noix de coco, amande immature, fraîche
15015|e|g|102|2.7|||Purée de marrons, appertisée
15017|e|g|583|19.9|23.7|5.9|Mélange apéritif de graines salées et fruits séchés
15018|e|g|561|19.6|21.6|8.4|Mélange apéritif de graines salées et raisins secs
15019|e|g|632|18|8|3.9|Noix de cajou, grillée, salée
15020|e|g|123|2.4|0|4.5|Châtaigne, bouillie/cuite à l’eau
15021|e|g|211|3.9|11.3|7.1|Châtaigne, grillée
15024|e|g|189|2.4|7.9|8.1|Châtaigne, crue
15025|e|g|712|16.2|1.8|10|Pignon de pin
15026|e|g|727|10.8|3.8|9.6|Noix de pécan, sans sel ajouté
15027|e|g|757|9.3|4.2|8.6|Noix de macadamia, sans sel ajouté
15032|e|g|426|35||7.9|Luzerne, graine
15033|e|g|684|17|4.9|9.4|Noisette grillée, sans sel ajouté
15034|e|g|528|22.4|1.6|24.4|Lin, graine
15035|e|g|620|24.1|0.5|11.6|Sésame, graine décortiquée
15037|e|g|615|24.8|3.7|7.4|Cacahuète, grillée à sec, salée
15038|e|g|582|20|0.5|16.9|Sésame, grillé, graine décortiquée
15039|e|g|145|2.3|3.9|4|Châtaigne ou marron, appertisé
15041|e|g|631|25.8|4.6|9.9|Amande, émondée, sans sel ajouté
15042|e|g|647|24.1|3.9|8.5|Amande, grillée, salée
15043|e|g|724|8.3|4.4|9.5|Noix de macadamia, grillée, salée
15044|e|g|631|21.7|7.8|10.2|Pistache, grillée, sans sel ajouté
15045|e|g|626|25|3.3|8.3|Tournesol, graine, grillé, salé
15046|e|g|731|12|4.9|3|Noix de pécan, salées
15047|e|g|454|19.5||34.4|Chia, graine, séchée
15048|e|g|493|9.8|7|6.4|Mélange apéritif de graines et fruits séchés, sans sel ajouté
15049|e|g|541|14.8|29.4|9.6|Mélange apéritif de graines et raisins secs, sans sel ajouté
15050|e|g|664|15.8|2.9|9.4|Noisette grillée, salée
15052|e|g|533|21.3|1.4|26.9|Lin, brun, graine
15053|e|g|644|26.9|6|5.7|Cacahuète, grillée, sans sel ajouté
15054|e|g|618|20.5|6.6|8.4|Noix de cajou, grillée, sans sel ajouté
15055|e|g|630|20.5|6.6|5.7|Noix de cajou, grillée à sec, sans sel ajouté
15057|e|g|598|26.1|3.6|7.8|Cacahuète, grillée, aromatisée
15059|e|g|637|21.3|4.5|10.5|Mélange apéritif de graines grillées, salées
15062|e|g|629|22.5|4.6|8.2|Amande, grillée, salée, goût fumé
15063|e|g|617|37.2|1.5|4|Chanvre ou chènevis, graine décortiquée
15064|e|g|618|35.6|1.4|6|Courge, graine, séchée
15065|e|g|630|23.6|5.2|7.1|Fruits à coques et cacahuète, salé (aliment moyen)
15066|e|g|632|18.2|5.5|10.7|Fruits à coques et cacahuète, sans sel ajouté (aliment moyen)
15202|e|g|643|25.4|10.5|5|Beurre de cacahuète ou pâte d’arachide
15203|e|g|631|20.3|0.5|7|Tahin ou purée de sésame
20901|e|g|441|40|7.3|9.3|Soja, graine entière
9081|e|g|153|5.8|0.2|3.5|Blé dur (grains entiers), précuit, cuit, sans sel ajouté
9103|e|g|187|4.1|0.1|2.1|Riz complet, cuit, sans sel ajouté
9104|e|g|155|3.3|0|1.4|Riz blanc, cuit, sans sel ajouté
9105|e|g|146|3.1|0.1|1.1|Riz blanc étuvé, cuit, sans sel ajouté
9110|e|g|141|3.6|0|4|Riz rouge, cuit, sans sel ajouté
9111|e|g|102|4|0.7|1.8|Riz sauvage, cuit, sans sel ajouté
9113|e|g|165|3.8|0|1.7|Riz semi-complet, cuit, sans sel ajouté
9124|e|g|143|2.5|0|0|Riz thaï, cuit, sans sel ajouté
9125|e|g|148|3.2|0|0|Riz basmati, cuit, sans sel ajouté
9313|e|g|69.1|2.7|0.2|1.7|Flocons d’avoine bouillis/cuits à l’eau
9322|e|g|119|2.4|0.3|3.8|Orge perlée, bouilli/cuite à l’eau, sans sel ajouté
9331|e|g|116|3.8|0.1|1.3|Mil, cuit, sans sel ajouté
9341|e|g|149|5|0.9|3.8|Quinoa, bouilli/cuit à l’eau, sans sel ajouté
9615|e|g|76.1|1.4|0.1|1.6|Polenta ou semoule de maïs, cuite, sans sel ajouté
9683|e|g|164|6.4|3.4|2.8|Semoule ou graine de couscous, cuite, sans sel ajouté
9685|e|g|142|4.7|1.4|3.7|Semoule ou graine de couscous complète, cuite, sans sel ajouté
9686|e|g|170|6.1|1.1|3.2|Semoule ou graine de couscous semi-complète, cuite, sans sel ajouté
9691|e|g|131|4.6|0|3.7|Boulgour de blé, cuit, sans sel ajouté
9811|e|g|167|6.7|0.9|2.2|Pâtes sèches, standard, cuites, sans sel ajouté
9816|e|g|168|6.3|0|1.5|Pâtes fraîches, aux oeufs, cuites, sans sel ajouté
9822|e|g|134|4.9|0.8|2|Pâtes sèches, aux oeufs, cuites, sans sel ajouté
9824|e|g|163|3.2|0.5|1|Pâtes sèches, sans gluten, cuites, sans sel ajouté
9871|e|g|179|7.9|0.9|5.1|Pâtes sèches, au blé complet, cuites, sans sel ajouté
9875|e|g|170|3.4|0|1.3|Pâtes sèches, sans gluten (à base de riz et maïs), cuites, sans sel ajouté
9876|e|g|168|12.6|1|4.9|Pâtes sèches, sans gluten (à base de lentilles corail), cuites, sans sel ajouté
9877|e|g|173|6.1|1|4.5|Pâtes sèches, semi-complètes, cuites, sans sel ajouté
9901|e|g|86.6|1.5|0|0|Vermicelle de riz, cuite, sans sel ajouté
9903|e|g|60|0.3|0|0.8|Vermicelle de soja, cuite, sans sel ajouté
25510|e|g|178|5|1.1|1.8|Gnocchi à la pomme de terre, cuit
51511|e|g|76|2.2|0|3.5|Frik (blé dur immature concassé), cuit, sans sel ajouté
9001|e|g|344|15.6|6.7|10.7|Épeautre, cru
9003|e|g|342|15.6|7.7|11.1|Blé de Khorasan, cru
9060|e|g|342|14.7|1.8|11.8|Blé dur complet, cru
9080|e|g|359|14.7|0.8|6.7|Blé dur complet, précuit, à cuire
9100|e|g|350|7.4|0.1|1.5|Riz blanc, cru
9101|e|g|361|7.7|0.3|1.6|Riz blanc étuvé, cru
9102|e|g|350|7.4|0|5|Riz complet, cru
9108|e|g|344|11.7|0.9|5.9|Riz sauvage, cru
9109|e|g|352|8.4|0|4.5|Riz rouge, cru
9119|e|g|351|7.4|0|1.1|Riz thaï ou basmati, cru
9121|e|g|355|7.5|0.5|1.5|Riz, mélange de variétés (blanc, complet, rouge, sauvage, etc.), cru
9310|e|g|378|18.1|1.2|10.6|Avoine, crue
9320|e|g|334|13.4|0.8|17.3|Orge complète, crue
9321|e|g|346|10.6|0.8|9.1|Orge perlée, crue
9330|e|g|360|11.8||8.5|Mil complet, cru
9340|e|g|358|14.1||7|Quinoa, cru
9345|e|g|369|14.5|1.7|6.7|Amarante, crue
9360|e|g|349|10.6|2.5|6.7|Sorgho complet, cru
9380|e|g|362|13.3||4|Sarrasin complet, cru
9390|e|g|332|11.1|1|15.1|Seigle complet, cru
9610|e|g|350|13|1|3.7|Semoule de blé dur, crue
9612|e|g|354|15|4.5|11|Mélange de céréales et légumes secs, cru
9614|e|g|350|7.9|0|3.2|Polenta ou semoule de maïs, précuite, à cuire
9681|e|g|366|13.5|3.5|4.5|Graine de couscous (semoule de blé dur précuite), à cuire
9690|e|g|347|12.6|0.4|10.5|Boulgour de blé, cru
9810|e|g|364|13.1|2.6|2.9|Pâtes sèches, standard, crues
9815|e|g|283|11.1|2.5|3.2|Pâtes fraîches, aux oeufs, crues
9821|e|g|381|15.2|2.2|3.1|Pâtes sèches, aux oeufs, crues
9863|e|g|371|13|0.5|4|Pâtes ou nouilles asiatiques sèches, au blé et aux oeufs, nature, crues
9870|e|g|353|12.6|1.8|6.1|Pâtes sèches, au blé complet, crues
9874|e|g|358|6.5|0.5|1|Pâtes sèches, sans gluten, crues
9900|e|g|365|7.8|0|1.2|Vermicelles de riz sèches, crues
9902|e|g|343|0.3|0|1.6|Vermicelles de soja sèches, crues
26264|e|g|176|4.7|3.2|2.2|Gnocchi à la pomme de terre, à cuire
26265|e|g|200|6.2|9.9|1.9|Gnocchi à la semoule, à cuire
51510|e|g|323|10.3|0|19.3|Frik (blé dur immature concassé), cru
54035|e|g|340|1.1||1.4|Gari, semoule de manioc fermentée et séchée
7000|e|g|276|9|2.4|3.9|Pain (aliment moyen)
7001|e|g|287|9.1|2.3|2.7|Pain blanc (par ex. : baguette, boule…)
7002|e|g|261|8.1|2.4|2.1|Pain au levain
7007|e|g|279|8.9|2.1|3.8|Pain de tradition française (par ex. : baguette, boule…)
7009|e|g|265|7.8|2.7|3.5|Pain blanc précuit, à finir de cuire, préemballé
7010|e|g|265|9.4|2.4|4.2|Pain bis (à la farine T80 ou T110)
7013|e|g|234|3.2|2.6|7.2|Pain sans gluten précuit, à finir de cuire, préemballé
7098|e|g|282|9.1|4.9|5.8|Pain aux céréales et/ou aux graines, préemballé
7099|e|g|257|7.3|2.6|3.8|Pain de campagne, préemballé
7100|e|g|253|8.2|2.5|4.3|Pain de campagne
7106|e|g|213|6.2|4.2|8.2|Pain complet au seigle, préemballé
7107|e|g|266|5.2|3|6.8|Pain aux graines sans gluten, préemballé
7109|e|g|245|7.8|5.9|6.6|Pain de mie complet, sans croûte, préemballé
7110|e|g|234|9.5|2.4|7.3|Pain complet ou intégral (à la farine T150)
7111|e|g|257|8|5.6|7.3|Pain de mie complet, préemballé
7113|e|g|290|9.7|5.6|5.9|Pain de mie aux céréales et/ou graines, préemballé
7114|e|g|372|11.7|3.1|5.4|Pain azyme, préemballé
7115|e|g|244|9.1|2|6.2|Pain au son
7116|e|g|242|3.7|5.2|7.4|Pain de mie blanc sans gluten, préemballé
7117|e|g|290|7.7|6.1|4|Pain de mie blanc, sans sucres ajoutés, préemballé
7125|e|g|260|9.1|2.4|4.5|Pain de seigle et froment
7130|e|g|249|4.8|5.9|9.9|Pain sans gluten, préemballé
7160|e|g|282|9.5|4.5|2.7|Pain blanc, sans sel ajouté
7170|e|g|254|8.2|2.3|4.2|Pain panini
7180|e|g|249|8.2|2.5|3.7|Pain pita
7200|e|g|279|7.7|6.1|2.8|Pain de mie blanc, préemballé
7201|e|g|266|7.6|7.5|2.9|Pain de mie blanc, sans croûte, préemballé
7210|e|g|312|8.5|10.5|3|Pain de mie brioché, préemballé
7255|e|g|269|10.5|2.2|5.2|Pain aux céréales et/ou graines
7256|e|g|205|11.9|7.9|8.1|Muffin anglais complet, petit pain spécial, préemballé
7257|e|g|228|9.9|6.2|3.8|Muffin anglais, petit pain spécial, préemballé
7258|e|g|301|10.8|6.5|2.7|Pain bagel
7259|e|g|283|9|6.5|3.5|Pain pour burger ou hot dog (bun), préemballé
7260|e|g|256|8.6||2.6|Pain blanc, fait maison (avec farine pour machine à pain)
7261|e|g|240|8.8||5.1|Pain de campagne, fait maison (avec farine pour machine à pain)
7262|e|g|296|9.4|6.7|5.2|Pain pour burger ou hot dog (bun) complet, préemballé
7263|e|g|330|10.1|3.6|3.8|Bretzel, pain frais
7813|e|g|316|6.7|2.4|3.6|Tortilla souple (à garnir), à base de maïs
7815|e|g|320|8.8|2.1|2.9|Tortilla souple (à garnir), à base de blé
23805|e|g|270|5.9|4.6|2.2|Blinis
7004|e|g|317|10.4|1.4|3.7|Pain blanc, passé au grille-pain
7300|e|g|394|11|6.9|4.3|Biscotte classique
7301|e|g|440|9.4|9.9|5.7|Biscotte briochée
7302|e|g|386|11.1|5.1|6.6|Biscotte au germe de blé
7310|e|g|402|11.6|6.9|5.6|Biscotte, sans sel ajouté
7330|e|g|404|12.6|4.8|7.6|Biscotte aux céréales
7340|e|g|389|12.4|5|11|Biscotte au blé complet
7347|e|g|445|15.6|1.7|11.6|Cracker de table aux graines
7348|e|g|455|19.6|2.2|10.4|Cracker de table au fromage et aux graines
7349|e|g|436|13.8|4.8|10.1|Cracker de table au blé complet
7351|e|g|442|11.4|1.6|4.1|Cracker de table au froment
7352|e|g|381|8.8|0.6|3.4|Galette de riz complet soufflé
7353|e|g|388|10.6|0.9|3.7|Galette de céréales soufflées
7354|e|g|387|7.4|0.7|3|Galette de maïs soufflé
7357|e|g|382|9|0.6|4.6|Galette de céréale(s) soufflée(s), aux graines
7359|e|g|342|10.2|2|21.9|Tartine croustillante au seigle, source ou riche en fibres
7399|e|g|405|11.8|18.8|4|Toast ou pain grillé brioché aux raisins secs, tranches, préemballé
7400|e|g|399|10.7|3.2|6.4|Pain grillé au froment, tranches, préemballé
7402|e|g|390|11.3|3|8|Pain grillé au blé complet, tranches, préemballé
7403|e|g|427|11.2|8.4|4.9|Pain grillé brioché, tranches, préemballé
7407|e|g|411|9.5|9.3|5.2|Petit pain grillé suédois au froment
7409|e|g|404|11.4|3.2|5.1|Petit pain grillé suédois aux céréales et graines
7410|e|g|385|9.9|7.8|4.8|Tartine craquante extrudée, classique
7414|e|g|376|10.8|5.1|7.2|Tartine craquante extrudées, source ou riche en fibres
7419|e|g|391|11.9|3.1|9.4|Petit pain grillé suédois au blé complet, sans sucres ajoutés
7420|e|g|402|10.6|5.7|9.3|Petit pain grillé suédois au blé complet
7421|e|g|386|9.7|11.5|3.8|Petit pain grillé suédois aux fruits
7422|e|g|421|10.3|8.8|3.3|Petit pain grillé suédois brioché
7425|e|g|417|14|7|7.5|Pain grillé aux céréales, tranches, préemballé
7431|e|g|374|13.5|7.5|7|Croûton, à tartiner, préemballé
7432|e|g|459|10.1|3.6|3.7|Croûton nature, préemballé
7500|e|g|365|10.3|4.3|5.4|Chapelure
7525|e|g|428|12.5|1.9|4.2|Gressin, nature (sans sésame)
38500|e|g|484|8.9|4.3|3.4|Croûton, à l’ail, aux fines herbes ou aux oignons, préemballé
38501|e|g|535|8.2|4|2.7|Croûton, au fromage, préemballé
9230|e|g|477|8.3|2|10.6|Pop-corn ou maïs éclaté, à l’huile, salé
9231|e|g|419|11|0.6|12.8|Pop-corn ou maïs éclaté, sans huile, non salé
9232|e|g|421|6.5|35.9|6.8|Pop-corn ou maïs éclaté, au caramel
38104|e|g|508|3.1|7.1|1|Chips, beignet ou pétale à la crevette
38105|e|g|499|6.5|2.8|4.2|Chips de maïs ou tortilla chips, aromatisé
38106|e|g|475|4.6|1.4|3.7|Biscuit ou cracker apéritif, soufflé, goût pomme de terre
38107|e|g|376|11.2|2|4.3|Biscuit ou cracker apéritif, mini bretzel ou sticks
38109|e|g|651|10.7|5.5|1.4|Biscuit apéritif, mini-chou fourré, préemballé
38399|e|g|480|10.2|4.4|3.3|Biscuit ou cracker apéritif (aliment moyen)
38401|e|g|519|14.8|4.4|3.9|Biscuit ou cracker apéritif, à base de blé, au fromage
38402|e|g|499|10.4|5.5|3.1|Biscuit ou cracker apéritif, à base de blé, nature ou aromatisé
38403|e|g|410|6.5|4|3.7|Biscuit ou cracker apéritif, à base de blé, nature, allégé en matière grasse
38404|e|g|487|13.3|3.1|4|Biscuit ou cracker apéritif, soufflé, goût cacahuète
38405|e|g|521|4.6|2.9|3.3|Biscuit ou cracker apéritif, tuile, à base de pomme de terre
38406|e|g|518|15.8|4.5|3.2|Cacahuète enrobée d’un biscuit salé ou aromatisé, pour apéritif
38407|e|g|476|10.9|1.7|3.7|Biscuit ou cracker apéritif, feuilleté (flûtes, torsades, palmiers…), sans fromage
38408|e|g|555|9.3|14.2|1.2|Biscuit apéritif, crêpe dentelle fourrée, préemballée
38410|e|g|524|13.1|2.1|2.2|Biscuit ou cracker apéritif, feuilleté (flûtes, torsades, palmiers…), au fromage
38411|e|g|501|8.9|6.9|2.8|Biscuit ou cracker apéritif, à base de blé, assortiment
38413|e|g|585|10.4|9.4|2.2|Biscuit ou cracker apéritif, gaufrette fourrée
38414|e|g|443|14|3.1|4.6|Gressin, au sésame
38415|e|g|427|15.4|1.9|6.8|Gressin, au sésame, allégé en matière grasse
38416|e|g|409|10.8|10.1|1.9|Biscuit ou cracker apéritif, à base de riz et cacahuètes enrobées, mélange japonais
38417|e|g|488|6.7|1.1|4.3|Chips de maïs ou tortilla chips, nature
38419|e|g|513|6.5|1.6|2.5|Biscuit ou cracker apéritif, soufflé, goût bacon
38420|e|g|464|7.2|3.7|3.5|Biscuit ou cracker apéritif, soufflé, nature
38421|e|g|510|7.3|3.3|2.6|Biscuit ou cracker apéritif, soufflé, goût fromage
38422|e|g|535|10.5|9.6|2.1|Biscuit ou cracker apéritif, soufflé, sans précision (aliment moyen)
4090|e|g|348|0||0.6|Fécule de pomme de terre
9410|e|g|343|10.3|1.6|6.8|Farine de blé tendre ou froment T110
9415|e|g|342|12.2|1.8|10.2|Farine de blé tendre ou froment T150
9435|e|g|346|11|1.5|3.5|Farine de blé tendre ou froment T65
9436|e|g|350|9.9|1.5|3.2|Farine de blé tendre ou froment T55 (pour pains)
9437|e|g|350|10|2.5|2.5|Farine de blé tendre ou froment avec levure incorporée
9440|e|g|355|9.2|0.4|2.5|Farine de blé tendre ou froment T45 (pour pâtisserie)
9445|e|g|355|10.9|1.8|4.2|Farine de blé tendre ou froment T80
9480|e|g|352|12.5|1.3|9.3|Farine d’épeautre (grand épeautre)
9510|e|g|365|0.3|0|0.9|Amidon de maïs ou fécule de maïs
9520|e|g|357|8|0.9|3.3|Farine de riz
9530|e|g|315|17.1|2.3|23.8|Farine de seigle T170
9532|e|g|345|10.5|0.9|8|Farine de seigle T85
9533|e|g|344|7.8|1.6|9.5|Farine de seigle T130
9540|e|g|348|11.5|0|4.2|Farine de sarrasin
9545|e|g|362|5.6|0.6|1.9|Farine de maïs
9550|e|g|337|11.3|0.8|10.1|Farine d’orge
9555|e|g|350|10.2|0.5|9.7|Farine de millet
9570|e|g|362|6.1||12.6|Farine de châtaigne
9580|e|g|359|22.4|10.9|10.8|Farine de pois chiche
20915|e|g|457|37.8|7.5|9.6|Farine de soja complète
96781|e|g|343|0.6||0|Amidon de riz
23399|e|g|473|8.2|4.9|8.5|Pâte brisée, préemballée, cuite (aliment moyen)
23402|e|g|285|8.3|2.9|1.6|Pâte à pizza fine, préemballée, crue
23410|e|g|392|5.7|3|1.7|Pâte brisée, matière grasse végétale, préemballée, crue
23412|e|g|473|8.2|4.9|8.5|Pâte brisée, matière grasse végétale, préemballée, cuite
23414|e|g|390|6.5|2.5|2|Pâte brisée, pur beurre, préemballée, crue
23415|e|g|387|6.2|7.5|1.6|Pâte brisée, pur beurre, surgelée, préemballée, crue
23416|e|g|497|8.3|3.2|1.7|Pâte brisée, pur beurre, préemballée, cuite
23420|e|g|385|6.3|2.3|1.5|Pâte feuilletée, matière grasse végétale, crue
23424|e|g|370|6|3|3|Pâte feuilletée, pur beurre, préemballée, crue
23425|e|g|398|5.5|1.3|1.4|Pâte feuilletée, pur beurre, surgelée, préemballée, crue
23426|e|g|560|6.3|1.1|1.2|Pâte feuilletée, pur beurre, préemballée, cuite
23430|e|g|277|6.8|7|3|Feuille de brick ou khatfa, préemballée, cuite à sec sans matière grasse
23440|e|g|419|5.3|13|0.9|Pâte sablée, préemballée, crue
23442|e|g|504|5.7|22.9|1.5|Pâte sablée, préemballée, cuite
23444|e|g|383|6|13.4|1.6|Pâte sablée, pur beurre, préemballée, crue
23445|e|g|289|7.1|0.2|1.9|Pâte phyllo ou pâte filo, crue
23446|e|g|423|4.9|21.3|1.2|Pâte sablée, pur beurre, surgelée, préemballée, crue
23448|e|g|469|6.2|20.1|1.9|Pâte sablée, pur beurre, préemballée, cuite
37001|e|g|240|7|1.4|2.2|Pâte à pizza, préemballée, crue
51550|e|g|283|7|2|2.5|Feuille de brick ou khatfa, préemballée
96778|e|g|321|8.5|3.3|2.5|Pâte à pizza, préemballée, cuite
6584|v|g|177|28|0|0|Viande blanche, cuite (aliment moyen)
6585|v|g|170|26.3|0|0|Viande rouge, cuite (aliment moyen)
6999|v|g|174|27.2|0|0|Viande cuite (aliment moyen)
36042|v|g|152|27.8|0|0|Volaille, viande cuite (aliment moyen)
36900|v|g|167|27.3|0|0|Volaille, cuite (aliment moyen)
6100|v|g|198|25.5|0|0|Boeuf, entrecôte, partie maigre grillée/poêlée
6101|v|g|240|32.1|0|0|Boeuf braisé
6104|v|g|102|21|0|0|Boeuf, gîte à la noix cuit
6105|v|g|194|28.8|0|0|Boeuf, faux-filet rôti/cuit au four
6110|v|g|182|27.1|0|0|Boeuf, faux-filet grillé/poêlé
6123|v|g|269|37.3|0|0|Boeuf, plat de côtes braisé ou bouilli/cuit à l’eau
6131|v|g|174|21.6|0|0|Boeuf, hampe grillée/poêlée
6141|v|g|236|39.2|0|0|Boeuf, joue, braisée ou bouillie/cuite à l’eau
6151|v|g|161|31|0|0|Boeuf, jarret bouilli/cuit à l’eau
6161|v|g|141|28.7|0|0|Boeuf, tende de tranche grillée/poêlée
6162|v|g|146|29.8|0|0|Boeuf, tende de tranche rôtie/cuite au four
6200|v|g|128|27.6|0|0|Boeuf, steak ou bifteck grillé/poêlé
6205|v|g|171|23|0|0|Boeuf, onglet grillé/poêlé
6207|v|g|138|29|0|0|Boeuf, rumsteck grillé/poêlé
6208|v|g|144|26.7|0|0|Boeuf, boule de macreuse grillée/poêlée
6210|v|g|126|24.1|0|0|Boeuf, rosbif rôti/cuit au four
6211|v|g|162|25|0|0|Boeuf, bavette d’aloyau grillée/poêlée
6214|v|g|147|27.3|0|0|Boeuf, boule de macreuse rôtie/cuite au four
6230|v|g|172|34|0|0|Boeuf, à bourguignon ou pot-au-feu, cuit
6241|v|g|184|33|0|0|Boeuf, collier braisé
6251|v|g|155|25.5|0|0|Boeuf, steak haché 5% MG cuit
6253|v|g|210|26.1|0|0|Boeuf, steak haché 10% MG cuit
6255|v|g|239|23.6|0|0|Boeuf, steak haché 15% MG cuit
6257|v|g|265|23|0|0|Boeuf, steak haché 20% MG cuit
6259|v|g|229|23.8|0|0|Boeuf, steak haché, cuit (aliment moyen)
6271|v|g|251|36.8|0|0|Boeuf, paleron, braisé ou bouilli/cuit à l’eau
6310|v|g|196|28|0|0|Boeuf, queue bouillie/cuite à l’eau
6511|v|g|156|25.1|0|0|Veau, côte grillée/poêlée
6512|v|g|171|28|0|0|Veau, carré grillé/poêlé
6520|v|g|147|31|0|0|Veau, escalope cuite
6523|v|g|147|29.1|0|0|Veau, noix grillée/poêlée
6524|v|g|147|29.1|0|0|Veau, noix rôtie/cuite au four
6531|v|g|212|24.8|0|0|Veau, filet rôti/cuit au four
6551|v|g|143|28.1|0|0|Veau, rôti cuit
6562|v|g|166|27.6|0|0|Veau, épaule grillée/poêlée
6563|v|g|219|36.4|0|0|Veau, épaule braisée ou bouillie
6564|v|g|164|29.1|0|0|Veau, viande, cuite (aliment moyen)
6581|v|g|207|37.4|0|0|Veau, jarret braisé ou bouilli
6582|v|g|187|21|0|0|Veau, tête, bouillie/cuite à l’eau
6591|v|g|233|34.9|0|0|Veau, collier braisé ou bouilli
28010|v|g|253|30|0|0|Porc, épaule cuite
28101|v|g|211|29.6|0|0|Porc, côte grillée/poêlée
28103|v|g|266|36.9|0|0|Porc, rouelle de jambon cuite
28105|v|g|206|34.1|0|0|Porc, carré cuit
28202|v|g|198|28.3|0|0|Porc, filet maigre, en rôti, cuit
28203|v|g|168|26.1|0|0|Porc, filet mignon cuit
28205|v|g|207|29.4|0|0|Porc, viande, cuite (aliment moyen)
28301|v|g|163|30.5|0|0|Porc, rôti cuit
28401|v|g|332|23.1|0|0|Porc, travers braisé
28451|v|g|295|26.2|0|0|Porc, échine rôtie/cuite au four
28461|v|g|200|36|0|0|Porc, escalope de jambon cuite
36004|v|g|205|25.9|0|0|Poulet, cuisse, viande et peau rôtie/cuite au four
36005|v|g|204|28.9|0|0|Poulet, viande et peau rôties/cuites au four
36006|v|g|171|24.8|0|0|Poulet, cuisse, viande rôtie/cuite au four
36018|v|g|141|30.1|0|0|Poulet, filet sans peau grillé/poêlé
36030|v|g|188|24.8|0|0|Poulet, cuisse, viande bouillie/cuite à l’eau
36031|v|g|187|26.1|0|0|Poulet, cuisse, viande et peau bouillie/cuite à l’eau
36032|v|g|189|29.8|0|0|Poulet, poitrine, viande et peau rôties/cuites au four
36033|v|g|247|23.8|0|0|Poulet, aile, viande et peau rôties/cuites au four
36041|v|g|144|31.1|0|0|Poulet, filet sans peau grillé/poêlé, bio
36302|v|g|151|29.1|0|0|Dinde, viande rôtie/cuite au four
36306|v|g|124|28.5||0|Dinde, escalope grillée/poêlée
36308|v|g|139|30.1|0|0|Dinde, escalope rôtie/cuite au four
21501|v|g|240|25.7|0|0|Agneau, côtelette grillée/poêlée
21503|v|g|169|26.8|0|0|Agneau, gigot rôti/cuit au four
21506|v|g|252|30.5|0|0|Agneau, épaule rôtie/cuite au four
21507|v|g|197|24.9|0|0|Agneau, épaule maigre rôtie/cuite au four
21508|v|g|365|33.6|0|0|Agneau, collier braisé ou bouilli
21509|v|g|157|26.3|0|0|Agneau, côte filet grillée/poêlée
21512|v|g|185|26.1|0|0|Agneau, côte première grillée/poêlée
21513|v|g|153|26.1|0|0|Agneau, selle, partie maigre rôtie/cuite au four
21518|v|g|174|27.6|0|0|Agneau, gigot grillé/poêlé
21519|v|g|222|35.2|0|0|Agneau, gigot braisé
21520|v|g|153|26.1|0|0|Agneau, selle, partie maigre grillée/poêlée
21522|v|g|157|26.3|0|0|Agneau, côte ou côtelette, cuite (aliment moyen)
21523|v|g|193|28.5|0|0|Agneau, viande, cuite (aliment moyen)
21524|v|g|157|26.3|0|0|Agneau, côte ou côtelette, grillée/poêlée (aliment moyen)
14000|v|g|174|32.6|0|0|Chevreuil, viande rôtie/cuite au four
14003|v|g|153|28.3|0|0|Sanglier, viande rôtie/cuite au four
14007|v|g|150|30.2|0|0|Cerf, viande rôtie/cuite au four
14008|v|g|160|30.2|0|0|Gibier à poil, cuit (aliment moyen)
36402|v|g|239|32.4|0|0|Faisan, viande rôtie/cuite au four
36603|v|g|203|24.9|0|0|Gibier à plumes, viande, cuit (aliment moyen)
6902|v|g|138|28|0|0|Cheval, viande rôtie/cuite au four
6906|v|g|135|27.9|0|0|Cheval, tende de tranche grillée/poêlée
6907|v|g|163|26.6|0|0|Cheval, faux-filet grillé/poêlé
6908|v|g|169|28.2|0|0|Cheval, entrecôte grillée/poêlée
6909|v|g|173|28.3|0|0|Cheval, faux-filet rôti/cuit au four
6910|v|g|144|29.7|0|0|Cheval, tende de tranche rôtie/cuite au four
21801|v|g|136|27.1|0|0|Chevreau, viande cuite
34000|v|g|197|30.4|0|0|Lapin, viande braisée
34002|v|g|167|20.5|0|0|Lapin, viande cuite
34004|v|g|164|33|0|0|Lapin de garenne, viande cuite
36051|v|g|221|29||0|Chapon, viande et peau rôties/cuites au four
36102|v|g|206|26.8|0|0|Caille, viande et peau cuites
36200|v|g|331|19|0|0|Canard, viande et peau rôties/cuites au four
36202|v|g|194|23.3|0|0|Canard, viande rôtie/cuite au four
36205|v|g|188|26.7|0|0|Canard, magret grillé/poêlé
36502|v|g|230|29||0|Oie, viande rôtie/cuite au four
36503|v|g|298|25.2|0|0|Oie, viande et peau rôties/cuites au four
36602|v|g|213|23.9|0|0|Pigeon, viande rôtie/cuite au four
36801|v|g|168|26.2|0|0|Autruche, viande cuite
40003|v|g|142|12.6||0|Cervelle, agneau, cuite
40004|v|g|174|12.4||0|Cervelle, porc, braisée
40007|v|g|135|11.5||0|Cervelle, veau, cuite
40053|v|g|133|23|0|0|Coeur, boeuf, cuit
40056|v|g|177|26.4||0|Coeur, poulet, cuit
40057|v|g|167|24.9|0|0|Coeur, dinde, cuit
40059|v|g|179|25||0|Coeur, agneau, cuit
40103|v|g|162|23||0|Foie, agneau, cuit
40105|v|g|165|26.3|0|0|Foie, génisse, cuit
40107|v|g|140|19||0|Foie, veau, cuit
40109|v|g|164|25.8||0|Foie, volaille, cuit
40113|v|g|159|26||0|Foie, porc, cuit
40116|v|g|160|24.5|0|0|Foie, poulet, cuit
40118|v|g|182|27|0|0|Foie, dinde, cuit
40201|v|g|237|21||0|Langue, veau, cuite
40203|v|g|236|23.7|0|0|Langue, boeuf, cuite
40303|v|g|228|22.8||0|Ris, agneau, cuit
40305|v|g|174|21|0|0|Ris, veau, braisé ou grillé/poêlé
40401|v|g|165|26.3|0|0|Rognon, cuit (aliment moyen)
40403|v|g|171|27|0|0|Rognon, boeuf, cuit
40405|v|g|144|25.4||0|Rognon, porc, cuit
40406|v|g|131|23.7|0|0|Rognon, agneau, braisé
40408|v|g|167|26|0|0|Rognon, veau, braisé ou grillé/poêlé
40601|v|g|159|27.4|0|0|Abat, cuit (aliment moyen)
40701|v|g|148|32.4|0||Gésier, canard, confit, appertisé
6001|v|g|251|18.7|0|0|Boeuf, côte crue
6002|v|g|130|21.4|0|0|Boeuf, épaule crue
6003|v|g|201|19|0|0|Boeuf, basse-côte crue
6102|v|g|187|20.7|0|0|Boeuf, gîte à la noix cru
6103|v|g|231|19.4|0|0|Boeuf, entrecôte crue
6106|v|g|111|22.9|0|0|Boeuf, rond de gîte cru
6111|v|g|152|22.3|0|0|Boeuf, faux-filet cru
6116|v|g|132|21.6|0|0|Boeuf, filet cru
6122|v|g|287|18.4|0|0|Boeuf, plat de côtes cru
6130|v|g|154|19|0|0|Boeuf, hampe crue
6140|v|g|136|22.3|0|0|Boeuf, joue crue
6160|v|g|116|23.1|0|0|Boeuf, tende de tranche crue
6201|v|g|229|18.7|0|0|Boeuf, steak ou bifteck cru
6202|v|g|118|21.8|0|0|Boeuf, boule de macreuse crue
6204|v|g|138|19.9|0|0|Boeuf, onglet cru
6206|v|g|118|23.5|0|0|Boeuf, rumsteck cru
6212|v|g|133|20.4|0|0|Boeuf, bavette d’aloyau crue
6231|v|g|164|24|0|0|Boeuf, à bourguignon ou pot-au-feu, cru
6240|v|g|198|20.1|0|0|Boeuf, collier cru
6250|v|g|130|21.9|0|0|Boeuf, steak haché 5% MG cru
6252|v|g|170|20|0|0|Boeuf, steak haché 10% MG cru
6254|v|g|215|20.2|0|0|Boeuf, steak haché 15% MG cru
6256|v|g|249|17.2|0|0|Boeuf, steak haché 20% MG cru
6270|v|g|144|21.2|0|0|Boeuf, paleron cru
6311|v|g|203|21.5|0|0|Boeuf, queue crue
6510|v|g|189|18.3|0|0|Veau, côte crue
6513|v|g|128|19.3|0|0|Veau, carré cru
6521|v|g|114|20.5|0|0|Veau, escalope crue
6522|v|g|111|21.8|0|0|Veau, noix,crue
6530|v|g|95|20.6|0|0|Veau, filet cru
6535|v|g|243|16.7|0|0|Veau, steak haché 20% MG cru
6536|v|g|208|18.2|0|0|Veau, steak haché 15% MG cru
6540|v|g|203|17.5|0|0|Veau, poitrine crue
6550|v|g|145|27.3|0|0|Veau, rôti cru
6560|v|g|124|20.7|0|0|Veau, épaule crue
6580|v|g|184|19.1|0|0|Veau, pied cru
6583|v|g|118|21.3|0|0|Veau, jarret cru
6590|v|g|133|19.8|0|0|Veau, collier cru
28001|v|g|178|18.9|0|0|Porc, épaule crue
28002|v|g|253|17|0|0|Porc, poitrine crue
28009|v|g|208|24.8|0|0|Porc, palette crue
28100|v|g|164|19.8|0|0|Porc, côte crue
28102|v|g|149|20.2|0|0|Porc, rouelle de jambon crue
28104|v|g|146|22.7|0|0|Porc, carré cru
28204|v|g|123|21.2|0|0|Porc, filet mignon cru
28300|v|g|153|22.3|0|0|Porc, rôti cru
28302|v|g|238|17.1|0|0|Porc, échine crue
28400|v|g|237|18|0|0|Porc, travers cru
28460|v|g|129|21.5|0|0|Porc, escalope de jambon crue
28470|v|g|744|4.5|0.1|0|Porc, bardière découennée crue
28471|v|g|475|11.6|0.1|0|Porc, gorge découennée crue
28472|v|g|187|18.9|0.2|0|Porc, hachage sans jarret, sans bateau, découenné, dégraissé, désossé, cru
28473|v|g|141|20.9|0.3|0|Porc, jambon sans jarret, sans bateau, découenné, dégraissé, désossé, cru
28474|v|g|148|20.2|0.3|0|Porc, jambonneau arrière, découenné, dégraisssé, désossé, cru
28475|v|g|212|18.8|0.2|0|Porc, maigre 90/10 cru
28476|v|g|293|17.3|0.3|0|Porc, maigre 80/20 cru
28477|v|g|174|19.9|0.2|0|Porc, palette, découennée, dégraissée, désossée, crue
28479|v|g|323|15.9|0.2|0|Porc, poitrine cutter, sans mouille, crue
28480|v|g|146|22.3|0.4|0|Porc, rôti filet avec chaînette, cru
36000|v|g|255|17.6|0|0|Poule, viande et peau crues
36001|v|g|142|21.3|0|0|Poule, viande crue
36002|v|g|192|17.3|0|0|Poulet, cuisse, viande et peau crue
36003|v|g|109|20.9|0|0|Poulet, viande crue
36007|v|g|122|20.8||0|Poulet blanc, viande et peau crues
36008|v|g|120|22|0|0|Poulet fermier, viande et peau crues
36014|v|g|131|19.6|0|0|Poule, cuisse crue
36016|v|g|173|21.5|0|0|Poulet, viande et peau crues
36017|v|g|110|23.4|0|0|Poulet, filet sans peau cru
36019|v|g|116|19.7|0|0|Poulet, haut de cuisse, viande crue
36020|v|g|210|18.6||0|Poulet éviscéré sans abats, cru
36022|v|g|155|18.1|0|0|Poulet, pilon cru
36023|v|g|181|20.4|0|0|Poulet, aile, viande et peau crues
36024|v|g|114|19.3|0|0|Poulet, cuisse, viande crue
36029|v|g|167|20.9|0|0|Poulet, poitrine, viande et peau crues
36037|v|g|193|18.1|0|0|Poulet, cuisse, viande et peau crues bio
36038|v|g|173|19.1|0|0|Poulet, cuisse, viande et peau crues label rouge
36039|v|g|118|24.6|0|0|Poulet, filet sans peau cru, bio
36040|v|g|113|25.2|0|0|Poulet, filet sans peau cru, label rouge
36300|v|g|137|21.6|0|0|Dinde, viande et peau crues
36301|v|g|108|22.6|0|0|Dinde, viande crue
36304|v|g|108|23.7|0|0|Dinde, escalope crue
36305|v|g|149|19.7|0|0|Dinde, cuisse, viande et peau crues
36307|v|g|108|21.3|0|0|Dinde, cuisse, viande crue
36310|v|g|192|20.2||0|Dinde, aile crue
21001|v|g|137|20.6|0|0|Mouton, viande crue
21003|v|g|228|17.3|0|0|Mouton, épaule crue
21004|v|g|204|18.1|0|0|Mouton, pied cru
21005|v|g|204|18.1|0|0|Mouton, tête crue
21006|v|g|225|18|0|0|Mouton, gigot cru
21500|v|g|333|15.4|0|0|Agneau, côtelette crue
21502|v|g|128|20|0|0|Agneau, gigot cru
21504|v|g|170|18.3|0|0|Agneau, épaule crue
21505|v|g|139|19.6|0|0|Agneau, épaule maigre crue
21514|v|g|195|18|0|0|Agneau, collier cru
21515|v|g|236|17.5|0|0|Agneau, selle crue
21516|v|g|232|17.6|0|0|Agneau, côte filet crue
21517|v|g|276|16.9|0|0|Agneau, côte première crue
21521|v|g|262|16.6|0|0|Agneau, côte ou côtelette, crue (aliment moyen)
21525|v|g|205|16.3|0|0|Agneau, côte découverte crue
14002|v|g|150|21.5|0|0|Sanglier, viande crue
14004|v|g|111|21.6|0|0|Lièvre, viande crue
14005|v|g|110|23|0|0|Chevreuil, viande crue
14006|v|g|114|23|0|0|Cerf, viande crue
36401|v|g|126|23.2|0|0|Faisan, viande crue
36403|v|g|164|23.2|0|0|Faisan, viande et peau crues
6900|v|g|132|20.2|0|0|Cheval, viande crue
6901|v|g|129|21.4|0|0|Cheval, steak ou bifteck cru
6903|v|g|106|22.7|0|0|Cheval, tende de tranche crue
6904|v|g|121|22.2|0|0|Cheval, faux-filet cru
6905|v|g|118|22.1|0|0|Cheval, entrecôte crue
21800|v|g|103|20.6|0|0|Chevreau, viande crue
34001|v|g|188|20.4|0|0|Lapin, viande crue
34003|v|g|108|21.8|0|0|Lapin de garenne, viande crue
36050|v|g|195|19.9|0|0|Chapon, viande et peau crues
36100|v|g|140|19.6|0|0|Caille, viande et peau crues
36101|v|g|128|21.8|0|0|Caille, viande crue
36201|v|g|127|18.3|0|0|Canard, viande crue
36203|v|g|104|18.7||0|Canard, cuisse avec peau, sans os, crue
36204|v|g|273|17.4|0|0|Canard, viande et peau crues
36206|v|g|337|17.9|0.1|0|Canard, magret cru
36500|v|g|155|22.8|0|0|Oie, viande crue
36501|v|g|366|15.9|0|0|Oie, viande et peau crues
36600|v|g|213|18|0|0|Pigeon, viande crue
36700|v|g|128|22|0|0|Pintade, viande crue
36702|v|g|107|25.1|0|0|Pintade, poitrine crue
36703|v|g|118|22.8|0.2|0|Pintade, cuisse crue
36800|v|g|159|20.2|0|0|Autruche, viande crue
40002|v|g|121|10.4||0|Cervelle, agneau, crue
40005|v|g|128|10.3||0|Cervelle, porc, crue
40006|v|g|116|10.3||0|Cervelle, veau, crue
40052|v|g|103|18.5|0|0|Coeur, boeuf, cru
40054|v|g|149|15.6||0|Coeur, poulet, cru
40055|v|g|135|16.7|0|0|Coeur, dinde, cru
40058|v|g|118|16.5|0.2|0|Coeur, agneau, cru
40060|v|g|114|17.3|0|0|Coeur, porc, cru
40062|v|g|105|17.2||0|Coeur, veau, cru
40102|v|g|137|21.8|0.2|0|Foie, agneau, cru
40104|v|g|136|21|0|0|Foie, génisse, cru
40106|v|g|120|15.5|0|0|Foie, veau, cru
40108|v|g|134|21.5|0|0|Foie, volaille, cru
40110|v|g|134|19|3.8|0|Foie, lapin, cru
40111|v|g|114|16.9|0|0|Foie, poulet, cru
40115|v|g|123|18.3|0|0|Foie, dinde, cru
40119|v|g|124|20.6|1.1|0|Foie, porc, cru
40120|v|g|129|16.4||0|Foie, oie, cru
40121|v|g|131|18.7||0|Foie, canard, cru
40202|v|g|195|16.8|0.3|0|Langue, boeuf, crue
40204|v|g|181|16.9||0|Langue, veau, crue
40205|v|g|222|16.3|0|0|Langue, porc, crue
40207|v|g|167|15.4|0|0|Langue, agneau, crue
40302|v|g|148|14.8|0|0|Ris, agneau, cru
40304|v|g|96.5|17.2|0|0|Ris, veau, cru
40402|v|g|95.7|17.1|0|0|Rognon, boeuf, cru
40404|v|g|99.5|16.5|0|0|Rognon, porc, cru
40407|v|g|93.9|14.7|0|0|Rognon, agneau, cru
40409|v|g|94.5|15.8||0|Rognon, veau, cru
40502|v|g|81.5|12.1|0|0|Tripes, boeuf, crues
40600|v|g|82.1|19.5|0.8|0|Sang, boeuf, cru
40700|v|g|99.1|16.8|0|0|Gésier, poulet, cru
30900|v|g|241|18.6|0.7|0.3|Charcuterie (aliment moyen)
8429|v|g|151|19|0.3|0|Jambon persillé en gelée
28700|v|g|163|18.8|1|0|Jambon de porc à cuire ou jambon à rôtir/cuire au four
28727|v|g|118|23.1|0|0|Filet de bacon
28803|v|g|135|20|0.6|0.1|Jambon cuit, fumé
28900|v|g|113|21|0.7|0|Jambon cuit, supérieur
28901|v|g|118|20.4|0.9|0.2|Jambon cuit, supérieur, avec couenne
28902|v|g|117|20.5|0.8|0.1|Jambon cuit, supérieur, découenné
28905|v|g|198|21.6|0|0|Jambon à l’os braisé
28906|v|g|115|20.3|0.1|0.3|Jambon cuit, supérieur, découenné dégraissé
28907|v|g|121|20.8|0.7|0|Jambon cuit, supérieur, dégraissé découenne, à teneur réduite en sel
28910|v|g|125|19.5|1.7|0.1|Jambon cuit, choix
28911|v|g|124|18|1.4|0|Épaule de porc, cuite, choix, découennée dégraissée
28912|v|g|137|19.4|0|0|Jambon cuit, choix, avec couenne
28913|v|g|115|19.6|1.3|0.1|Jambon cuit, choix, découenné dégraissé
28917|v|g|182|20.3||0|Rond de jambon cuit
28922|v|g|120|17.9|1.7|0.4|Dés, allumettes, râpé ou haché de jambon
28924|v|g|123|13.7|2.9|1.3|Épaule de porc, cuite, standard, découennée dégraissée
28925|v|g|115|20||0|Jambon cuit, de Paris, découenné dégraissé
28929|v|g|132|18|1.2|0.5|Dés, allumettes, râpé ou haché de jambon de volaille
28960|v|g|157|20|0.7|0.4|Jambonneau, cuit
28963|v|g|105|20.7|1.1|0.5|Jambon de poulet ou blanc de poulet en tranche
28964|v|g|99.3|20.9|0|0.4|Jambon de dinde ou blanc de dinde en tranche
28965|v|g|108|21.3|1.2|0.7|Jambon de volaille ou blanc de volaille, à teneur réduite en sel, en tranche
28800|v|g|239|25.9|0.8|0|Jambon cru
28801|v|g|246|24.2|0.5|0|Jambon cru fumé
28804|v|g|142|27.7||0|Jambon cru fumé, allégé en matière grasse
28811|v|g|243|28|0.5|0|Jambon de Bayonne
28812|v|g|230|28.7|0.3|0|Jambon sec
28844|v|g|248|27.2|0.3|0|Jambon sec de Parme
28845|v|g|235|30.4|0.4|0|Jambon sec Serrano
28850|v|g|284|25|0.5|0|Coppa
28858|v|g|349|20.2|0.4|0|Pancetta ou poitrine roulée sèche
30300|v|g|418|24.2|2.5|0.7|Saucisson sec
30301|v|g|417|28.7|1.4|0|Saucisson sec pur porc
30302|v|g|368|27.7|1.9|0|Saucisson sec pur porc, qualité supérieure
30304|v|g|392|24.2|1.5|0|Rosette ou fuseau
30308|v|g|255|12.8|0.8|1|Saucisson sec de Lyon pur porc
30309|v|g|460|27.3|1.2|0.6|Saucisse sèche
30311|v|g|477|27.7|1|0.8|Saucisson sec aux noix et/ou noisettes
30314|v|g|286|34.6|1.6|0.5|Saucisson sec allégé en matière grasse
30005|v|g|283|18.8|0.4|0|Chipolata cuite
30011|v|g|279|18.8|0.6|0|Saucisse de Toulouse cuite
30050|v|g|323|14.7||0|Chair à saucisse crue
30051|v|g|258|16.9||0|Chair à saucisse, pur porc, crue
30052|v|g|309|11.8||2.6|Farce porc et boeuf crue
30102|v|g|336|15.6|0|0|Saucisse fumée à cuire
30104|v|g|398|16|0.5|0|Saucisse de Morteau
30105|v|g|322|17.3|0.5|0|Saucisse de Montbéliard, à cuire
30108|v|g|323|15.2|0|0|Saucisse de Morteau bouillie/cuite à l’eau
30110|v|g|321|13.3|0.5|0|Saucisse de Toulouse crue
30115|v|g|253|15.8|0.3|0.4|Chipolata crue
30125|v|g|300|19||0|Saucisse alsacienne fumée ou gendarme
30130|v|g|239|15.6|0.9|0|Saucisse de volaille façon charcutière
30131|v|g|236|14|1|0|Saucisse de volaille type knack
30134|v|g|279|13.7|1|0|Saucisse de Francfort
30150|v|g|301|13.8|1.1|0|Merguez crue
30151|v|g|381|12.8||0|Merguez crue (aliment moyen)
30152|v|g|436|11||0|Merguez, pur boeuf, crue
30153|v|g|415|11.5||0|Merguez, boeuf et porc, crue
30154|v|g|358|14.6||0|Merguez, boeuf, mouton et porc, crue
30155|v|g|283|19.8|1.6|0|Merguez, boeuf et mouton, cuite
30156|v|g|315|14|0|0|Merguez, boeuf et mouton, crue
30176|v|g|374|11.7|0.9|0.3|Saucisse de foie
30177|v|g|342|18||0|Diot cru
30742|v|g|291|12.4|1.1|1.4|Saucisse de Strasbourg ou knack, à cuire
30743|v|g|284|12|1.4|0.8|Saucisse de Strasbourg ou knack, à teneur réduite en sel, à cuire
30746|v|g|290|12.7|1.1|0.3|Saucisse cocktail
30750|v|g|233|10.3||0|Saucisse viennoise crue
30764|v|g|236|15.7|0.7|0|Saucisse de jambon pur porc
30766|v|g|319|13||0|Saucisse de bière
30778|v|g|294|15.3||0|Saucisse de langue à la pistache
30780|v|g|286|17.4|0.8|0.2|Saucisse (aliment moyen)
8120|v|g|320|15.4|1|0.5|Confit de foie de porc
8125|v|g|361|13.7|0.4|1|Confit de foie de volaille
8201|v|g|358|10.1||0|Pâté au poivre vert
8206|v|g|302|14.7|0.4|0.4|Pâté au jambon
8211|v|g|323|15.5|0.6|0|Pâté ou terrine de campagne
8212|v|g|324|13.8|1.8|0.2|Pâté ou terrine de campagne, à teneur réduite en sel
8214|v|g|363|11|1|0.5|Pâté breton
8232|v|g|322|13.2|0.5|0.5|Terrine de canard
8240|v|g|286|14.7|0.7|0.1|Pâté de lapin
8242|v|g|266|19|1|1|Terrine de lapin
8245|v|g|293|14.2|1.7|0.5|Pâté de gibier
8250|v|g|328|12.6|1.9|0.6|Pâté ou terrine aux champignons (forestier)
8300|v|g|358|13|1.6|0.3|Pâté de foie de porc, supérieur
8305|v|g|355|10.8|1.4|0.2|Pâté de foie de porc
8312|v|g|324|11.1|2.2|0.7|Mousse de foie de porc supérieure ou crème de foie
8313|v|g|286|12|1.9|0.8|Mousse de foie de porc
8315|v|g|394|10.1|2|0.5|Mousse de canard
8316|v|g|316|13.7|0.6|0.8|Pâté de foie de volaille
8326|v|g|459|11.4||0|Pâté de foie d’oie
8332|v|g|325|14.6|0.8|0.1|Pâté (aliment moyen)
8391|v|g|303|10|1.5|1.5|Pâté en croûte
8000|v|g|391|13|0|0|Rillettes traditionnelles de porc
8001|v|g|413|16.7|0|0.2|Rillettes pur porc
8002|v|g|402|15.5|0.1|0.1|Rillettes supérieures de porc
8010|v|g|522|18||0|Rillettes de Tours (porc)
8015|v|g|420|15.6|0.1|0.2|Rillettes du Mans (porc)
8025|v|g|417|14.7||0|Rillettes pur oie
8026|v|g|377|15.3|0|0|Rillettes de canard
8030|v|g|364|14.9||0|Rillettes d’oie
8040|v|g|340|16.4|0.4|0.2|Rillettes de poulet
8903|v|g|169|3.5|0.9|1.4|Quenelle de veau en sauce, appertisée
8910|v|g|189|9.4|1.2|1.1|Quenelle de volaille, à cuire
8912|v|g|138|3.5|1.9|1.2|Quenelle de volaille en sauce, appertisée
8932|v|g|135|3.8|1|0.7|Quenelle de poisson en sauce, appertisée
8933|v|g|245|8.1|1.9|2.1|Quenelle de poisson, à cuire
8937|v|g|226|6.9|0.7|1.1|Quenelle nature, à cuire
8109|v|g|195|32||0|Confit de canard, viande (cuisse), sans peau, appertisé, réchauffé
8110|v|g|273|25.7|0.1|0.4|Confit de canard, appertisé
8111|v|g|362|18|0.5|0|Canard, magret fumé
8321|v|g|526|8.4|0|0.3|Foie gras, canard, entier, cuit
8323|v|g|478|5.8|1.1|0.3|Foie gras, canard, bloc, sans morceaux
8324|v|g|488|6.9|1.4|0|Foie gras, canard, bloc, 30% de morceaux
8325|v|g|488|6.4|1.2|0|Foie gras, canard, bloc, 50% de morceaux
8328|v|g|600|5.9|1.1|0|Foie gras, canard, cru
8331|v|g|488|6.9|1.4|0|Foie gras, canard, bloc (aliment moyen)
8350|v|g|109|22|1|0.4|Galantine
8373|v|g|287|15.3|0.7|1.2|Roulade de porc pistachée
8395|v|g|236|14.4|1.8|0.8|Jambon en croûte
8400|v|g|184|13.8|0|0|Fromage de tête
8450|v|g|151|26.2||0|Museau de boeuf
8500|v|g|211|18.4||0|Andouille
8501|v|g|234|18||0|Andouille de Guéméné
8504|v|g|270|22.5|0||Andouille, réchauffée à la poêle
8512|v|g|238|19||0|Andouille de Vire
8550|v|g|225|18.8|0|0.7|Andouillette, à cuire
8551|v|g|301|24.5|0||Andouillette, grillée/poêlée
8552|v|g|256|19.7|0|0.9|Andouillette de Troyes, à cuire
8703|v|g|297|12.2|0.2|1.4|Boudin noir, à cuire
8704|v|g|246|11.9|2.9|0|Boudin noir, grillé/poêlé
8705|v|g|238|11.3|2.6|0|Boudin, grillé/poêlé (aliment moyen)
8742|v|g|231|11.5|5.1|0|Boudin antillais, à cuire
8800|v|g|220|9.9|2|0|Boudin blanc, grillé/poêlé
8801|v|g|244|10|3.6|0|Boudin blanc, à cuire
8803|v|g|247|10.6|1.7|1.4|Boudin blanc truffé, à cuire
28501|v|g|269|16.6|0.8|0.4|Lardon nature, cru
28502|v|g|303|15.6|0.8|1|Poitrine de porc en salaison, fumée, crue
28503|v|g|172|32.8|0|0|Bresaola
28504|v|g|324|23.8||0|Lardon nature, cuit
28505|v|g|191|23.2|0|0|Corned-beef, appertisé
28507|v|g|288|15.7|0.7|0.3|Poitrine de porc en salaison, nature, crue
28530|v|g|228|22.5||0|Oreille de porc demi-sel
28540|v|g|137|11.6|0|0|Pied de porc demi-sel
28550|v|g|270|16.8|0.6|0|Poitrine de porc demi-sel
28720|v|g|272|16.7|0.3|0.3|Lardon fumé, cru
28723|v|g|246|17.9|0.6|0.1|Lardon, cru, à teneur réduite en sel
28725|v|g|277|14.7|0.9|0|Lardon fumé, cuit
28860|v|g|207|38.9|0.6|0|Viande des Grisons
28927|v|g|137|17.7|1.4|0.6|Haché de volaille
28976|v|g|109|22|1|0.4|Rôti de volaille en salaison, cuit
30312|v|g|374|23.5|1.1|0.8|Pavé au poivre (charcuterie)
30315|v|g|425|23.5|1.2|0.9|Chorizo
30316|v|g|474|20.9|1.9|0.5|Chorizo supérieur, doux ou fort, type saucisse sèche
30317|v|g|320|22.6|1.5|0.3|Chorizo supérieur, doux ou fort, type charcuterie en tranches
30350|v|g|457|17.7|0|0|Salami
30351|v|g|446|17|0.5|0.5|Salami pur porc
30366|v|g|455|14.5|0.5|0|Salami type danois
30700|v|g|276|15|0.6|0.6|Saucisson à l’ail
30701|v|g|322|13.8||0|Saucisson pur porc cuit
30707|v|g|303|14.7|3.8|2|Saucisson brioché, cuit
30730|v|g|278|11.9|0.6|0.4|Cervelas
30731|v|g|305|13|0.6|0.6|Cervelas obernois
30732|v|g|297|12.5||0|Cervelas à l’ail, pur porc
30789|v|g|310|15.2|0.7|0|Mortadelle
30790|v|g|310|14.8|1|0|Mortadelle, pur porc
30791|v|g|304|16.4|0|0|Mortadelle, porc et boeuf
30797|v|g|317|14.4|0.4|2|Mortadelle pistachée pur porc
30801|v|g|244|14.2|1.4|0|Saucisson de cheval type cervelas
1030|v|g|242|29.7|0.9|3.2|Fines tranches végétales, préemballées
1031|v|g|197|3.6|1.5|3|Spécialité végétale type pâté, préemballée
20337|v|g|228|14.6|0.5||Saucisse végétale au tofu (convient aux véganes ou végétaliens), préemballée
20338|v|g|133|12.1|1||Quenelle au tofu (ne convient pas aux véganes ou végétaliens), préemballée
25232|v|g|250|29.1|1.7|4.6|Saucisse végétale au blé ou seitan, préemballé
1032|v|g|214|15|0.7|4.5|Haché à base de boeuf et soja, préemballé
1034|v|g|208|12.1|0.6|1.1|Saucisse de volaille type knack (contenant du soja), préemballée
25990|v|g|109|23.7|0|0|Mahi-mahi, chair, cuit
25996|v|g|205|23.2|0|0|Saumon, cuit, sans précision (aliment moyen)
25997|v|g|100|23.3|0|0|Cabillaud, cuit, sans précision (aliment moyen)
26003|v|g|93|19|0|0|Carrelet ou plie ou plie commune, cuit à la vapeur
26008|v|g|89|20.9|0|0|Églefin, cuit à la vapeur
26012|v|g|201|23|0|0|Hareng, frit
26014|v|g|193|21.6|0|0|Hareng, grillé/poêlé
26015|v|g|99.7|23.1|0|0|Lieu noir, cuit
26017|v|g|97.7|17.4|0|0|Limande-sole, cuite à la vapeur
26019|v|g|228|21.5|0|0|Maquereau, rôti/cuit au four
26020|v|g|186|23.6|0|0|Maquereau, frit
26021|v|g|127|23.1|0|0|Merlan, frit
26022|v|g|98.3|23|0|0|Merlan, cuit à la vapeur
26023|v|g|94.6|22.3|0|0|Cabillaud, rôti/cuit au four
26024|v|g|113|26|0|0|Morue, salée, bouillie/cuite à l’eau
26025|v|g|106|24.5|0|0|Cabillaud, cuit à la vapeur
26026|v|g|143|24.8|0|0|Mulet, rôti/cuit au four
26031|v|g|96.3|23|0|0|Raie, rôtie/cuite au four
26033|v|g|104|25.4|0|0|Roussette ou petite roussette ou saumonette, cuite
26038|v|g|199|23|0|0|Saumon, cuit à la vapeur
26041|v|g|136|29.9|0|0|Thon, rôti/cuit au four
26059|v|g|94.6|20.3|0|0|Sole, cuite à la vapeur
26060|v|g|78.2|15.7|0|0|Sole, rôtie/cuite au four
26061|v|g|69|15|0|0|Sole, bouillie/cuite à l’eau
26062|v|g|72.2|15.8|0|0|Sole, frite
26073|v|g|97.8|23.2|0|0|Raie, cuite au court-bouillon
26081|v|g|98.2|23|0|0|Lotte ou baudroie, grillée/poêlée
26093|v|g|266|28.7|0|0|Espadon, rôti/cuit au four
26094|v|g|121|21.3|0|0|Turbot, rôti/cuit au four
26120|v|g|112|21.2|0|0|Merlu, cuit à l’étouffée
26126|v|g|84.9|20|0|0|Églefin, grillé/poêlé
26136|v|g|194|25.1|0|0|Sardine, grillée/poêlée
26147|v|g|121|26.3|0|0|Vivaneau, cuit
26148|v|g|126|24.6|0|0|Rascasse ou rascasse de profondeur, cuite à la vapeur
26192|v|g|97.8|24.4|0|0|Lieu jaune ou colin, cuit
26211|v|g|200|24.2|0|0|Saumon, élevage, cuit au micro-onde
26217|v|g|193|25|0|0|Saumon, élevage, bouilli/cuit à l’eau
26222|v|g|127|22.9|0|0|Dorade grise ou daurade grise ou griset, rôtie/cuite au four
26229|v|g|223|25.5|0|0|Saumon, grillé/poêlé
26230|v|g|214|22.1|0|0|Saumon, élevage, rôti/cuit au four
26234|v|g|98|24.5|0|0|Julienne ou lingue, cuite
26247|v|g|179|17.3|0|0|Flétan du Groënland ou flétan noir ou flétan commun, cuit à la vapeur
26248|v|g|94.4|23.6|0|0|Sole, grillée/poêlée
26998|v|g|146|22|0|0|Truite saumonée, sautée/poêlée
26999|v|g|213|22.1|0|0|Anguille, cuite (aliment moyen)
27000|v|g|229|23.6|0|0|Anguille, rôtie/cuite au four
27001|v|g|197|20.5|0|0|Anguille, bouillie/cuite à l’eau
27002|v|g|100|23.1|0|0|Brochet, rôti/cuit au four
27004|v|g|151|21.6|0|0|Carpe, rôtie/cuite au four
27005|v|g|119|22.1|0|0|Perche ou perche européenne, rôtie/cuite au four
27006|v|g|183|26.6|0|0|Truite, rôtie/cuite au four
27007|v|g|99.4|19|0|0|Truite ou truite fario, cuite à la vapeur
27014|v|g|143|21.5|0|0|Truite arc en ciel, élevage, rôtie/cuite au four
27015|v|g|117|20|0|0|Truite arc en ciel, élevage, cuite à la vapeur
27018|v|g|79|17.5|0|0|Pangas, poisson-chat, machoiron, cuit
27030|v|g|151|22.2|0|0|Bar commun ou loup, rôti/cuit au four
27031|v|g|148|23.6|0|0|Dorade royale ou daurade ou vraie daurade, rôtie/cuite au four
25991|v|g|84.9|18.5|0|0|Mahi-mahi, chair, cru
26001|v|g|113|20.3|0|0|Bar rayé ou bar d’Amérique, cru
26006|v|g|72.6|16.3|0|0|Lieu ou colin d’Alaska, cru
26009|v|g|96.5|21.2|0|0|Flétan de l’Atlantique ou flétan, cru
26011|v|g|176|17.7|0|0|Hareng, cru
26018|v|g|67|15.1|0|0|Lotte ou baudroie, crue
26036|v|g|193|20.5|0|0|Saumon, élevage, cru
26042|v|g|91.5|17.2|0|0|Turbot, sauvage, cru
26043|v|g|77.4|18.1|0|0|Cabillaud, cru
26044|v|g|82.6|17.6|0|0|Merlu, cru
26047|v|g|82.4|19.8|0|0|Lieu noir, surgelé, cru
26048|v|g|88.8|15.1|0|0|Merlu, filet, surgelé, cru
26051|v|g|198|18.1|0|0|Maquereau, cru
26052|v|g|91.9|21.4|0|0|Raie, crue
26053|v|g|155|24|0|0|Thon, cru
26055|v|g|88.6|20|0|0|Carrelet ou plie ou plie commune, cru
26057|v|g|80.8|18.3|0|0|Limande, crue
26058|v|g|77.3|18|0|0|Sole, crue
26063|v|g|87.6|18.9|0|0|Rascasse ou rascasse de profondeur, crue
26064|v|g|112|25|0|0|Thon albacore, cru
26065|v|g|160|19.5|0|0|Sardine, crue
26068|v|g|97.1|22|0|0|Thon listao ou bonite à ventre rayé, cru
26069|v|g|157|23.3|0|0|Thon rouge, cru
26072|v|g|86.1|19.1|0|0|Bar commun ou loup, cru
26074|v|g|97.8|23.3|0|0|Roussette ou petite roussette ou saumonette, crue
26075|v|g|89.9|16.6|0|0|Loup de l’Atlantique, cru
26076|v|g|121|27.2|0|0|Thon germon ou thon blanc, cru
26079|v|g|129|18.6|0|0|Anchois, cru
26080|v|g|95.6|18.1|0|0|Dorade royale ou daurade ou vraie daurade, sauvage, crue
26082|v|g|134|18.9|0|0|Espadon, cru
26083|v|g|85.4|17.5|0|0|Éperlan, cru
26084|v|g|93.4|19.9|0|0|Cardine franche, crue
26085|v|g|158|18.4|0|0|Rouget-barbet de roche, cru
26088|v|g|129|20.9|0|0|Dorade royale ou daurade ou vraie daurade, élevage, crue
26091|v|g|118|20.1|0|0|Mulet, cru
26092|v|g|114|19.6|0|0|Truite de mer, crue
26095|v|g|79.2|18.8|0|0|Merlan, cru
26099|v|g|129|20.5|0||Dorade grise ou daurade grise, ou griset, crue
26100|v|g|92.1|17.9|0|0|Bogue, crue
26101|v|g|161|22.3|0|0|Bonite ou bonite à dos rayé, crue
26102|v|g|135|22.1|0|0|Maquereau espagnol ou maquereau blanc ou billard, cru
26103|v|g|102|17|0|0|Denté ou denté commun, cru
26104|v|g|86.7|19.9|0|0|Saint-Pierre, cru
26106|v|g|108|19|0|0|Grondin, cru
26107|v|g|87.2|20|0|0|Corb, cru
26108|v|g|90|18.7|0|0|Capelan, cru
26109|v|g|102|21|0|0|Dorade rose ou daurade rose ou pageot rose, crue
26110|v|g|143|24.1|0|0|Rouget-barbet de roche, vapeur
26111|v|g|96.5|18|0|0|Saupe, crue
26113|v|g|116|19|0|0|Chinchard, cru
26122|v|g|76.2|17.3|0|0|Églefin, cru
26125|v|g|64.8|15.3|0|0|Cabillaud ou morue du Pacifique, cru
26127|v|g|127|18.3|0|0|Congre ou congre commun, cru
26128|v|g|68.9|15.4|0|0|Grenadier (de roche), cru
26129|v|g|75.5|17.7|0|0|Lieu jaune ou colin, cru
26130|v|g|80.8|19.2|0|0|Julienne ou lingue, crue
26133|v|g|81.3|19.7|0|0|Tacaud, cru
26134|v|g|82.5|18.8|0|0|Lieu noir, cru
26135|v|g|80.6|17|0|0|Limande-sole, crue
26141|v|g|623|5|0|0|Foie de morue, cru
26146|v|g|94.1|20.5|0|0|Vivaneau, cru
26153|v|g|125|18|0|0|Sabre, cru
26154|v|g|168|13.5|0|0|Flétan du Groënland ou flétan noir ou flétan commun, cru
26157|v|g|104|19.9|0|0|Carangue, cru
26159|v|g|70.9|17.5|0|0|Coulirou, cru
26161|v|g|166|21|0|0|Saumon, sauvage, cru
26162|v|g|115|20.8|0|0|Requin, cru
26166|v|g|145|20|0|0|Orphie commune, crue
26168|v|g|168|10|0|0|Lompe, crue
26170|v|g|108|16.9|0|0|Brème, cru
26171|v|g|103|19.8|0|0|Omble chevalier, cru
26172|v|g|108|16.3|0|0|Loup tacheté, cru
26173|v|g|189|19.8|0|0|Sprat, cru
26174|v|g|85.5|17.9|0|0|Turbot, cru
26175|v|g|115|20.5|0|0|Corégone lavaret ou lavaret, cru
26178|v|g|85.2|18.6|0|0|Mérou, cru
26194|v|g|79.6|18.9|0|0|Lingue bleue, crue
26200|v|g|70.3|15.7|0|0|Sole tropicale ou sole-langue, crue
26201|v|g|109|18.3|0|0|Turbot, élevage, cru
26205|v|g|97.9|20.1|0|0|Bar commun ou loup (Méditerranée), sauvage, cru
26206|v|g|124|21.4|0|0|Bar commun ou loup (Méditerranée), élevage, cru
26208|v|g|70.2|16.7|0|0|Baudroie rousse ou Lotte, crue
26210|v|g|89.5|18.8|0|0|Sébaste du nord ou grand sébaste, ou dorade sébaste, ou daurade sébaste, crue
26213|v|g|92.3|17.8|0|0|Hoki, tout lieu de pêche, cru
26214|v|g|75.5|15.6|0|0|Hoki de Nouvelle-Zélande, cru
26219|v|g|97.4|20.3|0|0|Grondin perlon, cru
26223|v|g|147|21.4|0|0|Saumon argenté du Pacifique (coho), cru
26233|v|g|78|16.1|0|0|Merlu blanc du Cap, surgelé, cru
26235|v|g|96.7|18.7|0|0|Chinchard maigre, cru
26236|v|g|147|19.6|0|0|Chinchard gras, cru
26237|v|g|111|18.3|0|0|Hareng maigre, cru
26238|v|g|175|18.7|0|0|Hareng gras, cru
26240|v|g|88.9|17.5|0|0|Joëls (petits poissons entiers) pour friture, crus
26241|v|g|73.5|15|0|0|Empereur, filet, sans peau, cru
26244|v|g|96.7|16.3|0|0|Rouget-barbet, filet avec peau, surgelé, cru (Thaïlande,Vietnam, Sénégal…)
27003|v|g|114|17.7|0|0|Carpe, élevage, crue
27008|v|g|133|19.3|0|0|Truite ou truite fario, élevage, crue
27009|v|g|132|19|0|0|Truite arc en ciel, élevage, crue
27010|v|g|84.6|17.9|0|0|Perche ou perche européenne, crue
27011|v|g|87.7|18.8|0|0|Brochet, cru
27012|v|g|127|17.7|0|0|Esturgeon d’Europe occidentale, cru
27016|v|g|240|16.1|0|0|Anguille, crue
27017|v|g|65.2|13.5|0|0|Pangas, poisson-chat, machoiron, cru
27019|v|g|91.6|18.1|0|0|Tilapia, cru
27021|v|g|143|19.2|0|0|Truite saumonée, crue
27023|v|g|77|17.8|0|0|Lotte de rivière, crue
27024|v|g|87.2|18.3|0|0|Sandre, cru
27025|v|g|82.4|19.1|0|0|Perche du Nil, crue
10000|v|g|109|16.3|0|0|Bigorneau, cuit
10004|v|g|110|20.2|0|0|Coquille Saint-Jacques, noix et corail, cuite
10006|v|g|89.4|19.4|0|0|Crevette grise, cuite
10007|v|g|91.3|20.5|0|0|Crevette, cuite
10009|v|g|90.9|19.6|0|0|Homard, bouilli/cuit à l’eau
10013|v|g|108|17.2|0|0|Moule, bouillie/cuite à l’eau
10020|v|g|97.7|20.7|0|0|Bulot ou buccin, cuit
10022|v|g|106|21.8|0|0|Langouste, bouillie/cuite à l’eau
10025|v|g|124|19.5|0|0|Crabe ou tourteau, bouilli/cuit à l’eau
10027|v|g|99.2|16.2|0|0|Clam, praire ou palourde, bouilli/cuit à l’eau
10031|v|g|73.5|16.3|0|0|Écrevisse, cuite
10033|v|g|103|22.8|0|0|Crevette bouquet, sauvage, cuite
10034|v|g|86.9|13.6|0|0|Coque, cuite
10037|v|g|149|32.5|0|0|Calmar ou calamar ou encornet, bouilli/cuit à l’eau
10043|v|g|103|19.5|0|0|Fruits de mer (aliment moyen)
10044|v|g|92.6|20.9|0|0|Langoustine, bouillie/cuite à l’eau
10057|v|g|108|18.3|0|0|Araignée de mer, bouillie/cuite à l’eau
10061|v|g|97.5|22.1|0|0|Crevette blanche ou crevette tropicale (rose), élevage, cuite
10062|v|g|101|22.6|0|0|Crevette tropicale (tigrée), élevage, cuite
10064|v|g|117|26.6|0|0|Crevette tropicale (rose), cuite (Penaeus brasiliensis)
10079|v|g|156|29.8|0|0|Poulpe, cuit
10080|v|g|79.5|13.5|0|0|Fruits de mer, mélange ou cocktail, surgelés, cuits
10084|v|g|173|17.9|0|0|Calmar ou calamar ou encornet, frit ou poêlé avec matière grasse
10086|v|g|92.5|18.3|0.1|0.1|Crevettes, décortiquées, cuites, réfrigérées, préemballées
10088|v|g|82.7|18.6|0.1|0.1|Ecrevisses, décortiquées, cuites, réfrigérées, préemballées
10089|v|g|91.7|20.7|0.1|0|Crevettes grises, décortiquées, cuites, réfrigérées, préemballées
10099|v|g|84.7|16.6|0|0|Escargot, cuit
10100|v|g|97.3|22|0|0|Crevette sauvage, cuite
10101|v|g|100|22.5|0|0|Crevette, élevage, cuite (aliment moyen)
34501|v|g|95.7|21.9|0|0|Grenouille, cuisse, grillée/poêlée
10001|v|g|77|14.4|0|0|Calmar ou calamar ou encornet, cru
10003|v|g|83|17|0|0|Coquille Saint-Jacques, noix et corail, crue
10008|v|g|77.9|16.1|0|0|Escargot, cru
10010|v|g|85.5|17.9|0|0|Homard, cru
10011|v|g|67.2|8.6|0|0|Huître, sans précision, crue
10014|v|g|71.8|11.2|0|0|Moule commune, crue
10015|v|g|86.9|17.7|0|0|Langouste, crue
10016|v|g|76.3|16.2|0|0|Seiche, crue
10017|v|g|80.5|11.5|0|0|Clam, praire ou palourde, cru
10018|v|g|60.1|12.9|0|0|Poulpe, cru
10019|v|g|131|23.8|0|0|Bulot ou buccin, cru
10021|v|g|99|19.7|0|0|Crevette, crue
10024|v|g|89.8|19.1|0|0|Langoustine, crue
10026|v|g|68.7|10.7|0|0|Moule de Méditerranée, crue
10030|v|g|68.3|14.8|0|0|Écrevisse, crue
10035|v|g|67.2|8.6|0|0|Huître creuse, crue
10036|v|g|53.5|10.2|0|0|Huître plate, crue
10038|v|g|105|23.4|0|0|Crevette, surgelée, crue
10039|v|g|104|19.5|0|0|Crabe, cru
10041|v|g|99.6|14.4|0|0|Ormeau, cru
10045|v|g|83.6|17.9|0|0|Coquille Saint-Jacques, noix, crue
10048|v|g|81.3|17.3|0|0|Pecten d’Amérique ou peigne du Canada, noix, crue
10049|v|g|88.7|17.5|0|0|Pétoncle ou peigne du Pérou, noix, crue
34500|v|g|70|16.2|0|0|Grenouille, cuisse, crue
8059|v|g|210|9.2|1.7|2.6|Rillettes de crabe, préemballées
8080|v|g|242|13.9|0.3|0|Rillettes de poisson, préemballées
8081|v|g|242|12.9|1.5|1.2|Rillettes de saumon, préemballées
8082|v|g|235|13.6|1.2|1.7|Rillettes de thon, préemballées
8083|v|g|246|11|0|0|Rillettes de maquereau, préemballées
8290|v|g|501|7.7|0.7|0.4|Tarama, au saumon fumé, préemballé
8291|v|g|205|9|1.6|1.4|Terrine de poisson, préemballée
8292|v|g|190|9.1|1.7|1.2|Terrine de fruits de mer (par ex. de Saint-Jacques), avec ou sans poisson, préemballée
8293|v|g|518|6.1|0.6|0.5|Tarama, aux oeufs de cabillaud, préemballé
10002|v|g|229|8.7|2.5|1|Calmar ou calamar ou encornet, à la romaine (beignet), préemballé
10005|v|g|97.8|18.1|0|0|Crabe, miettes et ou pattes décortiquées, appertisé, égoutté
10012|v|g|282|10.9|0|0|Langoustine, panée, frite
10023|v|g|260|6.5|11|1|Beignet de crevette
10028|v|g|97.6|16.1|0.5|1.9|Moules, au naturel, appertisées, égouttées
10042|v|g|275|12.9|0|1.2|Escargot en sauce au beurre persillé, préemballé, cuit
10081|v|g|75.4|9.6|3|1.2|Moules à la sauce catalane ou escabèche (tomate), appertisée, égouttée
25433|v|g|275|12.4|2.5|3|Accra de poisson, préemballé
25537|v|g|238|16.9||0.3|Carpaccio de saumon avec marinade, fait maison
25992|v|g|199|22.6|0.6|0|Saumon fumé, aux cinq baies
25993|v|g|201|21.2|0.4|0|Saumon fumé, à l’aneth et au citron
25994|v|g|259|18.8|0.8|0.6|Maquereau, filet grillé, appertisé, en sauce, égoutté
25998|v|g|163|18.1|0.2||Hareng fumé, doux
25999|v|g|195|22.9||1|Anchois, filets, roulés aux câpres, salés, à l’huile, semi-conserve, égouttés
26000|v|g|167|20.6|0|0|Anchois, filets, marinés à l’huile, semi-conserve, égouttés
26002|v|g|271|14.3|0|1|Carrelet ou plie ou plie commune, pané, frit
26004|v|g|77.8|10.4|0.2|0.4|Oeufs de lompe ou oeufs de lump, semi-conserve
26005|v|g|254|25|0|0|Caviar, semi-conserve
26010|v|g|189|13.7|0.9|0|Hareng mariné ou rollmops, préemballé
26013|v|g|167|16.5|0|0|Hareng fumé, au naturel
26016|v|g|206|16.7|1|0|Limande-sole, panée, frite
26027|v|g|157|13|1|0|Pilchard, sauce tomate, appertisé, égoutté
26028|v|g|255|13.2|1.1|2.5|Nuggets ou croquette panée de poisson, préemballé
26029|v|g|163|11|2.2|0.9|Poisson pané, surgelé, cru
26030|v|g|194|11.9|0.4|0.8|Poisson pané, frit
26034|v|g|217|23.3|0|0|Sardine, à l’huile, appertisée, égouttée
26035|v|g|194|20.2|0.5|1|Sardine, sauce tomate, appertisée, égouttée
26037|v|g|184|22.2|0.1|0.3|Saumon fumé
26039|v|g|143|26.8|0|0|Thon, au naturel, appertisé, égoutté
26040|v|g|224|23.3|0|0|Sardine, à l’huile d’olive, appertisée, égouttée
26046|v|g|117|7.5|2.7|0.7|Surimi, bâtonnets, tranche ou râpé saveur crabe
26056|v|g|154|29||0|Oeufs de cabillaud, fumés, semi-conserve
26077|v|g|165|30|0|0|Thon germon ou thon blanc, cuit à la vapeur sous pression
26086|v|g|240|17.7|1.9|0.1|Maquereau, filet sauce tomate, appertisé, égoutté
26087|v|g|289|19.8|0|0|Maquereau, fumé
26090|v|g|97|22.6|0|0|Haddock (fumé) ou églefin fumé
26096|v|g|218|20.8|0.8|0.7|Maquereau, filet sauce moutarde, appertisé, égoutté
26097|v|g|202|17.8|0.5|0|Maquereau, filet au vin blanc, appertisé, égoutté
26098|v|g|210|47.6|0|0|Morue, salée, sèche
26119|v|g|144|21|0|0|Saumon, appertisé, égoutté
26123|v|g|221|18.8|0|0|Maquereau, filet (grillé ou non), au naturel, appertisé, égoutté
26124|v|g|190|12.6|1.7|0.9|Merlan, pané
26142|v|g|433|7.2|0|0|Foie de morue, appertisé, égoutté
26151|v|g|209|26.3|0|1|Oeufs de truite, semi-conserve
26152|v|g|81.3|18.3|0|0|Lieu ou colin d’Alaska, fumé
26177|v|g|199|24.9|0|0|Anchois, filets, salés, à l’huile, semi-conserve, égouttés
26179|v|g|192|31.3|0|0|Thon germon ou thon blanc, à l’huile d’olive, appertisé, égoutté
26180|v|g|206|23.3||0|Thon à l’huile de tournesol, entier, appertisé, égoutté
26181|v|g|127|24.8|0|0|Thon albacore, au naturel, appertisé, égoutté
26186|v|g|185|16.3||0|Maquereau, mariné
26231|v|g|202|23.2|0|0|Sardine, filets sans arêtes à l’huile d’olive, appertisés, égouttés
26232|v|g|168|15.1|0|0|Hareng fumé, à l’huile
26239|v|g|148|6.6|2.8||Surimi, fourré au fromage frais
26242|v|g|140|13|3.7|0.7|Thon à la tomate, miettes, appertisées, égouttées
26243|v|g|149|12|3|0|Thon, à la catalane ou à l’escabèche (sauce tomate), appertisé
26245|v|g|227|23.4|0|0|Thon à l’huile de tournesol, miettes, appertisées, égouttées
26275|v|g|240|30.8|0|1|Oeufs de saumon du Pacifique, semi-conserve
26692|v|g|165|19.6||1.1|Anchois, filets, marinés à l’orientale (huile, piments…), semi-conserve, égouttés
26693|v|g|211|24.5|||Anchois, filets, salés, à l’huile de tournesol, semi-conserve, égouttés
26694|v|g|197|25||1.1|Anchois, filets, salés, à l’huile d’olive, semi-conserve, égouttés
26695|v|g|121|23.6|0|0|Saumon, sauvage, fumé
26696|v|g|188|22.1|0|0|Saumon, élevage, fumé
26697|v|g|219|23.5||0|Sardine, à l’huile de tournesol, appertisée, égouttée
26698|v|g|223|21.2||0|Sardine, à l’huile d’arachide, appertisée, égouttée
26700|v|g|186|20.3||0.7|Anchois, filets, marinés, semi-conserve, égouttés (aliment moyen)
27029|v|g|171|22.3|0.2|0.3|Truite, élevage, fumée
22008|f|g|47.3|10.3|0.7|0|Oeuf, blanc (blanc d’oeuf), cuit
22009|f|g|340|16|0.6|0|Oeuf, jaune (jaune d’oeuf), cuit
22010|f|g|134|13.5|0.5|0|Oeuf dur
22011|f|g|139|12.5|0.4|0|Oeuf poché
22014|f|g|142|12.2|0.8|0|Oeuf à la coque
22502|f|g|167|11.9|0.4|0|Oeuf brouillé, avec matière grasse
22505|f|g|157|14.6|0.3|0|Oeuf au plat, sans matière grasse
22000|f|g|140|12.8|0.1|0|Oeuf cru
22001|f|g|48.1|10.9|0.7|0|Oeuf, blanc (blanc d’oeuf), cru
22002|f|g|307|15.5|0.6|0|Oeuf, jaune (jaune d’oeuf), cru
22050|f|g|154|13.1|0.4|0|Oeuf de caille, cru
22060|f|g|181|12.8|0.9|0|Oeuf de cane, cru
22070|f|g|180|13.9|0.9|0|Oeuf d’oie, cru
22080|f|g|166|13.7|1|0|Oeuf de dinde, cru
22003|f|g|667|33.7|0.1|0|Oeuf, jaune (jaune d’oeuf), en poudre
22004|f|g|356|81.1|5.4|0|Oeuf, blanc (blanc d’oeuf), en poudre
22013|f|g|587|48.4|0.3|0|Oeuf, en poudre
22500|f|g|196|13.8|0.3|0|Omelette nature, faite maison
22506|f|g|255|17.7|0.4|0|Omelette au fromage, faite maison
22507|f|g|267|12.5|0.7|0|Omelette aux lardons, faite maison
22508|f|g|125|8.1|0.7|0.5|Omelette aux champignons, faite maison
22509|f|g|147|9.5|0.8|0.6|Omelette à la ciboulette, faite maison
22510|f|g|165|5.6|1.2|2.7|Tortilla espagnole aux oignons (omelette aux pommes de terre et oignons), préemballée
22511|f|g|179|9.6|0.8|1|Omelette, garnitures diverses : légumes, fromages, viandes... (aliment moyen)
19000|f|cl|64.4|3.2||0|Lait de grand mélange, en vrac
19016|f|cl|63.9|3.4|4.3|0|Lait entier (aliment moyen)
19023|f|cl|64.6|3.4|4.6|0|Lait entier, UHT
19024|f|cl|61.8|3.2|3.2|0|Lait entier, pasteurisé
19033|f|cl|47.5|3.4|4.9|0|Lait demi-écrémé (aliment moyen)
19037|f|cl|46.6|3.3|4.5|0|Lait demi-écrémé, UHT, enrichi en vitamine D
19038|f|cl|44.1|3.3|4.5|0|Lait à 1,2% MG, UHT, enrichi en vitamines
19039|f|cl|47.7|3.4|4.9|0|Lait, sans précision sur la teneur en matière grasse, UHT (aliment moyen)
19041|f|cl|47.7|3.4|5|0|Lait demi-écrémé, UHT
19042|f|cl|46.4|3.1|4.8|0|Lait demi-écrémé, pasteurisé
19050|f|cl|34.4|3.5|4.7|0|Lait écrémé, UHT
19051|f|cl|32.7|3.3|4.7|0|Lait écrémé, pasteurisé
19060|f|cl|44.4|3.4|4.7|0|Lait demi-écrémé (ou à teneur en matière grasse légèrement inférieure), UHT, à teneur réduite en lactose
19200|f|cl|64.6|2.9|4.2|0|Lait de chèvre, entier, UHT
19201|f|cl|45.8|3.7|4.1|0|Lait de chèvre, demi-écrémé, UHT
19202|f|cl|57.4|3.1|4|0|Lait de chèvre, entier, cru
19225|f|cl|50|2.4|6.2|0|Lait de jument, entier
19250|f|cl|103|5.6|4.5|0|Lait de brebis, entier
19021|f|g|508|26|39.9|0|Lait en poudre, entier
19026|f|cl|119|6.3|9.5||Lait concentré sans sucres ajoutés, entier
19027|f|g|327|7.5|56.5|0|Lait concentré sucré, entier
19044|f|g|459|30.8|43.4|0|Lait en poudre, demi-écrémé
19054|f|g|361|34.6|53.1|0|Lait en poudre, écrémé
19500|f|g|27.5|2.8|3.6|0.3|Lait fermenté à boire, aromatisé, avec édulcorants, allégé en sucres, 0% MG, au L Casei
19508|f|g|65.9|3.1|9.7|0.1|Lait fermenté ou yaourt à boire, aromatisé, sucré
19516|f|g|69.7|3|10.8|0|Lait fermenté à boire, aromatisé, sucré, au L Casei
19534|f|g|73.3|2.9|12.1|0.1|Lait fermenté ou yaourt à boire, aromatisé, sucré, enrichi en vitamine D
19535|f|g|84.6|2.9|11.5|0.1|Lait fermenté ou yaourt à boire, aux fruits, sucré
19536|f|g|74|2.8|11.7|0.1|Lait fermenté ou yaourt à boire, aux fruits, sucré, enrichi en vitamine D
19538|f|g|69.6|3|10.8|0|Lait fermenté à boire, nature, sucré, au L Casei
19539|f|g|86.5|3.8|10.7|0.8|Lait fermenté type yaourt au bifidus, aromatisé, sucré
19541|f|g|48.1|4.6|6.4|1.1|Lait fermenté type yaourt au bifidus, aux fruits, 0% MG, avec édulcorants
19542|f|g|87.7|3.7|10.5|0.7|Lait fermenté type yaourt au bifidus, aux fruits, sucré
19543|f|g|47|3.8|5.7|0.5|Lait fermenté type yaourt aux esters de stérol, aux fruits, 0% MG, avec édulcorants
19544|f|g|42.9|4.3|5.8|0|Lait fermenté type yaourt au bifidus, nature, 0% MG
19546|f|g|92.3|6.2|10.2|0|Lait fermenté type yaourt au bifidus, nature
19550|f|g|124|4.7|3.1|0|Yaourt à la grecque nature, au lait de brebis
19551|f|g|73.3|2.8|12|0|Lait fermenté à boire, aromatisé, sucré, enrichi en vitamine D, au L Casei
19552|f|g|126|2.3|13.5|0.3|Yaourt à la grecque sur lit de fruits, sucré
19553|f|g|93.1|4.9|8.3|0.2|Yaourt au lait de brebis, aromatisé, sucré
19554|f|g|66.5|5.5|3.3|0.1|Yaourt au lait de brebis, nature, 3% MG environ
19555|f|g|112|4.2|13.6|0.5|Yaourt au lait de brebis, sur lit de fruits, sucré
19556|f|g|74.4|4.2|2.5|0.2|Yaourt au lait de chèvre, nature
19557|f|g|97.6|4|12.9|0.3|Yaourt ou lait fermenté, sur lit de fruits, sucré
19559|f|g|54.4|5|5.1|0|Yaourt ou lait fermenté, aromatisé, 0% MG, avec édulcorants
19574|f|g|52.3|4.5|7.1|0|Yaourt ou lait fermenté, aromatisé, 0% MG, avec édulcorants, enrichi en vitamine D
19575|f|g|86.1|3.1|12.5|0|Yaourt ou lait fermenté, aromatisé, sucré
19577|f|g|123|2.9|12|0|Yaourt ou lait fermenté, aromatisé, à la crème, sucré
19578|f|g|71.4|3.1|11.4|0.1|Yaourt ou lait fermenté, aromatisé, sucré, enrichi en vitamine D
19579|f|g|111|3.6|14.6|1|Yaourt ou lait fermenté, aux céréales
19580|f|g|126|3.5|14.8|0.2|Yaourt ou lait fermenté, aux copeaux de chocolat, à la crème, sucré
19581|f|g|45.1|4.3|5.4|0.7|Yaourt ou lait fermenté, aux fruits, 0% MG, avec édulcorants
19582|f|g|45.5|4.2|5.4|0.6|Yaourt ou lait fermenté, aux fruits, 0% MG, avec édulcorants, enrichi en vitamine D
19587|f|g|88.9|3.2|11.6|0.6|Yaourt ou lait fermenté, aux fruits, sucré
19589|f|g|113|2.7|12.8|0.1|Yaourt ou lait fermenté, aux fruits, à la crème, sucré
19592|f|g|89.5|3.3|11.6|0.2|Yaourt ou lait fermenté, aux fruits, sucré, enrichi en vitamine D
19593|f|g|50.1|3.8|4|0|Yaourt ou lait fermenté, nature
19594|f|g|39.1|4.1|4.6|0|Yaourt ou lait fermenté, nature, 0% MG
19596|f|g|38.5|4.5|4.8|0.1|Yaourt ou lait fermenté, nature, 0% MG, enrichi en vitamine D
19598|f|g|107|3.2|3.6|0|Yaourt ou lait fermenté, nature, à la crème
19599|f|g|81.7|2.9|10.1|0|Yaourt ou lait fermenté, nature, sucré
19600|f|g|62.3|3.9|5.5|0|Yaourt ou lait fermenté, nature, sans précision sur teneur en matière grasse et sucre (aliment moyen)
19624|f|g|72.9|3.6|7.5|0.2|Yaourt ou lait fermenté, nature ou aux fruits (aliment moyen)
19628|f|g|91.2|3.2|11|0.4|Yaourt ou lait fermenté, aux fruits (aliment moyen)
19669|f|g|97.6|7.3|11.3||Spécialité laitière riche en protéines, sur lit de fruits, sucrée
19671|f|g|47.2|4.5|5.3|0.5|Yaourt ou lait fermenté, aromatisé ou aux fruits, 0% MG (aliment moyen)
19672|f|g|91.6|3.1|12|0.2|Yaourt ou lait fermenté, aromatisé ou aux fruits, non allégé en matière grasse (aliment moyen)
19675|f|g|47.2|4.5|5.3|0.5|Yaourt ou lait fermenté, aromatisé ou aux fruits, avec édulcorants (aliment moyen)
19676|f|g|91.9|3.1|12.1|0.2|Yaourt ou lait fermenté, aromatisé ou aux fruits, sucré (aliment moyen)
19677|f|g|91.8|3.1|12.1|0.2|Yaourt ou lait fermenté, aromatisé ou aux fruits, non allégé en matière grasse, sucré (aliment moyen)
19682|f|g|87.5|3.2|11.4|0.3|Yaourt ou lait fermenté, aromatisé ou aux fruits (aliment moyen)
19723|f|g|63.4|4.2|4.2|0|Yaourt ou lait fermenté, nature, enrichi en vitamine D
19724|f|g|74.5|9.1|3.5|0|Spécialité laitière riche en protéines, nature
19726|f|g|85.4|3|10.8|0|Yaourt ou lait fermenté, nature, sucré, enrichi en vitamine D
19727|f|g|99.9|3.8|11.2||Yaourt au lait de chèvre, aux fruits, sucré
19728|f|g|107|3.8|12.4||Yaourt au lait de chèvre, sur lit de fruits, sucré
19733|f|g|126|2.5|13.6|0.5|Yaourt ou lait fermenté, sur lit de fruits, à la crème, sucré
19801|f|g|36.2|3.3|3.9|0.1|Lait fermenté à boire ou lait ribot, nature, maigre
19805|f|g|52.7|3.3|2||Lait fermenté à boire ou lait ribot, nature, au lait entier
19860|f|g|103|3|3.1|0.1|Yaourt à la grecque nature
19862|f|g|134|2.3|13.5|0.1|Yaourt à la grecque aromatisé, sucré
19865|f|g|61.1|3.1|3.4|0|Kéfir de lait
19882|f|g|98.9|5.3|2.5|0.5|Yaourt au lait de brebis, nature, 6% MG environ
19501|f|g|80|6.9|6|0|Fromage blanc, nature ou aux fruits (aliment moyen)
19572|f|g|165|4.1|19.7|0.2|Fromage frais type petit suisse, aromatisé chocolat, sucré
19638|f|g|93|3.5|8.5||Faisselle au coulis de fruits
19639|f|g|36.8|4.4|3.7|0.1|Faisselle, 0% MG
19641|f|g|83.6|4.4|3.4|0.2|Faisselle, 6% MG environ
19643|f|g|145|4.5|15|0|Fromage blanc et crème fouettée, sur lit de fruits, sucré
19644|f|g|48.4|7.2|3.3|0|Fromage blanc, nature, 0% MG
19645|f|g|49.6|7.4|4.8|0|Fromage blanc, nature, 0% MG, enrichi en vitamine D
19646|f|g|75.7|7.1|3.9|0|Fromage blanc, nature, 2-3% MG
19648|f|g|75.5|6.2|4.8|0|Fromage blanc, nature, 2-3% MG, enrichi en vitamine D
19650|f|g|133|6.6|3.8|0|Fromage blanc et crème fouettée, nature
19654|f|g|152|6|15.4|0.1|Fromage blanc ou spécialité laitière, aux copeaux de chocolat, 7-8% MG, sucré
19656|f|g|80.3|7.3|12|0|Fromage blanc ou spécialité laitière, aux fruits, 0% MG, sucré
19657|f|g|98.3|6|11.6|0.3|Fromage blanc ou spécialité laitière, aux fruits, 2-3% MG, sucré
19659|f|g|139|5.5|13.6|0.3|Fromage blanc ou spécialité laitière, aux fruits, 6-7% MG, sucré
19660|f|g|129|4|12.2||Fromage blanc ou spécialité laitière, sur lit de fruits, 7-8% MG, sucré
19663|f|g|56.5|9.7|4.2|0|Fromage frais type petit suisse, nature, 0% MG
19664|f|g|88|9.5|3.1|0|Fromage frais type petit suisse, nature, 4% MG environ
19665|f|g|56.2|6.3|5|1.4|Mousse de fromage blanc sur lit de fruits, 0% MG, avec édulcorants, enrichie en calcium et vitamine D
19666|f|g|137|9|2.6|0.8|Fromage frais type petit suisse, nature, 10% MG environ
19691|f|g|53.7|6.4|6.2|0.7|Fromage blanc ou spécialité laitière, aux fruits, 0% MG, avec édulcorants, sucré, enrichi en vitamine D
19697|f|g|53.7|6.5|6.3|0|Fromage blanc ou spécialité laitière, aromatisé, 0% MG, avec édulcorants, sucré, enrichi en vitamine D
19705|f|g|47.3|5.6|5.2|0.2|Fromage blanc ou spécialité laitière, aromatisé, 0% MG, avec édulcorants, sucré
19707|f|g|52.8|6.3|5.4||Fromage blanc ou spécialité laitière, sur lit de fruits, 0% MG, avec édulcorants, sucré, enrichi en vitamine D
19708|f|g|53|6.8|3.7|1.7|Fromage blanc ou spécialité laitière, sur lit de fruits, 0% MG, avec édulcorants, sans sucres ajoutés, enrichi en vitamine D
19709|f|g|45.6|7.5|3.5|0|Fromage blanc ou spécialité laitière, aromatisé, 0% MG, avec édulcorants, sans sucres ajoutés
19711|f|g|116|5.4|3.7|0.1|Fromage blanc, nature, 7-8% MG
19712|f|g|92.5|6.2|2.9|0|Fromage blanc, nature, au lait de brebis, 5% MG environ
19713|f|g|98.3|6.4|2.6|0|Fromage blanc, nature, au lait de chèvre, 7% MG environ
19714|f|g|76.9|6.9|11.9|0|Fromage blanc ou spécialité laitière, aromatisé, 0% MG, sucré
19715|f|g|98.7|6.1|12.4|0|Fromage blanc ou spécialité laitière, aromatisé, 2-3% MG, sucré
19716|f|g|101|7.5|10.8|0|Fromage blanc, nature, 2-3% MG, sucré
19718|f|g|131|5.2|12.5|0.1|Fromage blanc ou spécialité laitière, aromatisé, 7-8% MG, sucré
19719|f|g|101|6.3|12.3|0.1|Fromage frais type petit suisse, aux fruits, 2-3% MG, sucré
19720|f|g|57.6|3.4|3.6|0.4|Fromage frais type petit suisse, aux fruits, 2-3% MG, sucré, enrichi en vitamine D
19721|f|g|92.7|5.8|11.8|0|Fromage frais type petit suisse, aromatisé, 2-3% MG, sucré
19722|f|g|90.2|4.8|11.4|0|Fromage frais type petit suisse, aromatisé, 2-3% MG, sucré, enrichi en vitamine D
19725|f|g|78.6|7.9|10.9|0.1|Fromage blanc ou spécialité laitière, sur lit de fruits, 0% MG, sucré
19673|f|g|78.2|3.6|11.4|1.5|Crème dessert, allégée en matière grasse, rayon frais
19674|f|g|113|4.1|16|0.4|Flan aux oeufs, rayon frais
19678|f|g|111|4.5|14.9|0.6|Lait emprésuré aromatisé, rayon frais
19679|f|g|91.4|2.5|14.3|2.2|Lait gélifié aromatisé, nappé caramel, rayon frais
19680|f|g|124|3.3|17.6|0.5|Lait gélifié aromatisé, rayon frais
19681|f|g|139|3|14.6|2|Liégeois ou viennois (chocolat, café, caramel ou vanille), rayon frais
19684|f|g|124|4.9|14.4|0|Oeufs au lait, rayon frais
19685|f|g|192|2.6|15.8|1.4|Panna cotta, avec préparations de fruits ou caramel, rayon frais
19686|f|g|75.5|3.7|9.8|1.7|Spécialité laitière ou dessert lacté, aromatisé, à faible teneur en matière grasse, sucré, avec édulcorants, rayon frais
23534|f|g|146|3.8|18.8|0.3|Gâteau de semoule aux raisins et caramel, rayon frais
23536|f|g|144|3.3|16.1|0.1|Gâteau de riz au caramel, rayon frais
39001|f|g|126|3.3|13.6|0.7|Milkshake, de restauration rapide
39200|f|g|121|3.4|15.4|1.5|Crème dessert au chocolat, rayon frais
39206|f|g|155|5|19.3|1.8|Mousse au chocolat (base laitière), rayon frais
39209|f|g|155|4.7|19.3|0.3|Crème caramel, rayon frais
39211|f|g|162|4.2|12.9|0.9|Crème aux oeufs (petit pot de crème chocolat, vanille, etc.), rayon frais
39212|f|g|121|2.9|10.8|1.2|Riz au lait vanille, cannelle ou nature, rayon frais
39213|f|g|269|4.3|16.3|0.3|Crème brûlée, rayon frais
39214|f|g|133|3.8|16|0.5|Crème dessert à la vanille, appertisée
39215|f|g|131|4.6|19.4|0.1|Ile flottante, rayon frais
39218|f|g|132|3.3|12.8|0.3|Semoule au lait, rayon frais
39229|f|g|103|2.9|13.8|0.1|Crème dessert à la vanille, rayon frais
39230|f|g|138|3.4|14.9|0.8|Crème dessert, rayon frais (aliment moyen)
39235|f|g|177|3.7|17.7|0.6|Mousse liégeoise (chocolat, café, caramel ou vanille), rayon frais
39246|f|g|118|2.8|14.4|0.1|Crème dessert au café, rayon frais
39247|f|g|108|2.8|14.2|0.1|Crème dessert au caramel, rayon frais
39249|f|g|51.7|6.1|4.3|1.2|Mousse aux fruits, au fromage frais, 0% MG, sucrée, avec édulcorants, enrichie en calcium, rayon frais
39250|f|g|144|4.9|11.6|0|Mousse aux fruits, au fromage frais, sucrée, rayon frais
39251|f|g|146|2.9|16.5|0.1|Riz au lait, au caramel, rayon frais
39252|f|g|133|3|15.1|0.3|Riz au lait, rhum raisins, rayon frais
39253|f|g|360|4.5|15|2.7|Mousse au chocolat ou café, sur ganache, rayon frais
39254|f|g|140|3.8|19.3|0.4|Crème dessert au chocolat et billes de céréales chocolatées, rayon frais
39505|f|g|136|3.5|16.4|2.1|Crème dessert, appertisée (aliment moyen)
39506|f|g|138|3.2|16.8|3.6|Crème dessert au chocolat, appertisée
39511|f|g|138|3.4|15|0.8|Crème dessert, rayon frais ou appertisée (aliment moyen)
19698|f|g|242|4.2|19.5|1.2|Tiramisu au café, rayon frais
19699|f|g|220|3.6|21.7|1.4|Tiramisu aux fruits, rayon frais
19852|f|g|207|2.1|28.3|1.1|Mousse à la crème de marrons, rayon frais
23474|f|g|251|5.1|19|2|Profiteroles (crème pâtissière et sauce chocolat), rayon frais
39210|f|g|319|7.2|21.4|2.7|Mousse au chocolat traditionnelle, rayon frais
39216|f|g|198|5.1|22.1|1.5|Clafoutis aux fruits, rayon frais
39220|f|g|145|1.1|16.5|1.4|Liégeois aux fruits, rayon frais
39233|f|g|211|4.5|14||Fondant au chocolat noir et crème anglaise, rayon frais
39234|f|g|373|6.6|30.4|3.1|Gâteau au chocolat, coeur fondant, rayon frais
39236|f|g|226|6|14.1|1.1|Pain perdu
39400|f|g|87.8|4.5|8.1|0|Lait de poule, sans alcool
39710|f|g|120|3.8|15.3|0|Crème pâtissière instantanée, reconstituée
19692|f|g|86.2|3|11.6|0|Dessert au soja, aux fruits, sucré, enrichi en calcium, fermenté, rayon frais
19693|f|g|44.7|4.1|0.7|0.8|Dessert au soja, nature, sans sucres ajoutés, non enrichi, fermenté, rayon frais
19694|f|g|42|3.9|0.3|0.6|Dessert au soja, nature, sans sucres ajoutés, enrichi en calcium, fermenté, rayon frais
19695|f|g|78|3.6|10.6|1.1|Dessert au soja, aux fruits, sucré, non enrichi, fermenté, rayon frais
19696|f|g|56|4|1.1|0.6|Dessert au soja, aux amandes, sucré, enrichi en vitamines et minéraux, fermenté, rayon frais
20911|f|g|95|3.6|13.2|1.1|Dessert au soja, aromatisé, sucré, enrichi en calcium, rayon frais
20921|f|g|93.1|3|12.5|0.8|Dessert au soja, aromatisé, sucré, non enrichi, rayon frais
20922|f|g|148|2|12.4|2.1|Dessert végétal sans soja (amande, avoine, chanvre, coco, riz), aromatisé, sucré, non enrichi, rayon frais
20923|f|g|75.1|0.2|10.8|0|Dessert végétal sans soja (coco, riz), aux fruits, sucré, enrichi en calcium, fermenté, rayon frais
20925|f|g|95.6|3.2|11.1|1.4|Dessert au soja, aromatisé, sucré, enrichi en calcium et vitamine D, rayon frais
20926|f|g|85.1|3|12.5|1.3|Dessert au soja, aux fruits, sucré, enrichi en calcium et vitamine D, fermenté, rayon frais
20927|f|g|150|1.4|3.2||Dessert végétal sans soja (amande, avoine, chanvre, coco, riz), nature, sans sucres ajoutés, non enrichi, rayon frais
20928|f|g|148|2|12.4|2.1|Dessert végétal sans soja, rayon frais (aliment moyen)
20929|f|g|67.2|3.7|7.1|0.9|Dessert au soja, rayon frais (aliment moyen)
39248|f|g|262|6.7|23.1|5.1|Mousse au chocolat végétale, rayon frais
12775|f|g|386|31.4|0|0|Mélange de fromages râpés (ex : spécial gratins, spécial pâtes, spécial pizzas…)
12999|f|g|324|20.6|0.4|0|Fromage (aliment moyen)
12001|f|g|280|19.1|0|0|Camembert, sans précision sur le type de lait (pasteurisé ou cru)
12003|f|g|271|19.3|0|0|Fromage à pâte molle et croûte fleurie, non allégé en matière grasse (type camembert)
12004|f|g|178|22.2|0|0|Fromage à pâte molle et croûte fleurie, allégé en matière grasse (type camembert)
12006|f|g|267|20.3|0|0|Camembert au lait cru ou thermisé
12007|f|g|275|18.8|0|0|Camembert au lait pasteurisé
12008|f|g|346|16.3|0.4|0|Fromage à pâte molle et croûte fleurie, double crème environ 30% MG
12010|f|g|280|18.4|0|0|Coulommiers
12015|f|g|330|17.4|0|0.1|Fromage à pâte molle type carré ou brique, à croûte fleurie, non allégé en matière grasse
12020|f|g|345|17.3|0.1|0.1|Brie, sans précision
12021|f|g|276|21|0|0.1|Brie de Meaux
12022|f|g|288|21.6|0|0|Brie de Melun
12025|f|g|318|18|0.3|0|Carré de l’Est
12028|f|g|278|17|0|0|Chaource
12029|f|g|338|21.8|0|0|Maroilles, laitier
12030|f|g|349|20.8|0|0|Maroilles, fermier
12031|f|g|300|17.8|0|0|Neufchâtel
12033|f|g|380|10.3|0.8|0|Fromage à pâte molle, triple crème, environ 38% MG
12034|f|g|313|19.6|0.4|0.1|Fromage à pâte molle et croûte lavée (aliment moyen)
12035|f|g|200|21.2||0|Fromage à pâte molle et croûte lavée, allégé en matière grasse
12036|f|g|325|21.5|0|0|Maroilles, sans précision
12037|f|g|301|24.1|0|0|Livarot
12038|f|g|286|17.3|0|0|Époisses
12039|f|g|324|20|0.6|0.2|Munster
12040|f|g|286|16.4|0|0|Langres
12041|f|g|311|19.9|0|0|Fromage à pâte molle et croûte lavée, non allégé en matière grasse
12042|f|g|326|22.2|0|0|Pont l’Évêque
12045|f|g|322|19.9|0|0|Reblochon
12049|f|g|280|14.8|0|0|Saint-Marcellin
12050|f|g|336|17.8|1|0|Fromage à pâte molle et croûte mixte (lavée et fleurie) colorée
12051|f|g|293|17.5|0.5|0|Mont d’or ou vacherin du Haut-Doubs (produit en France) ou vacherin-Mont d’Or (produit en Suisse)
12052|f|g|281|13.1|0|0|Saint-Félicien
12053|f|g|320|19.8|0.7||Fromage pour tartiflette (pâte molle et croûte mixte)
12064|f|g|355|20.5|0|0|Boulette d’Avesne
12762|f|g|426|20|0|0|Fromage de brebis corse à pâte molle
12803|f|g|308|20.3|0.3|0|Fromage de chèvre lactique affiné, type palet, crottin ou bûchette
12807|f|g|286|18.1|0|0|Sainte-Maure de Touraine (fromage de chèvre)
12810|f|g|353|21.1|0|0|Fromage de chèvre demi-sec
12812|f|g|285|18.4|0|0|Fromage de chèvre bûche
12813|f|g|183|22.1|1|0|Fromage de chèvre bûche, allégé en matière grasse
12814|f|g|286|19.1|0.7|0|Fromage de chèvre à pâte molle non pressée non cuite et croûte naturelle
12815|f|g|440|29.9||0|Fromage de chèvre sec
12820|f|g|288|18.6|0|0|Fromage de chèvre à pâte molle et croûte fleurie (type camembert, cabécou)
12824|f|g|297|17.6|0|0|Fromage de brebis à pâte molle et croûte fleurie
12830|f|g|305|19|0|0|Chabichou (fromage de chèvre)
12831|f|g|343|23.3|0|0|Pélardon (fromage de chèvre)
12832|f|g|384|22.7|0|0|Crottin de chèvre, au lait cru
12833|f|g|344|21.9|0|0|Crottin de chèvre, sans précision sur le type de lait - pasteurisé ou cru -
12834|f|g|318|20.3|1|0|Crottin de Chavignol (fromage de chèvre)
12836|f|g|313|19.5|0.9|0.1|Picodon (fromage de chèvre)
12839|f|g|286|17.3|0|0|Pouligny Saint-Pierre (fromage de chèvre)
12842|f|g|298|19.6|0.5|0|Sainte-Maure (fromage de chèvre)
12845|f|g|289|18.4|0.6|0|Selles-sur-Cher (fromage de chèvre)
12846|f|g|263|16.9|0.5|0|Chevrot (fromage de chèvre)
12847|f|g|274|17.7|0.2|0.5|Rocamadour (fromage de chèvre)
12848|f|g|295|18.5|0.6|0|Valençay (fromage de chèvre)
12500|f|g|384|19.1|0|0|Roquefort (fromage de brebis)
12519|f|g|365|22.1|0|0|Fourme de Montbrison
12520|f|g|361|16.5|0.2|0.1|Fromage bleu au lait de vache, non allégé en matière grasse
12521|f|g|342|20.2|0|0|Fromage bleu d’Auvergne
12522|f|g|339|20.2|0|0|Fourme d’Ambert
12523|f|g|350|20|0|0|Fromage bleu des Causses
12524|f|g|318|19.1|0|0|Gorgonzola
12526|f|g|364|22.1|0|0|Bleu de Gex ou fromage bleu du Haut-Jura ou bleu de Septmoncel
12528|f|g|223|21|0.5|0|Fromage bleu au lait de vache, allegé en matière grasse
12099|f|g|396|29.1|0|0|Emmental de Savoie ou emmenthal de Savoie
12100|f|g|396|27.3|0|0|Fromage à pâte pressée cuite (aliment moyen)
12105|f|g|404|26.1|0.1|0.1|Beaufort
12109|f|g|363|24.2|0|0|Cantal jeune
12110|f|g|413|27.2|0|0|Comté
12112|f|g|393|26.6|0|0.1|Abondance
12113|f|g|415|27.6|0|0|Gruyère IGP France
12114|f|g|408|25.8|0|0|Gruyère, sans précision (origine France ou Suisse)
12115|f|g|373|27.3|0|0|Emmental ou emmenthal
12116|f|g|258|28.6|0|0|Fromage à pâte pressée cuite type emmental ou emmenthal, allégé en matière grasse
12118|f|g|368|27.1|0|0|Emmental ou emmenthal, râpé
12119|f|g|423|23.7|0.1|0|Ossau-Iraty (fromage de brebis)
12120|f|g|411|30.5|0|0|Parmesan
12121|f|g|384|25.1|0|0|Fontina
12122|f|g|383|25|0|0|Pecorino (fromage de brebis)
12123|f|g|399|33.2|0|0|Grana Padano
12705|f|g|238|27.7|0|0|Fromage à pâte pressée non cuite type maasdam, allégé en matière grasse
12716|f|g|340|25.1|0|0|Provolone
12720|f|g|303|21.1|0|0|Fromage à pâte pressée non cuite, enrobé de cire, non allégé en matière grasse
12721|f|g|208|25|0|0|Fromage à pâte pressée non cuite, enrobé de cire, allégé en matière grasse
12722|f|g|383|26.1|0|0|Cantal entre-deux
12724|f|g|378|24.8|0|0|Cantal
12725|f|g|388|25.4|0|0|Salers
12726|f|g|399|24.2|0.1|0|Cheddar
12729|f|g|320|25.2|0|0|Edam
12735|f|g|331|28.3|0|0|Mimolette jeune (moins de 6 mois d’affinage)
12736|f|g|369|24.2|0|0|Gouda
12737|f|g|371|30|0|0|Mimolette demi-vieille (6 mois d’affinage minimum)
12738|f|g|397|33.3|0|0|Mimolette vieille (12 mois d’affinage minimum)
12740|f|g|319|25.3|0|0|Mimolette, sans précision
12741|f|g|359|25|0|0|Fromage à pâte pressée non cuite type maasdam, non allégé en matière grasse
12742|f|g|402|33|0|0|Mimolette extra-vieille (18 mois d’affinage minimum)
12743|f|g|355|22.4|0|0|Morbier
12747|f|g|393|21.8|0.2|0|Fromage de brebis à pâte pressée non cuite des Pyrénées, type tomme ou tome
12748|f|g|333|21.3|0|0|Saint-Nectaire, laitier
12749|f|g|342|22.9|0|0|Raclette (fromage)
12751|f|g|360|21.8|0|0|Saint-Nectaire, fermier
12752|f|g|342|23|0|0|Saint-Nectaire, sans précision
12755|f|g|327|21.8|0|0|Saint-Paulin (fromage à pâte pressée non cuite demi-ferme)
12758|f|g|364|21.1|0|0|Tomme ou tome de vache
12760|f|g|240|30.4|0|0|Tomme ou tome, allégée en matière grasse
12761|f|g|356|31.4|0|0|Asiago
12763|f|g|381|26.1|0|0|Tome des Bauges
12764|f|g|415|25.5|0|0|Tête de moine
12765|f|g|345|23.6|0.2|0|Raclette (fromage) fumée
12766|f|g|350|24|0|0|Raclette (fromage), au poivre
12767|f|g|378|23.6|0|0.9|Gouda au cumin
12771|f|g|361|23|0.1|0|Tomme ou tome de Savoie
12773|f|g|340|21.7|0.2|0|Tomme ou tome des Pyrénées
12776|f|g|357|23.6|0||Raclette de Savoie (fromage)
12816|f|g|359|25.1|0|0|Fromage à pâte pressée demi-cuite
12850|f|g|344|21.7|0.2|0|Fromage de chèvre à pâte pressée non cuite, type tomme ou tome ou gouda de chèvre
12300|f|g|246|13.8|5|0|Fromage fondu en tranchettes
12302|f|g|251|12.2|4.5|0|Spécialité fromagère fondue aromatisée en cubes pour l’apéritif (cubes de fromage fondu au lait de vache)
12303|f|g|238|11|5.8|0.1|Fromage fondu en portion (triangle), non enrichi
12304|f|g|259|7.8|6.7|0|Fromage fondu en portion (triangle), enrichi en vitamines
12305|f|g|134|11.3|4.6|0|Fromage fondu, allégé en matière grasse
12306|f|g|305|8.6|2.2|0|Fromage blanc fondu en portion (carré), non enrichi en vitamines
12307|f|g|305|8.2|2.5|0|Fromage blanc fondu en portion (carré ou bâtonnet), enrichi en vitamines
12325|f|g|151|13.6|0|0|Cancoillotte (spécialité fromagère fondue)
12355|f|g|311|11|1.5|0|Spécialité fromagère fondante au fromage blanc et aux noix
12356|f|g|298|9.6|4.9|1|Snack pour enfants à base de fromage fondu et de gressins
12054|f|g|242|5.4|3|0|Spécialité fromagère non affinée en coque, enrichie en vitamines
12060|f|g|273|15.1|0.8|0|Fromage type feta, au lait de vache 100%
12063|f|g|283|17.3|0|0|Fromage type feta, au lait de vache 100%, à l’huile et aux aromates
12065|f|g|274|11.1|1.7|0|Bouchée apéritive de fromage au lait de vache non affiné, fourrée ou enrobée
12066|f|g|284|14.8|0|0.2|Feta, au lait de brebis 70% minimum et lait de chèvre 30% maximum
12068|f|g|225|6.1|3.3|0|Fromage frais ou spécialité fromagère non affinée, nature, à tartiner, en barquette, non allégée en matière grasse
12069|f|g|133|10.6|4.8|0.2|Fromage frais ou spécialité fromagère non affinée, nature, à tartiner, en barquette, allégée en matière grasse
12070|f|g|320|7.9|2.3|0|Fromage frais ou spécialité fromagère non affinée, ail et fines herbes, à tartiner, non allégée en matière grasse
12071|f|g|142|9.2|4.8|0|Brousse (fromage de brebis frais au lactosérum)
12072|f|g|259|10.6|0.6|0|Burrata
12111|f|g|307|23.3|0.9|0|Fromage à effilocher ou à dérouler
12805|f|g|194|11.7|2.2|0|Fromage de chèvre frais, type palet, crottin ou bûchette
12819|f|g|161|10.6|2.4|0|Fromage de chèvre à tartiner, nature
12828|f|g|190|9.9|4.3|0|Fromage de lactosérum de brebis
19584|f|g|369|5.9|3|0|Mascarpone
19590|f|g|227|16.1|0.7|0|Mozzarella au lait de vache
19591|f|g|260|14.3|0|0.1|Mozzarella au lait de bufflonne ou buflesse ("di bufala")
1027|f|g|174|12.8|0|0|Spécialité végétale type fromage à tartiner, au soja, préemballée
1028|f|g|441|14.5|0.3|2.6|Spécialité végétale type fromage, à la noix de cajou, préemballée
1029|f|g|271|0.2|0.2|2.3|Spécialité végétale type fromage en tranche ou râpé, sans soja, préemballée
19402|f|g|248|2.4|2.4|0.9|Crème ou spécialité à base de crème légère, sans précision sur la teneur en matière grasse (aliment moyen)
19403|f|g|244|2.4|3.4|0|Crème ou spécialité à base de crème légère, sans précision sur la teneur en matière grasse, fluide (aliment moyen)
19404|f|g|165|2.6|2.9|1|Crème ou spécialité à base de crème légère, sans précision sur la teneur en matière grasse, épaisse ou semi-épaisse (aliment moyen)
19410|f|g|285|2.3|1.4||Crème 30% MG, épaisse, rayon frais
19411|f|g|382|2.5|2.6|0|Crème d’Isigny, >= 35% MG
19415|f|g|294|2.4|1.9||Crème 30% MG, semi-épaisse, UHT
19417|f|g|293|2.2|2.9|0|Crème 30% MG, fluide, UHT
19420|f|g|305|2.1|10.4||Crème chantilly, sous pression, UHT
19430|f|g|189|2.7|3.4|1.5|Crème 12 à 25% MG, légère, semi-épaisse, UHT
19431|f|g|162|2.6|2.9|0.9|Crème 12 à 25% MG, légère, épaisse, rayon frais
19432|f|g|75|3|4.5|0|Spécialité à base de crème légère 4-5% MG, fluide ou épaisse
19433|f|g|73.2|3.2|4.4||Spécialité à base de crème légère 4% MG environ, fluide ou épaisse
19434|f|g|195|3|3|0|Spécialité culinaire à base de crème et d’aromates 19% MG, à cuisiner
19435|f|g|128|3|2|0|Spécialité culinaire à base de crème légère et d’aromates 12% MG, à cuisiner
19436|f|g|173|2.9|4.2|0|Crème 12 à 20% MG, légère, fluide, rayon frais
2000|b|cl|52.3|0.4|11.9|0.2|Jus d’ananas, à base de concentré
2002|b|cl|48.4|0.5|11|0.2|Jus multifruit, pur jus, multivitaminé
2004|b|cl|46.8|0.5|10|0.3|Jus de fruits (aliment moyen)
2006|b|cl|29.4|0.4|6|0.3|Jus de carotte, pur jus
2007|b|cl|28.6|0.3|2.5|0.3|Jus de citron, fait maison
2011|b|cl|45.5|0.2|11.1|0|Jus multifruit, base orange, multivitaminé
2012|b|cl|45.6|0.6|9.6|0.2|Jus d’orange, à base de concentré
2013|b|cl|44.8|0.7|8.4|0.2|Jus d’orange, frais
2014|b|cl|48.5|0.2|10.8|0.3|Jus de pomme, à base de concentré
2015|b|cl|40.9|0.5|8.4|0.2|Jus de pamplemousse (pomélo), à base de concentré
2016|b|cl|69.2|0.2|16|0.1|Jus de raisin, pur jus
2017|b|cl|54|0.1|12.7|0.1|Jus de grenade, pur jus
2018|b|cl|77.4|0.4|13.5|0.5|Jus de pruneau
2019|b|cl|67.1|0.3|16|0.1|Jus de raisin, à base de concentré
2023|b|cl|38.8|0.2|9.3|0|Jus de mangue, frais
2024|b|cl|61.7|0.7|14.3|0.2|Jus de fruit de la passion ou maracudja, frais
2025|b|cl|43.7|0.5|9.1|0.1|Jus de pamplemousse (pomélo), frais
2026|b|cl|23.2|0.9|4.1|0.2|Jus de tomate, pur jus, salé à 3 g/L
2027|b|cl|42.5|0.5|8.9|0.1|Jus de pamplemousse (pomelo), pur jus
2028|b|cl|29.4|0.4|2.4|0.4|Jus de citron, pur jus
2030|b|cl|9.9|0.4|1.7|0.4|Jus de citron vert, frais
2031|b|cl|25.7|0.2|1.7|0.5|Jus de citron vert, pur jus
2032|b|cl|20.1|0.9|3.3|0.6|Jus de tomate, pur jus, salé à 6 g/L
2033|b|cl|49.1|0.5|11.3|0.2|Jus multifruit, à base de jus et purée de fruits
2034|b|cl|46.7|0.7|10|0.1|Jus de clémentine ou mandarine, pur jus
2035|b|cl|46.5|0.2|10.1|0|Jus multifruit, pur jus, standard
2036|b|cl|54.6|0.5|13|0.3|Jus multifruit, base raisin, standard
2038|b|cl|46.8|0.7|10.1|0.4|Jus multifruit, base orange, standard
2039|b|cl|47.2|0.2|11.6|0|Jus de grenade, frais
2040|b|cl|22.9|0.4|4.5|0.3|Jus de cerise des Antilles ou d’acérola, frais
2048|b|cl|49.9|0.3|10.1|0|Jus multifruit, base pomme, standard
2050|b|cl|41.9|0.3|10.1|0|Jus multifruit, base pomme, multivitaminé
2052|b|cl|42.8|0.8|8.6|0.7|Jus de fruit(s) et de légume(s), pur jus
2053|b|cl|21.7|0.9|3.7|0.4|Jus de tomate, pur jus (aliment moyen)
2069|b|cl|49.6|0.5|10.8|0.6|Jus multifruit, à base de concentré, standard
2070|b|cl|45.4|0.6|9.6|0.3|Jus d’orange, pur jus
2071|b|cl|45.5|0.3|10.3|0.3|Jus multifruit, à base de concentré, multivitaminé
2072|b|cl|46.6|0.5|10|0.3|Jus de fruits, pur jus (aliment moyen)
2073|b|cl|52.9|0.4|12.1|0.2|Jus d’ananas, pur jus
2074|b|cl|48.9|0.2|10.9|0.2|Jus de pomme, pur jus
2075|b|cl|24.3|0.7|4.5|0.4|Jus de légumes, pur jus (aliment moyen)
2077|b|cl|47.6|0.6|10.2|0.4|Jus de fruits, à base de concentré (aliment moyen)
2377|b|cl|45.6|0.6|9.8|0.7|Jus d’orange sanguine, pur jus
2500|b|cl|60.2|0.6|11.7|1.1|Smoothie, sans précision sur la teneur en fruits et les ingrédients autres que fruits
2009|b|cl|41.1|0.3|10|0|Nectar multifruit, base pomme, standard
2010|b|cl|36.4|0.1|9.1|0|Nectar multifruit, base pomme, multivitaminé
2022|b|cl|47.5|0.3|11|0.1|Nectar de fraise
2043|b|cl|58.6|0.2|11|0.1|Nectar d’abricot
2045|b|cl|58.9|0.2|13.9|0.6|Nectar de papaye
2054|b|cl|62.5|0.2|11.4|0.5|Nectar de poire
2060|b|cl|47.2|0.2|10.9|0.1|Nectar multifruit, multivitaminé
2061|b|cl|49.7|0.3|11|0.3|Nectar multifruit, standard
2062|b|cl|42.6|0.4|10.3|0|Nectar multifruit, base orange, multivitaminé
2063|b|cl|50.2|0.2|11.4|0.3|Nectar multifruit, base orange, standard
2064|b|cl|23.2|0.2|5.2|0.1|Nectar, avec édulcorants, allégé en sucres
2076|b|cl|44.9|0.1|10.6|0.1|Nectar de pomme
2365|b|cl|68|0.3|13|0|Nectar de fruit de la passion ou maracuja
2366|b|cl|53.8|0.2|12.6|0.5|Nectar de banane
2367|b|cl|48|0.1|10.2|0.1|Nectar de goyave
2370|b|cl|52.1|0.2|11.3|0.2|Nectar de mangue
2371|b|cl|50.3|0.2|11.9|0.3|Nectar de pêche
2374|b|cl|52.4|0.1|11.2|0|Nectar d’ananas
2375|b|cl|41.6|0.3|9.2|0.2|Nectar d’orange
18001|b|cl|0.2|0|0.1|0|Boisson gazeuse aromatisée, sans fruit, sans sucres ajoutés, avec édulcorants
18007|b|cl|42.8|0|9.8|0.1|Cocktail ou boisson apéritive sans alcool à base de jus de fruits sans sirop
18010|b|cl|33|0|8.2|0.1|Limonade, sucrée
18012|b|cl|16.2|0|4|0.1|Boisson à l’eau minérale ou de source, aromatisée, sucrée
18013|b|cl|0.2|0|0.1|0|Tonic ou bitter, sans sucres ajoutés, avec édulcorants
18014|b|cl|22.2|0|5.5|0|Tonic ou bitter, sucré, avec édulcorants
18015|b|cl|17.1|0|4.2|0.1|Boisson au thé, aromatisée, sucrée, avec édulcorants
18016|b|cl|8|0|2|0|Limonade, sucrée, avec édulcorants
18018|b|cl|40.1|0|10|0|Cola, sucré
18019|b|cl|46.4|0|9.5|0|Boisson gazeuse aux fruits (teneur en fruits >= 10% et < 50%), sucrée
18021|b|cl|4.1|0.1|1|0|Boisson plate aux fruits (teneur en fruits < 10%), sans sucres ajoutés, avec édulcorants
18023|b|cl|25.6|0.1|6.1|0|Boisson plate aux fruits (teneur en fruits < 10%), sucrée
18024|b|cl|23.3|0.1|5.4|0|Boisson plate aux fruits (teneur en fruits >= 10% et < 50%), sucrée, avec édulcorants
18025|b|cl|6.6|0.2|1.4|0|Kombucha, préemballé
18026|b|cl|34.5|0|8.3|0|Boisson gazeuse aromatisée, sans fruit, sucrée
18028|b|cl|0.1|0|0|0|Boisson à l’eau minérale ou de source, aromatisée, sans sucres ajoutés, sans édulcorants
18029|b|cl|27.9|0.1|6.6|0.1|Boisson rafraîchissante sans alcool (aliment moyen)
18030|b|cl|0|0|0|0|Boisson à l’eau minérale ou de source, aromatisée, sans sucres ajoutés, avec édulcorants
18033|b|cl|27.2|0|6.7|0|Boisson gazeuse aux fruits (teneur en fruits < 10%), sucrée, avec édulcorants
18034|b|cl|28.1|0|6.7|0.1|Boisson gazeuse aux fruits (teneur en fruits >= 10% et < 50%), sucrée, avec édulcorants
18035|b|cl|0.5|0|0.1|0.1|Limonade, sans sucres ajoutés, avec édulcorants
18037|b|cl|24.3|0|6|0.2|Cola, sucré, avec édulcorants
18039|b|cl|33.9|0.1|8.4|0.1|Diabolo (limonade et sirop), sucré
18048|b|cl|44.6|0|9.3|0|Boisson gazeuse aux fruits (teneur en jus non spécifiée), sucrée (aliment moyen)
18049|b|cl|33.6|0|8.2|0|Boisson gazeuse aux fruits (teneur en fruits < 10%), sucrée
18050|b|cl|28.7|0|7.1|0|Boisson gazeuse aux fruits (teneur en fruits < 10%), à teneur réduite en sucres
18051|b|cl|3.7|0|0.8|0|Boisson gazeuse aux fruits (teneur en fruits >= 10% et < 50%), sans sucres ajoutés, avec édulcorants
18057|b|cl|6|0.2|1|0|Boisson préparée à partir de boisson concentrée à diluer type menthe, fraise, etc, sans sucres ajoutés, avec édulcorants, type "sirop 0%", diluée dans l’eau
18058|b|cl|31.2|0.1|7.7|0|Boisson préparée à partir de sirop à diluer type menthe, fraise, etc, sucré, dilué dans l’eau
18060|b|cl|1|0|0|0|Cola, sans sucres ajoutés, avec édulcorants
18062|b|cl|21.1|0|5.1|0.1|Boisson au thé, aromatisée, sans précision sur la teneur en sucres et édulcorants (aliment moyen)
18063|b|cl|27.5|0|6.8|0|Cola, sans précision sur la teneur en sucres et édulcorants (aliment moyen)
18064|b|cl|14.9|0|3.6|0.1|Boisson au thé, aromatisée, à teneur réduite en sucres
18065|b|cl|0.5|0|0.1|0.1|Boisson au thé, aromatisée, sans sucres ajoutés, avec édulcorants
18067|b|cl|40.9|0.1|10.2|0|Cola, sucré, sans caféine
18068|b|cl|0.1|0.1|0.1|0|Cola, sans sucres ajoutés, avec édulcorants, sans caféine
18075|b|cl|23.2|0|5.7|0.1|Boisson au thé, aromatisée, sucrée
18078|b|cl|22.4|0|5.6|0.1|Boisson gazeuse aromatisée, sans fruit, sucrée, avec édulcorants
18294|b|cl|33.7|0|8.3|0|Boisson plate aux fruits (teneur en fruits < 10%), sucrée, rayon frais, enrichie en vitamine(s)
18295|b|cl|38|0|9.2|0.2|Boisson plate aux fruits (teneur en fruits >= 10% et < 50%), sucrée, enrichie en vitamine(s)
18296|b|cl|51.3|0.5|9.9|0.5|Boisson aux fruits avec de la purée de fruits type smoothie (teneur en fruits >=50%), enrichie en vitamine(s)
18297|b|cl|45.1|0.2|10.3|0.7|Boisson plate aux fruits (teneur en fruits >= 50%), rayon ambiant, enrichie en vitamine(s)
18298|b|cl|41.7|0.2|9.4|0.4|Boisson plate aux fruits (teneur en fruits >= 50%), rayon ambiant
18299|b|cl|23.2|0|5.6|0.2|Citronnade, boisson plate au citron (teneur en fruits >= 10% et < 50%), sucrée
18300|b|cl|67.5|0.8|11.8|1.4|Boisson aux fruits avec de la purée de fruits type smoothie (teneur en fruits >= 50%), sans sucres ajoutés, rayon frais
18304|b|cl|18.8|0.2|4.7|0|Boisson plate aux fruits (teneur en fruits >= 10% et < 50%), à teneur réduite en sucres
18305|b|cl|13|0.1|3.1|0|Boisson plate aux fruits (teneur en fruits >= 10% et < 50%), sans sucres ajoutés
18306|b|cl|32.9|0.1|6.4|0.1|Boisson à l’aloe vera, sucrée
18309|b|cl|45.8|0.1|10.6|0|Boisson plate aux fruits (teneur en fruits non spécifiée), sucrée
18315|b|cl|42.9|0.3|9.1|0.7|Boisson plate au(x) fruits et au(x) légume(s)
18316|b|cl|3.6|0.1|0.4|0|Kéfir d’eau et de fruits, préemballé
18324|b|cl|35.2|0.1|8.7|0.1|Boisson énergisante, sans précision sur la teneur en sucres et édulcorants (aliment moyen)
18325|b|cl|39.3|0.2|8.5|0.2|Boisson plate aux fruits (teneur en fruits non spécifiée), sans précision sur la teneur en sucres et édulcorants ni sur l’enrichissement (aliment moyen)
18326|b|cl|1.9|0|0.5|0.1|Boisson à l’eau minérale ou de source, aromatisée, sans précision sur la teneur en sucres et édulcorants (aliment moyen)
18327|b|cl|28.4|0|7.1|0.1|Limonade, sans précision sur la teneur en sucres et édulcorants (aliment moyen)
18328|b|cl|29.2|0.1|7.2|0|Boisson préparée à partir de sirop ou de boisson concentrée à diluer type menthe, fraise, etc, diluée dans l’eau, sans précision sur la teneur en sucres et édulcorants (aliment moyen)
18329|b|cl|27.6|0|6.8|0|Boisson gazeuse aromatisée, sans fruit, sans précision sur la teneur en sucres et édulcorants (aliment moyen)
18339|b|cl|41.1|0.1|8.9|0.2|Boisson plate aux fruits (teneur en fruits >= 10% et < 50%), sucrée
18340|b|cl|2.1|0.1|0.4|0|Boisson gazeuse aux fruits (teneur en fruits < 10%), sans sucres ajoutés, avec édulcorants
18341|b|cl|30|0|6.5|0|Boisson gazeuse à la pomme (teneur en fruits >= 50%), sans sucres ajoutés
18344|b|cl|33.1|0|8.2|0.1|Tonic ou bitter, sucré
18345|b|cl|16.7|0|4|0|Boisson gazeuse aux fruits (teneur en fruits < 10%), sans sucres ajoutés, sans édulcorants
18347|b|cl|2.8|0.1|0.6|0|Boisson à la sève de bouleau
18348|b|cl|21.7|0|5|0|Boisson pour le sport, sucrée
18349|b|cl|19.3|0|3.7|0|Boisson pour le sport, sucrée, avec édulcorants
18352|b|cl|40.9|0.1|10.2|0.1|Boisson énergisante, sucrée
18353|b|cl|8.6|0.1|1.7|0.1|Boisson énergisante, sans sucres ajoutés, avec édulcorants, enrichie en vitamines
18354|b|cl|27.6|0|6.2|0.1|Boisson énergisante, sucrée, avec édulcorants
18356|b|cl|28.8|0|7.2|0.1|Tonic ou bitter, sans précision sur la teneur en sucres et édulcorants (aliment moyen)
18343|b|cl|47.7|0.7|9.9|0.5|Boisson au(x) fruit(s) et au lait
19114|b|cl|57.4|2|11|0|Boisson lactée aromatisée à la vanille, sucrée, au lait partiellement écrémé, enrichie en vitamine D
19116|b|cl|50.6|2.9|8.9|0|Boisson lactée aromatisée au café, sucrée, au lait partiellement écrémé, enrichie en vitamine(s) et/ou minéraux
19117|b|cl|70.3|3|8.6|0.9|Boisson lactée aromatisée au café, sucrée, au lait partiellement écrémé, non enrichie
19118|b|cl|72.8|3.4|10.5|0.5|Boisson lactée aromatisée au chocolat, sucrée, au lait partiellement écrémé, non enrichie
19119|b|cl|66.5|3|10.3|0.6|Boisson lactée aromatisée au chocolat, sucrée, au lait partiellement écrémé, enrichie en vitamine(s) et/ou minéraux
19120|b|cl|61|2.6|10.4|0.2|Boisson lactée aromatisée (sans précision sur l’arôme), sucrée, au lait partiellement écrémé, enrichie et/ou restaurée en vitamine(s) et/ou minéraux (aliment moyen)
19127|b|cl|58.8|2.5|10.4|0|Boisson lactée aromatisée à la fraise, sucrée, au lait partiellement écrémé, enrichie en vitamine D
18011|b|cl|11.8|0.2|2.5|0|Eau de coco
18107|b|cl|35.8|1.1|0|0|Boisson à l’amande, nature, sans sucres ajoutés, non enrichie, préemballée
18110|b|cl|43.9|0.7|3.4|0|Boisson à l’amande, sucrée, enrichie en calcium, préemballée
18111|b|cl|35.8|1.1|0|0|Boisson à l’amande, préemballée (aliment moyen)
18112|b|cl|43.6|2.9|1.3|0.6|Boisson végétale, préemballée (aliment moyen)
18113|b|cl|46.1|3.5|1.8|0.8|Boisson au soja, préemballée (aliment moyen)
18899|b|cl|41|0.2|5|0|Boisson à l’avoine, nature, sans sucres ajoutés, non enrichie, préemballée
18900|b|cl|42.4|3.5|0.5|0.7|Boisson au soja, nature, non enrichie, préemballée
18901|b|cl|44.2|3.8|2.2|1|Boisson au soja, nature, enrichie en calcium, préemballée
18902|b|cl|61.9|3.4|6|0.7|Boisson au soja, aromatisée, sucrée, non enrichie, préemballée
18903|b|cl|43.2|3.3|2.7|1.1|Boisson au soja, aromatisée, sucrée, enrichie en calcium, préemballée
18904|b|cl|52.2|0.2|5.6|0|Boisson au riz, nature, préemballée
18906|b|cl|67.9|0.2|9|0.6|Boisson à la châtaigne, nature, préemballée
18907|b|cl|29.9|0.2|2.5|0|Boisson à la noix de coco, nature, préemballée
29209|b|cl|56.2|2.3|5.8|0|Boisson au soja et jus de fruits concentrés, préemballée
18004|b|cl|5.8|0.2|0|0|Café, non instantané, sans sucres ajoutés, prêt à boire
18020|b|cl|0.4|0.1|0|0|Thé infusé, sans sucres ajoutés
18022|b|cl|0.8|0|0|0|Tisane infusée ou infusion, sans sucres ajoutés
18070|b|cl|4.4|0.1|0|0|Café décaféiné, non instantané, sans sucres ajoutés, prêt à boire
18071|b|cl|6.5|0.2|0|0|Café expresso, non instantané, sans sucres ajoutés, prêt à boire
18072|b|cl|2.1|0.1|0|0|Café décaféiné, instantané, sans sucres ajoutés, prêt à boire
18073|b|cl|1.6|0.1|0|0|Café, instantané, sans sucres ajoutés, prêt à boire
18104|b|cl|65.9|3.8|8.7|0|Chocolat chaud, boisson instantanée, sucrée, prête à boire (reconstituée avec du lait demi-écrémé)
18106|b|cl|71.4|4.1||0|Chocolat chaud, boisson instantanée, sucrée, enrichie en vitamines, prête à boire (reconstituée avec du lait demi-écrémé)
18151|b|cl|21.5|1.4|2.3|0|Café au lait, café crème ou cappuccino, instantané ou non, sans sucres ajoutés, prêt à boire
18153|b|cl|53.7|3.7|5|0.5|Chicorée et café, instantané, sans sucres ajoutés, prête à boire (reconstituée avec du lait demi-écrémé)
18154|b|cl|1.3|0|0|0|Thé noir, infusé, sans sucres ajoutés
18155|b|cl|5.1|0||0|Thé vert, infusé, sans sucres ajoutés
18161|b|cl|93.5|0||0.6|Chicorée, instantanée, sans sucres ajoutés, prête à boire (reconstituée avec du lait demi-écrémé)
18162|b|cl|27.8|0.6|0.4|0.6|Chicorée et café, instantané, sans sucres ajoutés, prête à boire (reconstituée avec de l’eau)
18003|b|g|341|13.9||39.7|Café, moulu
18005|b|g|291|18.5|0|20|Café, poudre soluble
18017|b|cl|252|0.2|58.8|0|Sirop à diluer, sucré
18059|b|cl|19.5|0.2|0.7|0.7|Boisson concentrée à diluer, sans sucres ajoutés, avec édulcorants, type "sirop 0%"
18069|b|g|352|11.6|0|0|Café, décaféiné, poudre soluble
18076|b|cl|232|19.4||55.8|Thé, feuille
18100|b|g|387|22.4|0.9|29.5|Cacao, sans sucres ajoutés, poudre soluble
18101|b|cl|379|6.7|67.9|10.5|Poudre cacaotée ou au chocolat pour boisson, sucrée
18150|b|g|332|9.3||12|Chicorée et café, poudre soluble
18152|b|g|323|3.3|21.7|29.2|Chicorée, poudre soluble
18160|b|g|416|11.9|52|3.3|Café au lait ou cappuccino, poudre soluble
18163|b|g|384|11|59|3.5|Café au lait ou cappuccino au chocolat, poudre soluble
18167|b|cl|376|4.7|76.7|6.5|Poudre cacaotée ou au chocolat pour boisson, sucrée, enrichie en vitamines et minéraux
18168|b|cl|386|4.3|82.7|5.3|Poudre cacaotée ou au chocolat pour boisson, sucrée, enrichie en vitamines
18220|b|cl|18.4|0.2|0.9|0|Spécialité à diluer au citron pour boissons ou usages culinaires, sans sucres ajoutés
1006|a|cl|148|0.2|7.8|0|Vin doux
5100|a|cl|65.7|0|7|0|Pétillant de fruits
5201|a|cl|72.3|0.1|1.8|0|Vin blanc mousseux
5207|a|cl|76.1|0.3|1.4|0|Champagne
5209|a|cl|83.5|0.2|5.1|0|Vin blanc mousseux aromatisé
5210|a|cl|76.7|0.2|0.8||Vin (aliment moyen)
5214|a|cl|75.7|0.2|0||Vin rouge
5215|a|cl|55.3|0.2|0.2|0|Vin blanc sec
5216|a|cl|69.2|0.1|1.4|0|Vin rosé
5000|a|cl|40.5|0.4|4.1|0|Bière brune
5001|a|cl|39|0.4|0.1|0|Bière "coeur de marché" (4-5° alcool)
5002|a|cl|62.5|0.5||0|Bière forte (>8° alcool)
5003|a|cl|36.5|0.1|3.2|0|Cidre (aliment moyen)
5006|a|cl|35.9|0|2.2|0|Cidre brut
5007|a|cl|38.9|0.2|5.8|0|Cidre doux
5008|a|cl|35.3|0.3|1.3|0|Bière faiblement alcoolisée (3° alcool)
5009|a|cl|60.9|0.5|0||Bière blanche
5010|a|cl|56|0.5|0|0|Bière "spéciale" (5-6° alcool)
5011|a|cl|47.1|0.5|0.2|0|Bière "de spécialités" ou d’abbaye, régionales ou d’une brasserie (degré d’alcool variable)
5020|a|cl|32.5|0|1.6|0|Cidre traditionnel
5021|a|cl|44.3|0.2|3.7|0|Cidre bouché demi-sec
5022|a|cl|38.4|0.2|6.6|0|Cidre aromatisé aux fruits
5029|a|cl|30.6|0.2|5.5|0.2|Bière sans alcool, sucrée, aromatisée ou au jus de fruits
5030|a|cl|29.4|0.2|3.3|0|Bière sans alcool (<1,2° alcool) et sans sucres ajoutés, aromatisée ou non
1000|a|cl|274|0|0|0|Pastis
1001|a|cl|233|0|0|0|Eau de vie de fruits
1002|a|cl|265|0|0|0|Gin
1003|a|cl|225|0.1|17.4|0|Liqueur
1004|a|cl|234|0|0|0|Rhum
1005|a|cl|252|0|0.1|0|Whisky
1007|a|cl|137|0.1|11.1|0|Apéritif à base de vin ou vermouth
1008|a|cl|250|0|0|0|Vodka
1011|a|cl|6|0|0|1|Apéritif anisé sans alcool, à diluer
1014|a|cl|660|0|0|0|Alcool pur
1015|a|cl|211|0.1|27.9|0|Marsala
1016|a|cl|153|0|12.4|0|Marsala aux oeufs
1021|a|cl|245|0|40.9|0|Crème de cassis
1023|a|cl|222|0|0|0|Eau de vie de vin type armagnac ou cognac
1026|a|cl|113|0|0|0|Saké ou alcool de riz
1012|a|cl|121|0|7.7|0.3|Cocktail à base de rhum
1013|a|cl|166|0|15.8|0|Cocktail à base de whisky
1017|a|cl|88.7|0|9.5|0|Sangria, faite maison
1018|a|cl|74.7|0.2|3.3|0|Kir (vin blanc, crème de cassis)
1019|a|cl|87.3|0.2|5.7|0|Kir royal (champagne, crème de cassis)
1022|a|cl|159|0.6|17.8|0|Cocktail type punch, 16% alcool, préemballé
2008|a|cl|46|0.4|10.8|0.4|Cocktail ou boisson apéritive sans alcool à base de jus de fruits et de sirop
5004|a|cl|39|0|5.4|0|Panaché (limonade et bière)
5005|a|cl|32|0|6.5|0.2|Panaché préemballé (<1° alc.), aromatisé ou non
11506|e|g|44|11|0||Édulcorant à l’aspartame, en pastilles
11509|e|g|18.6|1|3.7|0|Édulcorant à l’aspartame, en poudre
11510|e|g|389|1.2|93.6|0.5|Vermicelles multicolores
31008|e|g|331|0.7|81.1|0|Miel
31016|e|g|399|0|99.7|0|Sucre blanc
31017|e|g|393|0.1|97|0|Sucre roux
31034|e|g|269|0|60.2|0|Sirop d’érable
31044|e|g|397|0.1|97.2|0.4|Sucre vanillé
31046|e|g|324|0|61|0|Caramel liquide ou nappage caramel
31064|e|g|5|1.2|0|0|Édulcorant à la saccharine
31067|e|g|300|0|74.7|0|Mélasse de canne
31076|e|g|398|0.8|98.7|0|Edulcorant à base de sucre et aspartame (petits morceaux)
31077|e|g|399|0|95|0|Fructose
31087|e|g|1.2|0.2|0|0|Édulcorant à base d’extrait de stévia
31000|e|g|492|5.6|43.3|3.7|Barre chocolatée biscuitée
31001|e|g|496|3.7|47|0.6|Barre chocolatée non biscuitée enrobée
31002|e|g|475|3.9|53|3|Barre à la noix de coco, enrobée de chocolat
31004|e|g|550|7.5|56.3|2.9|Chocolat au lait, tablette
31005|e|g|521|6|46.3|8.3|Chocolat noir 50 % de cacao environ, tablette
31009|e|g|515|7.2|50.8|2.6|Chocolat au lait aux céréales croustillantes, tablette
31010|e|g|563|6.2|56|1|Chocolat blanc, tablette
31012|e|g|551|8.8|43.3|1.7|Barre ou confiserie chocolatée au lait
31018|e|g|559|8.4|43.6|3.5|Chocolat au lait aux fruits secs (noisettes, amandes, raisins, praline), tablette
31020|e|g|487|5.8|11.3|2|Chocolat au lait sans sucres ajoutés, avec édulcorants, tablette
31026|e|g|579|7.6|45.1|2.4|Chocolat blanc aux fruits secs (noisettes, amandes, raisins, praliné) , tablette
31030|e|g|525|8.5|2|10.2|Chocolat noir sans sucres ajoutés, avec édulcorants, en tablette
31032|e|g|549|5|56.2|3.2|Pâte à tartiner chocolat et noisette
31041|e|g|505|5.5|57.4|2|Confiserie au chocolat dragéifiée
31042|e|g|499|9.5|50.5|5.9|Cacahuète enrobée de chocolat dragéifiée
31063|e|g|558|9.1|46.2|2.1|Bouchée chocolat fourrage fruits à coques et/ou praliné
31066|e|g|558|6.5|49.2|3.9|Rocher chocolat fourré praliné
31069|e|g|539|6.8|35.7|10.3|Chocolat noir aux fruits (orange, framboise, poire), tablette
31070|e|g|567|8.7|38.2|8.4|Chocolat noir aux fruits secs (noisettes, amandes, raisins, praline), tablette
31071|e|g|494|7.2|45.1|1.5|Barre chocolatée aux fruits secs
31072|e|g|445|2.9|69|4|Chocolat noir fourrage confiseur à la menthe
31073|e|g|449|6|35.5|1.6|Gâteau moelleux fourré au chocolat et au lait, enrobé de chocolat, préemballé, rayon frais
31074|e|g|591|10.4|17.9|12.8|Chocolat noir 70 % de cacao environ, de dégustation, tablette
31080|e|g|559|6.4|48.8|5.1|Chocolat noir fourré praliné, tablette
31084|e|g|559|7.3|49.9|2.5|Chocolat au lait fourré au praliné, tablette
31085|e|g|546|6.4|41.6|8.8|Chocolat noir 40% de cacao et plus, à pâtisser, tablette
31091|e|g|521|6.5|42.9|4.9|Bouchée/bonbon au chocolat fourrage gaufrettes ou biscuit
31098|e|g|532|5.8|60.1|2.9|Barre chocolat au lait avec nougat
31120|e|g|552|7.6|45.2|6|Chocolat, tablette (aliment moyen)
15058|e|g|544|14.8|44.7|6.1|Cacahuète caramélisée ou chouchou
15201|e|g|432|7|60.1|2.8|Pâte d’amande, préemballée
31007|e|g|360|0.2|68.1|4|Chewing-gum, sucré
31014|e|g|336|1.7|69.2|3.9|Pâte de fruits
31021|e|g|307|0.6|65.2|1.1|Ecorce d’orange confite
31023|e|g|320|0.9|55.3|2.7|Marron glacé
31027|e|g|297|0.2|62.9|3.3|Fruit confit
31028|e|g|378|0.5|71.9|0.1|Bonbon dragéifié
31036|e|g|465|5.2|68.3|4.6|Dragée amande
31050|e|g|336|3.3|69.9|0|Guimauve ou marshmallow
31052|e|g|483|8.7|66.3||Praline
31054|e|g|206|0.2|0.1|1.9|Chewing-gum, sans sucres
31059|e|g|384|0.2|70.4|0.9|Bonbon dur et sucette
31060|e|g|339|4.9|58.4|1.5|Bonbon gélifié
31081|e|g|415|2.2|59.8|0.2|Bonbon tendre, au caramel
31092|e|g|440|8|49.6|3.1|Calisson d’Aix en Provence
31093|e|g|383|4.4|56.4|0.5|Guimauve ou marshmallow, enrobé de chocolat
31094|e|g|416|1.3|72.7|0.1|Bonbon dur, au caramel
31097|e|g|392|0.9|66.5|1.5|Bonbon tendre
31112|e|g|347|3.6|46.3|8.2|Bonbon gélifié à la réglisse, type rouleau ou batonnet
31121|e|g|263|0.2|25.4|2.7|Chewing-gum, sans précision sur la teneur en sucres (aliment moyen)
31122|e|g|446|3.3|55.5|1.8|Bonbon tendre, au caramel enrobé de chocolat
31124|e|g|376|0|85.6|0|Bonbon dur type collier, sifflet, sucette, pastille, au dextrose
31125|e|g|241|0.1|0.2|0.4|Pastille rafraîchissante, sans sucres
31126|e|g|390|0.1|93.8|0.3|Pastille rafraîchissante, sucrée
31127|e|g|437|7|60.8|3.3|Nougat tendre
31128|e|g|235|0.1|0.1|0|Bonbon dur et sucette, sans sucres
11299|e|g|240|1.4|53|5|Crème de pruneaux, préemballée
15013|e|g|278|1.1|51.5|2.3|Crème de marron ou confiture de châtaigne, préemballée
30886|e|g|252|0.1|60.9|1.2|Gelée, autres fruits ou mélange de fruits (extra ou classique)
30887|e|g|162|0.8|38|1.8|Confiture, autres fruits ou mélange de fruits, allégée en sucres (extra ou classique)
30990|e|g|245|0.4|56.9|1.3|Confiture de mûre (extra ou classique)
30991|e|g|245|0.5|57.4|0.7|Gelée de mûre (extra ou classique)
30992|e|g|239|0.3|57.7|1.5|Confiture de rhubarbe (extra ou classique)
30993|e|g|242|0.3|57.4|1.2|Confiture de pêche (extra ou classique)
30994|e|g|243|0.6|56.8|1.3|Confiture de figue (extra ou classique)
30995|e|g|166|0.3|39.6|1.4|Confiture de fraise, allégée en sucres
30996|e|g|167|0.4|39.5|1.3|Confiture d’abricot, allégée en sucres
30997|e|g|167|0.7|37.9|3|Confiture de framboise, allégée en sucres
30998|e|g|249|0.6|59.3|0.9|Gelée de framboise (extra ou classique)
30999|e|g|235|0.4|55.7|1.3|Confiture ou marmelade, tout type de fruits, sans précision sur la teneur en sucres (aliment moyen)
31006|e|g|244|0.3|57.7|1.3|Confiture ou marmelade ou gelée, tout type de fruits, non allégée en sucres (aliment moyen)
31024|e|g|248|0.2|60.1|0.7|Confiture de fraise (extra ou classique)
31037|e|g|246|0.2|56.8|1.1|Confiture d’abricot (extra ou classique)
31038|e|g|238|0.5|57.5|1.1|Confiture de cerise (extra ou classique)
31039|e|g|245|0.2|56.9|1.5|Marmelade d’orange ou confiture d’orange (extra ou classique)
31040|e|g|340|6.7|49.7|0|Confiture de lait
31053|e|g|240|0.3|58|1.3|Confiture de prune, par ex. mirabelle, quetsche, reine-claude (extra ou classique)
31062|e|g|232|0.6|55.2|2.7|Confiture de framboise (extra ou classique)
31068|e|g|245|0.2|58.9|2.1|Confiture de myrtille (extra ou classique)
31082|e|g|195|0.5|46.2|1.9|Préparation de fruits divers (en taux de sucres : confitures allégées en sucres < préparations de fruits < confitures)
31083|e|g|244|0.4|57.3|1.5|Confiture, autres fruits ou mélange de fruits (extra ou classique)
31095|e|g|244|0.2|58.7|0|Gelée de groseille (extra ou classique)
31129|e|g|204|0.8|45|2.8|Préparation aux fruits divers (35% de fruits min, sucres et autre(s) ingrédient(s))
7225|e|g|338|9.8|7.5|1.9|Pain brioché ou viennois, artisanal
7600|e|g|385|7.9|12.9|2.4|Viennoiserie (aliment moyen)
7603|e|g|417|7.2|7.5|2.4|Croissant, sans précision (aliment moyen)
7615|e|g|412|6.9|7.9|1.8|Croissant ordinaire, artisanal
7616|e|g|398|7.6|8.3|4.1|Croissant ordinaire, préemballé
7619|e|g|420|7.2|7.3|2.5|Croissant pur beurre, sans précision (aliment moyen)
7620|e|g|420|7.2|7.3|2.5|Croissant pur beurre, artisanal
7621|e|g|388|6.9|9.8|3.7|Croissant pur beurre, préemballé
7650|e|g|449|8.4|14.4|3.7|Croissant aux amandes, artisanal
7710|e|g|376|9.4|9.6|1.5|Pain au lait, artisanal
7711|e|g|357|8.7|11.5|3.5|Pain au lait, préemballé
7712|e|g|375|8.2|18.9|3.8|Pain au lait aux pépites de chocolat, préemballé
7719|e|g|352|6.9|25.9|3.4|Panettone (brioche italienne aux raisins secs et écorces d’orange confite), préemballée
7720|e|g|345|6.4|20.9|1.4|Pain aux raisins (viennoiserie), artisanal
7730|e|g|423|8.2|12.8|3|Pain au chocolat, artisanal
7733|e|g|421|6.9|13|2.7|Pain au chocolat, préemballé
7735|e|g|352|8.2|17.4|3|Brioche (ou briochettes) aux pépites de chocolat ou fourrée au chocolat, préemballée
7738|e|g|326|5.8|24.4|5.5|Brioche fourrée aux fruits, préemballée
7739|e|g|267|5.8|20.3|3.4|Brioche fourrée crème pâtissière (type "chinois"), préemballée
7740|e|g|356|8|14.5|2.1|Brioche nature, préemballée
7742|e|g|420|11.3|5.7|0|Brioche nature, artisanale
7744|e|g|353|7.2|19.6|1.4|Couronne des rois (brioche) aux fruits confits, préemballée
7745|e|g|361|8.2|13|2|Brioche pur beurre (ex : gâche vendéenne) nature, préemballée
7746|e|g|363|8.4|13.9|1.9|Brioche, sans précision (aliment moyen)
23467|e|g|408|9.1|18.4|1.5|Chouquette
23480|e|g|360|4.2|11.2|3.1|Chausson aux pommes
7355|e|g|494|7.7|26.3|5.1|Galette de riz soufflé, nappée de chocolat
7356|e|g|481|7.7|22.8|5|Galette de maïs soufflé, nappée de chocolat
7412|e|g|445|7.9|29.7|5.3|Tartine craquante, extrudée et grillée, fourrée au chocolat
7413|e|g|372|4.6|31.3|2.6|Tartine craquante, extrudée et grillée, fourrée aux fruits
23027|e|g|436|6.9|74|3|Macaron sec
24000|e|g|433|7.8|25|3|Biscuit sec, sans précision
24001|e|g|438|7.1|25.4|3.3|Biscuit sec nature
24002|e|g|457|9.6|23.3|0.8|Biscuit sec à teneur garantie en vitamines
24003|e|g|472|10.8|22.1|3.5|Biscuit sec à teneur garantie en vitamines et minéraux
24004|e|g|448|8.9|17.9|5.4|Biscuit sec aux fruits, hyposodé ou à teneur réduite en sel
24006|e|g|444|10.9|20.3|6.6|Biscuit sec au soja, enrichi en vitamines et minéraux
24008|e|g|391|4.7|39.9|3|Biscuit sec fourré aux fruits, allégé en matière grasse
24009|e|g|476|5.6|32.5|3|Spéculoos
24010|e|g|436|7.2|23.4|3.1|Biscuit sec, avec matière grasse végétale
24011|e|g|515|6.4|39.4|2.9|Biscuit sec, assortiment
24012|e|g|448|6.8|1.7|3.7|Biscuit sec au chocolat, sans sucres ajoutés, avec édulcorants, enrichi en vitamines
24013|e|g|429|6.2|0.1|3.9|Biscuit sec, sans sucres ajoutés, avec édulcorant
24014|e|g|512|6.8|35.6|2.7|Biscuit sec avec tablette de chocolat et fourrage au lait
24015|e|g|450|7.8|22|2.5|Biscuit sec petit beurre
24016|e|g|485|5.6|40.8|3.5|Biscuit sec avec tablette de chocolat
24017|e|g|496|6.9|35.4|4|Biscuit sec petit beurre au chocolat (tablette ou pépites)
24018|e|g|460|3.8|21|0.9|Biscuit sec sans gluten, petit beurre
24019|e|g|504|5|27.5|3|Biscuit sec sans gluten, au chocolat
24020|e|g|462|7.8|19.5|6.6|Biscuit sec aux céréales complètes
24021|e|g|439|9.2|18.8|7.2|Biscuit sec petit beurre au blé complet
24028|e|g|496|9.2|21|4.8|Biscuit sec au sésame, non enrichi
24029|e|g|485|11.5|18.5|4.9|Biscuit sec au sésame, enrichi en vitamines et minéraux
24031|e|g|388|6|35|13|Biscuit sec sans chocolat, allégé en matière grasse
24034|e|g|452|7.8|21|5.5|Biscuit sec pour petit déjeuner, sans chocolat, non enrichi
24035|e|g|444|7.8|19.5|6.7|Biscuit sec pour petit déjeuner, allégé en sucres
24036|e|g|507|7.8|44.2|3.9|Biscuit sec au chocolat, non enrichi
24037|e|g|421|4.9|27.2|2|Biscuit sec fourré à la pâte ou purée de fruits (ex : figue)
24038|e|g|495|6.6|27.7|4.1|Biscuit sec, sablé, nappé de chocolat
24040|e|g|447|8.1|27.3|7.6|Biscuit sec pour petit déjeuner, au chocolat, non enrichi
24041|e|g|454|7.1|27.2|5.8|Biscuit sec pour petit déjeuner, tous parfums, enrichi en vitamines et minéraux
24042|e|g|461|9|20.1|6.5|Biscuit sec au chocolat, enrichi en vitamines et minéraux
24048|e|g|495|5.7|25.8|3.3|Biscuit sec, sablé, galette ou palet, autre que pur beurre
24049|e|g|481|6.8|22.2|3.2|Biscuit sec, sablé, galette ou palet, au beurre
24050|e|g|499|6.3|33.6|3.1|Biscuit sec, sablé, galette ou palet, au beurre, au chocolat
24051|e|g|489|7.4|42.4|3.1|Biscuit (génoise), nappé de chocolat, type barquette
24052|e|g|504|6.6|31.5|3.7|Biscuit sec (tartelette), nappé au chocolat, préemballé
24054|e|g|482|5.8|30.9|2.4|Biscuit sec, sablé, galette ou palet, aux fruits
24056|e|g|514|9.3|44.1|7.6|Florentin (biscuit sec au chocolat et aux amandes)
24057|e|g|449|6.1|31.9|2|Biscuit sec, sablé, fourré aux fruits type lunette de Romans
24061|e|g|540|7.7|45.9|4|Biscuit meringué fourré (chocolat, noisette, noix de coco…), nappé ou sur base de chocolat
24070|e|g|493|6.3|25.3|3.5|Biscuit sec à la noix de coco
24071|e|g|484|8.4|22|3.3|Sablé pâtissier, artisanal
24224|e|g|480|5.1|35.7|3.2|Biscuit au chocolat fourré ("sandwiché") parfum vanille, rond, noir et blanc
24225|e|g|478|5|31.3|3.6|Goûter sec fourré ("sandwiché") parfum lait ou vanille
24230|e|g|465|5.9|31.9|4.8|Goûter sec fourré ("sandwiché") parfum chocolat, au blé complet
24231|e|g|471|6.3|29.2|4.7|Goûter sec fourré ("sandwiché") parfum chocolat
24240|e|g|407|5.1|30.3|3.7|Goûter sec fourré ("sandwiché") parfum fruits
24300|e|g|437|6.5|34.6|2|Gaufrette (éventail, cigarette…), sans fourrage
24311|e|g|534|6.6|37.8|3.5|Gaufrette fourrée et/ou enrobée de chocolat
24312|e|g|562|9|34|2.5|Gaufrette fourrée, aux fruits à coque (noisette, amande, praliné, etc.), avec ou sans chocolat
24313|e|g|538|5.8|32.9|1.6|Gaufrette, fourrée vanille
24320|e|g|355|4.1|46.6|2.7|Gaufrette fourrée, aux fruits
24370|e|g|467|6.4|36.6|1.7|Crêpe dentelle nature
24371|e|g|498|5.8|43.2|3.5|Crêpe dentelle, nappée de chocolat
24430|e|g|366|7.8|48.8|2.9|Biscuit sec aux oeufs à la cuillère (cuiller) ou boudoir
24441|e|g|475|5.3|39.7|1.6|Biscuit sec, type langue de chat ou cigarette russe
24520|e|g|396|4.8|87.6|0|Meringue
24614|e|g|454|9|37.6|3.2|Biscuit sec croquant aux amandes (ex. canistrelli)
24615|e|g|471|7.8|49.1|2.1|Biscuit sec fin ou tuile, aux amandes
24616|e|g|419|6.4|31.6|13.6|Biscuit sec fin ou tuile, saveur citron ou orange
24654|e|g|509|5.7|39.6|3.6|Biscuit sec ou galette à l’avoine, nappée de chocolat
24655|e|g|491|5.6|34.6|3.4|Biscuit sec ou galette à l’avoine
24656|e|g|488|4.8|41|2.1|Cookie aux cranberries et au chocolat blanc, préemballé
24657|e|g|510|6.9|34.6|2.4|Biscuit sec, type batonnet, stick, vrille ou torsade, nappé de chocolat
24658|e|g|532|5.9|30.3|2.3|Biscuit sec feuilleté, type palmier ou autres, nappé de chocolat
24659|e|g|528|6.1|18.8|3.4|Biscuit sec feuilleté, type palmier ou autres, préemballé
24660|e|g|499|5.9|21.8|5.3|Biscuit sec feuilleté, type palmier ou autres, artisanal
24676|e|g|507|6.8|30.5|4|Cookie au chocolat et aux fruits à coque (noisettes, amandes, noix de pécan…), préemballé
24678|e|g|341|4.4|51.1|2.8|Biscuit (génoise), nappé aux fruits, type barquette
24679|e|g|424|4.6|34.5|1.9|Biscuit sec (tartelette), nappé aux fruits, préemballé
24680|e|g|359|4.1|47|1.7|Biscuit moelleux fourré à l’orange et enrobé de sucre glace
24684|e|g|493|6.4|31.4|4.3|Cookie au chocolat, préemballé
24685|e|g|401|7.5|25.6|2|Cône ou cornet classique, pour glace
24686|e|g|395|3.9|45.2|3.2|Biscuit (génoise), fourré aux fruits (ex : orange, cerise…), nappé de chocolat
24687|e|g|519|5.9|28.3|4.8|Cookie aux pépites de chocolat et à la noix de coco, préemballé
32000|e|g|390|7.3|33.8|5|Grains de blé soufflés au miel ou caramel, enrichis en vitamines et minéraux
32001|e|g|393|8.2|22.5|7.1|Céréales pour petit déjeuner chocolatées, non fourrées, enrichies en vitamines et minéraux
32003|e|g|402|8|21.2|6|Céréales pour petit déjeuner (aliment moyen)
32004|e|g|433|8.9|19.4|6.9|Muesli (aliment moyen)
32005|e|g|368|6.9|7.6|5.5|Pétales de maïs nature, enrichis en vitamines et minéraux
32006|e|g|388|7|7.9|2|Riz soufflé nature, enrichi en vitamines et minéraux
32008|e|g|389|9.9|19.5|9.7|Céréales pour petit déjeuner riches en fibres, au chocolat, enrichies en vitamines et minéraux
32012|e|g|387|6.3|28.2|3.9|Riz soufflé chocolaté, non enrichi en vitamines et minéraux
32013|e|g|387|8.6|26.8|6.1|Céréales pour petit déjeuner chocolatées, non fourrées, non enrichies en vitamines et minéraux
32014|e|g|372|6.9|4.1|4.6|Pétales de maïs nature, non enrichis en vitamines et minéraux
32016|e|g|440|7.1|26.3|4.4|Céréales pour petit déjeuner fourrées au chocolat ou chocolat-noisettes, enrichies en vitamines et minéraux
32017|e|g|457|7|29.1|2.3|Céréales pour petit déjeuner fourrées au chocolat ou chocolat-noisettes, non enrichies en vitamines et minéraux
32018|e|g|429|10.4|26|4.9|Céréales pour petit déjeuner fourrées au lait ou à la vanille, enrichies en vitamines et minéraux
32022|e|g|399|8|19.2|6|Pétales de céréales au chocolat, avec ou sans fruits à coque, enrichis en vitamines et minéraux
32023|e|g|377|8.1|14.6|4.2|Pétales de céréales aux fruits, enrichis en vitamines et minéraux
32025|e|g|392|9|23.2|6.4|Pétales de céréales aux fruits à coque, enrichis en vitamines et minéraux
32028|e|g|413|7.6|20.6|4.9|Pétales de céréales au chocolat, avec ou sans fruits à coque, non enrichis en vitamines et minéraux
32029|e|g|378|8.4|12.7|5.4|Pétales de céréales aux fruits, non enrichis en vitamines et minéraux
32030|e|g|372|8.5|12.6|6|Pétales de céréales, nature, sucrées, enrichies en vitamines et minéraux
32031|e|g|408|7.8|21.4|5.8|Céréales pour petit déjeuner, enrichies en vitamines et minéraux (aliment moyen)
32032|e|g|386|8.4|23.5|6|Céréales pour petit déjeuner, non enrichies en vitamines et minéraux (aliment moyen)
32033|e|g|395|8.6|23.3|9.5|Céréales pour petit déjeuner riches en fibres, aux fruits ou fruits à coque, enrichies en vitamines et minéraux
32034|e|g|374|8.5|22.3|9.9|Céréales pour petit déjeuner riches en fibres, aux fruits ou fruits à coque, non enrichies en vitamines et minéraux
32035|e|g|361|11.9|11.7|11.6|Céréales pour petit déjeuner riches en fibres, nature, enrichies en vitamines et minéraux
32036|e|g|368|8.5|15.2|9.4|Céréales pour petit déjeuner riches en fibres, nature, non enrichies en vitamines et minéraux
32037|e|g|410|8.1|23.9|6.4|Céréales pour petit déjeuner au chocolat et caramel, extrudées, enrichies en vitamines et minéraux
32038|e|g|394|9.1|27|6.6|Céréales pour petit déjeuner au chocolat et caramel, extrudées, non enrichies en vitamines et minéraux
32039|e|g|440|7.9|26.8|3.4|Céréales pour petit déjeuner fourrées au lait ou à la vanille, non enrichies en vitamines et minéraux
32040|e|g|382|8.9|32|6.5|Grains de blé soufflés au miel ou caramel, non enrichis en vitamines et minéraux
32041|e|g|341|10.2|1.5|12.4|Mélange de flocons de céréales, nature, non enrichi en vitamines et minéraux
32042|e|g|377|8|13.9|5.7|Pétales de céréales, nature, sucrées, non enrichies en vitamines et minéraux
32043|e|g|369|12.2|0.9|7.3|Pétales de céréales, nature, sans sucres ajoutés, non enrichies en vitamines et minéraux
32107|e|g|381|6.2|23.4|2.8|Pétales de maïs glacés au sucre, non enrichis en vitamines et minéraux
32108|e|g|442|8.7|22.4|7.1|Muesli croustillant aux fruits, avec ou sans fruits à coque et/ou graines, non enrichi en vitamines et minéraux
32109|e|g|446|9.2|21.5|6.8|Muesli croustillant au chocolat, non enrichi en vitamines et minéraux
32110|e|g|378|9.5|20.3|7.4|Muesli floconneux aux fruits, fruits à coque et/ou graines, enrichi en vitamines et minéraux
32111|e|g|464|8.4|19.1|6.7|Muesli croustillant aux fruits, avec ou sans fruits à coque et/ou graines, enrichi en vitamines et minéraux
32112|e|g|469|8|22.3|5.3|Muesli croustillant au chocolat, enrichi en vitamines et minéraux
32113|e|g|374|10.3|13.3|8.9|Muesli floconneux aux fruits, fruits à coque et/ou graines, sans sucres ajoutés, non enrichi
32116|e|g|327|13.4|10.4|33.1|Céréales pour petit déjeuner très riches en fibres, nature, enrichies en vitamines et minéraux
32121|e|g|381|4.2|36.4|2.3|Pétales de maïs glacés au sucre, enrichis en vitamines et minéraux
32129|e|g|389|5.8|26.3|2|Boules de maïs soufflées au miel, non enrichies en vitamines et minéraux
32130|e|g|378|7.3|23.4|4.4|Blé khorasan complet soufflé
32131|e|g|382|6.8|18|4.5|Riz soufflé chocolaté, enrichi en vitamines et minéraux
32133|e|g|384|5.6|22.9|3.2|Boules de maïs soufflées au miel, enrichies en vitamines et minéraux
32138|e|g|371|10.6|11.7|9.8|Muesli floconneux aux fruits, fruits à coque et/ou graines, non enrichi en vitamines et minéraux
32139|e|g|436|8.8|19.7|6.8|Muesli enrichi en vitamines et minéraux (aliment moyen)
32140|e|g|369|11.4|1|11.2|Flocons d’avoine
32141|e|g|409|9.6|17.2|8.4|Muesli non enrichi en vitamines et minéraux (aliment moyen)
32142|e|g|388|7.4|21.8|6.3|Céréales pour petit déjeuner au miel ou caramel, soufflées ou extrudées, enrichies en vitamines et minéraux
32143|e|g|382|6.7|21.9|5|Céréales pour petit déjeuner au miel ou caramel, soufflées ou extrudées, non enrichies en vitamines et minéraux
32144|e|g|433|9.8|14.7|8.3|Muesli croustillant aux fruits à coque et/ou graines uniquement, enrichi en vitamines et minéraux
32145|e|g|450|10|17.2|6.7|Muesli croustillant aux fruits à coque et/ou graines uniquement, non enrichi en vitamines et minéraux
31100|e|g|382|7.1|28.1|4.5|Barre céréalière pour petit déjeuner au lait, au chocolat ou non, enrichie en vitamines et minéraux
31101|e|g|382|6.1|30.4|4.1|Barre céréalière "équilibre" aux fruits, enrichie en vitamines et minéraux
31102|e|g|407|6|32.3|3.7|Barre céréalière "équilibre" au chocolat, enrichie en vitamines et minéraux
31104|e|g|391|5.9|8.5|5.8|Barre céréalière diététique hypocalorique
31106|e|g|451|6.5|32.9|4.5|Barre céréalière au chocolat
31113|e|g|379|5.5|29.6|3.8|Barre céréalière aux fruits
31114|e|g|444|8.7|20.4|4.6|Barre céréalière aux amandes ou noisettes
31115|e|g|419|5.7|34.8|4|Barre céréalière au chocolat et aux fruits
19688|e|g|174|2.8|28.3|0.8|Baba au rhum, rayon frais
23000|e|g|410|5.5|29.3|2.4|Gâteau (aliment moyen)
23001|e|g|337|5.4|21.3|0.7|Cheesecake, préemballé
23005|e|g|327|5.4|18.6|1.1|Gâteau Paris-Brest (pâte à choux crème mousseline praliné)
23006|e|g|317|3.7|26.4|1.9|Forêt noire, pâtisserie type génoise au chocolat et crème multi-couches, avec ou sans cerises
23007|e|g|265|2.8|24.3||Gâteau mousse de fruits sur génoise, type miroir, bavarois
23008|e|g|392|5.2|33.3|2.3|Entremets type Opéra
23009|e|g|221|2.6|21|1.5|Fraisier ou framboisier
23022|e|g|298|4.9|41.2|2.6|Canelé
23023|e|g|489|3.6|27.8|1.4|Kouign amann, préemballé
23024|e|g|448|11|51.3|2.9|Macaron moelleux fourré à la confiture ou à la crème
23030|e|g|363|4.2|31.8|1|Bûche de Noël pâtissière
23031|e|g|466|6.6|32|3.2|Brownie au chocolat et aux fruits à coques, préemballé
23032|e|g|458|5.9|35.1|3.4|Brownie au chocolat, préemballé
23033|e|g|459|4|49.3|5.6|Rocher coco ou congolais (petit gâteau à la noix de coco), préemballé
23050|e|g|260|6||1.5|Biscuit de Savoie
23080|e|g|440|5.9|26.8|1.1|Quatre-quarts (beurre, oeufs, sucre, farine), artisanal
23081|e|g|434|5.9|26.4|1.1|Quatre-quarts (beurre, oeufs, sucre, farine), préemballé
23082|e|g|378|5.4|26.8|1.4|Barre pâtissière, préemballée
23103|e|g|411|6.8|30.5|1|Gâteau moelleux au citron, préemballé
23120|e|g|453|5.2|37.7|1.5|Gâteau breton fourré à la crème de pruneaux, préemballé
23121|e|g|229|5.1|21.5|3.4|Far breton aux pruneaux
23122|e|g|449|5.8|20.5|2.2|Kouign Amann, artisanal
23200|e|g|318|3.1|40.8|3.8|Pain d’épices, préemballé
23220|e|g|338|3.9|45.4|1.7|Pain d’épices fourré aux fruits ou nonnette, préemballé
23300|e|g|459|10.4|39.6||Baklava ou baklawa (pâtisserie orientale aux amandes et sirop)
23301|e|g|474|8.6|32||Corne de gazelle (pâtisserie orientale aux amandes en forme de croissant recouverte de sucre glace)
23455|e|g|325|4.5|16.7|0|Chou à la crème, sans précision (chantilly ou pâtissière)
23456|e|g|337|4.6|8.9|1|Chou à la crème chantilly, Saint-honoré
23457|e|g|225|4.3|10.7|1|Chou à la crème pâtissière
23477|e|g|264|5.8|18.9|3.9|Éclair
23479|e|g|205|2.9|18.7|1.3|Tarte aux fruits et crème pâtissière
23481|e|g|313|4.4|25.8|2.5|Tarte normande aux pommes (garniture farine, oeufs, crème, sucre, calvados), artisanale
23485|e|g|319|5.6|34.1|1|Tarte au citron
23490|e|g|227|2.5|20.7|3.3|Tarte ou tartelette aux pommes
23491|e|g|318|3.2|12.9|1.5|Tarte aux fraises, artisanale
23493|e|g|226|1.7|19|1.9|Crumble aux pommes, préemballé
23494|e|g|285|3.2|17.5|5.9|Tarte aux abricots
23495|e|g|231|3.5|20.8|4.5|Tarte aux fruits rouges
23496|e|g|245|1.8|28.5|1.2|Tarte tatin aux pommes
23497|e|g|469|5.9|22.7|2.9|Tarte au chocolat, fabrication artisanale
23498|e|g|245|3.2|21.6|2.4|Tarte ou tartelette aux fruits (aliment moyen)
23525|e|g|211|3.9|17.5|0.5|Flan pâtissier aux oeufs ou à la parisienne
23531|e|g|200|5.2|21.7|2.8|Charlotte aux fruits
23540|e|g|386|4.1|17|0.4|Gâteau moka ou gâteau au café
23585|e|g|445|5.9|28.6|3.7|Gâteau au chocolat, préemballé
23586|e|g|467|6|34.1|1.9|Gâteau au chocolat type fondant ou mi-cuit, préemballé
23588|e|g|409|5.9|27.7|2.7|Gâteau ou cake au yaourt, préemballé
23594|e|g|378|6.7|30.5|0.8|Gâteau moelleux nature type génoise, préemballé
23680|e|g|289|3.4|10.2|2|Galette des rois feuilletée, fourrée à la pomme
23684|e|g|438|7.6|12.3|2|Galette des rois feuilletée, fourrée frangipane, et Pithiviers
23799|e|g|257|6.3|19.1|2.2|Crêpe, nature, préemballée, rayon frais
23800|e|g|389|7.7|28.8|1.6|Crêpe, nature, préemballée, rayon température ambiante
23801|e|g|161|5.8|0||Galette de sarrasin, nature, souple (à garnir) préemballée
23802|e|g|340|3.8|28.1|1|Gâteau basque à la crème pâtissière
23803|e|g|395|4.3|42|1.4|Gâteau basque aux cerises
23804|e|g|448|6.8|35|2.5|Crêpe fourrée au chocolat et aux billes de céréales croustillantes, préemballée
23815|e|g|406|6.6|31|1|Crêpe fourrée au sucre, préemballée
23820|e|g|296|6.5|19.4|1|Crêpe fourrée à la confiture, faite maison
23821|e|g|388|7.8|20.4|2.2|Crêpe fourrée au chocolat ou à la pâte à tartiner chocolat et noisettes, faite maison
23827|e|g|358|5.5|25.6|2.2|Pancake (petite crêpe épaisse), sucrée, préemballée
23828|e|g|331|6.8|28.1|2.2|Pancake (petite crêpe épaisse), fourrée à la pâte à tartiner chocolat noisette, préemballée
23829|e|g|439|6.8|39.1|2.4|Crêpe fourrée au chocolat, préemballée
23830|e|g|351|5|39.9|1.5|Crêpe fourrée fraise, préemballée
23849|e|g|455|4.6|37|1.9|Gaufre fine fourrée au miel, au caramel ou à la vergeoise, préemballée
23850|e|g|301|8|4.8|1.9|Gaufre bruxelloise ou liégeoise nature, artisanale
23851|e|g|455|6.2|26.9|2.4|Gaufre moelleuse (type bruxelloise ou liégeoise), nature ou sucrée, préemballée
23852|e|g|460|5.6|27.7|2.4|Gaufre moelleuse (type bruxelloise ou liégeoise), au chocolat, préemballée
23853|e|g|477|6.2|33.1|1.8|Gaufre croustillante (fine ou sèche), nature ou sucrée, préemballée
23880|e|g|404|7.2|10.7|2|Beignet ou donut rond moelleux, sans fourrage, saupoudré de sucre
23881|e|g|391|5.1|19|0.9|Beignet ou donut fourré aux fruits (fourrage type confiture), préemballé
23885|e|g|407|5.3|20|2.6|Beignet ou donut fourré ou nappé goût chocolat ou chocolat noisette, préemballé
23900|e|g|279|4.2|21.2|2|Pâtisserie (aliment moyen)
23909|e|g|360|4.2|35.8|2.1|Cake aux fruits (confits et/ou raisins secs), préemballé
23925|e|g|438|5.7|27.2|1.8|Gâteau marbré au chocolat, préemballé
23935|e|g|438|5.4|27.3|1.2|Gâteau moelleux nature, préemballé
23937|e|g|382|3|52|2|Gâteau moelleux aux fruits, préemballé
23938|e|g|418|6.3|36.5|1.9|Gâteau moelleux aux fruits à coque, type gâteau creusois, préemballé
23939|e|g|414|5.4|30.4|3.2|Gâteau moelleux fourré au chocolat, type mini-cake, mini-roulé, ourson…, préemballé
23941|e|g|374|4.6|33.9|4.5|Gâteau moelleux fourré aux fruits type mini-roulé ou mini-cake fourré, préemballé
23943|e|g|442|5.4|28.7|3.7|Gâteau moelleux aux pépites de chocolat, type mini-cake, préemballé
23944|e|g|440|5|31.3|2.7|Gâteau moelleux fourré au chocolat et enrobé ou nappé de chocolat, préemballé
23945|e|g|446|5.8|35.3|1.6|Gâteau moelleux fourré au chocolat et au lait, enrobé de chocolat, préemballé
23951|e|g|397|4.8|31.7|1.3|Muffin, aux fruits (myrtilles et autres), préemballé
23952|e|g|444|5.6|30.2|2.4|Muffin, au chocolat, préemballé
24630|e|g|453|5.9|27.3|1.3|Madeleine, pur beurre, préemballée
24631|e|g|447|5.5|28.5|2|Madeleine au chocolat (nappage, pépites ou fourrage…), préemballée
24632|e|g|441|5.5|28.4|1.4|Madeleine ordinaire, préemballée
24663|e|g|310|4.9|21.2|2.3|Tarte aux poires amandine
24664|e|g|447|8.3|34.6|2.3|Gâteau aux amandes type financier, préemballé
24666|e|g|292|3.9|21.1|0.2|Mille-feuille
24674|e|g|443|4.7|24.3|1.6|Gâteau moelleux sans gluten (cake, madeleine…), préemballé
24675|e|g|434|5.4|28.9|2.2|Gâteau moelleux sans gluten (cake, brownie…), au chocolat, préemballé
39500|e|g|249|2.7|25.3|1.1|Glace à l’eau ou sorbet ou crème glacée, tout parfum (aliment moyen)
31035|e|g|354|4.8|28.8|1.4|Barre glacée chocolatée
39503|e|g|329|3.2|27.8|1.2|Glace ou crème glacée, bâtonnet enrobage chocolat
39509|e|g|290|3.4|25.1||Glace ou crème glacée, cône (taille standard)
39515|e|g|191|2.5|21.9||Glace ou crème glacée, en bac
39517|e|g|126|3.4|20.7||Glace au yaourt
39520|e|g|231|3.3|24.8|0.9|Glace ou crème glacée, gourmande, en bac
39521|e|g|256|3.9|24.9|1|Glace ou crème glacée, gourmande, en pot
39522|e|g|351|3.8|28.1|2|Glace ou crème glacée, mini cône
39523|e|g|233|3.6|18.9|0.7|Glace ou crème glacée, pot individuel
39527|e|g|171|2.8|21.5|1.5|Glace ou crème glacée, bac ou pot (aliment moyen)
39531|e|g|170|2.3|21.8|0.7|Glace ou crème glacée, petit pot enfant
39535|e|g|160|1.5|22.2|0.4|Glace ou crème glacée, bâtonnet enrobage fruits
31013|e|g|103|0.2|22.4|0.3|Sorbet, bâtonnet
39524|e|g|122|0.4|24.9|1|Sorbet, en bac
39525|e|g|126|0.5|25.5|1|Sorbet, pot individuel
39526|e|g|83.8|0.2|19.4|0.3|Glace à l’eau
39528|e|g|216|1.8|27.7|1.9|Sorbet, cône
23472|e|g|286|5.4|19|1.6|Profiterole avec glace vanille et sauce chocolat
39401|e|g|119|2|18.2|1.5|Pêche melba
39502|e|g|226|2.8|29.1|1.1|Dessert glacé type mystère ou vacherin
39512|e|g|211|2.4|27|0.3|Dessert glacé type sundae
39516|e|g|242|2.3|23.5|0.8|Dessert glacé feuilleté, à partager
39518|e|g|212|3.6|32.7|0|Omelette norvégienne
39519|e|g|196|2.7|21|2.8|Poire belle Hélène
39529|e|g|249|4.4|23|2.4|Nougat glacé
39530|e|g|133|0.1|24.4|0|Citron givré ou orange givrée (sorbet)
39532|e|g|210|2.7|25.8|0.9|Coupe glacée type café ou chocolat liégeois
39533|e|g|219|2.7|25.6|1|Bûche glacée
39534|e|g|160|1.4|23.8|0.9|Coupe glacée parfum pêche Melba ou poire Belle-Hélène
16400|e|g|753|0.6|0.7|0|Beurre à 80% MG minimum, doux
16401|e|g|900|0.3|0|0|Huile de beurre ou beurre concentré
16402|e|g|725|0.8|0.5|0|Beurre à 80% MG, demi-sel
16403|e|g|732|0.5|0|0|Beurre à 80% MG, salé
16404|e|g|755|0.7||0|Beurre à 80% MG minimum, doux, tendre
16410|e|g|550|0.6|0|0|Beurre à 60-62% MG, à teneur réduite en matière grasse, doux
16411|e|g|555|0.9|0.5|0|Beurre à 60-62% MG, à teneur réduite en matière grasse, demi-sel
16412|e|g|367|0.3|1||Beurre ou assimilé allégé (léger ou à teneur réduite en matière grasse), doux (aliment moyen)
16413|e|g|712|0.8|0.5|0|Beurre sans précision sur la teneur en matière grasse (allégé ou non), demi-sel (aliment moyen)
16414|e|g|731|0.6|0.7|0|Beurre ou assimilé sans précision sur la teneur en matière grasse, doux (aliment moyen)
16415|e|g|390|0.2|1.3|0|Beurre à 39-41% MG, léger, doux
16416|e|g|376|0|1.5|0|Beurre à 39-41% MG, léger, demi-sel
16713|e|g|197|0.2|1.6||Matière grasse laitière à 15-25% MG, légère, "à tartiner", doux, enrichie en vitamine(s)
16030|e|g|900|0|0|0|Huile ou beurre de cacao
16040|e|g|897|0|0|0|Huile ou graisse de coco, sans précision
16050|e|g|899|0.2|0|0|Huile ou graisse de coco, vierge
16060|e|g|900|0|0|0|Huile ou graisse de coco (coprah), raffinée
16080|e|g|898|0.2|0|0|Matière grasse ou graisse végétale solide (type margarine) pour friture ou graisse à frire
16110|e|g|900|0|0|0|Huile ou beurre de karité
16128|e|g|900|0|0|0|Huile pour friture, sans précision
16150|e|g|900|0|0|0|Huile de palme, raffinée
16200|e|g|900|0|0|0|Huile ou graisse de palmiste, sans précision
17001|e|g|899|0.2|0|0|Huile végétale (aliment moyen)
17020|e|g|900|0|0|0|Huile de noyaux d’abricot
17030|e|g|900|0|0|0|Huile d’amande
17040|e|g|899|0.2|0|0|Huile d’arachide
17100|e|g|900|0|0|0|Huile d’avocat
17110|e|g|900|0|0|0|Huile de germe de blé
17130|e|g|900|0|0|0|Huile de colza
17170|e|g|900|0|0|0|Huile de coton
17180|e|g|900|0|0|0|Huile de lin
17190|e|g|900|0|0|0|Huile de maïs
17210|e|g|900|0|0|0|Huile de noisette
17220|e|g|900|0|0|0|Huile de noix
17270|e|g|899|0.2|0|0|Huile d’olive vierge extra
17325|e|g|900|0|0|0|Huile de pavot
17350|e|g|900|0|0|0|Huile de pépins de raisin
17390|e|g|900|0|0|0|Huile de son de riz
17400|e|g|900|0|0|0|Huile de sésame
17420|e|g|900|0|0|0|Huile de soja
17440|e|g|900|0.2|0|0|Huile de tournesol
17700|e|g|897|0|0|0|Huile combinée (mélange d’huiles)
17701|e|g|900|0|0|0|Huile combinée, mélange d’huile d’olive et de graines
17850|e|g|900|0|0|0|Huile de chanvre
17900|e|g|889|0|0|0|Huile d’argan ou d’argane
16589|e|g|616|0|0|3.6|Matière grasse tartinable à teneur en MG > 62%, doux, riche en oméga 3
16590|e|g|650|0|0.1|0.1|Matière grasse tartinable à teneur en MG > 62%, doux, standard
16591|e|g|540|0.2|0.1|0|Matière grasse tartinable à teneur en MG > 41% et <= 62%, doux, standard
16592|e|g|366|1.4|1.4|0|Matière grasse tartinable à teneur en MG <= 41%, doux, standard
16593|e|g|630|0.2|0|0|Matière grasse tartinable à teneur en MG > 62%, demi-sel, standard
16594|e|g|516|0|0.3|0|Matière grasse tartinable à teneur en MG > 41% et <= 62%, demi-sel, standard
16595|e|g|547|0.2|0|0|Matière grasse tartinable à teneur en MG > 41% et <= 62%, doux, aux stérols végétaux
16596|e|g|508|0.1|0.1|0.1|Matière grasse tartinable à teneur en MG > 41% et <= 62%, doux, riche en oméga 3
16597|e|g|506|0|0|0|Matière grasse tartinable à teneur en MG > 41% et <= 62%, demi-sel, riche en oméga 3
16598|e|g|321|0.2|0|0|Matière grasse tartinable à teneur en MG <= 41%, demi-sel, aux stérols végétaux
16599|e|g|308|0|0|0|Matière grasse tartinable à teneur en MG <= 41%, doux, riche en oméga 3
16600|e|g|356|0.8|1.2|0|Matière grasse tartinable à teneur en MG <= 41%, demi-sel, standard
16601|e|g|557|0.3|0.3|0|Matière grasse tartinable, sans précision sur la teneur en matière grasse, doux, standard (aliment moyen)
16602|e|g|502|0.1|0.5|0|Matière grasse tartinable, sans précision sur la teneur en matière grasse, demi-sel, standard (aliment moyen)
16603|e|g|501|0.1|0.1|0.1|Matière grasse tartinable, sans précision sur la teneur en matière grasse, doux, riche en oméga 3 (aliment moyen)
17630|e|g|900|0|0|0|Huile de foie de morue
17640|e|g|900|0|0|0|Huile de sardine
17645|e|g|900|0|0|0|Huile de saumon
17650|e|g|900|0|0|0|Huile de hareng
16520|e|g|900|0|0|0|Saindoux
16530|e|g|810|2.9|0|0|Lard gras, cru
16540|e|g|898|0|0|0|Graisse de poulet
16550|e|g|898|0|0|0|Graisse de canard
16560|e|g|898|0|0|0|Graisse d’oie
16570|e|g|898|0|0|0|Graisse de dinde
11184|e|g|246|1.5|4.6|1.2|Sauce (aliment moyen)
11008|e|g|108|1.2|21.1|1.8|Ketchup, préemballé
11051|e|g|500|0.9|3.3|0.3|Sauce tartare, préemballée
11054|e|g|692|1.3|1.2|0.3|Mayonnaise (70% MG min.), préemballée
11073|e|g|68.6|1.3|10.8|1.4|Ketchup allégé en sucres, préemballé
11079|e|g|297|1.1|4.4|0.3|Mayonnaise à teneur réduite en matière grasse ou mayonnaise allégée, préemballée
11100|e|g|136|0.6|27.5|1.2|Sauce barbecue, préemballée
11104|e|g|39.9|7.2|0|0.9|Sauce soja, préemballée
11108|e|g|471|0.7|2.7|0.5|Sauce vinaigrette à l’huile d’olive (50 à 75% d’huile), préemballée
11109|e|g|251|0.2|1.7|0.5|Sauce vinaigrette allégée en matière grasse (25 à 50% d’huile), préemballée
11110|e|g|475|0.6|2.1|0.8|Sauce vinaigrette (50 à 75% d’huile), préemballée
11112|e|g|76.4|2.7|6.9|5.1|Harissa (sauce au piment), préemballée
11120|e|g|439|1.3|5.8|0.5|Sauce bourguignonne, préemballée
11157|e|g|233|1.7|0.8|1.2|Sauce moutarde, préemballée
11166|e|g|98.5|3.6|4.4|0.8|Sauce au yaourt, faite maison
11167|e|g|409|1.3|6|1|Sauce américaine, préemballée
11168|e|g|480|1.1|2.6|0.2|Sauce aïoli, préemballée
11187|e|g|303|0.6|4.2|0.6|Sauce crudités ou sauce salade, préemballée
11194|e|g|81.2|9.3|8.3|0.2|Sauce nuoc mâm ou sauce au poisson, préemballée
11196|e|g|427|1.3|10.3|0.6|Sauce burger, préemballée
11198|e|g|160|0.8|4.5|0.6|Sauce crudités ou sauce salade, allégée en matière grasse, préemballée
11203|e|g|433|1.2|4.3|0.3|Sauce kebab, préemballée
11205|e|g|551|0.6|0.8|0|Sauce rouille, préemballée
11212|e|g|472|0.7|5.2|0|Sauce au poivre, froide, préemballée
11213|e|g|318|0.8|4.9|0.8|Sauce froide (aliment moyen)
11216|e|g|171|2.9|39.5|0|Sauce soja sucrée, préemballée
11217|e|g|132|1.4|30.9|0|Sauce pour nems à base de nuoc-mam dilué, préemballée
11219|e|g|68|3.6|5|2.5|Sauce végétale type bolognaise, aux protéines de soja, préemballée
11223|e|g|50.7|1.4|0|0.3|Sauce d’huître, préemballée
11240|e|g|486|1.8|10.6|0.9|Sauce algérienne, préemballée
11243|e|g|548|1.6|5.8|0.7|Sauce andalouse, préemballée
11244|e|g|572|1.3|7.8|0.8|Sauce cocktail, préemballée
11245|e|g|330|0.8|6.6|0.2|Sauce pommes frites, préemballée
11246|e|g|523|1.1|3|0.7|Sauce samouraï, préemballée
11247|e|g|367|0.9|5|0.6|Sauce au curry, froide, préemballée
11248|e|g|448|1.8|5.1|1|Sauce Caesar, préemballée
11301|e|g|88.1|5.9|14.1|0.1|Sauce teriyaki, préemballée
11101|e|g|105|2.6|3.1|1.3|Sauce béchamel, préemballée
11102|e|g|455|0.9|2.3|0.1|Sauce béarnaise, préemballée
11105|e|g|197|1.2|0.7|0.5|Sauce hollandaise, préemballée
11107|e|g|78.8|1.5|5.4|2.2|Sauce tomate aux oignons, préemballée
11111|e|g|83.6|2.1|0.7|0|Sauce armoricaine, préemballée
11114|e|g|93.8|4.2|4.7|2.3|Sauce tomate à la viande ou sauce bolognaise, préemballée
11115|e|g|88.9|1.3|1.3|1.3|Sauce au poivre vert, préemballée
11121|e|g|37.6|0.6|1.9|0.5|Sauce madère, préemballée
11122|e|g|106|1.7|2.3|0.9|Sauce à l’échalote à la crème, préemballée
11128|e|g|160|5.2|1|2.6|Sauce carbonara, préemballée
11129|e|g|38.8|1.2||0.4|Sauce chasseur, préemballée
11132|e|g|77.4|1|5.8|1.3|Sauce au curry, chaude, préemballée
11140|e|g|212|1.1|1.4|0|Sauce au beurre blanc, préemballée
11143|e|g|147|3.8|4.4|0.2|Sauce béchamel au beurre, faite maison
11158|e|g|192|2.2|1|1|Sauce au beurre, préemballée
11159|e|g|78.2|1.1|0.7|0.2|Sauce à la crème
11160|e|g|98.8|3.2|2.2|2.2|Sauce aux champignons, préemballée
11161|e|g|82.5|1.2|0.9|0.7|Sauce à la crème aux épices
11162|e|g|76.6|1.1|0.7|0.4|Sauce à la crème aux herbes
11163|e|g|153|0.3|15.9|1|Sauce aigre douce, préemballée
11164|e|g|64.5|0.8|2.5|0.5|Sauce au vin rouge, faite maison
11170|e|g|63.1|1.2|4.5|2.1|Sauce basquaise ou sauce aux poivrons, préemballée
11177|e|g|68.3|1.8|4.6|2.4|Sauce tomate aux champignons, préemballée
11178|e|g|110|1.4|3.7|3.3|Sauce tomate aux olives, préemballée
11179|e|g|370|3.9|3.2|2.5|Sauce pesto, préemballée
11182|e|g|160|1|1.8|1.1|Sauce au poivre, chaude, préemballée
11189|e|g|118|3.1|0.7|1.4|Sauce au fromage pour risotto ou pâtes, préemballée
11191|e|g|128|2.9|1.1|0.6|Sauce au roquefort, préemballée
11192|e|g|75.5|1.4|1.5|0|Sauce aux champignons et à la crème, préemballée
11199|e|g|103|1.5|6.6|0|Sauce grand veneur, préemballée
11202|e|g|86.7|2.6|12.3|1.9|Sauce indienne type tandoori ou tikka masala, préemballée
11207|e|g|66.8|1.5|5.2|2.1|Sauce tomate aux petits légumes, préemballée
11208|e|g|180|3.9|4.6|2.4|Sauce tomate au fromage, préemballée
11210|e|g|305|4.8|2.8|4.2|Sauce pesto rosso, préemballée
11218|e|g|123|2.7|4.2|1.9|Sauce chaude (aliment moyen)
11302|e|g|153|1.3|1.7|3.2|Sauce à l’oseille, préemballée
51502|e|g|215|1.1|1.2|8.4|Meloukhia, sauce, artisanale
11300|e|g|308|2.2|48.9|1.8|Sauce au chocolat, préemballée
13998|e|g|124|0.6|27.6|1.8|Coulis de fruits rouges (framboises, fraises, groseilles, cassis)
39700|e|g|97.3|3.4|12.9|1|Crème anglaise, préemballée
11004|e|g|16|1.1|0.6|1.5|Cornichon, au vinaigre
11013|e|g|151|6.9|1.7||Moutarde
11018|e|g|22.5|0|0|0|Vinaigre
11021|e|g|142|6.6|2.2|4.5|Moutarde à l’ancienne
11091|e|g|91.7|0.7|18|0.8|Vinaigre balsamique
11097|e|g|36|1.2|4|1.5|Cornichon, aigre-doux
11220|e|g|20.6|0.2|0|0|Vinaigre de vin rouge
13032|e|g|173|1.4|0|6.2|Olive noire, en saumure, égouttée
13033|e|g|164|1.1|0|3.6|Olive verte, en saumure, égouttée
13131|e|g|349|2.2|0.3|11.6|Olive noire, à l’huile (à la grecque)
13147|e|g|156|2.1|0|3|Olives vertes, fourrées ou farcies (anchois, poivrons, etc.)
13184|e|g|165|1.3|0|3.8|Olive (aliment moyen)
13186|e|g|182|1.4|0|6.5|Olive noire (aliment moyen)
20916|e|g|188|12.8|6.2|5.4|Miso
5217|e|g|15|0.1||0|Vin cuisiné (alcool évaporé)
5219|e|g|0|0|0|0|Alcool fort (type rhum), cuisiné (alcool évaporé)
9621|e|g|270|14.7|2.4|42.9|Son de blé
9640|e|g|361|16.8|2.2|16.7|Son d’avoine
9641|e|g|226|8.4|0|79|Son de maïs
9643|e|g|398|14|0.9|21|Son de riz
9660|e|g|375|29.2|10|16.3|Germe de blé
11001|e|g|232|10.2|2|0|Bouillon de boeuf, déshydraté
11007|e|g|348|86.9|0|0|Gélatine, sèche
11009|e|g|334|40.4|2.5|22.5|Levure de bière en paillettes
11010|e|g|115|8.5|0|8.1|Levure de boulanger fraîche
11041|e|g|287|9.7||0|Bouillon de légumes, déshydraté
11043|e|g|229|1.9|0.5|5.3|Tapenade, préemballée
11045|e|g|341|42.7|0|26.9|Levure de boulanger déshydratée
11046|e|g|108|0.1|0|0.2|Levure chimique ou poudre à lever
11065|e|g|240|0.1||0|Vanille, extrait alcoolique
11098|e|g|57.7|0|14.4|0|Vanille, extrait aqueux
11169|e|g|343|8.5|22.3|2.1|Fond de veau pour sauces et cuisson, déshydraté
11171|e|g|336|10|24|1.5|Fond de volaille pour sauces et cuisson, déshydraté
11172|e|g|260|5|4.5|2.5|Court-bouillon pour poissons, déshydraté
11174|e|g|193|13|4|0.5|Bouillon de volaille, déshydraté
11175|e|g|262|47|0.5|0|Gelée au madère, déshydratée
11176|e|g|136|24.4|0.1|0|Gelée au madère
11221|e|g|187|42.4|1.6|0|Extrait de levure, à tartiner
11303|e|g|53.6|5.1|1.8||Fumet de poisson, prêt à consommer, préemballé
11304|e|g|40.9|3.1|0.7|0.1|Fond de veau, préemballé
11507|e|g|0.4|0.1|0|0|Bicarbonate de soude
18041|e|g|199|1.9|2.5|0.8|Lait de coco
20918|e|g|73|0.2|14.9|0|Sirop pour fruits appertisés au sirop
20919|e|g|58.9|0.3|13.6|0|Sirop léger pour fruits appertisés au sirop
20924|e|g|57.9|0.2|12.5|0|Sirop léger pour poire appertisée
25525|e|g|41.5|2|4.6|2.8|Sauce tomate cuisinée pour pizza
25970|e|g|212|11.6|2.8|0|Bouillon de viande et légumes type pot-au-feu, non dégraissé, déshydraté
25971|e|g|197|10.8|2.2|0|Bouillon de viande et légumes type pot-au-feu, dégraissé, déshydraté
31047|e|g|278|0|62|15|Gélifiant pour confitures
31109|e|g|358|21.9|36.5|11.3|Pollen, partiellement séché
31111|e|g|304|17.5|26.8|9.1|Pollen, frais
37000|e|g|261|7.7|1.8|1|Base de pizza (pâte et sauce à la crème), crue
37002|e|g|232|6.9|1.5|1|Base de pizza (pâte et sauce à la tomate), crue
42200|e|g|779|0|3.3|0|Lécithine de soja
11005|e|g|301|14.5|2.6|53.2|Curry, poudre
11006|e|g|335|9|3.4|14.1|Gingembre, poudre
11015|e|g|331|13.3|0.6|25.3|Poivre noir, poudre
11019|e|g|313|12.1||26.2|Poivre blanc, poudre
11025|e|g|243|4|2.2|53.1|Cannelle, poudre
11026|e|g|345|12.4||41.9|Coriandre, graine
11039|e|g|352|11.4|42.4|3.9|Safran
11042|e|g|427|17.8|2.2|10.5|Cumin, graine
11048|e|g|506|6.9|3|20.8|Noix de muscade
11049|e|g|318|14.1|10.3|34.9|Paprika, poudre
11052|e|g|335|6|2.4|33.9|Clou de girofle
11053|e|g|353|7.6|48.6|26.3|Laurier, feuille
11056|e|g|348|6.1||21.6|Quatre épices, poudre
11061|e|g|534|21.2|3|10|Pavot, graine
11064|e|g|334|19.8|0.6|38|Carvi, graine
11066|e|g|327|15.8|12.5|39.8|Fenouil, graine
11074|e|g|33.3|1.1|1|2.7|Gingembre, racine fraîche
11075|e|g|321|10.8||28|Cardamome, poudre
11077|e|g|350|27.1|8.7|24.6|Fenugrec, graine
11081|e|g|327|12.6|2.1|27.7|Epice (aliment moyen)
11088|e|g|376|12|10.3|27.2|Poivre de Cayenne ou piment de Cayenne, poudre
11089|e|g|291|9.7|3.2|22.7|Curcuma, poudre
11000|e|g|109|5.3|1.2|5.8|Ail, cru
11002|e|g|48.3|3.3|0.6|2.5|Cerfeuil, frais
11003|e|g|30.8|2.5|2.1|2.5|Ciboule ou ciboulette, fraîche
11014|e|g|42.5|3|0.8|4.3|Persil, frais
11016|e|g|73.2|5.2||7.5|Raifort, frais
11027|e|g|57.6|3.5|5.3|7.4|Menthe, fraîche
11033|e|g|35.2|3.1|0.3|1.6|Basilic, frais
11068|e|g|121|3.3||14.1|Romarin, frais
11069|e|g|34.9|4|0.3|7|Sauge, fraîche
11070|e|g|107|5.6||14|Thym, frais
11080|e|g|51.2|3.3|1.9|5.5|Herbes aromatiques fraîches (aliment moyen)
11093|e|g|48.2|3.9|1.2|3.5|Aneth, frais
11094|e|g|22.3|2.1|0.9|2.8|Coriandre, fraiche
11306|e|g|125|5.6|1.4|2.7|Ail, rôti/cuit au four
11307|e|g|130|6|1|5.8|Ail, grillé/poêlé, sans matière grasse
10999|e|g|302|23.2||11.3|Cerfeuil, séché
11023|e|g|346|16.6|2.4|9|Ail séché, poudre
11024|e|g|291|29|7.3|29.7|Persil, séché
11029|e|g|283|19.9||29.8|Menthe, séchée
11032|e|g|244|23|1.7|37.7|Basilic, séché
11034|e|g|276|12.7|4.1|40.3|Marjolaine, séchée
11035|e|g|265|9|4.1|42.5|Origan, séché
11036|e|g|328|4.9||42.6|Romarin, séché
11037|e|g|320|10.6|1.7|40.3|Sauge, séchée
11038|e|g|285|9.1|1.7|37|Thym, séché
11050|e|g|342|22.8||7.4|Estragon, séché
11060|e|g|283|11.5||40.1|Herbes de Provence, séchées
11062|e|g|264|6.7||45.7|Sarriette, séchée
11063|e|g|315|20||13.6|Aneth, séché
51500|e|g|239|23|6.9|40|Meloukhia, feuilles de corète séchées, en poudre
11084|e|g|28.4|0.5|0.3|0.5|Agar (algue), frais, cru
11086|e|g|374|60.4|1.2|2.7|Spiruline (Spirulina sp.), séchée ou déshydratée
20982|e|g|36.1|5.9|0.3|0.4|Spiruline (algue), fraîche, crue
20983|e|g|39.4|2.6|1.7|4.7|Criste marine, fraîche, crue
20985|e|g|203|15.7|0.2|33.5|Laitue de mer (Ulva sp.), séchée ou déshydratée
20986|e|g|205|9.9|0.2|30.2|Kombu royal (Saccharina latissima), séché ou déshydraté
20987|e|g|257|30.2|0|36.8|Nori (Porphyra sp., Pyropia), séchée ou déshydratée
20988|e|g|221|16.9|0|29.2|Dulse (Palmaria palmata), séchée ou déshydratée
20990|e|g|222|7.9||34.1|Kombu ou kombu japonais (Saccharina japonica), séché ou déshydraté
20991|e|g|211|8.9||37.3|Kombu breton (Laminaria digitata), séché ou déshydraté
20992|e|g|227|9.9|0|30.8|Haricot de mer (Himanthalia elongata), séchée ou déshydratée
20993|e|g|232|17.8||25.4|Gracilaire ou ogonori (Gracilaria verrucosa), séchée ou déshydratée
20994|e|g|194|9.1||46.3|Fucus vésiculeux (Fucus serratus ou Fucus vesiculosus), séché ou déshydraté
20995|e|g|225|13.6|1.4|35.1|Ao-nori (Ulva sp., ex Enteromorpha sp.), séchée ou déshydratée
20996|e|g|215|16.7|0.4|35.5|Lichen de mer ou pioca ou goémon rouge (Chondrus crispus), séché ou déshydraté
20998|e|g|206|7.4||43.6|Ascophylle noueux ou goémon noir (Ascophyllum nodosum), séché ou déshydraté
20999|e|g|201|12.2|0|42.9|Wakamé atlantique (Alaria esculenta), séché ou déshydraté
42000|e|g|89.4|6.3|6.6|1.2|Substitut de repas hypocalorique, crème dessert
42003|e|g|87.9|6.7|7.2|0|Substitut de repas hypocalorique, prêt à boire
42004|e|g|79.1|6|8.9|1.2|Substitut de repas hypocalorique, poudre reconstituée avec lait écrémé
42005|e|g|86.6|6.1|9.9|0.6|Substitut de repas hypocalorique, poudre reconstituée avec lait écrémé, type milkshake
11214|e|g|152|3.2|1.6||Préparation culinaire à base de soja, type "crème de soja"
20591|e|g|150|20.4|3.6|5.6|Protéine de soja texturée, réhydratée
20903|e|g|402|88.3|0|5.6|Isolat de soja
20904|e|g|147|14.7|0.6|0|Tofu nature, préemballé
20906|e|g|54.3|5|1.1|0.6|Tofu soyeux, préemballé
20912|e|g|164|16.4|0.8|0|Tofu fumé, préemballé
20917|e|g|157|17.6|0.2|6.2|Tempeh
25598|e|g|134|20.6|0.8|0.9|Seitan, préemballé
11215|e|g|218|2.2|6.5|3.5|Caviar de tomates
11222|e|g|154|7.2|3.1|1.4|Ktipiti, tartinade de fromage frais aux poivrons rouges, préemballé
19863|e|g|138|6.1|2.7||Tzatziki à base de yaourt, préemballé
19864|e|g|132|6.3|2.2|1.1|Tzatziki à base de fromage frais, préemballé
25620|e|g|191|1.8|2.3|4.8|Guacamole, préemballé
25621|e|g|258|8.1|1.7|5.2|Houmous, préemballé
25624|e|g|154|1.3|2.7|3.6|Caviar d’aubergine, préemballé`;
