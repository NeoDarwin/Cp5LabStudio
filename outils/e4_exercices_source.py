# Source des modèles d'exercices (générée vers resources/exercices/modeles.json)
def D(mn, mx, pas, u=''): return {'min': mn, 'max': mx, 'pas': pas, 'unite': u}
def M(id, notion, niveau, titre, contexte, donnees, calculs, question, grandeur, unite, etapes, erreurs=(), unites=None, tol=0.02, cs=3):
    assert len(etapes) == 7, id
    return {'id': id, 'notion': notion, 'niveau': niveau, 'titre': titre, 'contexte': contexte, 'donnees': donnees, 'calculs': calculs,
            'unites': unites or {}, 'question': question, 'reponse': {'grandeur': grandeur, 'unite': unite, 'tolerance': tol, 'cs': cs},
            'erreurs': [{'expression': e, 'message': m} for e, m in erreurs], 'etapes': etapes}
X = []
# N01 décibels
X.append(M('N01-gain-db', 'N01', 1, 'Gain d’un amplificateur de ligne en décibels',
  'Un amplificateur de ligne relaie le signal d’une caméra de vidéosurveillance sur un parking. Il reçoit {P1} et délivre {P2}.',
  {'P1': D(0.5e-3, 5e-3, 0.5e-3, 'W'), 'P2': D(20e-3, 200e-3, 10e-3, 'W')}, {'G': '10*log(P2/P1)'},
  'Calculer le gain en puissance G de l’amplificateur, en dB.', 'G', 'dB',
  ['Données : P1 = {P1} en entrée, P2 = {P2} en sortie. On cherche le gain G en dB.', 'Notion : décibels. Un rapport de puissances s’exprime en dB par 10·log.',
   'Former le rapport P2/P1 (sans unité), puis prendre 10 fois son logarithme décimal.', 'G = 10·log(P2 / P1)',
   'G = 10·log({P2} / {P1})', 'Le rapport vaut {P2:brut}/{P1:brut} ; G est positif car la sortie est plus forte que l’entrée.', 'G = {G}.'],
  [('20*log(P2/P1)', 'Le facteur 20 s’applique à un rapport de tensions ; pour des puissances, utilisez 10·log.'), ('P2/P1', 'Vous avez donné le rapport sans le convertir en dB.')]))
X.append(M('N01-dbm-mw', 'N01', 2, 'Puissance d’émission exprimée en dBm',
  'Un module LoRa d’une station météo agricole émet {PdBm} selon sa fiche technique. Le réglementaire limite la puissance à 25 mW.',
  {'PdBm': D(5, 20, 1, 'dBm')}, {'P': '10^(PdBm/10)*1e-3'}, 'Convertir la puissance d’émission en watts (résultat en mW conseillé).', 'P', 'W',
  ['Donnée : P = {PdBm}. On cherche P en watts.', 'Notion : décibels. Le dBm est un niveau rapporté à 1 mW.', 'Inverser la définition P(dBm) = 10·log(P / 1 mW).',
   'P = 1 mW × 10^(P(dBm)/10)', 'P = 1 mW × 10^({PdBm:brut}/10)', 'Repère : 0 dBm = 1 mW, +10 dBm = 10 mW, +3 dB ≈ double.', 'P = {P}, à comparer aux 25 mW autorisés.'],
  [('10^(PdBm/20)*1e-3', 'Pour une puissance, divisez par 10 (et non 20) dans l’exposant.'), ('10^(PdBm/10)', 'Le résultat est en mW : pensez à l’unité.')]))
# N02
X.append(M('N02-diviseur', 'N02', 1, 'Pont diviseur de conditionnement d’une sonde',
  'Dans une chambre froide de pharmacie, une thermistance R2 = {R2} est montée en pont diviseur avec R1 = {R1}, alimenté sous E = {E}.',
  {'R1': D(1e3, 10e3, 1e3, 'Ω'), 'R2': D(2e3, 20e3, 1e3, 'Ω'), 'E': {'choix': [3.3, 5], 'unite': 'V'}}, {'V': 'E*R2/(R1+R2)'},
  'Calculer la tension V aux bornes de R2 transmise au convertisseur.', 'V', 'V',
  ['Données : E = {E}, R1 = {R1}, R2 = {R2}. On cherche V aux bornes de R2.', 'Notion : lois de Kirchhoff, pont diviseur (même courant dans R1 et R2).',
   'Appliquer la formule du diviseur de tension (sortie à vide).', 'V = E · R2 / (R1 + R2)', 'V = {E} × {R2} / ({R1} + {R2})',
   'V doit être comprise entre 0 et E.', 'V = {V}.'],
  [('E*R1/(R1+R2)', 'Vous avez pris la tension aux bornes de R1 : la sortie est prise aux bornes de R2.'), ('E*R2/R1', 'Le dénominateur est la somme R1 + R2.')]))
# N03
X.append(M('N03-shunt', 'N03', 1, 'Puissance dissipée dans un shunt de mesure',
  'Un shunt R = {R} mesure le courant d’un départ électrique de baie serveur. Le courant nominal vaut I = {I}.',
  {'R': D(1e-3, 10e-3, 1e-3, 'Ω'), 'I': D(5, 32, 1, 'A')}, {'P': 'R*I^2'}, 'Calculer la puissance P dissipée dans le shunt.', 'P', 'W',
  ['Données : R = {R}, I = {I}. On cherche P.', 'Notion : loi d’Ohm et effet Joule.', 'Exprimer la puissance d’un dipôle résistif en fonction du courant.',
   'P = R · I²', 'P = {R} × ({I})²', 'Ordre de grandeur : quelques centaines de mW à quelques W pour un shunt.', 'P = {P}.'],
  [('R*I', 'R·I est une tension, pas une puissance : P = R·I².')]))
# N04
X.append(M('N04-tau', 'N04', 1, 'Constante de temps d’un filtre anti-rebond',
  'Un bouton d’arrêt d’urgence d’un convoyeur est filtré par un circuit RC : R = {R}, C = {C}.',
  {'R': D(1e3, 100e3, 1e3, 'Ω'), 'C': D(10e-9, 1000e-9, 10e-9, 'F')}, {'tau': 'R*C'}, 'Calculer la constante de temps τ du circuit.', 'tau', 's',
  ['Données : R = {R}, C = {C}. On cherche τ.', 'Notion : régime transitoire d’un circuit RC.', 'La constante de temps d’un RC série est le produit R·C.',
   'τ = R · C', 'τ = {R} × {C}', 'Vérifier : Ω × F = s.', 'τ = {tau}.'], [('1/(R*C)', 'L’inverse de RC est une pulsation, pas une durée.')]))
X.append(M('N04-charge', 'N04', 2, 'Durée de charge d’un condensateur de supervision',
  'Le condensateur d’un module de supervision se charge sous E = {E} à travers R = {R}, C = {C}. Le microcontrôleur démarre quand uC atteint {p} % de E.',
  {'E': {'choix': [3.3, 5, 12], 'unite': 'V'}, 'R': D(10e3, 100e3, 10e3, 'Ω'), 'C': D(1e-6, 10e-6, 1e-6, 'F'), 'p': {'choix': [50, 63, 90, 95]}},
  {'tau': 'R*C', 't': '-R*C*ln(1-p/100)'}, 'Calculer la durée t nécessaire pour atteindre ce seuil (condensateur initialement déchargé).', 't', 's',
  ['Données : E = {E}, R = {R}, C = {C}, seuil {p:brut} % de E. On cherche t.', 'Notion : charge d’un condensateur, uC(t) = E(1 − e^(−t/τ)).',
   'Calculer τ, puis isoler t dans uC(t) = (p/100)·E.', 't = −τ · ln(1 − p/100), avec τ = R·C', 'τ = {tau} ; t = −{tau} × ln(1 − {p:brut}/100)',
   'Repères : 63 % à τ, 95 % à 3τ.', 't = {t}.'], [('R*C*p/100', 'La charge n’est pas linéaire : utilisez l’exponentielle.')], unites={'tau': 's'}))
