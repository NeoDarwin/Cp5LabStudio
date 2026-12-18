"""Briques de cours des 13 notions les plus fréquentes en option informatique et réseaux (SN IR + CIEL A).

  python outils/e4_briques.py            écrit resources/referentiel/briques.json
  python outils/e4_briques.py --check    vérifie le fichier, la syntaxe et chaque valeur numérique des exemples (CI)

Contenu rédigé par CP5LabStudio (statut « à valider » par l'enseignant), jamais présenté comme un sujet ou un corrigé
officiel. Les sites industriels sont fictifs. Chaque exemple résolu porte ses contrôles : (expression Python, valeur
annoncée dans le texte, tolérance relative) ; --check recalcule l'expression et refuse toute valeur fausse.
Dans les textes, $…$ encadre une formule LaTeX en ligne ; les champs « formule » sont des formules centrées.
Une brique = objectifs, fiche essentielle, démonstration, exemple résolu, QCM, remédiation.
"""
import json, math, re, sys
from pathlib import Path

APP = Path(__file__).resolve().parent.parent
SORTIE = APP / 'resources' / 'referentiel' / 'briques.json'

def E(texte, formule=None): return {'texte': texte, 'formule': formule}
def Q(q, options, bonne, explication): return {'question': q, 'options': options, 'bonne': bonne, 'explication': explication}
def R(erreur, conseil, revoir=None): return {'erreur': erreur, 'conseil': conseil, 'revoir': revoir}
def B(notion, objectifs, essentiel, demonstration, exemple, qcm, remediation):
    return {'notion': notion, 'statut': 'à valider', 'objectifs': objectifs, 'essentiel': essentiel, 'demonstration': demonstration,
            'exemple': exemple, 'qcm': qcm, 'remediation': remediation}

