'use strict';
// Moteur pédagogique déterministe de l'espace E4 (sans LLM) : expressions, unités, validation, exercices paramétrés.
// Aucune évaluation de code : les expressions sont lues par un analyseur dédié (nombres, variables, + − × ÷ ^, fonctions usuelles).
// Utilisable dans le navigateur (window.Moteur) et sous Node (require) pour les tests.
(function (racine) {
  // ---------- Expressions ----------
  const FONCTIONS = {
    sqrt: Math.sqrt, racine: Math.sqrt, ln: Math.log, log: Math.log10, log10: Math.log10, log2: Math.log2, exp: Math.exp,
    sin: Math.sin, cos: Math.cos, tan: Math.tan, asin: Math.asin, acos: Math.acos, atan: Math.atan, abs: Math.abs,
    arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, sind: x => Math.sin(x * Math.PI / 180), cosd: x => Math.cos(x * Math.PI / 180),
    tand: x => Math.tan(x * Math.PI / 180), floor: Math.floor, ceil: Math.ceil, round: Math.round,
  };
  const CONSTANTES = { pi: Math.PI, π: Math.PI, e: Math.E, c: 299792458, h: 6.62607015e-34, k: 1.380649e-23, q: 1.602176634e-19 };

  function lexemes(src) {
    const s = String(src).replace(/[×·∙]/g, '*').replace(/[÷]/g, '/').replace(/[−–]/g, '-').replace(/²/g, '^2').replace(/³/g, '^3').replace(/√/g, 'sqrt');
    const out = []; let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }
      const m = /^(\d+(?:[.,]\d*)?|[.,]\d+)(?:[eE][+-]?\d+)?/.exec(s.slice(i));
      if (m) { out.push({ t: 'n', v: parseFloat(m[0].replace(',', '.')) }); i += m[0].length; continue; }
      const id = /^[A-Za-zÀ-ÿπΩωφθλτΔµμ_][A-Za-z0-9À-ÿπΩωφθλτΔµμ_]*/.exec(s.slice(i));
      if (id) { out.push({ t: 'id', v: id[0] }); i += id[0].length; continue; }
      if ('+-*/^()'.includes(ch)) { out.push({ t: ch }); i++; continue; }
      if (ch === ';') { out.push({ t: ',' }); i++; continue; }
      throw new Error(`caractère inattendu « ${ch} »`);
    }
    return out;
  }

  // Grammaire : somme := produit (('+'|'-') produit)* ; produit := unaire (('*'|'/'|implicite) unaire)* ;
  // unaire := '-' unaire | puissance ; puissance := atome ('^' unaire)? ; atome := nombre | id | id '(' somme ')' | '(' somme ')'.
  function analyser(src) {
    const L = lexemes(src); let p = 0;
    const voir = () => L[p] || { t: 'fin' }, prendre = t => { if (voir().t !== t) throw new Error(t === ')' ? 'parenthèse fermante manquante' : `« ${t} » attendu`); return L[p++]; };
    function somme() {
      let a = produit();
      while (voir().t === '+' || voir().t === '-') { const o = L[p++].t; a = { o, a, b: produit() }; }
      return a;
    }
    function produit() {
      let a = unaire();
      for (;;) {
        const t = voir().t;
        if (t === '*' || t === '/') { p++; a = { o: t, a, b: unaire() }; }
        else if (t === 'n' || t === 'id' || t === '(') a = { o: '*', a, b: unaire() };   // multiplication implicite : 2pi, 2(R+r), R C
        else return a;
      }
    }
    function unaire() { if (voir().t === '-') { p++; return { o: 'neg', a: unaire() }; } if (voir().t === '+') { p++; return unaire(); } return puissance(); }
    function puissance() { const a = atome(); if (voir().t === '^') { p++; return { o: '^', a, b: unaire() }; } return a; }
    function atome() {
      const x = voir();
      if (x.t === 'n') { p++; return { o: 'n', v: x.v }; }
      if (x.t === '(') { p++; const e = somme(); prendre(')'); return e; }
      if (x.t === 'id') {
        p++;
        if (voir().t === '(' && Object.hasOwn(FONCTIONS, x.v.toLowerCase())) { p++; const e = somme(); prendre(')'); return { o: 'f', f: x.v.toLowerCase(), a: e }; }
        return { o: 'v', v: x.v };
      }
      throw new Error(x.t === 'fin' ? 'expression incomplète' : `« ${x.t} » inattendu`);
    }
    if (!L.length) throw new Error('expression vide');
    const arbre = somme();
    if (p < L.length) throw new Error(`« ${L[p].v ?? L[p].t} » inattendu`);
    return arbre;
  }

  function evaluer(arbre, vars = {}) {
    const E = n => {
      switch (n.o) {
        case 'n': return n.v;
        case 'v': if (Object.hasOwn(vars, n.v)) return vars[n.v]; if (Object.hasOwn(CONSTANTES, n.v)) return CONSTANTES[n.v]; throw new Error(`grandeur inconnue « ${n.v} »`);
        case 'neg': return -E(n.a);
        case 'f': return FONCTIONS[n.f](E(n.a));
        case '+': return E(n.a) + E(n.b);
        case '-': return E(n.a) - E(n.b);
        case '*': return E(n.a) * E(n.b);
        case '/': return E(n.a) / E(n.b);
        case '^': return Math.pow(E(n.a), E(n.b));
      }
      throw new Error('nœud inconnu');
    };
    return E(typeof arbre === 'string' ? analyser(arbre) : arbre);
  }
  const variables = (arbre, acc = new Set()) => {
    if (!arbre) return acc;
    if (arbre.o === 'v' && !Object.hasOwn(CONSTANTES, arbre.v)) acc.add(arbre.v);
    variables(arbre.a, acc); variables(arbre.b, acc); return acc;
  };

  // Générateur pseudo-aléatoire reproductible (mulberry32) : même graine, même exercice.
  function alea(graine) {
    let a = (typeof graine === 'number' ? graine : [...String(graine)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 2654435761) >>> 0, 1779033703)) >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // Équivalence de deux expressions littérales : comparaison en plusieurs points tirés au hasard (graine fixe).
  // Méthode déterministe ; les tests la confrontent à SymPy (simplify(a − b) == 0) sur un jeu de couples.
  function equivalentes(a, b, domaine = {}) {
    let A, B;
    try { A = analyser(a); B = analyser(b); } catch (e) { return { ok: false, erreur: e.message }; }
    const vs = new Set([...variables(A), ...variables(B)]);
    const r = alea('equivalence:' + [...vs].sort().join(','));
    let essais = 0;
    for (let k = 0; k < 12; k++) {
      const vals = {};
      for (const v of vs) { const [lo, hi] = domaine[v] || [0.5, 3]; vals[v] = lo + (hi - lo) * r(); }
      let x, y;
      try { x = evaluer(A, vals); y = evaluer(B, vals); } catch (e) { return { ok: false, erreur: e.message }; }
      if (!isFinite(x) || !isFinite(y)) continue;
      essais++;
      if (Math.abs(x - y) > 1e-9 * Math.max(1, Math.abs(x), Math.abs(y))) return { ok: false };
    }
    return { ok: essais >= 6 };
  }

  // ---------- Unités ----------
  const PREFIXES = { T: 1e12, G: 1e9, M: 1e6, k: 1e3, h: 1e2, da: 1e1, d: 1e-1, c: 1e-2, m: 1e-3, µ: 1e-6, μ: 1e-6, u: 1e-6, n: 1e-9, p: 1e-12, f: 1e-15 };
  // unité → [grandeur de base, facteur, décalage] ; les unités logarithmiques (dB, dBm) ne se convertissent pas.
  const UNITES = {
    'Hz': ['Hz', 1], 's': ['s', 1], 'min': ['s', 60, 0, false], 'h': ['s', 3600, 0, false], 'V': ['V', 1], 'A': ['A', 1], 'W': ['W', 1], 'Ω': ['Ω', 1], 'ohm': ['Ω', 1], 'ohms': ['Ω', 1],
    'F': ['F', 1], 'H': ['H', 1], 'm': ['m', 1], 'J': ['J', 1], 'Wh': ['J', 3600], 'C': ['C', 1], 'T': ['T', 1], 'S': ['S', 1],
    'bit/s': ['bit/s', 1], 'bps': ['bit/s', 1], 'b/s': ['bit/s', 1], 'o/s': ['bit/s', 8], 'B/s': ['bit/s', 8], 'Bd': ['Bd', 1], 'baud': ['Bd', 1], 'bauds': ['Bd', 1],
    'bit': ['bit', 1], 'bits': ['bit', 1], 'o': ['bit', 8], 'octet': ['bit', 8], 'octets': ['bit', 8],
    'dB': ['dB', 1, 0, false], 'dBm': ['dBm', 1, 0, false], 'dBi': ['dBi', 1, 0, false], 'dBW': ['dBW', 1, 0, false], 'dBµV': ['dBµV', 1, 0, false],
    '%': ['%', 1, 0, false], '°': ['°', 1, 0, false], 'rad': ['°', 180 / Math.PI, 0, false], '°C': ['K', 1, 273.15, false], 'K': ['K', 1, 0, false],
    'm/s': ['m/s', 1], 'km/h': ['m/s', 1 / 3.6, 0, false], 'lx': ['lx', 1], 'lm': ['lm', 1], 'cd': ['cd', 1], 'eV': ['J', 1.602176634e-19],
    'Pa': ['Pa', 1], 'bar': ['Pa', 1e5, 0, false], 'N': ['N', 1], 'L': ['m3', 1e-3], 'm3': ['m3', 1], 'm³': ['m3', 1], 'L/min': ['m3/s', 1e-3 / 60, 0, false], 'm3/h': ['m3/s', 1 / 3600, 0, false],
    'mg/L': ['kg/m3', 1e-3, 0, false], 'sans': ['', 1, 0, false], '': ['', 1, 0, false],
  };
  function unite(txt) {
    const u = String(txt || '').trim().replace(/\s+/g, '').replace('Ohm', 'Ω').replace('·', '').replace('μ', 'µ');
    if (Object.hasOwn(UNITES, u)) return { base: UNITES[u][0], f: UNITES[u][1], d: UNITES[u][2] || 0, nom: u };
    for (const [pre, k] of Object.entries(PREFIXES)) {
      if (u.startsWith(pre) && u.length > pre.length) {
        const r = u.slice(pre.length), def = Object.hasOwn(UNITES, r) ? UNITES[r] : null;
        if (def && def[3] !== false) return { base: def[0], f: def[1] * k, d: 0, nom: u };
      }
    }
    return null;
  }
  // « 12,5 kHz », « 1,2e3 Hz », « 3×10^-3 s », « 4.7 µF » → { valeur, unite } ; le nombre peut être une expression (2*pi*50).
  function lireReponse(txt) {
    const s = String(txt || '').trim().replace(/(\d)[\s\u00a0\u202f](?=\d{3}(?!\d))/g, '$1').replace(/×\s*10\s*\^?\s*([+-−]?\d+)/g, 'e$1').replace(/\s*[x×]\s*10\^([+-]?\d+)/g, 'e$1').replace('−', '-');
    if (!s) return { erreur: 'réponse vide' };
    const m = /^(.*?[\d)πa-z])\s*([A-Za-zΩµμ°%][A-Za-zΩµμ°%/0-9³]*)?$/.exec(s);
    let nombre = s, u = '';
    if (m && m[2] && unite(m[2])) { nombre = m[1]; u = m[2]; }
    else { const m2 = /^(.*?)\s+([^\s\d][^\s]*)$/.exec(s); if (m2 && unite(m2[2])) { nombre = m2[1]; u = m2[2]; } }
    try { return { valeur: evaluer(nombre), unite: u }; } catch (e) { return { erreur: e.message }; }
  }

  // Valide une réponse numérique : tolérance relative, conversion d'unité, erreurs classiques reconnues.
  function valider(saisie, attendu) {
    const r = lireReponse(saisie);
    if (r.erreur) return { etat: 'illisible', message: `Réponse illisible : ${r.erreur}.` };
    const ua = unite(attendu.unite || ''), tol = attendu.tolerance ?? 0.02;
    let v = r.valeur, uniteOk = true, msgUnite = '';
    if (attendu.unite && attendu.unite !== 'sans') {
      if (!r.unite) { uniteOk = false; msgUnite = `Unité manquante : la réponse attendue s’exprime en ${attendu.unite}.`; }
      else {
        const us = unite(r.unite);
        if (!us || !ua || us.base !== ua.base) return { etat: 'faux', message: `Unité incohérente : « ${r.unite} » ne mesure pas la même grandeur que ${attendu.unite}.` };
        v = ((v * us.f + us.d) - ua.d) / ua.f;
      }
    }
    const proche = (x, y) => Math.abs(x - y) <= tol * Math.max(Math.abs(y), 1e-300);
    if (proche(v, attendu.valeur)) {
      const cs = chiffres(String(saisie));
      const note = cs > 5 ? ' Limitez le résultat à 3 chiffres significatifs.' : '';
      return uniteOk ? { etat: 'juste', message: 'Résultat correct.' + note } : { etat: 'partiel', message: 'Valeur correcte. ' + msgUnite };
    }
    for (const p of [1e3, 1e-3, 1e6, 1e-6]) if (proche(v, attendu.valeur * p)) return { etat: 'faux', message: `Erreur d’un facteur ${p >= 1 ? p : '1/' + 1 / p} : vérifiez les préfixes et les conversions d’unités.` };
    for (const e of attendu.erreurs || []) if (isFinite(e.valeur) && proche(v, e.valeur)) return { etat: 'faux', message: e.message };
    return { etat: 'faux', message: 'Résultat inexact. Utilisez l’aide pas à pas.' + (uniteOk ? '' : ' ' + msgUnite) };
  }
  function chiffres(s) { const m = /[\d.,]+/.exec(s.replace(/\s/g, '')); return m ? m[0].replace(/[.,]/, '').replace(/^0+/, '').length : 0; }

  // Mise en forme française : 3 chiffres significatifs, préfixe SI le plus proche.
  function formater(x, u = '', cs = 3) {
    if (!isFinite(x)) return '–';
    if (u === 'sans') u = '';
    const log = u && unite(u) && UNITES[u] && UNITES[u][3] !== false && x !== 0 ? Math.floor(Math.log10(Math.abs(x)) / 3) * 3 : 0;
    const pre = { 12: 'T', 9: 'G', 6: 'M', 3: 'k', 0: '', '-3': 'm', '-6': 'µ', '-9': 'n', '-12': 'p' }[Math.max(-12, Math.min(12, log))];
    const k = pre === undefined ? 0 : Math.max(-12, Math.min(12, log));
    const y = x / Math.pow(10, k);
    const t = Number(y.toPrecision(cs)).toLocaleString('fr-FR', { maximumFractionDigits: 10 });
    return u ? `${t} ${pre || ''}${u}` : t;
  }

  // ---------- Exercices paramétrés ----------
  // Un modèle déclare ses données (plages, pas, unités), ses grandeurs calculées (expressions), sa question,
  // la réponse attendue, les erreurs classiques et les 7 étapes d'aide ; {x} insère une valeur mise en forme.
  function instancier(modele, graine) {
    const r = alea(modele.id + ':' + graine), vals = {};
    for (const [k, d] of Object.entries(modele.donnees || {})) {
      if (Array.isArray(d.choix)) vals[k] = d.choix[Math.floor(r() * d.choix.length)];
      else { const n = Math.round((d.max - d.min) / d.pas); vals[k] = +(d.min + d.pas * Math.floor(r() * (n + 1))).toPrecision(12); }
    }
    for (const [k, e] of Object.entries(modele.calculs || {})) vals[k] = evaluer(e, vals);
    const unites = Object.fromEntries(Object.entries({ ...(modele.donnees || {}), ...(modele.unites || {}) }).map(([k, d]) => [k, typeof d === 'string' ? d : d.unite || '']));
    if (!unites[modele.reponse.grandeur] && modele.reponse.unite !== 'sans') unites[modele.reponse.grandeur] = modele.reponse.unite;
    const texte = t => String(t).replace(/\{(\w+)(?::(\w+))?\}/g, (_, k, f) => {
      if (!Object.hasOwn(vals, k)) return `{${k}}`;
      if (f === 'brut') return String(vals[k]);
      return formater(vals[k], unites[k] || '');
    });
    const rep = modele.reponse;
    const attendu = { valeur: vals[rep.grandeur], unite: rep.unite, tolerance: rep.tolerance ?? 0.02,
      erreurs: (modele.erreurs || []).map(e => ({ valeur: evaluer(e.expression, vals), message: texte(e.message) })) };
    return { id: modele.id, graine, notion: modele.notion, niveau: modele.niveau, titre: modele.titre, contexte: texte(modele.contexte),
      question: texte(modele.question), attendu, solution: formater(attendu.valeur, rep.unite, rep.cs || 3), etapes: (modele.etapes || []).map(texte), valeurs: vals };
  }

  const API = { analyser, evaluer, variables, equivalentes, unite, lireReponse, valider, formater, instancier, alea, ETAPES: [
    'Identifier les données et la grandeur cherchée', 'Repérer la notion et la loi utiles', 'Choisir la méthode', 'Écrire la relation littérale',
    'Remplacer par les valeurs (avec les unités SI)', 'Calculer et vérifier l’unité et l’ordre de grandeur', 'Solution rédigée'] };
  if (typeof module === 'object' && module.exports) module.exports = API; else racine.Moteur = API;
})(typeof window !== 'undefined' ? window : globalThis);