# N05
X.append(M('N05-reponse', 'N05', 2, 'Réponse d’un capteur thermique du premier ordre',
  'La sonde d’un four de refusion suit l’équation τ·dθ/dt + θ = θf, avec τ = {tau}. Elle est plongée à t = 0 dans une zone à θf = {Tf} depuis 20 °C.',
  {'tau': D(2, 20, 1, 's'), 'Tf': D(150, 260, 10, '°C'), 't': D(2, 40, 1, 's')}, {'T': '20+(Tf-20)*(1-exp(-t/tau))'},
  'Calculer la température indiquée θ à l’instant t = {t}.', 'T', '°C',
  ['Données : τ = {tau}, θ(0) = 20 °C, θf = {Tf}, t = {t}.', 'Notion : équation différentielle du premier ordre à second membre constant.',
   'Solution : θ(t) = θf + (θ(0) − θf)·e^(−t/τ).', 'θ(t) = 20 + (θf − 20)(1 − e^(−t/τ))', 'θ = 20 + ({Tf:brut} − 20)(1 − e^(−{t:brut}/{tau:brut}))',
   'θ est comprise entre 20 °C et θf.', 'θ = {T}.'], [('20+(Tf-20)*exp(-t/tau)', 'Vous avez écrit la décroissance de l’écart : la sonde se réchauffe, θ = 20 + (θf − 20)(1 − e^(−t/τ)).')], unites={'T': '°C'}))
# N06
X.append(M('N06-frequence', 'N06', 1, 'Fréquence d’un signal relevé à l’oscilloscope',
  'Sur la ligne d’horloge d’un automate, l’oscilloscope affiche {n} périodes sur {d} divisions, avec un calibre de {b} par division.',
  {'n': {'choix': [2, 3, 4, 5]}, 'd': {'choix': [8, 10]}, 'b': {'choix': [10e-6, 20e-6, 50e-6, 0.1e-3, 0.2e-3], 'unite': 's'}},
  {'T': 'd*b/n', 'f': 'n/(d*b)'}, 'Calculer la fréquence f du signal.', 'f', 'Hz',
  ['Données : {n:brut} périodes sur {d:brut} divisions à {b}/div. On cherche f.', 'Notion : signaux périodiques, période et fréquence.',
   'Mesurer la période T à partir des divisions, puis f = 1/T.', 'T = d · b / n ; f = 1 / T', 'T = {d:brut} × {b} / {n:brut} = {T}', 'f en Hz si T en s.', 'f = {f}.'],
  [('1/(d*b)', 'Divisez la durée totale par le nombre de périodes pour obtenir T.')], unites={'T': 's'}))
X.append(M('N06-efficace', 'N06', 1, 'Valeur efficace d’une tension sinusoïdale',
  'Un capteur de vibration d’une pompe délivre une tension sinusoïdale d’amplitude Umax = {U}.',
  {'U': D(0.5, 12, 0.5, 'V')}, {'Ueff': 'U/sqrt(2)'}, 'Calculer sa valeur efficace Ueff.', 'Ueff', 'V',
  ['Donnée : Umax = {U}. On cherche Ueff.', 'Notion : valeurs caractéristiques d’un signal sinusoïdal.', 'Pour un sinus pur, Ueff = Umax / √2.',
   'Ueff = Umax / √2', 'Ueff = {U} / 1,414', 'Ueff ≈ 0,707 × Umax.', 'Ueff = {Ueff}.'], [('U/2', 'Umax/2 n’est pas la valeur efficace : divisez par √2.'), ('2*U/pi', '2Umax/π est la valeur moyenne d’un sinus redressé, pas la valeur efficace.')]))
X.append(M('N06-mli', 'N06', 2, 'Valeur moyenne d’un signal MLI de ventilation',
  'Le ventilateur d’une baie réseau est piloté en MLI d’amplitude {E} et de fréquence {f}. L’état haut dure {th}.',
  {'E': {'choix': [5, 12, 24], 'unite': 'V'}, 'f': {'choix': [1e3, 2e3, 5e3, 25e3], 'unite': 'Hz'}, 'r': D(0.2, 0.8, 0.05)},
  {'th': 'r/f', 'alpha': 'r', 'Umoy': 'r*E'}, 'Calculer la valeur moyenne Umoy de la tension appliquée.', 'Umoy', 'V',
  ['Données : E = {E}, f = {f}, durée à l’état haut {th}.', 'Notion : rapport cyclique α et valeur moyenne.', 'Calculer α = th / T = th · f, puis Umoy = α·E.',
   'Umoy = α · E, avec α = th · f', 'α = {th} × {f} = {alpha:brut}', 'Umoy est comprise entre 0 et E.', 'Umoy = {Umoy}.'], [('E/2', 'La moyenne dépend du rapport cyclique, pas seulement de E.')], unites={'th': 's'}))
# N07
X.append(M('N07-harmonique', 'N07', 1, 'Raies du spectre d’un signal carré',
  'Le signal d’horloge carré d’un bus de terrain a une fréquence f0 = {f0}. Le technicien cherche à identifier la raie qui perturbe une liaison radio.',
  {'f0': D(10e3, 500e3, 10e3, 'Hz'), 'n': {'choix': [3, 5, 7]}}, {'fn': 'n*f0'}, 'Calculer la fréquence de l’harmonique de rang {n:brut}.', 'fn', 'Hz',
  ['Données : f0 = {f0}, rang n = {n:brut}.', 'Notion : spectre d’un signal périodique (série de Fourier).', 'Les harmoniques sont aux multiples entiers de f0 ; un carré symétrique ne contient que les rangs impairs.',
   'fn = n · f0', 'f{n:brut} = {n:brut} × {f0}', 'fn > f0.', 'fn = {fn}.'], [('f0/n', 'Les harmoniques sont des multiples de f0, pas des sous-multiples.')]))
X.append(M('N07-amplitude', 'N07', 2, 'Amplitude d’une harmonique de signal carré',
  'Un signal carré ±{A} commande un actionneur de ligne d’embouteillage. On veut l’amplitude de sa raie de rang {n:brut} pour évaluer le rayonnement.',
  {'A': D(1, 12, 1, 'V'), 'n': {'choix': [1, 3, 5, 7]}}, {'An': '4*A/(n*pi)'}, 'Calculer l’amplitude An de l’harmonique de rang {n:brut}.', 'An', 'V',
  ['Données : carré d’amplitude A = {A}, rang n = {n:brut}.', 'Notion : décomposition en série de Fourier du signal carré.', 'Utiliser l’amplitude des raies impaires du carré symétrique.',
   'An = 4A / (nπ)', 'A{n:brut} = 4 × {A} / ({n:brut} × π)', 'Les amplitudes décroissent en 1/n.', 'An = {An}.'], [('2*A/(n*pi)', 'Le coefficient est 4A/(nπ) pour un carré ±A.')]))
# N08
X.append(M('N08-valeur-finale', 'N08', 2, 'Valeur finale d’une fonction de transfert',
  'Un capteur de pression de réseau d’eau est modélisé par H(p) = K / (1 + τp), avec K = {K} et τ = {tau}. Il reçoit un échelon de {E}.',
  {'K': D(0.5, 5, 0.5), 'tau': D(0.1, 2, 0.1, 's'), 'E': D(1, 10, 1, 'V')}, {'S': 'K*E'}, 'Calculer la valeur finale de la sortie s(∞).', 'S', 'V',
  ['Données : K = {K:brut}, τ = {tau}, échelon E = {E}.', 'Notion : transformée de Laplace, théorème de la valeur finale.', 's(∞) = lim p→0 de p·H(p)·E/p.',
   's(∞) = H(0) · E = K · E', 's(∞) = {K:brut} × {E}', 'τ n’intervient pas sur la valeur finale.', 's(∞) = {S}.'], [('E/K', 'La sortie finale vaut K·E : on multiplie par le gain statique.')]))