BRIQUES = [
B('N16',
  ['Relier rapidité de modulation, valence et débit binaire.', 'Reconnaître ASK, FSK, PSK et QAM sur une constellation.', 'Estimer la bande occupée par un signal modulé.'],
  [E('La modulation imprime l’information sur une porteuse $A\\cos(2\\pi f_0 t+\\varphi)$ : on fait varier l’amplitude (ASK), la fréquence (FSK) ou la phase (PSK) ; la QAM combine amplitude et phase.'),
   E('Un symbole peut prendre $M$ états (valence) ; il transporte $n=\\log_2 M$ bits.', 'n=\\log_2 M'),
   E('Le débit binaire $D$ (bit/s) est le produit du nombre de bits par symbole et de la rapidité de modulation $R$ (bauds).', 'D=R\\,\\log_2 M'),
   E('Avec un filtrage en cosinus surélevé de facteur de retombée $\\alpha$, la bande occupée vaut :', 'B=R\\,(1+\\alpha)'),
   E('Plus $M$ est grand, plus le débit augmente à bande égale, mais les points de la constellation se rapprochent : il faut un meilleur rapport signal sur bruit.')],
  {'titre': 'Pourquoi $D=R\\log_2 M$ ?', 'etapes': [
   E('Avec $n$ bits on forme $2^n$ combinaisons différentes. Pour coder chaque combinaison par un état de la porteuse, il faut $M=2^n$ états.', 'M=2^n'),
   E('En prenant le logarithme de base 2 des deux membres :', 'n=\\log_2 M'),
   E('L’émetteur envoie $R$ symboles par seconde et chacun porte $n$ bits, d’où le débit :', 'D=n\\,R=R\\,\\log_2 M')]},
  {'contexte': 'Un exploitant d’eau télérelève ses compteurs par un modem radio UHF. Le modem émet à $R=9\\,600$ bauds en 16-QAM, avec un filtre de facteur de retombée $\\alpha=0{,}35$.',
   'question': 'Calculer le débit binaire et la bande occupée.',
   'etapes': [E('Bits par symbole : 16 états.', 'n=\\log_2 16=4\\ \\text{bits}'),
              E('Débit binaire :', 'D=9\\,600\\times 4=38\\,400\\ \\text{bit/s}'),
              E('Bande occupée :', 'B=9\\,600\\times(1+0{,}35)=12\\,960\\ \\text{Hz}\\approx 13\\ \\text{kHz}')],
   'resultat': 'D = 38,4 kbit/s dans une bande d’environ 13 kHz.',
   'controles': [['9600*math.log2(16)', 38400, 1e-9], ['9600*(1+0.35)', 12960, 1e-9]]},
  [Q('Une modulation 8-PSK transmet combien de bits par symbole ?', ['2', '3', '8'], 1, '$\\log_2 8=3$.'),
   Q('À rapidité égale, on passe de QPSK à 16-QAM. Le débit est :', ['divisé par 2', 'inchangé', 'multiplié par 2'], 2, 'On passe de 2 à 4 bits par symbole.'),
   Q('Une modulation FSK fait varier :', ['l’amplitude de la porteuse', 'la fréquence de la porteuse', 'la phase de la porteuse'], 1, 'F comme Frequency.'),
   Q('Pourquoi ne pas utiliser une 1024-QAM sur une longue liaison radio bruitée ?', ['La bande occupée serait trop grande', 'Les points de la constellation sont trop proches et le bruit provoque des erreurs', 'Le débit serait plus faible'], 1, 'À puissance égale, l’écart entre points diminue quand $M$ augmente.')],
  [R('Confondre bauds et bit/s.', 'Le baud compte des symboles par seconde ; le bit/s compte des bits. Ils ne sont égaux que pour $M=2$.'),
   R('Prendre $\\log_{10}$ au lieu de $\\log_2$.', 'Sur la calculatrice : $\\log_2 M=\\ln M/\\ln 2$.', 'N01'),
   R('Oublier le facteur $(1+\\alpha)$ dans la bande.', 'Sans filtrage idéal, la bande dépasse toujours $R$.', 'N07')]),

B('N13',
  ['Écrire un bilan de liaison en dB et en dBm.', 'Calculer l’affaiblissement en espace libre.', 'Conclure avec une marge par rapport à la sensibilité du récepteur.'],
  [E('Un niveau de puissance en dBm se calcule par rapport à 1 mW.', 'P_{\\text{dBm}}=10\\log\\frac{P}{1\\ \\text{mW}}'),
   E('Bilan de liaison : on ajoute les gains et on retranche les pertes, tout en dB.', 'P_r=P_e+G_e+G_r-L_{\\text{câbles}}-A_{EL}'),
   E('Affaiblissement en espace libre, avec $d$ en km et $f$ en MHz :', 'A_{EL}=32{,}45+20\\log d+20\\log f'),
   E('La liaison fonctionne si la puissance reçue dépasse la sensibilité ; la marge absorbe obstacles, pluie et évanouissements.', 'M=P_r-S'),
   E('Doubler la distance ajoute 6 dB d’affaiblissement ; doubler la fréquence aussi.')],
  {'titre': 'D’où vient la formule de l’espace libre ?', 'etapes': [
   E('La formule de Friis donne le rapport des puissances entre deux antennes distantes de $d$, avec $\\lambda=c/f$ :', '\\frac{P_r}{P_e}=G_e\\,G_r\\left(\\frac{\\lambda}{4\\pi d}\\right)^2'),
   E('En décibels, le produit devient une somme et le terme en $\\lambda$ devient une perte :', 'A_{EL}=20\\log\\frac{4\\pi d}{\\lambda}=20\\log\\frac{4\\pi d f}{c}'),
   E('Avec $d$ en km et $f$ en MHz, les constantes $20\\log(4\\pi\\times10^3\\times10^6/(3\\times10^8))$ valent 32,45 dB :', 'A_{EL}=32{,}45+20\\log d_{\\text{km}}+20\\log f_{\\text{MHz}}')]},
  {'contexte': 'Un poste de relevage d’eaux usées, à 5 km de la passerelle LoRaWAN de la station, émet à 868 MHz : $P_e=14$ dBm, antenne de 2,15 dBi. La passerelle a une antenne de 6 dBi et 2 dB de pertes de câble. La documentation du module donne une sensibilité de −126 dBm.',
   'question': 'Calculer la puissance reçue et la marge en espace libre.',
   'etapes': [E('Affaiblissement en espace libre :', 'A_{EL}=32{,}45+20\\log 5+20\\log 868\\approx 105{,}2\\ \\text{dB}'),
              E('Puissance reçue :', 'P_r=14+2{,}15+6-2-105{,}2\\approx -85{,}0\\ \\text{dBm}'),
              E('Marge :', 'M=-85{,}0-(-126)\\approx 41\\ \\text{dB}'),
              E('La marge est confortable en espace libre ; en ville, les obstacles peuvent en consommer une grande partie.')],
   'resultat': 'P_r ≈ −85 dBm, marge ≈ 41 dB : liaison assurée en espace libre.',
   'controles': [['32.45+20*math.log10(5)+20*math.log10(868)', 105.2, 1e-3], ['14+2.15+6-2-(32.45+20*math.log10(5)+20*math.log10(868))', -85.0, 1e-3],
                 ['14+2.15+6-2-(32.45+20*math.log10(5)+20*math.log10(868))+126', 41, 2e-2]]},
  [Q('0 dBm correspond à :', ['0 W', '1 mW', '1 W'], 1, 'Par définition, le dBm est rapporté à 1 mW.'),
   Q('On double la distance d’une liaison radio en espace libre. L’affaiblissement :', ['augmente de 3 dB', 'augmente de 6 dB', 'double'], 1, '$20\\log 2\\approx 6$ dB.'),
   Q('Dans un bilan de liaison, les pertes de câble :', ['s’ajoutent', 'se retranchent', 'se multiplient'], 1, 'Tout est en dB : gains ajoutés, pertes retranchées.'),
   Q('Une marge négative signifie :', ['que la liaison est surdimensionnée', 'que le signal reçu est sous la sensibilité', 'que l’antenne est mal adaptée'], 1, '$M=P_r-S<0$ : le récepteur ne décode pas.')],
  [R('Additionner des watts et des dB.', 'Convertir toutes les puissances en dBm avant le bilan.', 'N01'),
   R('Mettre $d$ en mètres dans la formule à 32,45.', 'La constante 32,45 suppose $d$ en km et $f$ en MHz.'),
   R('Oublier le gain de l’une des antennes.', 'Le bilan compte l’antenne d’émission et celle de réception.', 'N17')]),

B('N12',
  ['Exploiter la caractéristique linéaire d’un capteur.', 'Convertir une mesure 4–20 mA en grandeur physique.', 'Choisir une résistance de mesure.'],
  [E('Un capteur transforme une grandeur physique (mesurande) en grandeur électrique. Sa sensibilité est la pente de sa caractéristique.', 's=\\frac{\\Delta S}{\\Delta m}'),
   E('Sonde PT100 : résistance de 100 Ω à 0 °C, linéaire au premier ordre.', 'R(\\theta)=R_0\\,(1+\\alpha\\,\\theta),\\quad \\alpha\\approx 3{,}85\\times10^{-3}\\ ^{\\circ}\\text{C}^{-1}'),
   E('Boucle de courant 4–20 mA : 4 mA pour le bas d’échelle, 20 mA pour le haut. Le courant ne dépend pas de la longueur du câble et 0 mA signale une coupure.', 'I=4+16\\,\\frac{m-m_{\\min}}{m_{\\max}-m_{\\min}}\\ \\text{(mA)}'),
   E('Une résistance de mesure $R_m$ convertit le courant en tension pour le convertisseur :', 'U=R_m\\,I')],
  {'titre': 'Retrouver la loi d’un transmetteur 4–20 mA', 'etapes': [
   E('La caractéristique est une droite passant par $(m_{\\min};4\\ \\text{mA})$ et $(m_{\\max};20\\ \\text{mA})$. Sa pente vaut :', 'a=\\frac{20-4}{m_{\\max}-m_{\\min}}=\\frac{16}{m_{\\max}-m_{\\min}}'),
   E('L’équation de la droite passant par le premier point est donc :', 'I=4+\\frac{16\\,(m-m_{\\min})}{m_{\\max}-m_{\\min}}'),
   E('On l’inverse pour retrouver la mesure à partir du courant lu :', 'm=m_{\\min}+(m_{\\max}-m_{\\min})\\,\\frac{I-4}{16}')]},
  {'contexte': 'Sur la ligne de conditionnement d’une usine laitière, un transmetteur de pression 0–10 bar délivre 4–20 mA. L’automate mesure la tension aux bornes d’une résistance de 250 Ω ; il lit un courant de 12,8 mA.',
   'question': 'Calculer la pression et la tension mesurée.',
   'etapes': [E('Pression :', 'p=0+10\\times\\frac{12{,}8-4}{16}=5{,}5\\ \\text{bar}'),
              E('Tension aux bornes de la résistance de mesure :', 'U=250\\times12{,}8\\times10^{-3}=3{,}2\\ \\text{V}'),
              E('Plage de tension : $250\\times4\\ \\text{mA}=1$ V à $250\\times20\\ \\text{mA}=5$ V, compatible avec une entrée 0–5 V.')],
   'resultat': 'p = 5,5 bar ; U = 3,2 V (plage 1 à 5 V).',
   'controles': [['10*(12.8-4)/16', 5.5, 1e-9], ['250*12.8e-3', 3.2, 1e-9], ['250*20e-3', 5, 1e-9]]},
  [Q('Un transmetteur 4–20 mA lit 0 mA. Le plus probable :', ['la mesure est au bas d’échelle', 'la boucle est coupée', 'la mesure est au haut d’échelle'], 1, 'Le bas d’échelle vaut 4 mA : 0 mA signale une coupure.'),
   Q('Une PT100 vaut environ :', ['100 Ω à 0 °C', '100 Ω à 100 °C', '1 000 Ω à 0 °C'], 0, 'PT100 : 100 Ω à 0 °C (la PT1000 vaut 1 000 Ω).'),
   Q('La sensibilité d’un capteur est :', ['sa plus petite mesure', 'la pente de sa caractéristique', 'son erreur maximale'], 1, '$s=\\Delta S/\\Delta m$.'),
   Q('À mi-échelle, un transmetteur 4–20 mA délivre :', ['10 mA', '12 mA', '16 mA'], 1, '$4+16/2=12$ mA.')],
  [R('Calculer avec 20 mA au lieu de 16 mA d’étendue.', 'L’étendue du signal est $20-4=16$ mA.'),
   R('Oublier de convertir les mA en A dans $U=R\\,I$.', '12,8 mA = 0,0128 A.', 'N01'),
   R('Croire que le courant baisse avec la longueur du câble.', 'Dans une boucle série, le courant est le même partout (loi des nœuds).', 'N02')]),

B('N10',
  ['Calculer la fréquence de coupure d’un filtre RC.', 'Calculer le gain d’un filtre à une fréquence donnée.', 'Écrire un filtre numérique récursif simple.'],
  [E('Filtre passe-bas RC (sortie aux bornes du condensateur) :', 'H(j\\omega)=\\frac{1}{1+j\\,RC\\omega}'),
   E('Fréquence de coupure, où le gain vaut $-3$ dB :', 'f_c=\\frac{1}{2\\pi RC}'),
   E('Module et gain en dB à la fréquence $f$ :', '|H|=\\frac{1}{\\sqrt{1+(f/f_c)^2}},\\quad G=20\\log|H|'),
   E('Au-delà de $f_c$, le gain d’un premier ordre baisse de 20 dB par décade.'),
   E('Filtre numérique passe-bas du premier ordre (lissage) : chaque sortie mélange la nouvelle mesure et la sortie précédente.', 'y_n=a\\,y_{n-1}+(1-a)\\,x_n,\\quad 0<a<1')],
  {'titre': 'Établir la fonction de transfert du passe-bas RC', 'etapes': [
   E('En régime sinusoïdal, le condensateur a pour impédance :', 'Z_C=\\frac{1}{jC\\omega}'),
   E('R et C forment un diviseur de tension (sortie à vide) :', 'H=\\frac{Z_C}{R+Z_C}=\\frac{1/(jC\\omega)}{R+1/(jC\\omega)}'),
   E('On multiplie haut et bas par $jC\\omega$ :', 'H=\\frac{1}{1+jRC\\omega}'),
   E('Le module vaut $1/\\sqrt2$, soit $-3$ dB, quand $RC\\omega=1$ :', '\\omega_c=\\frac{1}{RC}\\ \\Rightarrow\\ f_c=\\frac{1}{2\\pi RC}')]},
  {'contexte': 'Dans une station de traitement des eaux, le signal d’un capteur de turbidité est perturbé par un variateur qui découpe à 10 kHz. On place un filtre RC avec $R=1{,}5$ kΩ et $C=100$ nF.',
   'question': 'Calculer la fréquence de coupure et l’atténuation du parasite à 10 kHz.',
   'etapes': [E('Fréquence de coupure :', 'f_c=\\frac{1}{2\\pi\\times1{,}5\\times10^{3}\\times100\\times10^{-9}}\\approx 1\\,061\\ \\text{Hz}'),
              E('Module à 10 kHz :', '|H|=\\frac{1}{\\sqrt{1+(10\\,000/1\\,061)^2}}\\approx 0{,}106'),
              E('Gain :', 'G=20\\log 0{,}106\\approx -19{,}5\\ \\text{dB}'),
              E('Le parasite est divisé par environ 9,5 ; la mesure lente (quelques hertz) passe sans atténuation.')],
   'resultat': 'f_c ≈ 1,06 kHz ; le parasite à 10 kHz est atténué d’environ 19,5 dB.',
   'controles': [['1/(2*math.pi*1.5e3*100e-9)', 1061, 1e-3], ['1/math.sqrt(1+(1e4/1061.03)**2)', 0.106, 1e-2], ['20*math.log10(1/math.sqrt(1+(1e4/1061.03)**2))', -19.5, 1e-2]]},
  [Q('À la fréquence de coupure, le gain d’un passe-bas RC vaut :', ['0 dB', '−3 dB', '−20 dB'], 1, '$|H|=1/\\sqrt2$, soit −3 dB.'),
   Q('Une décade au-dessus de $f_c$, le premier ordre atténue d’environ :', ['3 dB', '6 dB', '20 dB'], 2, '−20 dB par décade.'),
   Q('On double C dans un filtre RC. La fréquence de coupure :', ['double', 'est divisée par 2', 'ne change pas'], 1, '$f_c$ est inversement proportionnelle à RC.'),
   Q('Dans $y_n=0{,}9\\,y_{n-1}+0{,}1\\,x_n$, augmenter le coefficient 0,9 :', ['lisse davantage', 'lisse moins', 'n’a pas d’effet'], 0, 'La sortie garde plus de mémoire : filtrage plus fort, réponse plus lente.')],
  [R('Utiliser $\\omega$ à la place de $f$ (ou l’inverse).', '$\\omega=2\\pi f$ : ne pas oublier le $2\\pi$.', 'N06'),
   R('Écrire $G=10\\log|H|$.', 'Pour un rapport de tensions, c’est $20\\log$.', 'N01'),
   R('Oublier les puissances de 10 (kΩ, nF).', '1,5 kΩ = $1{,}5\\times10^3$ Ω ; 100 nF = $100\\times10^{-9}$ F.', 'N01')]),

B('N24',
  ['Décrire une trame série asynchrone (UART).', 'Calculer la durée d’un caractère et d’une trame.', 'Justifier l’usage d’une liaison différentielle RS485.'],
  [E('Trame asynchrone : un bit de start (0), 7 ou 8 bits de données envoyés poids faible en tête, un bit de parité éventuel, 1 ou 2 bits de stop (1). Repos à l’état 1.'),
   E('Durée d’un bit pour un débit de $R$ bauds (un bit par symbole) :', 'T_b=\\frac{1}{R}'),
   E('Durée d’un caractère de $N$ bits au total (start, données, parité, stop) :', 'T_{\\text{car}}=\\frac{N}{R}'),
   E('Parité paire : le nombre total de bits à 1 (données + parité) est pair. Elle détecte une erreur sur un nombre impair de bits.'),
   E('RS485 : transmission différentielle sur une paire torsadée ($U_A-U_B$), bus multipoint jusqu’à 1 200 m, terminée par 120 Ω aux deux extrémités.')],
  {'titre': 'Pourquoi la liaison différentielle résiste aux parasites', 'etapes': [
   E('Un parasite induit à peu près la même tension $e$ sur les deux fils torsadés :', 'U_A\'=U_A+e,\\quad U_B\'=U_B+e'),
   E('Le récepteur ne lit que la différence :', 'U_A\'-U_B\'=(U_A+e)-(U_B+e)=U_A-U_B'),
   E('Le parasite de mode commun disparaît ; c’est pourquoi le RS485 porte loin en milieu industriel.')]},
  {'contexte': 'Dans un centre de données, la supervision interroge un compteur d’énergie en Modbus RTU sur RS485 à 19 200 bauds, format 8E1 (1 start, 8 données, parité paire, 1 stop). La requête fait 8 octets, la réponse 25 octets.',
   'question': 'Calculer la durée d’un caractère, puis la durée d’émission des deux trames.',
   'etapes': [E('Bits par caractère : $1+8+1+1=11$.', 'T_{\\text{car}}=\\frac{11}{19\\,200}\\approx 0{,}573\\ \\text{ms}'),
              E('Requête et réponse :', 'T=(8+25)\\times\\frac{11}{19\\,200}\\approx 18{,}9\\ \\text{ms}'),
              E('Il faut y ajouter le silence de fin de trame Modbus et le temps de traitement du compteur.')],
   'resultat': 'Un caractère dure 0,573 ms ; l’échange occupe au moins 18,9 ms.',
   'controles': [['11/19200*1e3', 0.573, 1e-3], ['33*11/19200*1e3', 18.9, 2e-3]]},
  [Q('Dans une trame UART, le premier bit de données transmis est :', ['le bit de poids fort', 'le bit de poids faible', 'le bit de parité'], 1, 'Poids faible en tête.'),
   Q('Au repos, une ligne UART est :', ['à l’état 0', 'à l’état 1', 'en haute impédance'], 1, 'Le start (0) se détecte sur le front descendant depuis le repos à 1.'),
   Q('Octet 0x35 = 0011 0101, parité paire. Le bit de parité vaut :', ['0', '1'], 0, 'Quatre bits à 1 : le total est déjà pair.'),
   Q('À quoi servent les résistances de 120 Ω aux extrémités d’un bus RS485 ?', ['à limiter le courant', 'à adapter la ligne pour éviter les réflexions', 'à polariser le bus'], 1, 'Elles valent l’impédance caractéristique de la paire.')],
  [R('Compter 8 bits par caractère.', 'Ajouter start, parité et stop : souvent 10 ou 11 bits.'),
   R('Lire les bits dans le mauvais ordre.', 'Le premier bit reçu après le start est le poids faible $b_0$.'),
   R('Oublier les réflexions sur un long bus.', 'Une ligne non adaptée renvoie des échos.', 'N15')]),

B('N06',
  ['Lire période, fréquence, amplitude et valeur moyenne sur un chronogramme.', 'Calculer valeur moyenne et valeur efficace.', 'Exploiter le rapport cyclique d’un signal MLI.'],
  [E('Période $T$ (s) et fréquence $f$ (Hz) :', 'f=\\frac{1}{T},\\quad \\omega=2\\pi f'),
   E('Sinusoïde d’amplitude $\\hat U$ :', 'u(t)=\\hat U\\sin(\\omega t+\\varphi),\\quad U_{\\text{eff}}=\\frac{\\hat U}{\\sqrt2}'),
   E('Valeur moyenne : aire sous la courbe sur une période, divisée par la période.', '\\langle u\\rangle=\\frac{1}{T}\\int_0^T u(t)\\,dt'),
   E('Signal MLI (créneau de 0 à $\\hat U$, à l’état haut pendant $t_{\\text{on}}$) :', '\\alpha=\\frac{t_{\\text{on}}}{T},\\quad \\langle u\\rangle=\\alpha\\,\\hat U')],
  {'titre': 'Valeur moyenne d’un signal MLI', 'etapes': [
   E('Sur une période, le signal vaut $\\hat U$ pendant $t_{\\text{on}}$ puis 0 :', '\\int_0^T u\\,dt=\\hat U\\,t_{\\text{on}}+0'),
   E('On divise par $T$ :', '\\langle u\\rangle=\\frac{\\hat U\\,t_{\\text{on}}}{T}=\\alpha\\,\\hat U'),
   E('Faire varier $\\alpha$ règle la tension moyenne, donc la vitesse d’un moteur ou d’un ventilateur, sans dissiper d’énergie dans un régulateur linéaire.')]},
  {'contexte': 'Dans une baie réseau, les ventilateurs 12 V sont commandés en MLI à 25 kHz. La régulation impose un rapport cyclique de 40 %.',
   'question': 'Calculer la période, la durée à l’état haut et la tension moyenne.',
   'etapes': [E('Période :', 'T=\\frac{1}{25\\times10^3}=40\\ \\mu\\text{s}'),
              E('Durée à l’état haut :', 't_{\\text{on}}=0{,}40\\times40=16\\ \\mu\\text{s}'),
              E('Tension moyenne :', '\\langle u\\rangle=0{,}40\\times12=4{,}8\\ \\text{V}')],
   'resultat': 'T = 40 µs ; t_on = 16 µs ; tension moyenne 4,8 V.',
   'controles': [['1/25e3*1e6', 40, 1e-9], ['0.4/25e3*1e6', 16, 1e-9], ['0.4*12', 4.8, 1e-9]]},
  [Q('Le secteur 230 V est une valeur :', ['crête', 'efficace', 'moyenne'], 1, 'Amplitude $230\\sqrt2\\approx325$ V.'),
   Q('La valeur moyenne d’une sinusoïde centrée sur 0 vaut :', ['0', '$\\hat U/\\sqrt2$', '$\\hat U/2$'], 0, 'Les alternances positive et négative se compensent.'),
   Q('Un signal de période 2 ms a pour fréquence :', ['50 Hz', '500 Hz', '2 kHz'], 1, '$f=1/0{,}002=500$ Hz.'),
   Q('Un créneau 0–5 V a une valeur moyenne de 1,25 V. Son rapport cyclique vaut :', ['12,5 %', '25 %', '50 %'], 1, '$\\alpha=1{,}25/5$.')],
  [R('Confondre amplitude et valeur crête à crête.', 'L’amplitude se mesure du centre au sommet.'),
   R('Appliquer $\\hat U/\\sqrt2$ à un signal non sinusoïdal.', 'Le facteur $\\sqrt2$ ne vaut que pour une sinusoïde.'),
   R('Oublier les unités de temps (µs, ms).', '$1\\ \\mu\\text{s}=10^{-6}$ s.', 'N01')]),

B('N11',
  ['Choisir une fréquence d’échantillonnage (Shannon).', 'Calculer le quantum d’un convertisseur.', 'Calculer le code de sortie d’un CAN.'],
  [E('Condition de Shannon : échantillonner au moins deux fois plus vite que la plus haute fréquence du signal, sinon il y a repliement de spectre.', 'f_e>2\\,f_{\\max}'),
   E('Un CAN de $n$ bits et de pleine échelle $V_{\\text{ref}}$ découpe la plage en $2^n$ niveaux. Quantum (résolution) :', 'q=\\frac{V_{\\text{ref}}}{2^n}'),
   E('Code de sortie (troncature) :', 'N=E\\left(\\frac{U}{q}\\right)'),
   E('Erreur de quantification maximale : un quantum par troncature, un demi-quantum par arrondi.'),
   E('Un filtre anti-repliement (passe-bas) avant le CAN supprime ce qui dépasse $f_e/2$.')],
  {'titre': 'D’où vient le quantum ?', 'etapes': [
   E('Avec $n$ bits on écrit $2^n$ codes, de 0 à $2^n-1$.', 'N\\in\\{0,\\dots,2^n-1\\}'),
   E('La plage $[0;V_{\\text{ref}}[$ est découpée en $2^n$ intervalles égaux de largeur :', 'q=\\frac{V_{\\text{ref}}}{2^n}'),
   E('Une tension $U$ tombe dans l’intervalle numéro $E(U/q)$ : c’est le code. On retrouve une estimation de $U$ par $N\\,q$.', 'U\\approx N\\,q')]},
  {'contexte': 'La chambre froide d’un laboratoire pharmaceutique mesure sa température avec une chaîne qui délivre 1,85 V au CAN 12 bits d’un microcontrôleur, de pleine échelle 3,3 V.',
   'question': 'Calculer le quantum et le code délivré.',
   'etapes': [E('Quantum :', 'q=\\frac{3{,}3}{2^{12}}=\\frac{3{,}3}{4\\,096}\\approx 0{,}806\\ \\text{mV}'),
              E('Code :', 'N=E\\left(\\frac{1{,}85}{0{,}000\\,805\\,66}\\right)=E(2\\,296{,}2)=2\\,296'),
              E('Vérification : $2\\,296\\times q\\approx1{,}8498$ V, écart inférieur à un quantum.')],
   'resultat': 'q ≈ 0,806 mV ; N = 2 296.',
   'controles': [['3.3/4096*1e3', 0.806, 1e-3], ['math.floor(1.85/(3.3/4096))', 2296, 0]]},
  [Q('Un signal contient des fréquences jusqu’à 4 kHz. Fréquence d’échantillonnage minimale :', ['4 kHz', 'plus de 8 kHz', '2 kHz'], 1, 'Shannon : $f_e>2f_{\\max}$.'),
   Q('Un CAN 10 bits a :', ['10 niveaux', '1 000 niveaux', '1 024 niveaux'], 2, '$2^{10}=1\\,024$.'),
   Q('Ajouter un bit à un CAN :', ['divise le quantum par 2', 'double le quantum', 'ne change pas le quantum'], 0, '$q=V_{\\text{ref}}/2^n$.'),
   Q('Le repliement de spectre se produit quand :', ['$f_e>2f_{\\max}$', '$f_e<2f_{\\max}$', 'le CAN a trop de bits'], 1, 'Les fréquences au-delà de $f_e/2$ réapparaissent plus bas.')],
  [R('Diviser par $2^n-1$ au lieu de $2^n$.', 'Les deux conventions existent ; suivre celle de la documentation du CAN (ici $2^n$).'),
   R('Arrondir au lieu de tronquer.', 'Un CAN à approximations successives donne la partie entière.'),
   R('Échantillonner à exactement $2f_{\\max}$.', 'La limite est stricte et un filtre réel n’est pas idéal : prendre de la marge.', 'N10')]),

B('N07',
  ['Lire un spectre d’amplitude.', 'Connaître les harmoniques d’un signal carré.', 'Calculer la résolution d’une FFT.'],
  [E('Tout signal périodique de fréquence $f$ est une somme de sinusoïdes de fréquences $f, 2f, 3f\\dots$ (série de Fourier), plus sa valeur moyenne.'),
   E('Signal carré symétrique d’amplitude $E$ (de $-E$ à $+E$) : seulement des harmoniques impairs.', 'u(t)=\\frac{4E}{\\pi}\\left(\\sin\\omega t+\\frac{\\sin3\\omega t}{3}+\\frac{\\sin5\\omega t}{5}+\\dots\\right)'),
   E('Amplitude de l’harmonique de rang $k$ impair :', 'A_k=\\frac{4E}{k\\pi}'),
   E('Une FFT sur $N$ échantillons pris à $f_e$ a une résolution fréquentielle :', '\\Delta f=\\frac{f_e}{N}=\\frac{1}{N\\,T_e}')],
  {'titre': 'Pourquoi la résolution vaut $f_e/N$', 'etapes': [
   E('Les $N$ échantillons couvrent une durée d’observation :', 'T_{\\text{obs}}=N\\,T_e=\\frac{N}{f_e}'),
   E('La FFT ne distingue que les fréquences multiples de $1/T_{\\text{obs}}$ (nombre entier de périodes dans la fenêtre).', '\\Delta f=\\frac{1}{T_{\\text{obs}}}=\\frac{f_e}{N}'),
   E('Pour séparer deux raies proches, il faut observer plus longtemps.')]},
  {'contexte': 'Un technicien de maintenance analyse une horloge carrée ±5 V à 1 kHz qui perturbe une carte d’acquisition. Il relève ensuite le spectre avec une FFT de 1 024 points à $f_e=10$ kHz.',
   'question': 'Calculer l’amplitude du fondamental et des harmoniques 3 et 5, puis la résolution de la FFT.',
   'etapes': [E('Fondamental (1 kHz) :', 'A_1=\\frac{4\\times5}{\\pi}\\approx 6{,}37\\ \\text{V}'),
              E('Harmoniques 3 (3 kHz) et 5 (5 kHz) :', 'A_3=\\frac{A_1}{3}\\approx 2{,}12\\ \\text{V},\\quad A_5=\\frac{A_1}{5}\\approx 1{,}27\\ \\text{V}'),
              E('Résolution :', '\\Delta f=\\frac{10\\,000}{1\\,024}\\approx 9{,}77\\ \\text{Hz}')],
   'resultat': 'A1 ≈ 6,37 V, A3 ≈ 2,12 V, A5 ≈ 1,27 V ; Δf ≈ 9,77 Hz.',
   'controles': [['4*5/math.pi', 6.37, 1e-3], ['4*5/(3*math.pi)', 2.12, 2e-3], ['4*5/(5*math.pi)', 1.27, 5e-3], ['10e3/1024', 9.77, 1e-3]]},
  [Q('Un carré symétrique à 2 kHz contient une raie à :', ['4 kHz', '6 kHz', '5 kHz'], 1, 'Harmoniques impairs : 2, 6, 10 kHz…'),
   Q('La valeur moyenne d’un signal apparaît dans le spectre :', ['à 0 Hz', 'à la fréquence fondamentale', 'nulle part'], 0, 'C’est la composante continue.'),
   Q('Pour affiner la résolution d’une FFT à $f_e$ fixée :', ['diminuer N', 'augmenter N', 'augmenter l’amplitude'], 1, '$\\Delta f=f_e/N$.'),
   Q('L’harmonique 3 d’un carré a une amplitude égale à :', ['celle du fondamental', 'un tiers du fondamental', 'un neuvième du fondamental'], 1, '$A_k=A_1/k$.')],
  [R('Mettre des harmoniques pairs dans un carré symétrique.', 'Rapport cyclique 50 % : harmoniques impairs seulement.'),
   R('Confondre $f_e$ et la résolution.', 'La résolution dépend aussi du nombre de points.', 'N11'),
   R('Oublier le facteur $4/\\pi$.', 'Le fondamental d’un carré dépasse l’amplitude du carré (6,37 V pour 5 V).')]),

B('N17',
  ['Calculer une longueur d’onde et la taille d’un dipôle.', 'Utiliser dBi, dBd et PIRE.', 'Vérifier une puissance rayonnée réglementaire.'],
  [E('Longueur d’onde dans l’air :', '\\lambda=\\frac{c}{f},\\quad c=3\\times10^8\\ \\text{m/s}'),
   E('Le dipôle demi-onde mesure environ $\\lambda/2$ et a un gain de 2,15 dBi.', 'G_{\\text{dBi}}=G_{\\text{dBd}}+2{,}15'),
   E('Puissance isotrope rayonnée équivalente :', '\\text{PIRE}=P_e-L_{\\text{câble}}+G_{\\text{dBi}}'),
   E('Puissance apparente rayonnée (référence dipôle) :', '\\text{PAR}=\\text{PIRE}-2{,}15'),
   E('Une antenne plus directive concentre l’énergie : plus de gain, angle d’ouverture plus étroit.')],
  {'titre': 'Pourquoi 2,15 dB entre dBi et dBd', 'etapes': [
   E('Le gain s’exprime par rapport à une antenne de référence. L’isotrope rayonne pareil dans toutes les directions (référence dBi).'),
   E('Le dipôle demi-onde concentre l’énergie dans son plan équatorial : il vaut 1,64 fois l’isotrope dans la direction la plus favorable.', '10\\log1{,}64\\approx2{,}15\\ \\text{dB}'),
   E('Un même gain s’écrit donc avec 2,15 dB de plus en dBi qu’en dBd.', 'G_{\\text{dBi}}=G_{\\text{dBd}}+2{,}15')]},
  {'contexte': 'Un intégrateur installe une passerelle LoRaWAN à 868 MHz sur le toit d’un entrepôt. L’émetteur délivre 14 dBm, le câble perd 1,5 dB et l’antenne colinéaire a un gain de 8 dBi. Dans la sous-bande utilisée, la limite est de 25 mW PAR (14 dBm PAR).',
   'question': 'Calculer la longueur d’onde, la longueur d’un dipôle demi-onde, la PIRE et vérifier la limite.',
   'etapes': [E('Longueur d’onde et dipôle :', '\\lambda=\\frac{3\\times10^8}{868\\times10^6}\\approx0{,}346\\ \\text{m},\\quad \\frac{\\lambda}{2}\\approx17{,}3\\ \\text{cm}'),
              E('PIRE :', '\\text{PIRE}=14-1{,}5+8=20{,}5\\ \\text{dBm}'),
              E('Limite exprimée en PIRE :', '14+2{,}15=16{,}15\\ \\text{dBm}'),
              E('20,5 dBm dépasse 16,15 dBm : il faut baisser la puissance d’émission d’au moins 4,35 dB (réglage à 9 dBm par exemple) ou choisir une antenne de moindre gain.')],
   'resultat': 'λ ≈ 34,6 cm ; dipôle ≈ 17,3 cm ; PIRE = 20,5 dBm, au-dessus de la limite de 16,15 dBm : réglage à revoir.',
   'controles': [['3e8/868e6*100', 34.6, 2e-3], ['3e8/868e6/2*100', 17.3, 2e-3], ['14-1.5+8', 20.5, 1e-9], ['14+2.15', 16.15, 1e-9], ['20.5-16.15', 4.35, 1e-9]]},
  [Q('À 2,4 GHz, la longueur d’onde vaut environ :', ['1,25 cm', '12,5 cm', '1,25 m'], 1, '$3\\times10^8/2{,}4\\times10^9=0{,}125$ m.'),
   Q('Une antenne de 5 dBd a un gain de :', ['2,85 dBi', '5 dBi', '7,15 dBi'], 2, 'On ajoute 2,15 dB.'),
   Q('Augmenter le gain d’une antenne directive :', ['élargit le faisceau', 'rétrécit le faisceau', 'ne change pas le faisceau'], 1, 'L’énergie est concentrée dans un angle plus étroit.'),
   Q('Dans la PIRE, les pertes de câble :', ['s’ajoutent', 'se retranchent', 'ne comptent pas'], 1, 'Elles réduisent la puissance qui arrive à l’antenne.')],
  [R('Confondre dBi et dBd.', 'Toujours vérifier la référence ; écart de 2,15 dB.'),
   R('Oublier la conversion MHz → Hz dans $\\lambda=c/f$.', '868 MHz = $868\\times10^6$ Hz.', 'N01'),
   R('Comparer une PIRE à une limite exprimée en PAR.', 'Ramener les deux à la même référence avant de conclure.', 'N13')]),

B('N25',
  ['Distinguer flux, intensité et éclairement.', 'Calculer un éclairement moyen.', 'Calculer une efficacité lumineuse et la loi de Wien.'],
  [E('Flux lumineux $\\Phi$ (lumen, lm) : quantité de lumière émise par une source.'),
   E('Éclairement $E$ (lux) : flux reçu par unité de surface.', 'E=\\frac{\\Phi}{S}'),
   E('Intensité $I$ (candela, cd) et éclairement à la distance $d$, en incidence normale :', 'E=\\frac{I}{d^2}'),
   E('Efficacité lumineuse d’une lampe :', '\\eta=\\frac{\\Phi}{P}\\ \\ (\\text{lm/W})'),
   E('Loi de Wien : longueur d’onde du maximum d’émission d’un corps chaud de température $T$ (K).', '\\lambda_{\\max}=\\frac{2\\,898}{T}\\ \\ (\\mu\\text{m})')],
  {'titre': 'Pourquoi l’éclairement décroît en $1/d^2$', 'etapes': [
   E('L’intensité est un flux par unité d’angle solide : $\\Phi=I\\,\\Omega$.'),
   E('Une surface $S$ perpendiculaire aux rayons, à la distance $d$, est vue sous l’angle solide :', '\\Omega=\\frac{S}{d^2}'),
   E('Elle reçoit donc le flux $\\Phi=I\\,S/d^2$, d’où l’éclairement :', 'E=\\frac{\\Phi}{S}=\\frac{I}{d^2}'),
   E('Doubler la distance divise l’éclairement par 4.')]},
  {'contexte': 'Le service maintenance d’une station d’épuration rénove son atelier de 60 m². Le cahier des charges demande 500 lx sur les établis. Le projet prévoit 12 luminaires LED de 4 000 lm et 30 W chacun ; le facteur d’utilisation (pertes par les parois et le vieillissement) est estimé à 0,6.',
   'question': 'Calculer l’éclairement moyen et l’efficacité lumineuse des luminaires.',
   'etapes': [E('Flux utile :', '\\Phi_u=12\\times4\\,000\\times0{,}6=28\\,800\\ \\text{lm}'),
              E('Éclairement moyen :', 'E=\\frac{28\\,800}{60}=480\\ \\text{lx}'),
              E('Efficacité lumineuse :', '\\eta=\\frac{4\\,000}{30}\\approx133\\ \\text{lm/W}'),
              E('480 lx est un peu sous les 500 lx demandés : il faut un treizième luminaire ou des modèles plus puissants.')],
   'resultat': 'E ≈ 480 lx (insuffisant pour 500 lx) ; η ≈ 133 lm/W.',
   'controles': [['12*4000*0.6/60', 480, 1e-9], ['4000/30', 133, 3e-3], ['13*4000*0.6/60', 520, 1e-9]]},
  [Q('L’unité de l’éclairement est :', ['le lumen', 'le lux', 'la candela'], 1, '1 lx = 1 lm/m².'),
   Q('On éloigne un capteur de lumière de 1 m à 2 m d’une source ponctuelle. L’éclairement :', ['est divisé par 2', 'est divisé par 4', 'ne change pas'], 1, 'Loi en $1/d^2$.'),
   Q('Une lampe de 10 W produit 1 500 lm. Son efficacité :', ['15 lm/W', '150 lm/W', '1 500 lm/W'], 1, '$1\\,500/10$.'),
   Q('Un corps plus chaud émet son maximum à une longueur d’onde :', ['plus grande', 'plus petite', 'identique'], 1, 'Wien : $\\lambda_{\\max}$ inversement proportionnelle à $T$.')],
  [R('Confondre flux (lm) et éclairement (lx).', 'Le lux rapporte le flux à une surface.'),
   R('Oublier le facteur d’utilisation.', 'Tout le flux émis n’arrive pas sur le plan de travail.'),
   R('Mettre $T$ en °C dans la loi de Wien.', '$T(\\text{K})=\\theta(^{\\circ}\\text{C})+273$.', 'N01')]),

B('N22',
  ['Identifier consigne, mesure, erreur et correcteur dans une boucle.', 'Calculer l’erreur statique d’une boucle à correcteur proportionnel.', 'Expliquer l’effet de l’action intégrale.'],
  [E('Boucle fermée : le correcteur agit sur l’erreur $\\varepsilon=\\text{consigne}-\\text{mesure}$.'),
   E('Système du premier ordre de gain statique $K$ et de constante de temps $\\tau$ :', 'H(p)=\\frac{K}{1+\\tau p}'),
   E('Avec un correcteur proportionnel $K_c$ et un retour unitaire, en réponse à un échelon :', '\\varepsilon_s=\\frac{1}{1+K\\,K_c}\\ \\ (\\text{en fraction de la consigne})'),
   E('La boucle fermée est plus rapide que le système seul :', '\\tau\'=\\frac{\\tau}{1+K\\,K_c}'),
   E('Une action intégrale annule l’erreur statique ; une action dérivée anticipe et amortit, mais amplifie le bruit.')],
  {'titre': 'Erreur statique avec un correcteur proportionnel', 'etapes': [
   E('Fonction de transfert en boucle ouverte : $T(p)=K_cH(p)$. En boucle fermée à retour unitaire :', 'F(p)=\\frac{T(p)}{1+T(p)}=\\frac{KK_c}{1+KK_c+\\tau p}'),
   E('En régime permanent ($p\\to0$), la sortie vaut une fraction de la consigne :', 'F(0)=\\frac{KK_c}{1+KK_c}'),
   E('L’erreur est le complément :', '\\varepsilon_s=1-F(0)=\\frac{1}{1+KK_c}'),
   E('En mettant $F(p)$ sous forme canonique, on lit la nouvelle constante de temps :', 'F(p)=\\frac{KK_c/(1+KK_c)}{1+\\frac{\\tau}{1+KK_c}p}')]},
  {'contexte': 'Un four de refusion pour cartes électroniques est régulé à 240 °C par un correcteur proportionnel. Le produit des gains vaut $KK_c=19$ et la constante de temps du four seul est de 120 s.',
   'question': 'Calculer l’erreur statique, la température atteinte et la constante de temps en boucle fermée.',
   'etapes': [E('Erreur statique relative :', '\\varepsilon_s=\\frac{1}{1+19}=0{,}05=5\\ \\%'),
              E('Température atteinte :', '\\theta=240\\times\\frac{19}{20}=228\\ ^{\\circ}\\text{C}'),
              E('Constante de temps en boucle fermée :', '\\tau\'=\\frac{120}{20}=6\\ \\text{s}'),
              E('12 °C manquent pour une bonne refusion : on ajoute une action intégrale (PI) pour annuler l’erreur.')],
   'resultat': 'ε = 5 % ; θ = 228 °C ; τ\' = 6 s ; un correcteur PI est nécessaire.',
   'controles': [['1/(1+19)', 0.05, 1e-9], ['240*19/20', 228, 1e-9], ['120/20', 6, 1e-9]]},
  [Q('Augmenter le gain d’un correcteur proportionnel :', ['augmente l’erreur statique', 'diminue l’erreur statique', 'annule l’erreur statique'], 1, '$\\varepsilon_s=1/(1+KK_c)$ diminue sans s’annuler.'),
   Q('L’action qui annule l’erreur statique sur un échelon est :', ['proportionnelle', 'intégrale', 'dérivée'], 1, 'L’intégrale continue d’agir tant que l’erreur n’est pas nulle.'),
   Q('L’erreur se calcule par :', ['mesure − consigne', 'consigne − mesure', 'consigne × mesure'], 1, 'Convention usuelle.'),
   Q('Un gain proportionnel trop fort risque de :', ['ralentir le système', 'provoquer des oscillations', 'supprimer la mesure'], 1, 'La marge de stabilité diminue.')],
  [R('Croire qu’un correcteur P seul annule l’erreur.', 'Il la réduit seulement ; il faut une intégrale.'),
   R('Confondre boucle ouverte et boucle fermée.', 'En boucle fermée, la mesure revient sur le comparateur.', 'N09'),
   R('Oublier que la boucle fermée change la constante de temps.', '$\\tau\'=\\tau/(1+KK_c)$.', 'N05')]),

B('N14',
  ['Calculer puissance et énergie.', 'Calculer un courant moyen sur un cycle de fonctionnement.', 'Calculer une autonomie sur pile ou batterie.'],
  [E('Puissance en continu et énergie consommée pendant $t$ :', 'P=U\\,I,\\quad W=P\\,t'),
   E('1 kWh = $3{,}6\\times10^6$ J. Une capacité de batterie s’exprime en ampères-heures (Ah).'),
   E('Courant moyen d’un équipement qui alterne plusieurs états de durées $t_k$ sur un cycle $T$ :', '\\bar I=\\frac{\\sum_k I_k\\,t_k}{T}'),
   E('Autonomie :', 't=\\frac{C}{\\bar I}'),
   E('Indicateur d’un centre de données :', '\\text{PUE}=\\frac{P_{\\text{totale}}}{P_{\\text{informatique}}}\\geq1')],
  {'titre': 'Le courant moyen pondéré par les durées', 'etapes': [
   E('Sur un cycle, la charge électrique consommée est la somme des charges de chaque état ($Q=I\\,t$) :', 'Q=\\sum_k I_k\\,t_k'),
   E('Le courant constant qui consommerait la même charge sur le cycle est :', '\\bar I=\\frac{Q}{T}=\\frac{\\sum_k I_k\\,t_k}{T}'),
   E('La pile de capacité $C$ (en A·h) tient donc :', 't=\\frac{C}{\\bar I}')]},
  {'contexte': 'Un capteur LoRaWAN de niveau de cuve, alimenté par une pile de 2 600 mAh, émet une mesure toutes les 15 min : 40 mA pendant 1,2 s. Le reste du temps, il consomme 5 µA en veille.',
   'question': 'Calculer le courant moyen et l’autonomie.',
   'etapes': [E('Courant moyen (la veille est négligeable sur 1,2 s, on la compte sur tout le cycle de 900 s) :', '\\bar I=5\\times10^{-6}+\\frac{40\\times10^{-3}\\times1{,}2}{900}\\approx58{,}3\\ \\mu\\text{A}'),
              E('Autonomie :', 't=\\frac{2{,}6}{58{,}3\\times10^{-6}}\\approx44\\,600\\ \\text{h}'),
              E('Soit environ 5,1 ans, avant prise en compte de l’autodécharge et du froid.')],
   'resultat': 'Courant moyen ≈ 58,3 µA ; autonomie ≈ 44 600 h, environ 5 ans.',
   'controles': [['(5e-6+40e-3*1.2/900)*1e6', 58.3, 1e-3], ['2.6/(5e-6+40e-3*1.2/900)', 44600, 2e-3], ['2.6/(5e-6+40e-3*1.2/900)/8760', 5.1, 1e-2]]},
  [Q('Un serveur de 400 W tourne 24 h. Énergie consommée :', ['9,6 kWh', '400 kWh', '16,7 kWh'], 0, '$0{,}4\\times24$.'),
   Q('Un PUE de 1,5 signifie :', ['50 % de l’énergie sert à l’informatique', 'pour 1 W informatique, 0,5 W va aux auxiliaires', 'le centre produit de l’énergie'], 1, '$P_{\\text{totale}}=1{,}5\\,P_{\\text{info}}$.'),
   Q('Émettre deux fois plus souvent, à veille négligeable :', ['double environ l’autonomie', 'divise environ l’autonomie par 2', 'ne change rien'], 1, 'Le courant moyen double.'),
   Q('L’unité de la capacité d’une pile est :', ['le watt', 'l’ampère-heure', 'le volt'], 1, 'Charge électrique : A·h.')],
  [R('Mélanger mA, µA et A.', 'Tout convertir en A avant le calcul.', 'N01'),
   R('Prendre le courant d’émission comme courant moyen.', 'Pondérer chaque courant par sa durée.'),
   R('Confondre puissance (W) et énergie (Wh).', 'L’énergie, c’est la puissance multipliée par une durée.')]),

B('N02',
  ['Appliquer la loi des mailles et la loi des nœuds.', 'Dimensionner un pont diviseur de tension.', 'Vérifier une tension sur l’entrée d’un convertisseur.'],
  [E('Loi des nœuds : la somme des courants qui arrivent à un nœud égale la somme de ceux qui en partent.', '\\sum I_{\\text{entrants}}=\\sum I_{\\text{sortants}}'),
   E('Loi des mailles : la somme algébrique des tensions le long d’une maille fermée est nulle.', '\\sum_{\\text{maille}}\\pm U_k=0'),
   E('Loi d’Ohm :', 'U=R\\,I'),
   E('Diviseur de tension, sortie à vide :', 'U_s=U_e\\,\\frac{R_2}{R_1+R_2}'),
   E('Si une charge est branchée en sortie, elle est en parallèle sur $R_2$ et fait baisser $U_s$ : on choisit $R_2$ petite devant la résistance d’entrée de la charge.')],
  {'titre': 'Démontrer la formule du diviseur de tension', 'etapes': [
   E('Sortie à vide : aucun courant ne sort, donc (loi des nœuds) le même courant $I$ traverse $R_1$ et $R_2$.'),
   E('Loi des mailles et loi d’Ohm sur la maille d’entrée :', 'U_e=R_1I+R_2I\\ \\Rightarrow\\ I=\\frac{U_e}{R_1+R_2}'),
   E('Tension de sortie aux bornes de $R_2$ :', 'U_s=R_2\\,I=U_e\\,\\frac{R_2}{R_1+R_2}')]},
  {'contexte': 'Un capteur d’humidité d’une salle serveurs délivre 0 à 10 V. Il doit être lu par l’entrée d’un microcontrôleur limitée à 3,3 V. Un premier essai avec $R_1=20$ kΩ et $R_2=10$ kΩ est proposé.',
   'question': 'Vérifier le premier montage puis proposer une valeur de $R_1$ qui convient.',
   'etapes': [E('Premier montage, pleine échelle :', 'U_s=10\\times\\frac{10}{20+10}\\approx3{,}33\\ \\text{V}>3{,}3\\ \\text{V}'),
              E('Il dépasse la limite. Avec $R_1=22$ kΩ (valeur normalisée) :', 'U_s=10\\times\\frac{10}{22+10}=3{,}125\\ \\text{V}'),
              E('La marge reste raisonnable et on perd peu de résolution. Résistance vue par le capteur : $32$ kΩ, qui limite le courant à $10/32\\,000\\approx0{,}31$ mA.')],
   'resultat': '20 kΩ / 10 kΩ donne 3,33 V (trop) ; 22 kΩ / 10 kΩ donne 3,125 V.',
   'controles': [['10*10/30', 3.33, 2e-3], ['10*10/32', 3.125, 1e-9], ['10/32e3*1e3', 0.31, 1e-2]]},
  [Q('Trois courants arrivent sur un nœud : 2 mA, 3 mA et un courant inconnu qui en sort. Il vaut :', ['1 mA', '5 mA', '6 mA'], 1, 'Loi des nœuds : $2+3$.'),
   Q('Dans un diviseur avec $R_1=R_2$, la sortie vaut :', ['$U_e$', '$U_e/2$', '$2U_e$'], 1, '$R_2/(R_1+R_2)=1/2$.'),
   Q('On branche une charge sur la sortie d’un diviseur. La tension de sortie :', ['augmente', 'baisse', 'ne change pas'], 1, 'La charge en parallèle sur $R_2$ réduit la résistance équivalente.'),
   Q('Dans une maille, la somme algébrique des tensions vaut :', ['la tension du générateur', '0', 'le courant'], 1, 'Loi des mailles.')],
  [R('Mettre $R_1$ au numérateur.', 'La sortie est prise aux bornes de $R_2$ : c’est $R_2$ au numérateur.'),
   R('Oublier l’effet de la charge.', 'Vérifier que la résistance d’entrée de la charge est grande devant $R_2$.', 'N03'),
   R('Se tromper de signe dans la loi des mailles.', 'Choisir un sens de parcours et compter + les flèches dans ce sens.')]),
]

