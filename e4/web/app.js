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
    main.replaceChildren(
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
    main.replaceChildren(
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
    main.replaceChildren(h('h1', {}, 'Questions de physique'), filtres, compte, h('div', { class: 'liste-q' }, liste, detail));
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
    main.replaceChildren(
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
    if (!p) { main.replaceChildren(h('div', { class: 'panel vide-msg' }, 'Document inconnu du catalogue.')); return; }
    const zone = h('div', { class: 'lecteur' });
    main.replaceChildren(h('h1', {}, `${sid} · ${p.libelle}`),
      h('div', { class: 'actions' }, h('button', { type: 'button', onclick: () => history.back() }, 'Retour'),
        h('a', { href: p.url + '#page=' + page, target: '_blank', rel: 'noopener' }, 'Ouvrir dans un nouvel onglet'),
        p.type === 'corrige' ? h('span', { class: 'badge warn' }, 'corrigé officiel') : null),
      zone);
    if (!p.disponible) { zone.append(h('div', { class: 'panel vide-msg' }, 'Ce document n’est pas encore importé sur ce poste. Lancer Importer-Annales.cmd' + (p.type === 'corrige' ? ' telecharger --corriges' : '') + ', puis recharger la page.')); return; }
    zone.append(h('iframe', { src: p.url + '#page=' + page, title: `${sid}, ${p.libelle}, page ${page}` }));
  }

  // ---------- Routage ----------
  function render() {
    if (!D) return;
    const [vue, ...args] = (location.hash.replace(/^#/, '') || 'tableau').split('/');
    for (const a of document.querySelectorAll('nav a')) { if (a.dataset.vue === vue) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
    tip.hidden = true;
    ({ tableau: vueTableau, matrice: vueMatrice, questions: vueQuestions, annales: vueAnnales, lecteur: vueLecteur }[vue] || vueTableau)(args);
  }
  addEventListener('hashchange', () => { render(); main.focus({ preventScroll: true }); scrollTo(0, 0); });
  fetch('/api/donnees.json', { cache: 'no-store' }).then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(d => {
    D = d; $('#version').textContent = 'version ' + d.version; render();
  }).catch(e => { main.replaceChildren(h('div', { class: 'panel vide-msg' }, 'Données E4 indisponibles (' + e.message + '). Vérifier le service e4.')); });
})();