# N09
X.append(M('N09-fc', 'N09', 1, 'Fréquence de coupure d’un filtre RC anti-repliement',
  'Avant le convertisseur d’une centrale de mesure, un filtre passe-bas RC utilise R = {R} et C = {C}.',
  {'R': D(1e3, 47e3, 1e3, 'Ω'), 'C': D(1e-9, 100e-9, 1e-9, 'F')}, {'fc': '1/(2*pi*R*C)'}, 'Calculer la fréquence de coupure fc à −3 dB.', 'fc', 'Hz',
  ['Données : R = {R}, C = {C}. On cherche fc.', 'Notion : fonction de transfert du premier ordre, diagramme de Bode.', 'fc correspond à la pulsation ωc = 1/(RC).',
   'fc = 1 / (2π R C)', 'fc = 1 / (2π × {R} × {C})', 'Unité : 1/(Ω·F) = 1/s = Hz.', 'fc = {fc}.'], [('1/(R*C)', '1/(RC) est la pulsation ωc en rad/s ; divisez par 2π.')]))
X.append(M('N09-gain', 'N09', 2, 'Atténuation d’un filtre du premier ordre',
  'Un filtre passe-bas du premier ordre de fréquence de coupure fc = {fc} protège l’entrée d’un enregistreur. Un parasite à f = {f} est présent.',
  {'fc': D(100, 2000, 100, 'Hz'), 'f': D(5e3, 50e3, 5e3, 'Hz')}, {'G': '-10*log(1+(f/fc)^2)'}, 'Calculer le gain G du filtre à la fréquence du parasite, en dB.', 'G', 'dB',
  ['Données : fc = {fc}, f = {f}.', 'Notion : diagramme de Bode d’un passe-bas du premier ordre.', 'Module : |H| = 1/√(1 + (f/fc)²), puis G = 20·log|H|.',
   'G = −10 · log(1 + (f/fc)²)', 'G = −10 log(1 + ({f:brut}/{fc:brut})²)', 'Au-delà de fc, la pente est de −20 dB par décade.', 'G = {G}.'], [('-20*log(f/fc)+3', 'Approximation asymptotique mal appliquée : calculez le module exact.')], tol=0.03))
# N10
X.append(M('N10-moyenne', 'N10', 1, 'Filtre numérique moyenneur',
  'Le débitmètre d’une station de pompage fournit les échantillons x(n−2) = {a}, x(n−1) = {b}, x(n) = {c2} (L/min). Le logiciel les filtre par y(n) = [x(n) + x(n−1) + x(n−2)] / 3.',
  {'a': D(10, 30, 1), 'b': D(10, 30, 1), 'c2': D(10, 30, 1)}, {'y': '(a+b+c2)/3'}, 'Calculer la sortie y(n) du filtre (en L/min, valeur seule).', 'y', 'sans',
  ['Données : trois derniers échantillons {a:brut}, {b:brut}, {c2:brut}.', 'Notion : filtre numérique non récursif (moyenne glissante).', 'Appliquer l’équation de récurrence telle quelle.',
   'y(n) = [x(n) + x(n−1) + x(n−2)] / 3', 'y(n) = ({c2:brut} + {b:brut} + {a:brut}) / 3', 'La sortie est comprise entre le minimum et le maximum des entrées.', 'y(n) = {y} L/min.'], [('a+b+c2', 'N’oubliez pas la division par 3.')]))
X.append(M('N10-recurrent', 'N10', 2, 'Filtre récursif de lissage de température',
  'Une sonde d’entrepôt frigorifique est filtrée par y(n) = a·x(n) + (1 − a)·y(n−1), avec a = {a}. Partant de y = 0, l’entrée passe brusquement à 1 (échelon unité).',
  {'a': {'choix': [0.1, 0.2, 0.25, 0.5]}, 'n': {'choix': [2, 3, 4, 5]}}, {'y': '1-(1-a)^(n+1)'}, 'Calculer la sortie y({n:brut}), l’échelon étant appliqué à partir de n = 0.', 'y', 'sans',
  ['Données : a = {a:brut}, x(n) = 1 pour n ≥ 0, y(−1) = 0.', 'Notion : filtre numérique récursif (premier ordre).', 'Calculer y(0), y(1), … de proche en proche, ou utiliser la forme fermée.',
   'y(n) = 1 − (1 − a)^(n+1)', 'y({n:brut}) = 1 − (1 − {a:brut})^({n:brut}+1)', 'La sortie croît vers 1 sans le dépasser.', 'y({n:brut}) = {y}.'], [('1-(1-a)^n', 'Comptez bien : y(0) = a, donc l’exposant vaut n + 1.')], tol=0.01))
X.append(M('N10-coefficient', 'N10', 3, 'Réglage du coefficient d’un filtre numérique',
  'Un capteur de niveau d’une cuve est échantillonné à Te = {Te}. On veut un filtre récursif y(n) = a·x(n) + (1 − a)·y(n−1) équivalent à un filtre analogique de constante de temps τ = {tau}.',
  {'Te': {'choix': [0.05, 0.1, 0.2], 'unite': 's'}, 'tau': D(0.5, 2, 0.25, 's')}, {'a': 'Te/(tau+Te)'}, 'Calculer le coefficient a (sans unité).', 'a', 'sans',
  ['Données : Te = {Te}, τ = {tau}.', 'Notion : discrétisation d’un filtre du premier ordre (équation de récurrence).', 'Écrire τ·dy/dt + y = x avec dy/dt ≈ [y(n) − y(n−1)]/Te, puis isoler y(n).',
   'a = Te / (τ + Te)', 'a = {Te} / ({tau} + {Te})', 'a est petit quand τ ≫ Te (filtrage fort).', 'a = {a}.'], [('Te/tau', 'Approximation Te/τ valable seulement si Te ≪ τ ; la discrétisation donne Te/(τ + Te).')], tol=0.01))
# N11
X.append(M('N11-quantum', 'N11', 1, 'Résolution d’un convertisseur analogique-numérique',
  'Le CAN d’une passerelle IoT de supervision d’eau a une plage de {Vref} et {N} bits.',
  {'Vref': {'choix': [1.1, 2.5, 3.3, 5], 'unite': 'V'}, 'N': {'choix': [8, 10, 12, 16]}}, {'q': 'Vref/2^N'}, 'Calculer le quantum q du convertisseur.', 'q', 'V',
  ['Données : pleine échelle {Vref}, N = {N:brut} bits.', 'Notion : quantification, résolution d’un CAN.', 'Le CAN découpe la pleine échelle en 2^N niveaux.',
   'q = Vref / 2^N', 'q = {Vref} / 2^{N:brut}', 'q diminue quand N augmente (certains constructeurs utilisent Vref/(2^N − 1), écart négligeable).', 'q = {q}.'], [('Vref/N', 'Le nombre de niveaux est 2^N, pas N.')], tol=0.01))
X.append(M('N11-code', 'N11', 2, 'Code de sortie d’un CAN',
  'Une sonde de pression délivre {Ve} au CAN {N:brut} bits (plage 0 à {Vref}) d’un automate de station de relevage.',
  {'Ve': D(0.2, 3.0, 0.1, 'V'), 'N': {'choix': [10, 12]}, 'Vref': {'choix': [3.3], 'unite': 'V'}}, {'q': 'Vref/2^N', 'code': 'floor(Ve/(Vref/2^N))'},
  'Calculer le code décimal délivré (troncature).', 'code', 'sans',
  ['Données : Ve = {Ve}, N = {N:brut}, plage {Vref}.', 'Notion : conversion analogique-numérique.', 'Calculer le quantum, puis le nombre entier de quanta contenus dans Ve.',
   'code = partie entière de Ve / q, avec q = Vref/2^N', 'q = {q} ; code = ⌊{Ve} / {q}⌋', 'Le code est compris entre 0 et 2^N − 1.', 'code = {code:brut}.'], [], unites={'q': 'V'}, tol=0.001, cs=5))
