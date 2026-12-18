'use strict';
// Espace E4 : tableau de bord, matrice, questions et annales. Aucune donnée n'est envoyée ni conservée :
// la page lit /api/donnees.json (lecture seule) et construit l'affichage avec textContent (jamais innerHTML).
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const main = $('#contenu'), tip = $('#infobulle');
  let D = null;
  const etat = { corpus: 2 };   // option informatique et réseaux par défaut (option A prioritaire)

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === null || v === undefined || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else if (k === 'style') for (const [p, x] of Object.entries(v)) e.style.setProperty(p, x);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat(Infinity)) if (c !== null && c !== undefined && c !== false) e.append(c instanceof Node ? c : String(c));
    return e;
  }
  const remplace = (...k) => main.replaceChildren(...k.flat().filter(x => x !== null && x !== undefined && x !== false));
  const fr = (x, d = 1) => (x === null || x === undefined) ? '–' : Number(x).toLocaleString('fr-FR', { maximumFractionDigits: d, minimumFractionDigits: 0 });
  const lib = id => (D.notions.find(n => n.id === id) || {}).libelle || id || 'non classée';
  const enc = s => s.split('/').map(encodeURIComponent).join('/');
  const dec = s => decodeURIComponent(s || '');

  // Infobulle : suit la souris ou le focus clavier ; contenu en texte seulement.
  function bulle(el, lignes) {
    const show = ev => {
      tip.replaceChildren(...lignes().map((l, i) => h('div', i ? {} : { style: { 'font-weight': '600' } }, l)));
      tip.hidden = false;
      const r = ev.type === 'focus' ? el.getBoundingClientRect() : { left: ev.clientX, bottom: ev.clientY };
      const x = Math.min(r.left + 12, innerWidth - tip.offsetWidth - 8), y = Math.min(r.bottom + 12, innerHeight - tip.offsetHeight - 8);
      tip.style.left = x + 'px'; tip.style.top = y + 'px';
    };
    el.addEventListener('mousemove', show); el.addEventListener('focus', show);
    el.addEventListener('mouseleave', () => { tip.hidden = true; }); el.addEventListener('blur', () => { tip.hidden = true; });
  }

  function corpusChoix(onChange) {
    return h('div', { class: 'seg', role: 'group', 'aria-label': 'Corpus' },
      D.corpus.map((c, i) => h('button', { type: 'button', 'aria-pressed': String(i === etat.corpus), onclick: () => { etat.corpus = i; onChange(); } }, c.corpus)));
  }

  function statutPanel() {
    return h('p', { class: 'note' }, D.statut, ' ', D.avertissement);
  }

  // ---------- Tableau de bord ----------
  function vueTableau() {
    const c = D.corpus[etat.corpus];
    const a = c.accord_lectures || {};
    const rows = c.notions.filter(r => r.questions_notion_principale > 0);
    const max = 100;
    let tableau = false;
    const zone = h('div');
    const dessiner = () => {
      if (tableau) {
        zone.replaceChildren(h('table', {}, h('thead', {}, h('tr', {}, ['Notion', 'Sujets (notion principale)', '% sujets', '% avec secondaires', 'Questions', '% questions'].map(t => h('th', {}, t)))),
          h('tbody', {}, rows.map(r => h('tr', {}, h('td', {}, `${r.notion} ${r.libelle}`), h('td', { class: 'n' }, `${r.sujets_notion_principale}/${c.sujets_depouilles}`),
            h('td', { class: 'n' }, fr(r.pct_sujets_notion_principale) + ' %'), h('td', { class: 'n' }, fr(r.pct_sujets_notion_presente) + ' %'),
            h('td', { class: 'n' }, `${r.questions_notion_principale}/${c.questions}`), h('td', { class: 'n' }, fr(r.pct_questions) + ' %'))))));
      } else {
        zone.replaceChildren(h('div', { class: 'barres', role: 'list' }, rows.map(r => {
          const lien = () => { location.hash = `#questions/*/${r.notion}`; };
          const ligne = h('div', { class: 'ligne', role: 'listitem', tabindex: '0', onclick: lien, onkeydown: e => { if (e.key === 'Enter') lien(); } },
            h('div', { class: 'nom' }, `${r.notion} ${r.libelle}`),
            h('div', { class: 'piste' }, h('div', { class: 'barre', style: { width: (100 * r.pct_sujets_notion_principale / max) + '%' } })),
            h('div', { class: 'chiffre' }, `${r.sujets_notion_principale}/${c.sujets_depouilles} sujets`));
          bulle(ligne, () => [`${r.notion} ${r.libelle}`, `Notion principale dans ${r.sujets_notion_principale} sujets sur ${c.sujets_depouilles} (${fr(r.pct_sujets_notion_principale)} %)`,
            `Présente, avec les notions secondaires : ${fr(r.pct_sujets_notion_presente)} % des sujets`, `${r.questions_notion_principale} questions sur ${c.questions} (${fr(r.pct_questions)} %)`, 'Cliquer pour voir les questions']);
          return ligne;
        })));
      }
    };
    dessiner();
    const bascule = h('button', { type: 'button', onclick: () => { tableau = !tableau; bascule.textContent = tableau ? 'Voir le graphique' : 'Voir le tableau'; dessiner(); } }, 'Voir le tableau');
    const tuiles = h('div', { class: 'tuiles' },
      [[c.sujets_depouilles, `sujets dépouillés sur ${c.sujets_publies} publiés`], [c.questions, 'questions de physique'],
       [`${c.questions_validees}/${c.questions}`, 'questions validées par l’enseignant'],
       [`${a.concordant || 0} · ${a.partiel || 0} · ${a['désaccord'] || 0}`, 'double lecture : concordantes · partielles · en désaccord'],
       [`${D.annales_importees}/${D.annales_catalogue}`, 'PDF officiels importés sur ce poste']].map(([v, l]) => h('div', { class: 'tuile' }, h('div', { class: 'val' }, String(v)), h('div', { class: 'lib' }, l))));
    remplace(
      h('h1', {}, 'Physique dans les annales E4'),
      h('div', { class: 'filtres' }, corpusChoix(render)),
      tuiles,
      h('section', { class: 'panel' }, h('h2', {}, 'Part des sujets où la notion est la notion principale d’au moins une question'),
        h('div', { class: 'filtres' }, bascule, h('span', { class: 'muted' }, `Dénominateur : ${c.sujets_depouilles} sujets · couverture du corpus ${fr(c.taux_couverture_sujets)} %`)),
        zone, statutPanel()),
      comparaison());
  }

  function comparaison() {
    const rows = D.comparaison_SN_CIEL.filter(r => r.pct_sujets_SN || r.pct_sujets_CIEL);
    const sn = D.corpus[0], ci = D.corpus[1];
    return h('section', { class: 'panel' },
      h('h2', {}, 'BTS SN et BTS CIEL : part des sujets par notion'),
      h('div', { class: 'legende' }, h('span', {}, h('i', { style: { background: 'var(--series-1)' } }), `BTS SN (${sn.sujets_depouilles} sujets)`),
        h('span', {}, h('i', { style: { background: 'var(--series-2)' } }), `BTS CIEL (${ci.sujets_depouilles} sujets)`)),
      h('div', { class: 'barres', role: 'list' }, rows.map(r => {
        const ligne = h('div', { class: 'ligne', role: 'listitem', tabindex: '0' },
          h('div', { class: 'nom' }, `${r.notion} ${r.libelle}`),
          h('div', { class: 'piste' }, h('div', { class: 'barre duo', style: { width: (r.pct_sujets_SN || 0) + '%' } }), h('div', { class: 'barre s2 duo b', style: { width: (r.pct_sujets_CIEL || 0) + '%' } })),
          h('div', { class: 'chiffre' }, `${r.ecart_points > 0 ? '+' : ''}${fr(r.ecart_points)} pts`));
        bulle(ligne, () => [`${r.notion} ${r.libelle}`, `BTS SN : ${fr(r.pct_sujets_SN)} % des sujets`, `BTS CIEL : ${fr(r.pct_sujets_CIEL)} % des sujets`, `Écart CIEL − SN : ${fr(r.ecart_points)} points`]);
        return ligne;
      })),
      h('p', { class: 'note' }, 'Triées par écart absolu. Le corpus CIEL ne compte que 4 sujets : un sujet de plus ou de moins déplace la part de 25 points.'));
  }

  // ---------- Matrice ----------
  function vueMatrice() {
    const M = D.matrice, max = Math.max(1, ...M.valeurs.flat());
    const sujet = Object.fromEntries(D.sujets.map(s => [s.id, s]));
    const groupes = [['BTS CIEL option A (IR)', s => s.diplome === 'BTS CIEL' && s.option.startsWith('A')], ['BTS SN option IR', s => s.diplome === 'BTS SN' && s.option.startsWith('IR')],
      ['BTS CIEL option B (ER)', s => s.diplome === 'BTS CIEL' && s.option.startsWith('B')], ['BTS SN option EC', s => s.diplome === 'BTS SN' && s.option.startsWith('EC')]];
    const niveau = v => v ? Math.min(7, 1 + Math.floor(6 * (v - 1) / Math.max(1, max - 1))) : 0;
    const corps = [];
    for (const [titre, pred] of groupes) {
      const ids = M.sujets.map((s, i) => [s, i]).filter(([s]) => pred(sujet[s])).sort((x, y) => sujet[y[0]].session - sujet[x[0]].session || x[0].localeCompare(y[0]));
      corps.push(h('tr', { class: 'groupe' }, h('th', { colspan: String(M.notions.length + 2) }, titre)));
      for (const [s, i] of ids) {
        const tot = M.valeurs[i].reduce((a, b) => a + b, 0);
        corps.push(h('tr', {}, h('th', { class: 'ligne', scope: 'row' }, h('a', { href: `#questions/${s}/*` }, s)),
          M.valeurs[i].map((v, j) => {
            const n = M.notions[j], lv = niveau(v);
            if (!v) return h('td', { class: 'vide', 'aria-label': `${s}, ${n} : 0` });
            const td = h('td', { tabindex: '0', class: 'n' + lv,
              onclick: () => { location.hash = `#questions/${s}/${n}`; }, onkeydown: e => { if (e.key === 'Enter') location.hash = `#questions/${s}/${n}`; } }, String(v));
            bulle(td, () => [`${s} · ${n}`, lib(n), `${v} question${v > 1 ? 's' : ''} sur ${tot} dans ce sujet`, 'Cliquer pour les voir']);
            return td;
          }), h('td', { class: 'vide', style: { 'font-weight': '600', cursor: 'default' } }, String(tot))));
      }
    }
    const tete = h('tr', {}, h('th', { class: 'ligne' }, 'Sujet'), M.notions.map(n => { const th = h('th', { scope: 'col', tabindex: '0' }, n.slice(1)); bulle(th, () => [n, lib(n)]); return th; }), h('th', {}, 'Total'));
    remplace(
      h('h1', {}, 'Matrice sujets × notions'),
      h('section', { class: 'panel' },
        h('p', { class: 'note' }, 'Nombre de questions par notion principale dans chaque sujet. Survoler une case pour le détail, cliquer pour ouvrir les questions.'),
        h('div', { class: 'defile' }, h('table', { class: 'carte' }, h('thead', {}, tete), h('tbody', {}, corps))),
        h('div', { class: 'echelle', 'aria-hidden': 'true' }, h('span', { class: 'muted', style: { width: 'auto', 'margin-right': '6px' } }, '1'),
          [1, 2, 3, 4, 5, 6, 7].map(k => h('span', { style: { background: `var(--seq-${k})` } })), h('span', { class: 'muted', style: { width: 'auto', 'margin-left': '6px' } }, `${max} questions`)),
        h('p', { class: 'note' }, 'Notions : ' + D.notions.map(n => `${n.id.slice(1)} ${n.libelle}`).join(' ; ') + '.'),
        statutPanel()));
  }

  // ---------- Questions ----------
  function vueQuestions(args) {
    const f = { sujet: dec(args[0]) || '*', notion: dec(args[1]) || '*', option: '*', accord: '*', type: '*', statut: '*' };
    let courant = dec(args[2]) || null;
    const opts = (vals, tout) => [h('option', { value: '*' }, tout), ...vals.map(([v, t]) => h('option', { value: v }, t))];
    const uniq = k => [...new Set(D.questions.map(q => q[k]).filter(Boolean))].sort();
    const sel = (k, label, vals, tout) => { const s = h('select', { 'aria-label': label, onchange: () => { f[k] = s.value; courant = null; maj(); } }, opts(vals, tout)); s.value = f[k]; return h('label', {}, label, s); };
    const filtres = h('div', { class: 'filtres' },
      sel('sujet', 'Sujet', D.sujets.map(s => [s.id, s.id]), 'Tous les sujets'),
      sel('notion', 'Notion principale', D.notions.map(n => [n.id, `${n.id} ${n.libelle}`]), 'Toutes les notions'),
      sel('option', 'Option', [['IR', 'Informatique et réseaux (SN IR, CIEL A)'], ['EC', 'Électronique (SN EC, CIEL B)']], 'Toutes'),
      sel('accord', 'Double lecture', [['concordant', 'Concordante'], ['partiel', 'Partielle'], ['désaccord', 'En désaccord']], 'Toutes'),
      sel('type', 'Type', uniq('type').map(t => [t, t.replace('_', ' ')]), 'Tous'),
      sel('statut', 'Statut', [['proposé', 'Proposé'], ['validé', 'Validé']], 'Tous'));
    const liste = h('ol', { 'aria-label': 'Questions' }), detail = h('div', { class: 'detail' }), compte = h('p', { class: 'muted' });
    const isIR = q => /^(IR|A)/.test(q.option);
    function maj() {
      const Q = D.questions.filter(q => (f.sujet === '*' || q.sujet === f.sujet) && (f.notion === '*' || q.notion_principale === f.notion)
        && (f.option === '*' || (f.option === 'IR') === isIR(q)) && (f.accord === '*' || q.accord_lectures === f.accord)
        && (f.type === '*' || q.type === f.type) && (f.statut === '*' || q.statut === f.statut));
      compte.textContent = `${Q.length} question${Q.length > 1 ? 's' : ''} sur ${D.questions.length}`;
      if (!Q.find(q => q.id === courant)) courant = Q.length ? Q[0].id : null;
      liste.replaceChildren(...Q.map(q => h('li', {}, h('button', { type: 'button', 'aria-current': String(q.id === courant), onclick: () => { courant = q.id; maj(); } },
        h('div', { class: 'ref' }, `${q.sujet} · ${q.numero} · ${q.notion_principale || '–'}`), h('div', {}, q.enonce_resume || q.enonce)))));
      if (!Q.length) liste.replaceChildren(h('li', { class: 'vide-msg' }, 'Aucune question pour ces filtres.'));
      detail.replaceChildren(courant ? fiche(D.questions.find(q => q.id === courant)) : h('div', { class: 'panel vide-msg' }, 'Choisir une question.'));
      const cur = liste.querySelector('[aria-current="true"]'); if (cur) cur.scrollIntoView({ block: 'nearest' });
    }
    remplace(h('h1', {}, 'Questions de physique'), filtres, compte, h('div', { class: 'liste-q' }, liste, detail));
    maj();
  }

  function badgeAccord(a) {
    const m = { concordant: ['ok', 'lectures concordantes'], partiel: ['warn', 'lectures partiellement concordantes'], 'désaccord': ['bad', 'lectures en désaccord'] }[a];
    return m ? h('span', { class: 'badge ' + m[0] }, m[1]) : null;
  }

  function fiche(q) {
    const s = D.sujets.find(x => x.id === q.sujet);
    const sujetPdf = s.pieces.find(p => p.fichier === q.fichier) || s.pieces.find(p => /sujet_physique|sujet_complet|sujet$/.test(p.type));
    const corrPdf = s.pieces.find(p => p.type === 'corrige');
    const rep = D.reponses.valeurs[q.id];
    const zoneCorr = h('div');
    const montrer = () => {
      zoneCorr.replaceChildren(h('div', { class: 'corrige' },
        h('div', {}, h('strong', {}, 'Réponse transcrite du corrigé officiel '), h('span', { class: 'badge warn' }, 'à vérifier')),
        h('p', {}, rep && rep.reponse ? rep.reponse : (corrPdf ? 'Aucune valeur transcrite pour cette question.' : 'Pas de corrigé officiel publié pour ce sujet.')),
        rep && rep.remarque ? h('p', { class: 'note' }, 'Remarque : ' + rep.remarque) : null,
        corrPdf ? h('a', { href: `#lecteur/${q.sujet}/${enc(corrPdf.fichier)}/1` }, 'Ouvrir le corrigé officiel') : null));
    };
    const fines = (q.notions_fines || []).join(' · ');
    return h('div', { class: 'panel' },
      h('div', { class: 'ref muted' }, `${q.diplome} · option ${q.option} · ${q.session} · ${q.lieu}`),
      h('h2', {}, `${q.sujet} · ${q.numero}`),
      h('div', { class: 'muted' }, q.partie && q.partie.titre ? `Partie ${q.partie.code} : ${q.partie.titre}` : ''),
      h('p', { class: 'enonce' }, q.enonce),
      h('dl', { class: 'fiche' },
        h('dt', {}, 'Notion principale'), h('dd', {}, `${q.notion_principale || '–'} ${lib(q.notion_principale)}`),
        h('dt', {}, 'Notions secondaires'), h('dd', {}, q.notions_secondaires.length ? q.notions_secondaires.map(n => `${n} ${lib(n)}`).join(' ; ') : '–'),
        h('dt', {}, 'Notions fines'), h('dd', {}, fines || '–'),
        h('dt', {}, 'Prérequis'), h('dd', {}, (q.prerequis || []).map(n => `${n} ${lib(n)}`).join(' ; ') || '–'),
        h('dt', {}, 'Type · démarche'), h('dd', {}, `${(q.type || '–').replace('_', ' ')} · ${q.competence}`),
        h('dt', {}, 'Difficulté · temps'), h('dd', {}, `${q.difficulte}/3 · environ ${q.temps_estime_min} min`),
        h('dt', {}, 'Formules'), h('dd', {}, (q.formules || []).join(' ; ') || '–'),
        h('dt', {}, 'Grandeurs'), h('dd', {}, (q.grandeurs_unites || []).join(', ') || '–'),
        h('dt', {}, 'Classement'), h('dd', {}, badgeAccord(q.accord_lectures), ' ', h('span', { class: 'badge' + (q.statut === 'validé' ? ' ok' : '') }, q.statut))),
      h('div', { class: 'actions' },
        sujetPdf ? h('a', { class: 'bouton primaire', href: `#lecteur/${q.sujet}/${enc(sujetPdf.fichier)}/${q.page}` }, `Ouvrir le sujet, page ${q.page}`) : null,
        h('button', { type: 'button', onclick: montrer }, 'Afficher le corrigé')),
      zoneCorr);
  }

  // ---------- Annales ----------
  function vueAnnales() {
    const tri = [...D.sujets].sort((a, b) => b.session - a.session || a.id.localeCompare(b.id));
    remplace(
      h('h1', {}, 'Annales officielles E4'),
      h('p', { class: 'muted' }, `${D.annales_importees} PDF importés sur ce poste sur ${D.annales_catalogue} au catalogue. `,
        D.annales_importees < D.annales_catalogue ? 'Pour importer les sujets et les corrigés : Importer-Annales.cmd telecharger --corriges.' : ''),
      h('div', { class: 'sujets' }, tri.map(s => {
        const nq = D.questions.filter(q => q.sujet === s.id).length;
        return h('section', { class: 'panel' },
          h('h2', {}, s.id), h('div', { class: 'muted' }, `${s.diplome} · option ${s.option} · ${s.session} · ${s.lieu} · ${nq} questions de physique`),
          h('ul', {}, (s.parties_physique_annoncees || []).map(p => h('li', {}, p))),
          h('ul', {}, s.pieces.map(p => h('li', {},
            p.disponible ? h('a', { href: `#lecteur/${s.id}/${enc(p.fichier)}/1` }, p.libelle) : h('span', { class: 'muted' }, p.libelle),
            ' ', p.type === 'corrige' ? h('span', { class: 'badge warn' }, 'corrigé') : null, p.disponible ? null : h('span', { class: 'badge' }, 'non importé')))),
          h('div', { class: 'actions' }, h('a', { href: `#questions/${s.id}/*` }, 'Questions de physique'), ' ', h('a', { href: s.page, rel: 'noopener noreferrer', target: '_blank' }, 'Page éduscol')));
      })));
  }

  // ---------- Lecteur PDF ----------
  function vueLecteur(args) {
    const sid = dec(args[0]), fichier = dec(args[1]), page = Math.max(1, parseInt(args[2], 10) || 1);
    const s = D.sujets.find(x => x.id === sid), p = s && s.pieces.find(x => x.fichier === fichier);
    if (!p) { remplace(h('div', { class: 'panel vide-msg' }, 'Document inconnu du catalogue.')); return; }
    const zone = h('div', { class: 'lecteur' });
    remplace(h('h1', {}, `${sid} · ${p.libelle}`),
      h('div', { class: 'actions' }, h('button', { type: 'button', onclick: () => history.back() }, 'Retour'),
        h('a', { href: p.url + '#page=' + page, target: '_blank', rel: 'noopener' }, 'Ouvrir dans un nouvel onglet'),
        p.type === 'corrige' ? h('span', { class: 'badge warn' }, 'corrigé officiel') : null),
      zone);
    if (!p.disponible) { zone.append(h('div', { class: 'panel vide-msg' }, 'Ce document n’est pas encore importé sur ce poste. Lancer Importer-Annales.cmd' + (p.type === 'corrige' ? ' telecharger --corriges' : '') + ', puis recharger la page.')); return; }
    zone.append(h('iframe', { src: p.url + '#page=' + page, title: `${sid}, ${p.libelle}, page ${page}` }));
  }


  // ---------- Notions et graphe des prérequis ----------
  function niveaux() {
    const by = Object.fromEntries(D.notions.map(n => [n.id, n])), memo = {};
    const prof = id => memo[id] ?? (memo[id] = Math.max(-1, ...by[id].prerequis.map(prof)) + 1);
    D.notions.forEach(n => prof(n.id));
    return memo;
  }
  function vueNotions() {
    const niv = niveaux(), cols = Math.max(...Object.values(niv)) + 1, NS = 'http://www.w3.org/2000/svg';
    const parCol = Array.from({ length: cols }, (_, k) => D.notions.filter(n => niv[n.id] === k));
    const W = 190, H = 34, GX = 60, GY = 12, haut = Math.max(...parCol.map(c => c.length)) * (H + GY) + 20;
    const pos = {};
    parCol.forEach((c, k) => c.forEach((n, i) => { pos[n.id] = { x: 10 + k * (W + GX), y: 10 + i * (H + GY) }; }));
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${cols * (W + GX)} ${haut}`); svg.setAttribute('class', 'graphe'); svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'Graphe des prérequis entre les 26 notions ; la liste ci-dessous donne les mêmes liens.');
    const el = (t, a) => { const e = document.createElementNS(NS, t); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
    for (const n of D.notions) for (const p of n.prerequis) {
      const a = pos[p], b = pos[n.id], x1 = a.x + W, y1 = a.y + H / 2, x2 = b.x, y2 = b.y + H / 2;
      svg.append(el('path', { d: `M${x1},${y1} C${x1 + GX / 2},${y1} ${x2 - GX / 2},${y2} ${x2},${y2}`, class: 'arete', 'data-de': p, 'data-vers': n.id }));
    }
    const exo = new Set(D.exercices.modeles.map(m => m.notion));
    for (const n of D.notions) {
      const g = el('g', { class: 'noeud', tabindex: '0', 'data-id': n.id, transform: `translate(${pos[n.id].x},${pos[n.id].y})` });
      g.append(el('rect', { width: W, height: H, rx: 6 }));
      const t = el('text', { x: 8, y: 21 }); t.textContent = `${n.id} ${n.libelle.length > 26 ? n.libelle.slice(0, 25) + '…' : n.libelle}`; g.append(t);
      const aller = () => { location.hash = '#notion/' + n.id; };
      g.addEventListener('click', aller); g.addEventListener('keydown', e => { if (e.key === 'Enter') aller(); });
      const surligne = on => svg.querySelectorAll(`.arete[data-de="${n.id}"], .arete[data-vers="${n.id}"]`).forEach(a => a.classList.toggle('actif', on));
      g.addEventListener('mouseenter', () => surligne(true)); g.addEventListener('mouseleave', () => surligne(false));
      bulle(g, () => [`${n.id} ${n.libelle}`, 'Prérequis : ' + (n.prerequis.map(p => p + ' ' + lib(p)).join(' ; ') || 'aucun'), exo.has(n.id) ? 'Exercices disponibles' : '']);
      svg.append(g);
    }
    remplace(h('h1', {}, 'Notions et prérequis'),
      h('section', { class: 'panel' }, h('p', { class: 'note' }, 'De gauche à droite : chaque notion s’appuie sur celles des colonnes précédentes. Survoler une notion pour voir ses liens, cliquer pour ouvrir sa fiche.'),
        h('div', { class: 'defile' }, svg)),
      h('section', { class: 'panel' }, h('h2', {}, 'Liste des notions'),
        h('table', {}, h('thead', {}, h('tr', {}, ['Notion', 'Thème CIEL', 'Prérequis', 'Exercices'].map(t => h('th', {}, t)))),
          h('tbody', {}, D.notions.map(n => h('tr', {}, h('td', {}, h('a', { href: '#notion/' + n.id }, `${n.id} ${n.libelle}`)), h('td', {}, n.theme_ciel),
            h('td', {}, n.prerequis.join(', ') || '–'), h('td', { class: 'n' }, String(D.exercices.modeles.filter(m => m.notion === n.id).length))))))));
  }

  // ---------- Cours du laboratoire (Edition/cours.txt, via /api/cours.json) ----------
  let COURS = null, coursErreur = null;
  function chargerCours() {
    if (COURS || coursErreur) return Promise.resolve(COURS);
    return fetch('/api/cours.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(d => (COURS = d)).catch(e => { coursErreur = e.message; return null; });
  }
  // Formules du cours en texte lisible (l'affichage mathématique complet arrive avec les briques de cours).
  const SYM = { times: '×', cdot: '·', pi: 'π', omega: 'ω', Omega: 'Ω', tau: 'τ', mu: 'µ', Delta: 'Δ', delta: 'δ', approx: '≈', theta: 'θ', alpha: 'α', beta: 'β',
    Gamma: 'Γ', gamma: 'γ', varphi: 'φ', phi: 'φ', lambda: 'λ', eta: 'η', rho: 'ρ', sigma: 'σ', varepsilon: 'ε', circ: '°', infty: '∞', leq: '≤', geq: '≥', le: '≤', ge: '≥',
    pm: '±', Rightarrow: '⇒', rightarrow: '→', to: '→', cdots: '…', int: '∫', sum: 'Σ', ell: 'ℓ', neq: '≠' };
  const SYMRX = new RegExp('\\\\(' + Object.keys(SYM).sort((a, b) => b.length - a.length).join('|') + ')', 'g');
  function formule(t) {
    for (let k = 0; k < 3; k++) {
      t = t.replace(/\{,\}/g, ',').replace(/\\q?quad(?![A-Za-z])/g, '   ').replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '($1)/($2)')
        .replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)').replace(/\\(?:text|mathrm|mathcal|mathbf|operatorname|hat|bar|vec)\s*\{([^{}]*)\}/g, '$1')
        .replace(/\\[,;:! ]/g, ' ').replace(/\\left|\\right/g, '').replace(/\\([{}%])/g, '$1')
        .replace(/\\(arccos|arcsin|arctan|cos|sin|tan|log|ln|exp|max|min|lim|arg)(?![A-Za-z])/g, ' $1').replace(SYMRX, (m, x) => SYM[x])
        .replace(/_\{([^{}]*)\}/g, '_$1').replace(/\^\{([^{}]*)\}/g, '^$1');
    }
    return t.replace(/\(([\w.,]+)\)\//g, '$1/');
  }
  // Formules : KaTeX servi par l'espace E4 (vendor/katex, hors ligne). katex.render construit le DOM et pose les styles
  // par le CSSOM, compatible avec la CSP sans 'unsafe-inline'. Repli en texte lisible si KaTeX manque ou refuse la formule.
  function maths(tex, bloc) {
    const el = h(bloc ? 'div' : 'span', { class: bloc ? 'maths bloc' : 'maths' });
    try {
      if (!window.katex) throw new Error('KaTeX absent');
      window.katex.render(tex, el, { displayMode: !!bloc, throwOnError: true, strict: 'ignore', trust: false, output: 'htmlAndMathml' });
    } catch (e) { el.replaceChildren(); el.textContent = formule(tex); el.classList.add('formule'); }
    return el;
  }
  // Texte avec formules en ligne entre $…$ (contenu de CP5LabStudio, jamais interprété comme du HTML).
  const riche = t => String(t || '').split(/\$([^$]+)\$/).map((x, i) => i % 2 ? maths(x, false) : x);
  let BRIQUES = null, briquesErreur = null;
  function chargerBriques() {
    if (BRIQUES || briquesErreur) return Promise.resolve(BRIQUES);
    return fetch('/api/briques.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(d => (BRIQUES = d)).catch(e => { briquesErreur = e.message; return null; });
  }

  function coursNotion(nid) {
    const zone = h('section', { class: 'panel' }, h('h2', {}, 'Cours du laboratoire'), h('p', { class: 'muted' }, 'Chargement du cours…'));
    chargerCours().then(C => {
      if (!C) { zone.replaceChildren(h('h2', {}, 'Cours du laboratoire'), h('p', { class: 'note' }, 'Cours indisponible (' + coursErreur + ').')); return; }
      const ch = C.chapitres.filter(c => c.notions.includes(nid));
      zone.replaceChildren(h('h2', {}, 'Cours du laboratoire'),
        ch.length ? h('div', {}, ch.map(c => h('details', { class: 'chapitre' },
          h('summary', {}, h('b', {}, c.titre), h('span', { class: 'muted' }, ` · ${c.mission_nom} (${c.theme})`)),
          c.sections.map(sc => h('div', { class: 'section-cours' }, h('h4', {}, sc.titre), sc.texte.map(t => h('p', {}, t)),
            sc.formules.map(f => maths(f, true)),
            sc.tableaux.length ? h('table', { class: 'donnees' }, h('thead', {}, h('tr', {}, sc.tableaux[0].map(x => h('th', {}, x)))), h('tbody', {}, sc.tableaux.slice(1).map(l => h('tr', {}, l.map(x => h('td', {}, x)))))) : null,
            sc.reflexion.map(t => h('p', { class: 'reflexion' }, 'À vous : ', t)))),
          h('p', {}, h('a', { class: 'bouton', href: c.lien }, `Ouvrir la mission « ${c.mission_nom} » dans le laboratoire`)))))
          : h('p', { class: 'muted' }, 'Le cours du laboratoire ne traite pas encore cette notion. Il sera complété dans une prochaine version.'),
        h('p', { class: 'note' }, 'Cours CP5LabStudio repris du laboratoire. Rattachement des chapitres aux notions : ' + C.statut + ', à valider par l’enseignant.'));
    });
    return zone;
  }

  // ---------- Brique de cours (13 notions IR) : essentiel, démonstration, exemple résolu, QCM, remédiation ----------
  function briqueNotion(nid) {
    const zone = h('section', { class: 'panel brique' }, h('h2', {}, 'Cours'), h('p', { class: 'muted' }, 'Chargement…'));
    chargerBriques().then(Bq => {
      const b = Bq && Bq.briques.find(x => x.notion === nid);
      if (!b) { zone.remove(); return; }
      const ligne = e => h('div', { class: 'ligne-cours' }, h('p', {}, riche(e.texte)), e.formule ? maths(e.formule, true) : null);
      // Exemple résolu : les étapes se dévoilent une à une.
      const ex = b.exemple, etapes = h('ol', { class: 'etapes-ex' }), resultat = h('p', { class: 'resultat', hidden: true }, h('b', {}, 'Résultat : '), ex.resultat);
      let vu = 0;
      const suite = h('button', { type: 'button', onclick: () => {
        if (vu < ex.etapes.length) etapes.append(h('li', {}, ligne(ex.etapes[vu++])));
        if (vu >= ex.etapes.length) { resultat.hidden = false; suite.disabled = true; suite.textContent = 'Solution complète affichée'; }
        else suite.textContent = `Étape suivante (${vu}/${ex.etapes.length})`;
      } }, 'Montrer la première étape');
      // QCM : réponses vérifiées dans la page ; le score est gardé dans la séance (et dans le bilan).
      const qs = b.qcm.map((q, i) => {
        const nom = `qcm-${nid}-${i}`, retour = h('p', { class: 'note', 'aria-live': 'polite' });
        return { q, nom, retour, el: h('fieldset', { class: 'qcm' }, h('legend', {}, `${i + 1}. `, riche(q.question)),
          q.options.map((o, k) => h('label', {}, h('input', { type: 'radio', name: nom, value: String(k) }), ' ', riche(o))), retour) };
      });
      const score = h('p', { role: 'status', class: 'score' });
      const corriger = () => {
        let justes = 0;
        for (const x of qs) {
          const c = zone.querySelector(`input[name="${x.nom}"]:checked`), juste = c && Number(c.value) === x.q.bonne;
          if (juste) justes++;
          x.retour.replaceChildren(h('span', { class: 'badge ' + (juste ? 'ok' : 'bad') }, juste ? 'juste' : c ? 'faux' : 'sans réponse'), ' ', riche(x.q.explication));
        }
        S.qcm[nid] = { justes, total: qs.length, le: new Date().toISOString() }; sauver();
        score.textContent = `${justes} / ${qs.length}` + (justes === qs.length ? ' : notion comprise, passez aux exercices.' : ' : relisez l’essentiel et la remédiation.');
      };
      const lien = id => h('a', { href: '#notion/' + id }, `${id} ${lib(id)}`);
      zone.replaceChildren(...[h('h2', {}, 'Cours'),
        h('p', { class: 'note' }, 'Contenu CP5LabStudio ', h('span', { class: 'badge warn' }, b.statut), ' par l’enseignant. Sites industriels fictifs ; ni sujet ni corrigé officiel.'),
        h('h3', {}, 'Objectifs'), h('ul', {}, b.objectifs.map(o => h('li', {}, riche(o)))),
        h('div', { class: 'fiche' }, h('h3', {}, 'L’essentiel'), b.essentiel.map(ligne),
          h('div', { class: 'actions ecran' }, h('button', { type: 'button', onclick: () => { document.body.classList.add('impression-fiche'); window.print(); document.body.classList.remove('impression-fiche'); } }, 'Imprimer la fiche'))),
        h('details', { class: 'chapitre demo' }, h('summary', {}, h('b', {}, 'Démonstration · '), riche(b.demonstration.titre)), b.demonstration.etapes.map(ligne)),
        h('h3', {}, 'Exemple résolu'), h('p', {}, riche(ex.contexte)), h('p', { class: 'enonce' }, riche(ex.question)), etapes, resultat,
        h('div', { class: 'actions' }, suite),
        h('h3', {}, 'Vérifier ma compréhension'), qs.map(x => x.el),
        h('div', { class: 'actions' }, h('button', { type: 'button', class: 'primaire', onclick: corriger }, 'Corriger le QCM')), score,
        h('h3', {}, 'Erreurs fréquentes et remédiation'),
        h('ul', { class: 'remediation' }, b.remediation.map(r => h('li', {}, h('b', {}, riche(r.erreur)), ' ', riche(r.conseil), r.revoir ? [' Revoir : ', lien(r.revoir), '.'] : null)))].flat(Infinity).filter(Boolean));
    });
    return zone;
  }

  function vueNotion(args) {
    const n = D.notions.find(x => x.id === dec(args[0]));
    if (!n) return vueNotions();
    const suite = D.notions.filter(x => x.prerequis.includes(n.id));
    const c = D.corpus[etat.corpus], r = c.notions.find(x => x.notion === n.id) || {};
    const exos = D.exercices.modeles.filter(m => m.notion === n.id).sort((a, b) => a.niveau - b.niveau);
    const lien = id => h('a', { href: '#notion/' + id }, `${id} ${lib(id)}`);
    const NIV = { 1: 'Niveau 1 · acquisition', 2: 'Niveau 2 · application guidée', 3: 'Niveau 3 · résolution autonome' };
    remplace(
      h('div', { class: 'muted' }, h('a', { href: '#notions' }, 'Notions'), ' › ', n.id),
      h('h1', {}, `${n.id} ${n.libelle}`), h('p', { class: 'muted' }, 'Thème du référentiel CIEL : ' + n.theme_ciel),
      briqueNotion(n.id),
      h('div', { class: 'deux' },
        h('section', { class: 'panel' }, h('h2', {}, 'Méthode'), h('p', {}, n.methode),
          h('h3', {}, 'Erreurs classiques'), h('ul', {}, n.erreurs_classiques.map(e => h('li', {}, e))),
          h('h3', {}, 'Prérequis'), n.prerequis.length ? h('ul', {}, n.prerequis.map(p => h('li', {}, lien(p)))) : h('p', { class: 'muted' }, 'Aucun.'),
          h('h3', {}, 'Notions qui s’appuient sur celle-ci'), suite.length ? h('ul', {}, suite.map(x => h('li', {}, lien(x.id)))) : h('p', { class: 'muted' }, 'Aucune.')),
        h('section', { class: 'panel' }, h('h2', {}, 'S’entraîner'),
          exos.length ? h('ul', { class: 'exos' }, exos.map(m => h('li', {}, h('a', { href: `#exercice/${m.id}/1` }, m.titre), ' ', h('span', { class: 'badge' }, NIV[m.niveau]))))
            : h('p', { class: 'muted' }, 'Pas encore d’exercice pour cette notion.'),
          h('p', { class: 'note' }, 'Exercices CP5LabStudio contextualisés, non issus des annales ; les valeurs changent à chaque tirage.'),
          h('h3', {}, 'Dans les annales'),
          h('p', {}, `${c.corpus} : notion principale dans ${r.sujets_notion_principale ?? 0} sujets sur ${c.sujets_depouilles} (${r.questions_notion_principale ?? 0} questions). `,
            h('a', { href: `#questions/*/${n.id}` }, 'Voir les questions d’annales')))),
      coursNotion(n.id));
  }

  // ---------- Exercice avec aide en 7 étapes ----------
  function vueExercice(args) {
    const m = D.exercices.modeles.find(x => x.id === dec(args[0]));
    if (!m) return vueNotions();
    const graine = parseInt(args[1], 10) || 1, X = window.Moteur.instancier(m, graine), noms = D.exercices.etapes;
    let ouvert = 0, enregistre = false;
    const retour = h('div', { role: 'status', 'aria-live': 'polite' }), aides = h('ol', { class: 'aides' });
    const champ = h('input', { type: 'text', id: 'reponse', autocomplete: 'off', spellcheck: 'false', placeholder: m.reponse.unite && m.reponse.unite !== 'sans' ? `ex. 12,5 k${m.reponse.unite}` : 'ex. 0,25', 'aria-describedby': 'aide-saisie' });
    const valider = () => {
      const r = window.Moteur.valider(champ.value, X.attendu);
      if (!enregistre && r.etat !== 'illisible') { enregistre = true; S.train.push({ notion: m.notion, modele: m.id, graine, etat: r.etat, aides: ouvert, reponse: champ.value.slice(0, 60) }); sauver(); }
      retour.replaceChildren(h('p', { class: 'badge ' + { juste: 'ok', partiel: 'warn', faux: 'bad', illisible: 'bad' }[r.etat] }, { juste: 'Juste', partiel: 'Presque', faux: 'À revoir', illisible: 'Illisible' }[r.etat]), ' ', r.message);
    };
    const etape = () => {
      if (ouvert >= 7) return;
      aides.append(h('li', {}, h('strong', {}, noms[ouvert] + ' : '), X.etapes[ouvert])); ouvert++;
      bouton.textContent = ouvert < 7 ? `Aide : étape ${ouvert + 1} sur 7` : 'Aide complète affichée';
      bouton.disabled = ouvert >= 7;
    };
    const bouton = h('button', { type: 'button', onclick: etape }, 'Aide : étape 1 sur 7');
    champ.addEventListener('keydown', e => { if (e.key === 'Enter') valider(); });
    const autre = Math.floor(Math.random() * 1e6) + 2;
    remplace(
      h('div', { class: 'muted' }, h('a', { href: '#notions' }, 'Notions'), ' › ', h('a', { href: '#notion/' + m.notion }, `${m.notion} ${lib(m.notion)}`), ' › niveau ' + m.niveau),
      h('h1', {}, m.titre),
      h('section', { class: 'panel' },
        h('p', {}, X.contexte), h('p', { class: 'enonce' }, X.question),
        h('div', { class: 'filtres' }, h('label', { for: 'reponse' }, 'Votre réponse', champ), h('button', { type: 'button', class: 'primaire', onclick: valider }, 'Valider')),
        h('p', { class: 'note', id: 'aide-saisie' }, 'Écrire la valeur suivie de son unité (préfixes acceptés : k, M, m, µ, n…). Un calcul comme 2*pi*50 est accepté ; la virgule ou le point conviennent.'),
        retour,
        h('div', { class: 'actions' }, bouton, h('a', { class: 'bouton', href: `#exercice/${m.id}/${autre}` }, 'Nouvelles valeurs')),
        aides),
      h('p', { class: 'note' }, 'Exercice CP5LabStudio (tirage n° ' + graine + '), non issu des annales. Rien n’est enregistré : la réponse reste dans cet onglet.'),
      assistant(`${m.titre}. ${X.contexte} ${X.question}`, m.notion));
    champ.focus();
  }


  // ---------- Assistant (IA locale, facultatif) ----------
  // Disponible seulement si le profil Compose « local » (Ollama + passerelle) tourne et qu'un modèle a été choisi.
  // Ne transmet que la demande et l'énoncé affiché : ni nom, ni résultats. Tout le reste de l'espace fonctionne sans lui.
  let IA = null;
  const etatIA = () => IA || (IA = fetch('/api/assistant/etat', { cache: 'no-store' }).then(r => r.json()).catch(() => ({ actif: false, raison: 'service injoignable' })));
  function assistant(contexte, notion) {
    const titre = () => h('h2', {}, 'Assistant IA');
    const zone = h('section', { class: 'panel assistant', 'aria-label': 'Assistant IA' }, titre(), h('p', { class: 'note' }, 'Vérification de l’assistant…'));
    etatIA().then(e => {
      if (!e.actif) { zone.replaceChildren(titre(), h('p', { class: 'note' }, 'Assistant indisponible : ' + (e.raison || 'non installé') + '. Toutes les autres fonctions restent utilisables sans lui.')); return; }
      const local = e.local || { actif: true, modele: e.modele }, enLigne = e.en_ligne || { actif: false };
      const question = h('textarea', { id: 'ia-question', rows: '3', maxlength: '600', placeholder: contexte ? 'Ex. : je ne sais pas par quelle formule commencer' : 'Ex. : comment calculer une fréquence de coupure ?' });
      const mode = h('select', { id: 'ia-mode', 'aria-label': 'Type d’aide' }, h('option', { value: 'indice' }, 'Un indice (sans la réponse)'), h('option', { value: 'explication' }, 'Une explication pas à pas'));
      // IA en ligne : choix explicite de l'élève, question par question, jamais mémorisé ; décoché à chaque affichage.
      const choixEnLigne = enLigne.actif ? h('input', { type: 'checkbox', id: 'ia-en-ligne' }) : null;
      const sortie = h('div', { role: 'status', 'aria-live': 'polite', class: 'ia-sortie' });
      const envoyer = h('button', { type: 'button', class: 'primaire', onclick: async () => {
        if (!question.value.trim() && !contexte) { question.focus(); return; }
        const versEnLigne = !!(choixEnLigne && choixEnLigne.checked);
        if (!versEnLigne && !local.actif) { sortie.replaceChildren(h('p', { class: 'badge warn' }, 'IA locale absente : cocher « IA en ligne » pour envoyer cette question à Mistral.')); return; }
        envoyer.disabled = true; sortie.replaceChildren(h('p', { class: 'note' }, versEnLigne ? 'Envoi à l’IA en ligne…' : 'Réflexion du modèle local…'));
        try {
          const r = await fetch('/api/assistant', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: question.value.slice(0, 600), contexte: (contexte || '').slice(0, 1500), mode: mode.value, notion: notion || '', fournisseur: versEnLigne ? 'mistral' : 'local' }) });
          const d = await r.json();
          const sources = (d.sources || []).map((x, i) => h('li', { class: (d.citees || []).includes(i + 1) ? 'citee' : null }, `[${i + 1}] `, h('a', { href: x.lien }, x.titre)));
          sortie.replaceChildren(...[
            r.ok && d.repli ? h('p', { class: 'badge warn' }, d.repli) : null,
            r.ok ? h('p', { class: 'ia-reponse' }, d.reponse) : h('p', { class: 'badge bad' }, d.erreur || ('Erreur ' + r.status)),
            r.ok ? h('p', { class: 'note' }, `${d.avertissement} Modèle : ${d.modele} (${d.fournisseur === 'mistral' ? 'en ligne' : 'local'}), ${fr(d.duree_s)} s.`) : null,
            sources.length ? h('details', { open: r.ok }, h('summary', {}, 'Documents retrouvés dans les annales et les fiches'), h('ul', { class: 'ia-sources' }, sources)) : null].filter(Boolean));
        } catch (err) { sortie.replaceChildren(h('p', { class: 'badge bad' }, 'Assistant injoignable')); }
        if (choixEnLigne) choixEnLigne.checked = false;
        envoyer.disabled = false;
      } }, 'Demander');
      zone.replaceChildren(titre(),
        h('p', { class: 'note' }, local.actif ? `IA locale : ${local.modele}, exécutée sur ce poste.` : 'IA locale absente sur ce poste.',
          ' Les réponses s’appuient sur les annales et les fiches, qui sont citées ; elles sont à vérifier.'),
        h('label', { for: 'ia-question' }, 'Votre question'), question,
        choixEnLigne ? h('p', { class: 'ia-choix' }, choixEnLigne, ' ', h('label', { for: 'ia-en-ligne' }, `Envoyer cette question à l’IA en ligne (${enLigne.fournisseur}, modèle ${enLigne.modele}). Seules la question et l’énoncé affiché partent chez ce fournisseur : ni nom, ni résultat. À cocher à chaque fois.`)) : null,
        h('div', { class: 'actions' }, mode, envoyer), sortie);
    });
    return zone;
  }
  function vueAssistant() {
    remplace(h('h1', {}, 'Assistant'), h('p', { class: 'muted' }, 'Question libre sur la physique de l’épreuve E4. Pour un exercice, l’assistant est aussi proposé sous l’énoncé.'), assistant('', ''),
      h('p', { class: 'note' }, h('a', { href: '#consommation' }, 'Consommation de l’IA en ligne (enseignant)')));
  }
  function vueConsommation() {
    remplace(h('h1', {}, 'Consommation de l’IA en ligne'), h('p', { class: 'note' }, 'Chargement…'));
    fetch('/api/assistant/consommation', { cache: 'no-store' }).then(r => r.json()).then(c => {
      if (!c.plafonds) { remplace(h('h1', {}, 'Consommation de l’IA en ligne'), h('p', { class: 'note' }, 'Passerelle IA absente : ' + (c.raison || c.erreur || 'non installée') + '.')); return; }
      const eur = v => v === null || v === undefined ? 'tarifs non renseignés' : fr(v, 4) + ' € (estimation)';
      const ligne = (lib, x, plafond) => h('tr', {}, h('th', { scope: 'row' }, lib), h('td', {}, fr(x.demandes, 0)), h('td', {}, fr(x.entree, 0)), h('td', {}, fr(x.sortie, 0)),
        h('td', {}, `${fr(x.jetons, 0)} / ${fr(plafond, 0)} (${fr(100 * x.jetons / plafond, 1)} %)`), h('td', {}, fr(x.refus_plafond, 0)), h('td', {}, fr(x.replis, 0)), h('td', {}, fr(x.erreurs, 0)), h('td', {}, eur(x.cout_estime_eur)));
      remplace(h('h1', {}, 'Consommation de l’IA en ligne'),
        h('section', { class: 'panel' },
          h('p', {}, c.en_ligne.actif ? `IA en ligne active : ${c.en_ligne.fournisseur}, modèle ${c.en_ligne.modele}, point d’accès ${c.point_acces}.` : 'IA en ligne inactive : ' + c.en_ligne.raison + '.'),
          h('table', { class: 'donnees' }, h('thead', {}, h('tr', {}, ['Période', 'Demandes', 'Jetons entrée', 'Jetons sortie', 'Jetons / plafond', 'Refus (plafond)', 'Replis sur le local', 'Erreurs', 'Coût'].map(x => h('th', { scope: 'col' }, x)))),
            h('tbody', {}, ligne('Aujourd’hui', c.jour, c.plafonds.jour), ligne('Ce mois', c.mois, c.plafonds.mois))),
          h('p', { class: 'note' }, `Plafond par réponse : ${fr(c.plafonds.sortie_par_reponse, 0)} jetons. Tarifs saisis (€ par million de jetons) : entrée ${c.tarifs_eur_par_million.entree ?? '–'}, sortie ${c.tarifs_eur_par_million.sortie ?? '–'}. ${c.note}`),
          c.persistant ? null : h('p', { class: 'badge warn' }, 'Compteurs non enregistrés sur disque : ils repartent de zéro au redémarrage.')),
        h('section', { class: 'panel' }, h('h2', {}, 'Journal des derniers appels (sans contenu)'),
          c.journal.length ? h('table', { class: 'donnees' }, h('thead', {}, h('tr', {}, ['Horodatage', 'Point d’accès', 'Modèle', 'Jetons entrée', 'Jetons sortie', 'Identifiant de requête'].map(x => h('th', { scope: 'col' }, x)))),
            h('tbody', {}, c.journal.slice().reverse().map(j => h('tr', {}, h('td', {}, j.horodatage), h('td', {}, j.point_acces), h('td', {}, j.modele), h('td', {}, fr(j.entree, 0)), h('td', {}, fr(j.sortie, 0)), h('td', { class: 'mono' }, j.id_requete)))))
            : h('p', { class: 'note' }, 'Aucun appel en ligne pour l’instant.')));
    }).catch(() => remplace(h('h1', {}, 'Consommation de l’IA en ligne'), h('p', { class: 'note' }, 'Passerelle IA injoignable.')));
  }

  // ---------- Positionnement, parcours et bilan ----------
  // Par défaut rien n'est stocké : un rechargement efface la séance. Si l'élève coche « Garder ma progression sur cet
  // ordinateur », la séance (sans le nom) est gardée dans le stockage local de ce navigateur, jamais envoyée.
  // L'élève exporte son bilan (PDF et fichier réimportable) et le transmet lui-même par PRONOTE.
  const S = { debut: new Date().toISOString(), nom: '', pos: null, train: [], qcm: {} };
  const CLE = 'cp5-e4-progression', memoire = { active: false };
  const stock = () => { try { return window.localStorage; } catch (e) { return null; } };
  function sauver() {
    if (!memoire.active || !stock()) return;
    const P = S.pos && S.pos.fini ? S.pos : null;
    try {
      stock().setItem(CLE, JSON.stringify({ format: 'cp5-e4-progression', version: 1, enregistre_le: new Date().toISOString(), debut: S.debut,
        positionnement: P ? { mode: P.mode, fini: true, items: P.items.map(({ notion, modele, graine, reponse, etat }) => ({ notion, modele, graine, reponse, etat })) } : null,
        entrainement: S.train, qcm: S.qcm }));
    } catch (e) { /* stockage plein ou refusé : la séance continue dans l'onglet */ }
  }
  // Contrôle commun au fichier de reprise et au stockage local : seules des notions, modèles et états connus sont repris.
  function reprendre(d) {
    const okItem = i => i && typeof i.notion === 'string' && D.notions.some(n => n.id === i.notion) && D.exercices.modeles.some(x => x.id === i.modele) && Number.isInteger(i.graine)
      && ['juste', 'partiel', 'faux', 'illisible', 'passe', null].includes(i.etat) && typeof (i.reponse ?? '') === 'string';
    const items = d.positionnement && Array.isArray(d.positionnement.items) ? d.positionnement.items.filter(okItem) : [];
    const train = Array.isArray(d.entrainement) ? d.entrainement.filter(t => okItem(t) && Number.isInteger(t.aides)) : [];
    S.pos = items.length ? { mode: d.positionnement.mode === 'complet' ? 'complet' : 'rapide', fini: true, i: items.length, items: items.map(i => ({ ...i, reponse: String(i.reponse || '').slice(0, 60) })) } : null;
    S.train = train.slice(-500).map(({ notion, modele, graine, etat, aides, reponse }) => ({ notion, modele, graine, etat, aides, reponse: String(reponse || '').slice(0, 60) }));
    if (typeof d.debut === 'string' && !isNaN(Date.parse(d.debut))) S.debut = d.debut;
    S.qcm = {};
    if (d.qcm && typeof d.qcm === 'object') for (const [k, v] of Object.entries(d.qcm))
      if (D.notions.some(n => n.id === k) && v && Number.isInteger(v.justes) && Number.isInteger(v.total) && v.total > 0 && v.total <= 20 && v.justes >= 0 && v.justes <= v.total)
        S.qcm[k] = { justes: v.justes, total: v.total, le: typeof v.le === 'string' ? v.le.slice(0, 30) : '' };
    return { items: items.length, train: train.length };
  }
  function restaurer() {
    try {
      const raw = stock() && stock().getItem(CLE); if (!raw) return;
      const d = JSON.parse(raw);
      if (d.format !== 'cp5-e4-progression' || d.version !== 1) return;
      memoire.active = true; memoire.date = d.enregistre_le; reprendre(d);
    } catch (e) { /* données locales illisibles : on repart d'une séance vide */ }
  }
  addEventListener('pagehide', sauver);
  function panneauProgression(apres) {
    const st = h('p', { 'aria-live': 'polite', class: 'note' });
    const box = h('input', { type: 'checkbox', id: 'garder', onchange: e => {
      if (!stock()) { e.target.checked = false; st.textContent = 'Ce navigateur refuse le stockage local : exportez le fichier de reprise.'; return; }
      memoire.active = e.target.checked;
      if (memoire.active) { sauver(); st.textContent = 'Progression gardée sur cet ordinateur.'; }
      else { stock().removeItem(CLE); st.textContent = 'Progression retirée de cet ordinateur ; la séance continue dans cet onglet.'; }
    } });
    box.checked = memoire.active;
    const effacer = () => {
      if (stock()) stock().removeItem(CLE);
      memoire.active = false; S.pos = null; S.train = []; S.qcm = {}; S.nom = ''; S.debut = new Date().toISOString();
      (apres || render)(); const s2 = document.querySelector('#progression-etat'); if (s2) s2.textContent = 'Progression effacée.';
    };
    st.id = 'progression-etat';
    return h('section', { class: 'panel ecran' }, h('h2', {}, 'Ma progression'),
      h('label', { class: 'case' }, box, ' Garder ma progression sur cet ordinateur'),
      h('p', { class: 'note' }, 'Désactivé par défaut. Si vous cochez, vos réponses de positionnement et d’entraînement (sans votre nom) sont gardées dans ce navigateur uniquement : rien n’est envoyé. Sur un poste partagé, laissez décoché ou effacez en fin de séance.'),
      h('div', { class: 'actions' }, h('button', { type: 'button', onclick: effacer }, 'Effacer ma progression')), st);
  }
  const IR = () => D.corpus[2].notions.filter(r => r.sujets_notion_principale > 0).map(r => r.notion);
  function modelePour(nid) {
    const ms = D.exercices.modeles.filter(m => m.notion === nid).sort((a, b) => a.niveau - b.niveau);
    return ms[0];
  }
  function maitrise() {
    const out = {};
    for (const n of D.notions) {
      const p = S.pos && S.pos.fini ? S.pos.items.find(i => i.notion === n.id) : null;
      const t = S.train.filter(x => x.notion === n.id).slice(-3);
      const vp = p ? ({ juste: 1, partiel: 0.5 }[p.etat] || 0) : null;
      const vt = t.length ? t.reduce((a, x) => a + ({ juste: x.aides > 4 ? 0.5 : 1, partiel: 0.5 }[x.etat] || 0), 0) / t.length : null;
      out[n.id] = vp === null && vt === null ? null : vp === null ? vt : vt === null ? vp : (vp + vt) / 2;
    }
    return out;
  }
  // Priorité : notions non maîtrisées, pondérées par leur fréquence dans les annales de l'option A ;
  // un prérequis non maîtrisé passe avant la notion qui en dépend.
  function parcours() {
    const m = maitrise(), freq = Object.fromEntries(D.corpus[2].notions.map(r => [r.notion, r.pct_sujets_notion_principale || 0]));
    const by = Object.fromEntries(D.notions.map(n => [n.id, n]));
    const aTravailler = D.notions.filter(n => m[n.id] !== null && m[n.id] < 0.75)
      .map(n => ({ id: n.id, score: (1 - m[n.id]) * (10 + freq[n.id]) })).sort((a, b) => b.score - a.score);
    const ordre = [], vu = new Set();
    const ajoute = id => {
      if (vu.has(id)) return; vu.add(id);
      for (const p of by[id].prerequis) if (m[p] !== null && m[p] < 0.75) ajoute(p);
      ordre.push(id);
    };
    aTravailler.forEach(x => ajoute(x.id));
    return ordre;
  }
  function anneau(v, taille = 64) {
    const NS = 'http://www.w3.org/2000/svg', r = taille / 2 - 6, C = 2 * Math.PI * r;
    const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${taille} ${taille}`); svg.setAttribute('width', taille); svg.setAttribute('height', taille);
    svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', v === null ? 'non évalué' : `maîtrise ${Math.round(100 * v)} %`);
    const c = (cls, extra = {}) => { const e = document.createElementNS(NS, 'circle'); Object.entries({ cx: taille / 2, cy: taille / 2, r, class: cls, ...extra }).forEach(([k, x]) => e.setAttribute(k, x)); return e; };
    svg.append(c('fond'));
    if (v !== null && v > 0) svg.append(c('arc ' + (v >= 0.75 ? 'ok' : v >= 0.4 ? 'warn' : 'bad'), { 'stroke-dasharray': `${C * v} ${C}`, transform: `rotate(-90 ${taille / 2} ${taille / 2})` }));
    const t = document.createElementNS(NS, 'text'); t.setAttribute('x', taille / 2); t.setAttribute('y', taille / 2 + 4); t.setAttribute('text-anchor', 'middle'); t.setAttribute('class', 'pct');
    t.textContent = v === null ? '–' : Math.round(100 * v) + ' %'; svg.append(t);
    return svg;
  }

  function vuePositionnement() {
    if (!S.pos || (S.pos.fini && location.hash !== '#positionnement/resultats')) {
      const lancer = mode => {
        const ids = mode === 'rapide' ? IR().slice(0, 13) : D.notions.map(n => n.id);
        S.pos = { mode, debut: new Date().toISOString(), i: 0, fini: false,
          items: ids.filter(modelePour).map(id => ({ notion: id, modele: modelePour(id).id, graine: Math.floor(Math.random() * 1e6) + 1, reponse: '', etat: null })) };
        vuePositionnement();
      };
      remplace(h('h1', {}, 'Positionnement'),
        h('section', { class: 'panel' },
          h('p', {}, 'Une question courte par notion, de niveau 1, en contexte professionnel. Répondez avec la valeur et son unité, ou passez si vous ne savez pas : le positionnement sert à construire votre parcours, pas à vous noter.'),
          h('p', { class: 'note' }, memoire.active ? 'Vos réponses sont gardées sur cet ordinateur (option cochée à l’accueil) ; rien n’est envoyé.'
            : 'Vos réponses restent dans cet onglet : rien n’est envoyé ni enregistré. Recharger la page efface la séance ; exportez votre bilan ou cochez « Garder ma progression » à l’accueil.'),
          S.pos && S.pos.fini ? h('p', {}, h('a', { href: '#positionnement/resultats' }, 'Voir les résultats du positionnement déjà passé')) : null,
          h('div', { class: 'actions' },
            h('button', { type: 'button', class: 'primaire', onclick: () => lancer('rapide') }, `Positionnement rapide (13 notions les plus fréquentes en option A)`),
            h('button', { type: 'button', onclick: () => lancer('complet') }, 'Positionnement complet (26 notions)'))));
      return;
    }
    const P = S.pos;
    if (P.fini) {
      const ok = P.items.filter(i => i.etat === 'juste').length, part = P.items.filter(i => i.etat === 'partiel').length;
      remplace(h('h1', {}, 'Résultats du positionnement'),
        h('section', { class: 'panel' }, h('p', {}, `${ok} réponses justes, ${part} presque justes, sur ${P.items.length} notions.`),
          h('table', {}, h('thead', {}, h('tr', {}, ['Notion', 'Votre réponse', 'Résultat', 'Réponse attendue'].map(t => h('th', {}, t)))),
            h('tbody', {}, P.items.map(i => {
              const X = window.Moteur.instancier(D.exercices.modeles.find(m => m.id === i.modele), i.graine);
              return h('tr', {}, h('td', {}, h('a', { href: '#notion/' + i.notion }, `${i.notion} ${lib(i.notion)}`)), h('td', {}, i.reponse || '(passée)'),
                h('td', {}, h('span', { class: 'badge ' + ({ juste: 'ok', partiel: 'warn' }[i.etat] || 'bad') }, { juste: 'juste', partiel: 'presque' }[i.etat] || 'à travailler')), h('td', {}, X.solution));
            }))),
          h('div', { class: 'actions' }, h('a', { class: 'bouton primaire', href: '#parcours' }, 'Voir mon parcours'), h('a', { class: 'bouton', href: '#bilan' }, 'Mon bilan'))));
      return;
    }
    const it = P.items[P.i], m = D.exercices.modeles.find(x => x.id === it.modele), X = window.Moteur.instancier(m, it.graine);
    const champ = h('input', { type: 'text', id: 'reponse', autocomplete: 'off', spellcheck: 'false', value: it.reponse });
    const suivant = passe => {
      it.reponse = passe ? '' : champ.value.trim();
      it.etat = passe || !it.reponse ? 'passe' : window.Moteur.valider(it.reponse, X.attendu).etat;
      if (++P.i >= P.items.length) { P.fini = true; P.fin = new Date().toISOString(); location.hash = '#positionnement/resultats'; } else vuePositionnement();
    };
    champ.addEventListener('keydown', e => { if (e.key === 'Enter') suivant(false); });
    remplace(h('h1', {}, 'Positionnement'),
      h('div', { class: 'progression', role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': String(P.items.length), 'aria-valuenow': String(P.i) },
        h('div', { style: { width: (100 * P.i / P.items.length) + '%' } })),
      h('p', { class: 'muted' }, `Question ${P.i + 1} sur ${P.items.length} · ${it.notion} ${lib(it.notion)}`),
      h('section', { class: 'panel' }, h('p', {}, X.contexte), h('p', { class: 'enonce' }, X.question),
        h('div', { class: 'filtres' }, h('label', { for: 'reponse' }, 'Votre réponse', champ),
          h('button', { type: 'button', class: 'primaire', onclick: () => suivant(false) }, 'Valider et continuer'),
          h('button', { type: 'button', onclick: () => suivant(true) }, 'Je ne sais pas')),
        h('p', { class: 'note' }, 'Valeur suivie de son unité. Le résultat de chaque question s’affiche à la fin.')));
    champ.focus();
  }

  // ---------- Sujet blanc ciblé (générateur du laboratoire, /labo/src/sujets.js) ----------
  function chargerGenerateur() {
    if (window.Subjects) return Promise.resolve(window.Subjects);
    return ['physics.js', 'annales.js', 'sujets.js'].reduce((p, f) => p.then(() => new Promise((ok, ko) => {
      const sc = document.createElement('script'); sc.src = '/labo/src/' + f; sc.onload = ok; sc.onerror = () => ko(new Error('/labo/src/' + f)); document.head.append(sc);
    })), Promise.resolve()).then(() => window.Subjects);
  }
  // Même tirage que Subjects.build (site puis parties) sans calculer les questions ; le code retenu est ensuite vérifié par build().
  function partiesDuCode(SJ, option, graine) {
    const opt = SJ.OPTIONS[option], r = SJ.rng(graine * 2654435761 + (option === 'ER' ? 7 : 3));
    const ok = p => SJ.PARTS[p] && SJ.PARTS[p].options.includes(option);
    const site = r.pick(SJ.SITES.filter(s => s.parts.filter(ok).length >= opt.parts));
    return r.shuffle(site.parts.filter(ok)).slice(0, opt.parts);
  }
  function sujetCible(SJ, ordre, parties, option = 'IR') {
    const poids = Object.fromEntries(ordre.slice(0, 6).map((id, k) => [id, 6 - k]));
    const valeur = p => (parties[p] || []).reduce((a, n) => a + (poids[n] || 0), 0);
    let best = { score: -1, graine: 0 };
    for (let g = 0; g < 65536; g++) {
      const ids = partiesDuCode(SJ, option, g), sc = ids.reduce((a, p) => a + valeur(p), 0);
      if (sc > best.score) best = { score: sc, graine: g, ids };
    }
    const code = SJ.code(option, best.graine), b = SJ.build(code);
    if (!b || b.parts.map(p => p.id).join() !== best.ids.join()) return null;   // tirage du générateur modifié : pas de sujet ciblé
    return { code, sujet: b, notions: [...new Set(best.ids.flatMap(p => (parties[p] || []).filter(n => poids[n])))] };
  }
  function panneauSujetCible(ordre) {
    const st = h('p', { role: 'status', class: 'note' }), res = h('div');
    const lancer = async () => {
      st.textContent = 'Recherche du sujet le plus proche de vos priorités…'; res.replaceChildren();
      try {
        const [SJ, C] = await Promise.all([chargerGenerateur(), chargerCours()]);
        if (!C) throw new Error('cours indisponible');
        const r = sujetCible(SJ, ordre, C.parties_sujets);
        if (!r) throw new Error('le générateur a changé, ouvrez un sujet au hasard dans le laboratoire');
        st.textContent = '';
        res.replaceChildren(h('p', {}, `Sujet ${r.code} · ${r.sujet.label} · ${r.sujet.site.name} · ${r.sujet.questions} questions, ${r.sujet.minutes} min.`),
          h('ul', {}, r.sujet.parts.map(p => h('li', {}, `Partie ${p.letter} : ${p.title}`))),
          h('p', { class: 'note' }, r.notions.length ? 'Notions prioritaires travaillées : ' + r.notions.map(n => `${n} ${lib(n)}`).join(' ; ') + '.' : 'Aucune partie du générateur ne couvre vos notions prioritaires : sujet au plus proche.'),
          h('div', { class: 'actions' }, h('a', { class: 'bouton primaire', href: '/labo/#sujets/' + r.code }, `Ouvrir le sujet ${r.code} dans le laboratoire`)));
      } catch (e) { st.textContent = 'Sujet ciblé indisponible : ' + e.message + '.'; }
    };
    return h('section', { class: 'panel' }, h('h2', {}, 'Sujet blanc ciblé'),
      h('p', {}, 'Le générateur du laboratoire choisit un sujet d’entraînement option IR (1 h 30, barème sur 20, corrigé) dont les parties portent sur vos notions prioritaires. Le code du sujet permet de le retrouver à l’identique.'),
      h('div', { class: 'actions' }, h('button', { type: 'button', class: 'primaire', onclick: lancer }, 'Générer mon sujet blanc ciblé')), st, res,
      h('p', { class: 'note' }, 'Sujets d’entraînement CP5LabStudio dans des sites industriels fictifs, valeurs calculées ; ce ne sont pas des sujets officiels.'));
  }

  function vueParcours() {
    const m = maitrise(), ordre = parcours(), evaluees = Object.values(m).filter(v => v !== null).length;
    remplace(h('h1', {}, 'Mon parcours'),
      evaluees ? null : h('section', { class: 'panel' }, h('p', {}, 'Aucune notion évaluée pour l’instant. '), h('a', { class: 'bouton primaire', href: '#positionnement' }, 'Passer le positionnement')),
      ordre.length ? h('section', { class: 'panel' }, h('h2', {}, 'Ordre de travail conseillé'),
        h('p', { class: 'note' }, 'Notions non maîtrisées (moins de 75 %), de la plus utile à la moins utile selon leur fréquence dans les annales de l’option A ; un prérequis non maîtrisé est placé avant la notion qui en dépend.'),
        h('ol', { class: 'parcours' }, ordre.map(id => {
          const mod = D.exercices.modeles.filter(x => x.notion === id).sort((a, b) => a.niveau - b.niveau);
          const prochain = mod.find(x => !S.train.some(t => t.modele === x.id && t.etat === 'juste')) || mod[0];
          return h('li', {}, anneau(m[id], 44), h('div', {}, h('a', { href: '#notion/' + id }, `${id} ${lib(id)}`),
            h('div', { class: 'muted' }, prochain ? h('a', { href: `#exercice/${prochain.id}/${Math.floor(Math.random() * 1e6) + 1}` }, `S’entraîner : ${prochain.titre} (niveau ${prochain.niveau})`) : '')));
        }))) : evaluees ? h('section', { class: 'panel' }, h('p', {}, 'Toutes les notions évaluées sont maîtrisées à 75 % ou plus. Passez au niveau supérieur depuis les fiches des notions.')) : null,
      evaluees ? panneauSujetCible(ordre) : null,
      h('section', { class: 'panel' }, h('h2', {}, 'Maîtrise par notion'),
        h('div', { class: 'anneaux' }, D.notions.map(n => h('a', { class: 'carte-notion', href: '#notion/' + n.id }, anneau(m[n.id]), h('span', {}, `${n.id} ${n.libelle}`)))),
        h('p', { class: 'note' }, 'Maîtrise : moyenne du positionnement et des trois derniers exercices de la notion (une réponse juste obtenue après plus de 4 étapes d’aide compte pour moitié).')),
      h('div', { class: 'actions' }, h('a', { class: 'bouton', href: '#bilan' }, 'Mon bilan et export')));
  }

  async function empreinte(txt) {
    if (!(window.crypto && crypto.subtle)) return '';
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  function vueBilan() {
    const m = maitrise(), ordre = parcours(), P = S.pos;
    const nom = h('input', { type: 'text', id: 'nom', value: S.nom, autocomplete: 'off', placeholder: 'facultatif', oninput: e => { S.nom = e.target.value.slice(0, 80); entete.textContent = titre(); } });
    const titre = () => `Bilan E4 physique${S.nom ? ' · ' + S.nom : ''} · ${new Date().toLocaleDateString('fr-FR')}`;
    const entete = h('h1', {}, titre());
    const exporter = async () => {
      const corps = { format: 'cp5-e4-bilan', version: 1, application: D.version, exporte_le: new Date().toISOString(), nom: S.nom, debut: S.debut,
        positionnement: P ? { mode: P.mode, fini: P.fini, items: P.items.map(({ notion, modele, graine, reponse, etat }) => ({ notion, modele, graine, reponse, etat })) } : null,
        entrainement: S.train, qcm: S.qcm };
      const txt = JSON.stringify(corps);
      const fichier = JSON.stringify({ ...corps, empreinte: await empreinte(txt) }, null, 1);
      const a = h('a', { href: URL.createObjectURL(new Blob([fichier], { type: 'application/json' })), download: `bilan-e4-${new Date().toISOString().slice(0, 10)}.json` });
      document.body.append(a); a.click(); a.remove();
    };
    const etatImport = h('p', { role: 'status', class: 'note' });
    const importer = h('input', { type: 'file', accept: '.json,application/json', 'aria-label': 'Reprendre un bilan exporté', onchange: async e => {
      const f = e.target.files[0]; if (!f) return;
      try {
        if (f.size > 1e6) throw new Error('fichier trop volumineux');
        const d = JSON.parse(await f.text());
        if (d.format !== 'cp5-e4-bilan' || d.version !== 1) throw new Error('ce fichier n’est pas un bilan E4');
        const { empreinte: e2, ...corps } = d;
        const verifie = e2 && e2 === await empreinte(JSON.stringify(corps));
        S.nom = typeof d.nom === 'string' ? d.nom.slice(0, 80) : '';
        const { items, train } = reprendre(d);
        sauver();
        vueBilan();
        $('[role="status"]', main).textContent = `Bilan repris : ${items} questions de positionnement, ${train} exercices.` + (verifie ? ' Fichier intact.' : ' Attention : l’empreinte du fichier ne correspond pas, il a pu être modifié.');
      } catch (err) { etatImport.textContent = 'Import impossible : ' + err.message + '.'; }
    } });
    const reussis = S.train.filter(t => t.etat === 'juste').length;
    remplace(entete,
      h('section', { class: 'panel ecran' }, h('label', { for: 'nom' }, 'Nom à imprimer sur le bilan ', nom),
        h('p', { class: 'note' }, 'Le nom n’est utilisé que pour l’impression et le fichier exporté, sur ce poste. Transmettez vous-même le PDF à votre professeur par PRONOTE.'),
        h('div', { class: 'actions' }, h('button', { type: 'button', class: 'primaire', onclick: () => window.print() }, 'Imprimer ou enregistrer en PDF'),
          h('button', { type: 'button', onclick: exporter }, 'Exporter le fichier de reprise (.json)'), h('label', {}, 'Reprendre un bilan : ', importer)), etatImport),
      h('section', { class: 'panel' }, h('h2', {}, 'Synthèse'),
        h('p', {}, P && P.fini ? `Positionnement ${P.mode} : ${P.items.filter(i => i.etat === 'juste').length} justes, ${P.items.filter(i => i.etat === 'partiel').length} presque justes sur ${P.items.length} notions.` : 'Positionnement non passé.'),
        h('p', {}, `Entraînement : ${S.train.length} exercices tentés, ${reussis} réussis.`),
        h('table', {}, h('thead', {}, h('tr', {}, ['Notion', 'Maîtrise', 'Positionnement', 'Exercices réussis / tentés', 'QCM de cours'].map(t => h('th', {}, t)))),
          h('tbody', {}, D.notions.filter(n => m[n.id] !== null || S.qcm[n.id]).map(n => {
            const p = P && P.fini && P.items.find(i => i.notion === n.id), t = S.train.filter(x => x.notion === n.id);
            return h('tr', {}, h('td', {}, `${n.id} ${n.libelle}`), h('td', { class: 'n' }, m[n.id] === null ? '–' : Math.round(100 * m[n.id]) + ' %'),
              h('td', {}, p ? ({ juste: 'juste', partiel: 'presque' }[p.etat] || 'à travailler') : '–'), h('td', { class: 'n' }, `${t.filter(x => x.etat === 'juste').length} / ${t.length}`),
              h('td', { class: 'n' }, S.qcm[n.id] ? `${S.qcm[n.id].justes} / ${S.qcm[n.id].total}` : '–'));
          })))),
      h('section', { class: 'panel' }, h('h2', {}, 'Priorités de travail'),
        ordre.length ? h('ol', {}, ordre.map(id => h('li', {}, `${id} ${lib(id)}`))) : h('p', { class: 'muted' }, 'Aucune notion évaluée sous 75 %.')),
      panneauProgression(vueBilan),
      h('p', { class: 'note' }, `CP5LabStudio ${D.version} · séance ouverte le ${new Date(S.debut).toLocaleString('fr-FR')} · bilan établi sans IA, à partir des réponses saisies sur ce poste.`));
  }

  // ---------- Accueil : le parcours de révision en six étapes ----------
  function vueAccueil() {
    const m = maitrise(), evaluees = Object.values(m).filter(v => v !== null).length, ordre = parcours();
    const P = S.pos && S.pos.fini, faits = S.train.length;
    const etape = (num, titre, texte, lien, libelle, fait) => h('li', { class: 'etape' + (fait ? ' faite' : '') },
      h('div', { class: 'num', 'aria-hidden': 'true' }, String(num)), h('div', {}, h('h3', {}, titre), h('p', {}, texte),
        h('a', { class: 'bouton' + (fait ? '' : ' primaire'), href: lien }, libelle)));
    remplace(h('h1', {}, 'Réviser la physique de l’épreuve E4'),
      h('p', { class: 'muted' }, 'BTS CIEL option A (informatique et réseaux) · tout fonctionne sur ce poste, sans compte et sans IA ; l’assistant IA est facultatif.'),
      h('ol', { class: 'etapes' },
        etape(1, 'Se positionner', P ? `Positionnement ${S.pos.mode} passé : ${S.pos.items.filter(i => i.etat === 'juste').length} justes sur ${S.pos.items.length}.` : 'Une question courte par notion pour savoir où vous en êtes (15 à 25 min).', '#positionnement', P ? 'Revoir les résultats' : 'Commencer', P),
        etape(2, 'Suivre mon parcours', evaluees ? (ordre.length ? `${ordre.length} notions à retravailler, dans l’ordre conseillé.` : 'Toutes les notions évaluées sont maîtrisées.') : 'Disponible après le positionnement.', '#parcours', 'Voir mon parcours', false),
        etape(3, 'Apprendre le cours', 'Les 26 notions de physique des annales, avec le cours du laboratoire, la méthode et les erreurs classiques.', '#notions', 'Ouvrir les notions', false),
        etape(4, 'Pratiquer en laboratoire', 'Missions contextualisées (data center, usine, réseau radio…) avec bancs de mesure simulés.', '/labo/', 'Ouvrir le laboratoire', false),
        etape(5, 'S’entraîner', faits ? `${faits} exercices tentés, ${S.train.filter(t => t.etat === 'juste').length} réussis.` : 'Exercices à valeurs aléatoires, corrigés par le moteur de calcul, avec aide en 7 étapes.', ordre.length ? '#parcours' : '#notions', 'S’entraîner', false),
        etape(6, 'Passer un sujet blanc', 'Sujets d’entraînement IR (1 h 30) générés avec corrigé et barème, ciblés sur vos priorités depuis Mon parcours, ou annales officielles.', '/labo/#sujets', 'Ouvrir les sujets blancs', false),
        etape(7, 'Faire mon bilan', 'Bilan imprimable en PDF à transmettre à votre professeur par PRONOTE, et fichier de reprise.', '#bilan', 'Mon bilan', false)),
      panneauProgression(vueAccueil),
      h('section', { class: 'panel' }, h('h2', {}, 'Annales et statistiques'),
        h('p', {}, `${D.sujets.length} sujets officiels E4 (BTS SN et CIEL), ${D.questions.length} questions de physique classées par notion.`),
        h('div', { class: 'actions' }, h('a', { class: 'bouton', href: '#annales' }, 'Annales'), h('a', { class: 'bouton', href: '#questions' }, 'Questions'),
          h('a', { class: 'bouton', href: '#tableau' }, 'Statistiques'), h('a', { class: 'bouton', href: '#matrice' }, 'Matrice sujets × notions'))));
  }

  // ---------- Routage ----------
  function render() {
    if (!D) return;
    const [vue, ...args] = (location.hash.replace(/^#/, '') || 'accueil').split('/');
    for (const a of document.querySelectorAll('nav a')) { if (a.dataset.vue === vue || (a.dataset.vue === 'notions' && /^(notion|exercice)$/.test(vue)) || (a.dataset.vue === 'tableau' && vue === 'matrice')) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
    tip.hidden = true;
    sauver();
    ({ accueil: vueAccueil, tableau: vueTableau, matrice: vueMatrice, questions: vueQuestions, annales: vueAnnales, lecteur: vueLecteur, positionnement: vuePositionnement, parcours: vueParcours, bilan: vueBilan, notions: vueNotions, notion: vueNotion, exercice: vueExercice, assistant: vueAssistant, consommation: vueConsommation }[vue] || vueAccueil)(args);
  }
  addEventListener('hashchange', () => { render(); main.focus({ preventScroll: true }); scrollTo(0, 0); });
  fetch('/api/donnees.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(d => {
    D = d; $('#version').textContent = 'version ' + d.version; restaurer(); render();
  }).catch(e => { remplace(h('div', { class: 'panel vide-msg' }, 'Données E4 indisponibles (' + e.message + '). Vérifier le service e4.')); });
})();