LATEX_INTERDIT = re.compile(r'\\(input|include|def|newcommand|href|url|html\w*)\b')

def verifier(d, notions):
    ids = [b['notion'] for b in d['briques']]
    assert len(ids) == 13 and len(set(ids)) == 13, 'il faut 13 briques distinctes'
    assert set(ids) <= notions, 'notion inconnue'
    total = 0
    for b in d['briques']:
        n = b['notion']
        assert b['objectifs'] and len(b['essentiel']) >= 3 and len(b['demonstration']['etapes']) >= 2, n
        assert len(b['qcm']) >= 4 and all(0 <= q['bonne'] < len(q['options']) for q in b['qcm']), n
        assert all(r['revoir'] in (None, *notions) for r in b['remediation']), n
        ex = b['exemple']
        assert ex['contexte'] and ex['controles'], n
        for expr, val, tol in ex['controles']:
            v = eval(expr, {'__builtins__': {}, 'math': math})
            ok = v == val if tol == 0 else abs(v - val) <= abs(val) * tol + 1e-12
            assert ok, f'{n} : {expr} = {v}, le texte annonce {val}'
            total += 1
        textes = json.dumps(b, ensure_ascii=False)
        assert not LATEX_INTERDIT.search(textes), f'{n} : commande LaTeX interdite'
        for t in re.findall(r'"(?:texte|question|explication|erreur|conseil|contexte|titre)": "((?:[^"\\]|\\.)*)"', textes):
            assert json.loads('"' + t + '"').count('$') % 2 == 0, f'{n} : $ non apparié dans « {t[:60]} »'
    return total