X.append(M('N11-debit', 'N11', 3, 'Débit produit par l’échantillonnage d’un capteur vibratoire',
  'Un accéléromètre de maintenance prédictive mesure des vibrations jusqu’à fmax = {fmax}. Le signal est échantillonné à 2,5 fois la fréquence minimale de Shannon et codé sur {N:brut} bits.',
  {'fmax': D(1e3, 20e3, 1e3, 'Hz'), 'N': {'choix': [12, 16, 24]}}, {'fe': '2.5*2*fmax', 'D': '2.5*2*fmax*N'}, 'Calculer le débit binaire D produit (une seule voie).', 'D', 'bit/s',
  ['Données : fmax = {fmax}, marge 2,5, N = {N:brut} bits.', 'Notion : échantillonnage (critère de Shannon) et débit.', 'fe,min = 2·fmax ; fe = 2,5 × fe,min ; D = fe × N.',
   'D = 2,5 × 2 · fmax · N', 'fe = {fe} ; D = {fe} × {N:brut}', 'Unité : échantillons/s × bits = bit/s.', 'D = {D}.'], [('2*fmax*N', 'Appliquez la marge de 2,5 demandée.'), ('2.5*fmax*N', 'La fréquence minimale de Shannon est 2·fmax.')], unites={'fe': 'Hz'}))
# N12
X.append(M('N12-4-20', 'N12', 1, 'Boucle de courant 4–20 mA',
  'Un transmetteur de niveau de cuve d’eau potable (0 à {H} m) délivre un courant 4–20 mA. Le niveau vaut {h} m.',
  {'H': {'choix': [2, 4, 5, 10]}, 'h': D(0.2, 2, 0.1)}, {'I': '(4+16*h/H)*1e-3'}, 'Calculer le courant I dans la boucle.', 'I', 'A',
  ['Données : étendue 0 à {H:brut} m, niveau {h:brut} m.', 'Notion : conditionnement, boucle de courant 4–20 mA (relation affine).', 'I = 4 mA au minimum, 20 mA au maximum, linéaire entre les deux.',
   'I = 4 mA + 16 mA × h / H', 'I = 4 + 16 × {h:brut}/{H:brut} (mA)', 'I est comprise entre 4 et 20 mA.', 'I = {I}.'], [('20e-3*h/H', 'Le zéro est décalé : 0 m correspond à 4 mA.')]))
X.append(M('N12-pt100', 'N12', 2, 'Température mesurée par une sonde PT100',
  'Une sonde PT100 (R0 = 100 Ω, α = 3,85 × 10⁻³ °C⁻¹) d’une chambre froide présente une résistance R = {R}.',
  {'R': D(90, 110, 0.5, 'Ω')}, {'T': '(R/100-1)/3.85e-3'}, 'Calculer la température θ.', 'T', '°C',
  ['Donnée : R = {R}, avec R = R0(1 + αθ).', 'Notion : capteur résistif, sensibilité.', 'Isoler θ dans la relation linéaire.', 'θ = (R/R0 − 1) / α',
   'θ = ({R:brut}/100 − 1) / 3,85×10⁻³', 'R < 100 Ω donne une température négative.', 'θ = {T}.'], [('(R-100)/3.85e-3', 'Divisez R − R0 par R0 avant de diviser par α.')], unites={'T': '°C'}, tol=0.02))
X.append(M('N12-sensibilite', 'N12', 1, 'Sensibilité d’un capteur de température',
  'Un capteur LM35 d’un local technique fournit 10 mV/°C. Le CAN lit une tension de {U}.', {'U': D(0.1, 0.45, 0.01, 'V')}, {'T': 'U/0.01'},
  'Calculer la température θ du local.', 'T', '°C',
  ['Données : sensibilité s = 10 mV/°C, U = {U}.', 'Notion : sensibilité d’un capteur linéaire.', 'U = s·θ, donc θ = U/s.', 'θ = U / s', 'θ = {U} / 0,010 V/°C', 'Ordre de grandeur : 10 à 45 °C.', 'θ = {T}.'],
  [('U*0.01', 'Divisez par la sensibilité au lieu de multiplier.')], unites={'T': '°C'}))
# N13
X.append(M('N13-fspl', 'N13', 1, 'Atténuation en espace libre d’une liaison LoRa',
  'Un capteur de place de parking LoRa émet à f = {f} vers une passerelle située à d = {d}.',
  {'f': {'choix': [433e6, 868e6, 915e6], 'unite': 'Hz'}, 'd': D(200, 5000, 100, 'm')}, {'lam': 'c/f', 'A': '20*log(4*pi*d/(c/f))'},
  'Calculer l’atténuation en espace libre A, en dB.', 'A', 'dB',
  ['Données : f = {f}, d = {d}.', 'Notion : propagation, atténuation en espace libre (formule de Friis).', 'Calculer λ = c/f, puis A = 20·log(4πd/λ).',
   'A = 20 · log(4π d / λ)', 'λ = {lam} ; A = 20 log(4π × {d} / {lam})', 'Ordre de grandeur : 80 à 110 dB pour quelques km en UHF.', 'A = {A}.'],
  [('10*log(4*pi*d/(c/f))', 'L’atténuation en espace libre est en 20·log (rapport de distances au carré).')], unites={'lam': 'm'}, tol=0.01))
X.append(M('N13-bilan', 'N13', 2, 'Bilan de liaison d’une télérelève radio',
  'Un compteur d’eau émet {Pe} avec une antenne de gain {Ge}. La passerelle a une antenne de {Gr}. L’atténuation totale du trajet vaut {A}.',
  {'Pe': D(0, 20, 1, 'dBm'), 'Ge': D(0, 3, 1, 'dBi'), 'Gr': D(2, 9, 1, 'dBi'), 'A': D(90, 130, 1, 'dB')}, {'Pr': 'Pe+Ge+Gr-A'},
  'Calculer la puissance reçue Pr, en dBm.', 'Pr', 'dBm',
  ['Données : Pe = {Pe}, Ge = {Ge}, Gr = {Gr}, A = {A}.', 'Notion : bilan de liaison en décibels.', 'En dB, les gains s’ajoutent et les pertes se retranchent.',
   'Pr = Pe + Ge + Gr − A', 'Pr = {Pe:brut} + {Ge:brut} + {Gr:brut} − {A:brut}', 'Pr est très négative (puissance très faible).', 'Pr = {Pr}.'],
  [('Pe-Ge-Gr-A', 'Les gains d’antenne s’ajoutent au bilan.'), ('Pe+Ge+Gr+A', 'L’atténuation se retranche.')], tol=0.005))
X.append(M('N13-portee', 'N13', 3, 'Portée maximale d’un capteur connecté',
  'Un capteur agricole émet Pe = {Pe} à f = {f} avec des antennes de {G} chacune. La passerelle a une sensibilité de {S} et on garde une marge de {Mg}.',
  {'Pe': D(10, 20, 1, 'dBm'), 'f': {'choix': [868e6], 'unite': 'Hz'}, 'G': D(0, 5, 1, 'dBi'), 'S': D(-140, -120, 1, 'dBm'), 'Mg': D(10, 20, 2, 'dB')},
  {'Amax': 'Pe+2*G-S-Mg', 'lam': 'c/f', 'd': '(c/f)/(4*pi)*10^((Pe+2*G-S-Mg)/20)'}, 'Calculer la portée maximale d en espace libre.', 'd', 'm',
  ['Données : Pe = {Pe}, G = {G} (deux antennes), S = {S}, marge {Mg}, f = {f}.', 'Notion : bilan de liaison et atténuation en espace libre.',
   'Atténuation admissible Amax = Pe + 2G − S − marge, puis inverser A = 20·log(4πd/λ).', 'd = λ/(4π) · 10^(Amax/20)', 'Amax = {Amax} ; λ = {lam} ; d = {lam}/(4π) × 10^({Amax:brut}/20)',
   'Résultat de plusieurs km à plusieurs centaines de km en espace libre : le terrain réel réduit fortement la portée.', 'd = {d}.'],
  [('(c/f)/(4*pi)*10^((Pe+2*G-S-Mg)/10)', 'Inverser 20·log : divisez l’exposant par 20.')], unites={'Amax': 'dB', 'lam': 'm'}, tol=0.03))
