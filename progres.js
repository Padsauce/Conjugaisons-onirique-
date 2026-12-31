/* Les progrès d'un joueur : la courbe de son meilleur résultat par jour, semaine ou mois, pour un temps et une durée. */
'use strict';
const Progres = (() => {
const DUREES = ['10 points', '1 min', '2 min'], PAS = [['j', 'Jour'], ['s', 'Semaine'], ['m', 'Mois']], MAX = 12;
const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };
let pas = 'j', choisi = -1;
function periode(t) {
  const d = new Date(t); d.setHours(12, 0, 0, 0);
  if (pas === 's') d.setDate(d.getDate() - (d.getDay() + 6) % 7);
  if (pas === 'm') d.setDate(1);
  return d.getTime();
}
const nomP = (t, long) => new Date(t).toLocaleDateString('fr-FR', pas === 'm' ? { month: long ? 'long' : 'short', year: long ? 'numeric' : undefined } : { day: 'numeric', month: long ? 'long' : 'numeric' });
/* o : { boite, m (temps), d (durée), dit (écrit une valeur), change (appelée avec les nouveaux choix) } */
function montre(o) {
  const { boite, m, d, dit } = o, l = Profils.parties().filter(r => r.m === m && r.d === d && r.n === 3), tout = Profils.parties();
  const mieux = d ? Math.max : Math.min, groupes = new Map();
  l.forEach(r => { const k = periode(r.t), g = groupes.get(k) || { k, v: r.v, n: 0, somme: 0 }; g.v = mieux(g.v, r.v); g.n++; g.somme += r.v; groupes.set(k, g); });
  const pts = [...groupes.values()].sort((a, b) => a.k - b.k).slice(-MAX);
  boite.textContent = '';
  const ok = tout.reduce((s, r) => s + r.ok, 0), ko = tout.reduce((s, r) => s + r.ko, 0), modes = Verbes.TEMPS.map(t => t.id).concat('medley');
  boite.append(tuiles([[tout.length, tout.length > 1 ? 'parties' : 'partie'], [ok + ko ? Math.round(100 * ok / (ok + ko)) + ' %' : '–', 'de réussite'], [modes.filter(Profils.fleurie).length + ' / 17', 'fleurs'], [modes.reduce((s, x) => s + Profils.etoiles(x).filter(Boolean).length, 0) + ' / 51', 'étoiles']]));
  const lab = el('label', '', 'Temps'); lab.htmlFor = 'pTemps'; const s = el('select'); s.id = 'pTemps';
  modes.forEach(x => { const p = el('option', '', x === 'medley' ? 'Medley' : Verbes.parId[x].mode + ', ' + Verbes.parId[x].nom.toLowerCase()); p.value = x; p.selected = x === m; s.append(p); });
  s.onchange = () => { choisi = -1; o.change(s.value, d); };
  boite.append(lab, s, choix(DUREES.map((n, i) => [i, n]), d, 'Mode de jeu', i => { choisi = -1; o.change(m, i); }));
  if (!pts.length) { boite.append(el('p', 'rien', 'Pas encore de partie ici. Ta courbe commencera à la première !')); return; }
  boite.append(choix(PAS, pas, 'Regrouper par', k => { pas = k; choisi = -1; montre(o); }));
  if (choisi < 0 || choisi >= pts.length) choisi = pts.length - 1;
  boite.append(el('h3', '', d ? 'Meilleur score (points)' : 'Meilleur temps (plus bas, c’est mieux)'));
  const graphe = el('div', 'graphe'), detail = el('p', 'detail'); detail.setAttribute('aria-live', 'polite');
  const dessine = () => {
    const W = 340, H = 170, g = 14, dr = 14, h = 26, b = 24, vs = pts.map(p => p.v), bas = Math.min(...vs), lo = d ? 0 : bas - Math.max((Math.max(...vs) - bas) * .35, bas * .15), hi = Math.max(...vs, lo + 1) * (d ? 1.1 : 1.04);
    const x = i => pts.length === 1 ? W / 2 : g + 14 + i * (W - g - dr - 28) / (pts.length - 1), y = v => h + (hi - v) / (hi - lo) * (H - h - b), rec = mieux(...vs), iR = vs.lastIndexOf(rec);
    const pasT = Math.ceil(pts.length / 6);
    graphe.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Courbe des progrès"><path d="M${g} ${H - b}H${W - dr}" stroke="#c9d3c4"/>${pts.length > 1 ? `<path d="M${pts.map((p, i) => x(i).toFixed(1) + ' ' + y(p.v).toFixed(1)).join('L')}" fill="none" stroke="#1f6a45" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>` : ''}
      <path d="M${x(choisi)} ${h - 6}V${H - b}" stroke="#9db3a2" stroke-dasharray="3 4"/>
      ${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="${i === choisi ? 7 : 5}" fill="${i === choisi ? '#d92652' : '#1f6a45'}" stroke="#fffaf0" stroke-width="2"/>${(pts.length - 1 - i) % pasT ? '' : `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${nomP(p.k)}</text>`}<rect data-i="${i}" tabindex="0" role="button" aria-label="${nomP(p.k, true)} : ${dit(d, p.v)}" x="${x(i) - Math.max(13, (W - 56) / pts.length / 2)}" y="0" width="${Math.max(26, (W - 56) / pts.length)}" height="${H}" fill="transparent"/>`).join('')}
      <text class="fort" x="${Math.max(34, Math.min(W - 34, x(iR)))}" y="${d ? Math.max(14, y(rec) - 12) : y(rec) + 21}" text-anchor="middle">⭐ ${dit(d, rec)}</text></svg>`;
    const p = pts[choisi]; detail.textContent = nomP(p.k, true) + ' : ' + dit(d, p.v) + ' au mieux, ' + dit(d, Math.round(p.somme / p.n)) + ' en moyenne, ' + p.n + (p.n > 1 ? ' parties.' : ' partie.');
  };
  graphe.addEventListener('pointerdown', e => prend(e)); graphe.addEventListener('pointerover', e => prend(e)); graphe.addEventListener('focusin', e => prend(e));
  function prend(e) { const r = e.target.closest('rect'); if (r && +r.dataset.i !== choisi) { choisi = +r.dataset.i; const f = e.type === 'focusin'; dessine(); if (f) { graphe.querySelector(`rect[data-i="${choisi}"]`).focus(); } } }
  dessine(); boite.append(graphe, detail);
  const prem = pts[0].v, der = pts[pts.length - 1].v, diff = d ? der - prem : prem - der;
  const tab = el('details'), tb = el('table'), pc = tab.appendChild(el('summary', '', 'Voir en tableau')); void pc;
  tb.innerHTML = '<thead><tr><th>Période</th><th>Meilleur</th><th>Parties</th></tr></thead>'; const corps = el('tbody');
  [...pts].reverse().forEach(p => { const tr = el('tr'); tr.append(el('td', '', nomP(p.k, true)), el('td', '', dit(d, p.v)), el('td', '', p.n)); corps.append(tr); }); tb.append(corps); tab.append(tb);
  boite.append(tuiles([[l.length, l.length > 1 ? 'parties ici' : 'partie ici'], [dit(d, mieux(...l.map(r => r.v))), 'record'], [pts.length < 2 ? '–' : (diff >= 0 ? '+ ' : '− ') + (d ? Math.abs(diff) + ' pt' : (Math.abs(diff) / 1000).toFixed(1).replace('.', ',') + ' s'), diff >= 0 ? 'de progrès' : 'depuis le début']]), tab);
}
function tuiles(l) { const b = el('div', 'tuiles'); l.forEach(([v, n]) => { const t = el('div'); t.append(el('b', '', v), el('span', '', n)); b.append(t); }); return b; }
function choix(l, actif, nom, f) { const b = el('div', 'seg clair'); b.setAttribute('role', 'group'); b.setAttribute('aria-label', nom); l.forEach(([k, n]) => { const x = el('button', '', n); x.setAttribute('aria-pressed', k === actif); x.onclick = () => f(k); b.append(x); }); return b; }
return { montre };
})();