def construire():
    return {'schema': 'cp5-briques/1', 'statut': 'à valider',
            'note': 'Briques de cours rédigées par CP5LabStudio pour les 13 notions les plus fréquentes en option informatique et réseaux '
                    '(SN IR + CIEL A). Contenu à valider par l’enseignant ; sites industriels fictifs ; ce ne sont ni des sujets ni des corrigés officiels.',
            'briques': BRIQUES}

def main():
    notions = {n['id'] for n in json.loads((APP / 'resources' / 'referentiel' / 'notions.json').read_text(encoding='utf-8'))['notions']}
    d = construire()
    total = verifier(d, notions)
    txt = json.dumps(d, ensure_ascii=False, indent=1) + '\n'
    if '--check' in sys.argv:
        if not SORTIE.exists() or SORTIE.read_text(encoding='utf-8') != txt:
            raise SystemExit('briques.json n’est pas à jour : lancer python outils/e4_briques.py')
        print(f'briques.json à jour : 13 briques, {sum(len(b["qcm"]) for b in BRIQUES)} questions de QCM, {total} valeurs d’exemples recalculées')
        return
    SORTIE.write_text(txt, encoding='utf-8')
    print(f'{SORTIE.relative_to(APP)} écrit ({total} valeurs vérifiées)')

if __name__ == '__main__':
    main()