X.append(M('N13-propagation', 'N13', 1, 'Temps de propagation d’un signal GNSS',
  'Un satellite de géolocalisation d’un traceur de flotte est à d = {d} du récepteur.', {'d': D(20000e3, 26000e3, 100e3, 'm')}, {'t': 'd/c'},
  'Calculer le temps de propagation t du signal.', 't', 's',
  ['Donnée : d = {d}, célérité c = 3×10⁸ m/s.', 'Notion : propagation d’une onde électromagnétique.', 't = d / c.', 't = d / c', 't = {d} / 3×10⁸', 'Ordre de grandeur : quelques dizaines de ms.', 't = {t}.'],
  [('d/340', 'Une onde radio se propage à la vitesse de la lumière, pas du son.')], tol=0.01))
# N14
X.append(M('N14-energie', 'N14', 1, 'Énergie consommée par un commutateur',
  'Un commutateur PoE d’un bâtiment tertiaire consomme P = {P} en continu.', {'P': D(50, 500, 10, 'W'), 'j': {'choix': [30, 365]}}, {'E': 'P*j*24*3600'},
  'Calculer l’énergie consommée sur {j:brut} jours, en kWh.', 'E', 'Wh',
  ['Données : P = {P}, durée {j:brut} jours.', 'Notion : puissance et énergie.', 'E = P·t ; en Wh, exprimer t en heures.', 'E = P · t', 'E = {P} × {j:brut} × 24 h', '1 kWh = 3,6 MJ.', 'E = {E}.'],
  [('P*j', 'Convertissez la durée en heures (24 h par jour).')], unites={'E': 'Wh'}))
X.append(M('N14-autonomie', 'N14', 2, 'Autonomie d’un onduleur de salle serveur',
  'Un onduleur dispose d’une batterie {U} de {Q} A·h. La charge informatique vaut {P} ; le rendement de l’onduleur est {eta:brut}.',
  {'U': {'choix': [24, 48], 'unite': 'V'}, 'Q': D(20, 100, 10), 'P': D(200, 1500, 100, 'W'), 'eta': {'choix': [0.85, 0.9, 0.95]}},
  {'t': 'U*Q*3600*eta/P'}, 'Calculer l’autonomie t de l’onduleur.', 't', 's',
  ['Données : U = {U}, Q = {Q:brut} A·h, P = {P}, η = {eta:brut}.', 'Notion : énergie stockée, rendement, autonomie.', 'Énergie disponible E = U·Q·η, puis t = E / P.',
   't = U · Q · η / P', 't = {U:brut} × {Q:brut} × {eta:brut} / {P:brut} (en heures)', 'Convertir en minutes pour l’interpréter.', 't = {t}.'], [('U*Q*3600/P', 'Tenez compte du rendement de l’onduleur.')]))
X.append(M('N14-rendement', 'N14', 1, 'Rendement d’un convertisseur DC/DC',
  'Un convertisseur alimente un routeur industriel : il absorbe {Pa} et délivre {Pu}.', {'Pa': D(20, 40, 1, 'W'), 'Pu': D(15, 19, 1, 'W')}, {'eta': '100*Pu/Pa'},
  'Calculer le rendement η, en %.', 'eta', '%',
  ['Données : Pa = {Pa}, Pu = {Pu}.', 'Notion : rendement énergétique.', 'η = puissance utile / puissance absorbée.', 'η = Pu / Pa', 'η = {Pu:brut} / {Pa:brut}', 'η < 100 %.', 'η = {eta}.'],
  [('100*Pa/Pu', 'Le rendement est inférieur à 1 : utile sur absorbée.')], unites={'eta': '%'}, tol=0.01))
# N15
X.append(M('N15-tdr', 'N15', 1, 'Localisation d’un défaut par réflectométrie',
  'Sur un câble RS485 d’atelier, le réflectomètre mesure un écho à Δt = {dt} après l’impulsion. Le coefficient de vitesse vaut {k}.',
  {'dt': D(100e-9, 2000e-9, 50e-9, 's'), 'k': {'choix': [0.66, 0.7, 0.8]}}, {'d': 'k*c*dt/2'}, 'Calculer la distance d du défaut.', 'd', 'm',
  ['Données : Δt = {dt}, v = {k:brut}·c.', 'Notion : lignes de transmission, réflectométrie (TDR).', 'L’impulsion fait l’aller et le retour : d = v·Δt / 2.',
   'd = k · c · Δt / 2', 'd = {k:brut} × 3×10⁸ × {dt} / 2', 'Ordre de grandeur : quelques dizaines à centaines de mètres.', 'd = {d}.'], [('k*c*dt', 'L’écho parcourt deux fois la distance : divisez par 2.')]))
X.append(M('N15-reflexion', 'N15', 2, 'Coefficient de réflexion en bout de ligne',
  'Un bus RS485 d’impédance caractéristique Zc = {Zc} est terminé par une résistance RL = {RL}.', {'Zc': {'choix': [100, 120], 'unite': 'Ω'}, 'RL': D(50, 300, 10, 'Ω')},
  {'rho': '(RL-Zc)/(RL+Zc)'}, 'Calculer le coefficient de réflexion ρ en bout de ligne.', 'rho', 'sans',
  ['Données : Zc = {Zc}, RL = {RL}.', 'Notion : réflexion sur une ligne, adaptation d’impédance.', 'ρ = (RL − Zc) / (RL + Zc) ; ρ = 0 si la ligne est adaptée.',
   'ρ = (RL − Zc) / (RL + Zc)', 'ρ = ({RL:brut} − {Zc:brut}) / ({RL:brut} + {Zc:brut})', '−1 ≤ ρ ≤ 1 ; négatif si RL < Zc.', 'ρ = {rho}.'], [('(Zc-RL)/(RL+Zc)', 'Attention au signe : (RL − Zc) au numérateur.')], tol=0.01))
# N16
X.append(M('N16-debit', 'N16', 1, 'Débit d’une modulation numérique',
  'Une liaison de télémétrie d’éolienne utilise une modulation à {Mv:brut} états à la rapidité R = {R}.', {'Mv': {'choix': [4, 8, 16, 64]}, 'R': D(1e3, 100e3, 1e3, 'Bd')},
  {'D': 'R*log2(Mv)'}, 'Calculer le débit binaire D.', 'D', 'bit/s',
  ['Données : M = {Mv:brut} états, R = {R}.', 'Notion : modulations numériques, rapidité et débit.', 'Chaque symbole transporte n = log2(M) bits.', 'D = R · log2(M)',
   'D = {R} × log2({Mv:brut})', 'D ≥ R dès que M ≥ 2.', 'D = {D}.'], [('R*Mv', 'Un symbole à M états porte log2(M) bits, pas M bits.'), ('R', 'Le débit n’est égal à la rapidité que pour M = 2.')]))
X.append(M('N16-trame', 'N16', 2, 'Durée d’émission d’une trame LoRa',
  'Un capteur de niveau de cuve envoie une trame de {n:brut} octets au débit utile D = {D}.', {'n': D(10, 60, 1), 'D': {'choix': [250, 440, 980, 1760, 3125, 5470], 'unite': 'bit/s'}},
  {'t': '8*n/D'}, 'Calculer la durée d’émission t de la trame.', 't', 's',
  ['Données : {n:brut} octets, D = {D}.', 'Notion : débit binaire, durée d’un bit Tb = 1/D.', 'Convertir en bits puis diviser par le débit.', 't = 8 · n / D',
   't = 8 × {n:brut} / {D:brut}', 'Ordre de grandeur : de quelques dizaines de ms à plus d’une seconde selon le débit.', 't = {t}.'], [('n/D', 'Un octet compte 8 bits.')]))
X.append(M('N16-efficacite', 'N16', 3, 'Efficacité spectrale d’une liaison 4G',
  'Une cellule 4G d’un site industriel utilise une modulation {Mv:brut}-QAM sur une bande B = {B}, avec un débit utile égal à 75 % du débit brut. On considère une rapidité égale à la largeur de bande.',
  {'Mv': {'choix': [4, 16, 64, 256]}, 'B': {'choix': [5e6, 10e6, 20e6], 'unite': 'Hz'}}, {'Dbrut': 'B*log2(Mv)', 'eta': '0.75*log2(Mv)'},
  'Calculer l’efficacité spectrale utile η (en bit/s/Hz, valeur seule).', 'eta', 'sans',
  ['Données : M = {Mv:brut}, B = {B}, rendement de codage 75 %.', 'Notion : efficacité spectrale η = D / B.', 'Débit brut = R · log2(M), avec R = B ; débit utile = 0,75 × débit brut.',
   'η = 0,75 · log2(M)', 'Dbrut = {Dbrut} ; η = 0,75 × {Dbrut} / {B}', 'η augmente avec le nombre d’états.', 'η = {eta} bit/s/Hz.'], [('log2(Mv)', 'Appliquez le rendement de codage de 75 %.')], unites={'Dbrut': 'bit/s'}))
# N17
X.append(M('N17-quart', 'N17', 1, 'Longueur d’une antenne quart d’onde',
  'Un module radio d’alarme technique fonctionne à f = {f}. On veut une antenne fouet quart d’onde.', {'f': {'choix': [169e6, 433e6, 868e6, 2.4e9], 'unite': 'Hz'}},
  {'lam': 'c/f', 'L': 'c/f/4'}, 'Calculer la longueur L de l’antenne.', 'L', 'm',
  ['Donnée : f = {f}.', 'Notion : antennes, longueur d’onde.', 'λ = c / f, puis L = λ / 4.', 'L = c / (4f)', 'λ = {lam} ; L = {lam} / 4', 'Ordre de grandeur : quelques cm à quelques dizaines de cm.', 'L = {L}.'],
  [('c/f/2', 'λ/2 correspond au dipôle demi-onde, pas au quart d’onde.'), ('c/f', 'Vous avez donné λ ; divisez par 4.')], unites={'lam': 'm'}))
X.append(M('N17-pire', 'N17', 2, 'Puissance isotrope rayonnée équivalente',
  'Un point d’accès Wi-Fi extérieur d’une plateforme logistique émet {Pe} dans un câble de {Lc} de pertes, vers une antenne de {G}. La réglementation limite la PIRE à 20 dBm.',
  {'Pe': D(10, 20, 1, 'dBm'), 'Lc': D(1, 4, 0.5, 'dB'), 'G': D(2, 12, 1, 'dBi')}, {'P': 'Pe-Lc+G'}, 'Calculer la PIRE.', 'P', 'dBm',
  ['Données : Pe = {Pe}, pertes câble {Lc}, gain {G}.', 'Notion : gain d’antenne et PIRE.', 'En dB : PIRE = Pe − pertes + gain.', 'PIRE = Pe − Lc + G',
   'PIRE = {Pe:brut} − {Lc:brut} + {G:brut}', 'Comparer à la limite de 20 dBm.', 'PIRE = {P}.'], [('Pe+Lc+G', 'Les pertes du câble se retranchent.')], tol=0.01))
# N18
X.append(M('N18-bilan', 'N18', 1, 'Bilan d’une liaison par fibre optique',
  'Une fibre monomode relie deux bâtiments d’un campus : L = {L} km, atténuation {a} dB/km, {n:brut} connecteurs de 0,5 dB. L’émetteur injecte {Pe}.',
  {'L': D(0.5, 10, 0.5), 'a': {'choix': [0.25, 0.35, 0.4]}, 'n': {'choix': [2, 4]}, 'Pe': D(-5, 0, 1, 'dBm')}, {'Pr': 'Pe-a*L-0.5*n'},
  'Calculer la puissance reçue Pr.', 'Pr', 'dBm',
  ['Données : L = {L:brut} km, α = {a:brut} dB/km, {n:brut} connecteurs, Pe = {Pe}.', 'Notion : fibre optique, bilan de puissance.', 'Pertes totales = α·L + pertes des connecteurs.',
   'Pr = Pe − α·L − n × 0,5 dB', 'Pr = {Pe:brut} − {a:brut} × {L:brut} − {n:brut} × 0,5', 'Comparer à la sensibilité du récepteur.', 'Pr = {Pr}.'], [('Pe-a*L', 'N’oubliez pas les pertes des connecteurs.')], tol=0.01))
X.append(M('N18-ouverture', 'N18', 2, 'Ouverture numérique d’une fibre',
  'Une fibre multimode d’usine a un cœur d’indice n1 = {n1} et une gaine d’indice n2 = {n2}.', {'n1': {'choix': [1.48, 1.49, 1.5]}, 'n2': {'choix': [1.46, 1.465, 1.47]}},
  {'ON': 'sqrt(n1^2-n2^2)'}, 'Calculer l’ouverture numérique ON.', 'ON', 'sans',
  ['Données : n1 = {n1:brut}, n2 = {n2:brut}.', 'Notion : guidage par réflexion totale.', 'ON = sin θmax = √(n1² − n2²).', 'ON = √(n1² − n2²)', 'ON = √({n1:brut}² − {n2:brut}²)', 'ON < 1.', 'ON = {ON}.'],
  [('n1-n2', 'Différence des carrés, puis racine.')], tol=0.01))
# N19
X.append(M('N19-f0', 'N19', 1, 'Fréquence de résonance d’une boucle de détection',
  'La boucle inductive d’un parking a une inductance L = {L} et est accordée par C = {C}.', {'L': D(100e-6, 300e-6, 10e-6, 'H'), 'C': D(10e-9, 100e-9, 5e-9, 'F')},
  {'f0': '1/(2*pi*sqrt(L*C))'}, 'Calculer la fréquence de résonance f0.', 'f0', 'Hz',
  ['Données : L = {L}, C = {C}.', 'Notion : circuit LC, résonance.', 'Formule de Thomson.', 'f0 = 1 / (2π √(LC))', 'f0 = 1 / (2π √({L} × {C}))', 'Ordre de grandeur : quelques dizaines de kHz.', 'f0 = {f0}.'],
  [('1/sqrt(L*C)', '1/√(LC) est la pulsation ω0 ; divisez par 2π.')]))
X.append(M('N19-inductance', 'N19', 2, 'Inductance d’une boucle à partir de sa résonance',
  'Un détecteur de véhicule mesure une résonance à f0 = {f0} avec C = {C}.', {'f0': D(20e3, 120e3, 5e3, 'Hz'), 'C': D(10e-9, 100e-9, 10e-9, 'F')},
  {'L': '1/(4*pi^2*f0^2*C)'}, 'Calculer l’inductance L de la boucle.', 'L', 'H',
  ['Données : f0 = {f0}, C = {C}.', 'Notion : résonance LC.', 'Isoler L dans f0 = 1/(2π√(LC)).', 'L = 1 / (4π² f0² C)', 'L = 1 / (4π² × ({f0})² × {C})', 'Ordre de grandeur : 50 à 500 µH.', 'L = {L}.'],
  [('1/(2*pi*f0*C)', 'Élevez au carré : L = 1/(4π²f0²C).')]))
# N20
X.append(M('N20-non-inverseur', 'N20', 1, 'Amplification d’un signal de capteur',
  'Le signal d’une cellule de charge de pesage industriel est amplifié par un montage non inverseur : R1 = {R1}, R2 = {R2}, Ve = {Ve}.',
  {'R1': D(2e3, 10e3, 1e3, 'Ω'), 'R2': D(10e3, 47e3, 1e3, 'Ω'), 'Ve': D(10e-3, 200e-3, 10e-3, 'V')}, {'Vs': '(1+R2/R1)*Ve'},
  'Calculer la tension de sortie Vs (AOP idéal, non saturé).', 'Vs', 'V',
  ['Données : R1 = {R1}, R2 = {R2}, Ve = {Ve}.', 'Notion : amplificateur opérationnel en régime linéaire.', 'Montage non inverseur : A = 1 + R2/R1.', 'Vs = (1 + R2/R1) · Ve',
   'Vs = (1 + {R2:brut}/{R1:brut}) × {Ve}', 'Vérifier que Vs reste sous la tension d’alimentation.', 'Vs = {Vs}.'], [('R2/R1*Ve', 'R2/R1 est le gain de l’inverseur ; le non-inverseur vaut 1 + R2/R1.')]))
X.append(M('N20-inverseur', 'N20', 2, 'Montage inverseur de conditionnement',
  'Un montage inverseur adapte le signal d’un capteur de courant : R1 = {R1}, R2 = {R2}, Ve = {Ve}.', {'R1': D(1e3, 10e3, 1e3, 'Ω'), 'R2': D(2e3, 47e3, 1e3, 'Ω'), 'Ve': D(0.1, 1, 0.1, 'V')},
  {'Vs': '-R2/R1*Ve'}, 'Calculer Vs (AOP idéal, non saturé).', 'Vs', 'V',
  ['Données : R1 = {R1}, R2 = {R2}, Ve = {Ve}.', 'Notion : AOP, montage inverseur.', 'Vs = −(R2/R1)·Ve.', 'Vs = −R2/R1 · Ve', 'Vs = −{R2:brut}/{R1:brut} × {Ve}', 'Le signe est négatif.', 'Vs = {Vs}.'],
  [('R2/R1*Ve', 'Le montage inverseur change le signe.')]))
# N21
X.append(M('N21-hacheur', 'N21', 1, 'Tension moyenne d’un hacheur de moteur',
  'Un hacheur série alimente le moteur d’un convoyeur sous E = {E} avec un rapport cyclique α = {a:brut}.', {'E': {'choix': [24, 48], 'unite': 'V'}, 'a': D(0.2, 0.9, 0.05)},
  {'U': 'a*E'}, 'Calculer la tension moyenne Umoy aux bornes du moteur.', 'U', 'V',
  ['Données : E = {E}, α = {a:brut}.', 'Notion : électronique de puissance, hacheur série.', 'Umoy = α·E.', 'Umoy = α · E', 'Umoy = {a:brut} × {E}', '0 ≤ Umoy ≤ E.', 'Umoy = {U}.'], [('E/a', 'Multipliez par α.')]))
X.append(M('N21-courant', 'N21', 2, 'Courant absorbé par un moteur de ventilation',
  'Un moteur de centrale de traitement d’air fournit Pu = {Pu} sous U = {U} avec un rendement η = {eta:brut}.', {'Pu': D(100, 1500, 50, 'W'), 'U': {'choix': [24, 48, 230], 'unite': 'V'}, 'eta': {'choix': [0.7, 0.8, 0.85, 0.9]}},
  {'I': 'Pu/(eta*U)'}, 'Calculer le courant absorbé I (moteur à courant continu).', 'I', 'A',
  ['Données : Pu = {Pu}, U = {U}, η = {eta:brut}.', 'Notion : puissance, rendement d’un actionneur.', 'Pa = Pu/η, puis I = Pa/U.', 'I = Pu / (η · U)', 'I = {Pu:brut} / ({eta:brut} × {U:brut})', 'I augmente quand η diminue.', 'I = {I}.'],
  [('Pu/U', 'Tenez compte du rendement : le moteur absorbe plus qu’il ne fournit.')]))
# N22
X.append(M('N22-erreur', 'N22', 1, 'Erreur statique d’une régulation proportionnelle',
  'La régulation de température d’une étuve est un système du premier ordre corrigé par un correcteur proportionnel ; le gain de boucle vaut K = {K}. La consigne est un échelon de {E}.',
  {'K': D(2, 50, 1), 'E': D(20, 100, 5, '°C')}, {'eps': 'E/(1+K)'}, 'Calculer l’erreur statique ε.', 'eps', '°C',
  ['Données : K = {K:brut}, consigne {E}.', 'Notion : asservissement, précision.', 'Pour un système sans intégrateur en boucle fermée à retour unitaire : ε = E/(1 + K).', 'ε = E / (1 + K)',
   'ε = {E:brut} / (1 + {K:brut})', 'ε diminue quand K augmente ; un intégrateur l’annule.', 'ε = {eps}.'], [('E/K', 'La formule est E/(1 + K).')], unites={'eps': '°C'}))
X.append(M('N22-tr5', 'N22', 2, 'Temps de réponse d’un système du premier ordre',
  'La vitesse d’un tapis de tri répond comme un premier ordre de constante de temps τ = {tau}.', {'tau': D(0.1, 5, 0.1, 's')}, {'tr': '3*tau'},
  'Calculer le temps de réponse à 5 %.', 'tr', 's',
  ['Donnée : τ = {tau}.', 'Notion : performances d’un asservissement (rapidité).', 'Premier ordre : tr5% ≈ 3τ.', 'tr = 3 · τ', 'tr = 3 × {tau}', 'À 3τ, la sortie atteint 95 %.', 'tr = {tr}.'],
  [('tau', 'τ correspond à 63 %, pas à 95 %.'), ('5*tau', '5τ correspond à 99 %.')], tol=0.03))
# N23
X.append(M('N23-incertitude', 'N23', 2, 'Incertitude sur une résistance mesurée',
  'Pour contrôler un câble de terre, on mesure U = {U} (incertitude {uU}) et I = {I} (incertitude {uI}), puis R = U/I.',
  {'U': D(1, 10, 0.5, 'V'), 'uU': {'choix': [0.01, 0.02, 0.05], 'unite': 'V'}, 'I': D(0.5, 5, 0.5, 'A'), 'uI': {'choix': [0.01, 0.02], 'unite': 'A'}},
  {'R': 'U/I', 'uR': 'U/I*sqrt((uU/U)^2+(uI/I)^2)'}, 'Calculer l’incertitude-type u(R).', 'uR', 'Ω',
  ['Données : U = {U} ± {uU}, I = {I} ± {uI}.', 'Notion : incertitudes, propagation pour un quotient.', 'Pour R = U/I, les incertitudes relatives s’ajoutent quadratiquement.',
   'u(R) = R · √((u(U)/U)² + (u(I)/I)²)', 'R = {R} ; u(R) = {R} × √(({uU:brut}/{U:brut})² + ({uI:brut}/{I:brut})²)', 'u(R) est petite devant R.', 'u(R) = {uR}.'],
  [('U/I*(uU/U+uI/I)', 'Somme linéaire : majorant ; l’incertitude-type utilise la somme quadratique.')], unites={'R': 'Ω'}, tol=0.03))
X.append(M('N23-resolution', 'N23', 1, 'Incertitude due à la résolution d’un afficheur',
  'Un multimètre de maintenance affiche une tension avec une résolution de {q}.', {'q': {'choix': [0.001, 0.01, 0.1], 'unite': 'V'}}, {'u': 'q/sqrt(12)'},
  'Calculer l’incertitude-type u due à la seule résolution (loi uniforme).', 'u', 'V',
  ['Donnée : résolution q = {q}.', 'Notion : incertitude de type B.', 'Loi uniforme de largeur q : u = q/√12.', 'u = q / √12', 'u = {q} / 3,46', 'u ≈ 0,29 q.', 'u = {u}.'],
  [('q/2', 'q/2 est la demi-étendue ; l’incertitude-type vaut q/√12.')]))
# N24
X.append(M('N24-uart', 'N24', 1, 'Durée d’un caractère sur une liaison série',
  'Un automate dialogue en Modbus RTU à {R} : 1 bit de start, 8 bits de données, {p:brut} bit de parité et 1 bit de stop.', {'R': {'choix': [9600, 19200, 38400, 115200], 'unite': 'Bd'}, 'p': {'choix': [0, 1]}},
  {'t': '(10+p)/R'}, 'Calculer la durée t de transmission d’un caractère.', 't', 's',
  ['Données : R = {R}, trame de {p:brut} + 10 bits.', 'Notion : liaison série asynchrone, trame.', 'Compter tous les bits de la trame, puis Tb = 1/R.', 't = n / R', 't = ({p:brut} + 10) / {R:brut}', 'Ordre de grandeur : de 0,1 ms à 1 ms.', 't = {t}.'],
  [('8/R', 'Comptez aussi les bits de start, de parité et de stop.')]))
X.append(M('N24-silence', 'N24', 2, 'Silence entre trames Modbus RTU',
  'En Modbus RTU à {R} (11 bits par caractère), deux trames doivent être séparées d’au moins 3,5 caractères.', {'R': {'choix': [9600, 19200], 'unite': 'Bd'}},
  {'t': '3.5*11/R'}, 'Calculer la durée minimale du silence.', 't', 's',
  ['Donnée : R = {R}, 11 bits par caractère.', 'Notion : trame et protocole Modbus RTU.', 'Durée d’un caractère × 3,5.', 't = 3,5 × 11 / R', 't = 3,5 × 11 / {R:brut}', 'Quelques ms à 9600 Bd.', 't = {t}.'],
  [('3.5/R', 'Multipliez par le nombre de bits par caractère.')]))
X.append(M('N24-messages', 'N24', 3, 'Nombre de requêtes par seconde sur un bus',
  'Un superviseur interroge des esclaves Modbus RTU à {R}. Chaque échange comprend une requête de {n1:brut} octets, une réponse de {n2:brut} octets, deux silences de 3,5 caractères et 5 ms de traitement de l’esclave (11 bits par caractère).',
  {'R': {'choix': [9600, 19200, 38400], 'unite': 'Bd'}, 'n1': {'choix': [8]}, 'n2': D(7, 45, 2)},
  {'te': '(n1+n2+7)*11/R+0.005', 'N': '1/((n1+n2+7)*11/R+0.005)'}, 'Calculer le nombre maximal N d’échanges par seconde (valeur non arrondie).', 'N', 'sans',
  ['Données : R = {R}, {n1:brut} + {n2:brut} octets, 2 × 3,5 caractères de silence, 5 ms de traitement.', 'Notion : débit d’un bus de terrain, trames.',
   'Durée d’un échange = (octets + silences en caractères) × 11 / R + 5 ms, puis N = 1 / durée.', 'N = 1 / [(n1 + n2 + 7) × 11 / R + 0,005]',
   'Durée d’un échange = {te}', 'N est de l’ordre de quelques dizaines par seconde.', 'N = {N}.'], [('R/((n1+n2)*11)', 'Ajoutez les silences et le temps de traitement de l’esclave.')], unites={'te': 's'}, tol=0.02))
# N25
X.append(M('N25-photon', 'N25', 1, 'Énergie d’un photon de LED',
  'Une LED d’éclairage d’entrepôt émet à λ = {lam}.', {'lam': D(450e-9, 650e-9, 10e-9, 'm')}, {'E': 'h*c/lam/q'}, 'Calculer l’énergie d’un photon, en eV.', 'E', 'eV',
  ['Donnée : λ = {lam} ; h = 6,63×10⁻³⁴ J·s ; 1 eV = 1,6×10⁻¹⁹ J.', 'Notion : énergie d’un photon.', 'E = hc/λ en J, puis conversion en eV.', 'E = h · c / λ', 'E = 6,63×10⁻³⁴ × 3×10⁸ / {lam}',
   'Ordre de grandeur : 2 à 3 eV dans le visible.', 'E = {E}.'], [('h*c/lam', 'Résultat en joules : convertissez en eV.')], unites={'E': 'eV'}, tol=0.02))
X.append(M('N25-eclairement', 'N25', 2, 'Éclairement d’un poste de contrôle qualité',
  'Une source quasi ponctuelle d’intensité I = {I} cd éclaire un poste de contrôle visuel situé à d = {d} m sous la source (incidence normale).', {'I': D(100, 2000, 50), 'd': D(0.5, 3, 0.25)},
  {'E': 'I/d^2'}, 'Calculer l’éclairement E du poste.', 'E', 'lx',
  ['Données : I = {I:brut} cd, d = {d:brut} m.', 'Notion : photométrie, loi en 1/d².', 'E = I / d² en incidence normale.', 'E = I / d²', 'E = {I:brut} / {d:brut}²', 'Un poste de contrôle visuel demande plusieurs centaines de lux.', 'E = {E}.'],
  [('I/d', 'L’éclairement décroît en 1/d².')], unites={'E': 'lx'}, tol=0.01))
X.append(M('N25-wien', 'N25', 2, 'Longueur d’onde d’émission d’un four (loi de Wien)',
  'Une caméra thermique surveille un four industriel à θ = {T} °C.', {'T': D(200, 1200, 50)}, {'lmax': '2.898e-3/(T+273.15)'},
  'Calculer la longueur d’onde λmax du maximum d’émission.', 'lmax', 'm',
  ['Donnée : θ = {T:brut} °C.', 'Notion : rayonnement thermique, loi de Wien.', 'λmax · T = 2,898×10⁻³ m·K, avec T en kelvins.', 'λmax = 2,898×10⁻³ / T',
   'T = {T:brut} + 273 K ; λmax = 2,898×10⁻³ / T', 'Infrarouge : quelques µm.', 'λmax = {lmax}.'], [('2.898e-3/T', 'La température doit être exprimée en kelvins.')]))
# N26
X.append(M('N26-ultrason', 'N26', 1, 'Mesure de distance par ultrasons',
  'Un capteur à ultrasons mesure le niveau dans un silo : l’écho revient après Δt = {dt}. Le son se propage à 340 m/s.', {'dt': D(1e-3, 30e-3, 0.5e-3, 's')}, {'d': '340*dt/2'},
  'Calculer la distance d entre le capteur et la surface.', 'd', 'm',
  ['Donnée : Δt = {dt}, v = 340 m/s.', 'Notion : ondes acoustiques, temps de vol.', 'Aller-retour : d = v·Δt/2.', 'd = v · Δt / 2', 'd = 340 × {dt} / 2', 'Quelques cm à quelques m.', 'd = {d}.'],
  [('340*dt', 'L’écho fait l’aller et le retour : divisez par 2.'), ('c*dt/2', 'C’est une onde sonore, pas électromagnétique.')]))
X.append(M('N26-chaleur', 'N26', 2, 'Énergie de chauffage d’un réservoir',
  'Un ballon d’eau d’une salle de pause d’usine contient {m} kg d’eau chauffée de {T1} °C à {T2} °C (c = 4185 J·kg⁻¹·K⁻¹).', {'m': D(50, 300, 10), 'T1': D(10, 20, 1), 'T2': D(50, 65, 1)},
  {'Q': 'm*4185*(T2-T1)'}, 'Calculer l’énergie thermique Q nécessaire.', 'Q', 'J',
  ['Données : m = {m:brut} kg, θ de {T1:brut} à {T2:brut} °C.', 'Notion : énergie thermique, capacité thermique massique.', 'Q = m·c·Δθ.', 'Q = m · c · (θ2 − θ1)', 'Q = {m:brut} × 4185 × ({T2:brut} − {T1:brut})',
   'En kWh : diviser par 3,6×10⁶.', 'Q = {Q}.'], [('m*4185*T2', 'Utilisez l’écart de température.')]))
import json, sys
json.dump({'schema': 1, 'statut': 'Exercices CP5LabStudio (non issus des annales), contextualisés en environnement professionnel ; valeurs tirées par graine reproductible.',
           'etapes': ['Identifier les données et la grandeur cherchée', 'Repérer la notion et la loi utiles', 'Choisir la méthode', 'Écrire la relation littérale',
                      'Remplacer par les valeurs (avec les unités SI)', 'Calculer et vérifier l’unité et l’ordre de grandeur', 'Solution rédigée'],
           'modeles': X}, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(X), 'modèles ;', len({x['notion'] for x in X}), 'notions')
