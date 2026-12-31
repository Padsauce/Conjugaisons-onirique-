/* Jetons, boutique, ouverture des sachets, carnet et vitrine. */
'use strict';
const Collection = (() => {
const $ = s => document.querySelector(s), S = Magie.sons;
const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const jour = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const milieu = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
/* Trois jetons : pollen, rosée, gemme de lune */
const JETONS = {
  g: ['pollen', '<circle cx="12" cy="12" r="10" fill="#e79a00"/><circle cx="12" cy="11.500" r="9" fill="#ffcf33"/><circle cx="9" cy="9" r="2" fill="#e79a00"/><circle cx="15" cy="9" r="2" fill="#e79a00"/><circle cx="12" cy="14.500" r="2" fill="#e79a00"/><path d="M5 9q2-5 7-5.500" stroke="#fff6c7" stroke-width="1.800" fill="none" stroke-linecap="round"/>'],
  r: ['rosée', '<path d="M12 1.500C16 8 20 11 20 15.500A8 7.500 0 0 1 4 15.500C4 11 8 8 12 1.500z" fill="#2f9ee0"/><path d="M12 1.500C15 8 17 12 14 22.800A8 7.500 0 0 0 20 15.500C20 11 16 8 12 1.500z" fill="#1c74b8"/><path d="M7.500 15q.5 3 3 4" stroke="#d6f2ff" stroke-width="2" fill="none" stroke-linecap="round"/>'],
  m: ['gemmes de lune', '<path d="M6 3h12l5 7-11 12L1 10z" fill="#a66bf0"/><path d="M12 22l5-12h6z" fill="#6a35b8"/><path d="M6 3h12l-1 7H7z" fill="#d6b5ff"/><path d="M12 22L7 10h10z" fill="#8b4bd0"/>']
};
const jeton = k => `<svg class="jeton" viewBox="0 0 24 24" role="img" aria-label="${JETONS[k][0]}">${JETONS[k][1]}</svg>`;
const somme = (k, n) => `<span class="somme">${jeton(k)}${n}</span>`;

/* ---------- Gagner ---------- */
function gagne(boite, o) {
  const w = Profils.bourse(); boite.textContent = ''; if (!w) return;
  const g = { g: o.ok ? o.pollen + Math.round(o.perf * 8) : 0, r: (o.record ? 1 : 0) + (o.perf >= .8 ? 1 : 0) + (o.etoile ? 2 : 0), m: o.perf >= .8 ? 1 : 0 };
  const quoi = [];
  if (o.etoile) quoi.push('nouvelle étoile');
  if (o.ok && w.gemme !== jour()) { w.gemme = jour(); g.m++; quoi.push('première partie du jour'); }
  if (o.perf >= .8) quoi.push('score exceptionnel');
  let i = 0;
  for (const k of 'grm') if (g[k]) { w[k] += g[k]; const s = el('span', 'gain'); s.innerHTML = jeton(k) + '+' + g[k]; s.style.animationDelay = .5 + i * .2 + 's'; boite.append(s); const n = i++; setTimeout(() => S.piece(0), 500 + n * 200); }
  if (quoi.length) boite.append(el('small', '', 'Bonus : ' + quoi.join(', ') + '.'));
  Profils.sauve(); $('#endColl').textContent = pret() ? 'Ouvrir un sachet' : 'Ma collection'; $('#endColl').classList.toggle('neuf', pret());
}

/* ---------- Boutique ---------- */
const SACHETS = {
  promo: { nom: 'Graines du jour', txt: '3 cartes. Un sachet offert chaque jour.', c: ['#7fd6a0', '#4caf78'], tirage: [0, 1, 2] },
  classic: { nom: 'Sachet de graines', txt: '5 cartes, dont au moins une peu commune.', c: ['#ff9ec2', '#e8659a'], prix: { g: 60 }, tirage: [0, 0, 1, 3, 4] },
  star: { nom: 'Sachet de lune', txt: '5 cartes, dont une épique ou légendaire garantie.', c: ['#7a55d6', '#4e2f9e'], prix: { m: 3 }, tirage: [0, 1, 1, 2, 'EL'] },
  box: { nom: 'Bouton magique', txt: 'Il s’ouvre sur une figurine pour ta vitrine.', c: ['#ffd95a', '#f0a500'], prix: { r: 6 } }
};
const gratuit = (k, w) => k === 'promo' ? w.jour !== jour() : k === 'classic' && w.sachets > 0;
const peut = (k, w) => gratuit(k, w) || !!SACHETS[k].prix && Object.entries(SACHETS[k].prix).every(([j, n]) => w[j] >= n);
const pret = () => { const w = Profils.bourse(); return !!w && Object.keys(SACHETS).some(k => peut(k, w)); };
const sachet = k => { const { c } = SACHETS[k]; return k === 'box'
  ? `<svg viewBox="0 0 100 130" aria-hidden="true"><path d="M50 84v44" stroke="#1f6a45" stroke-width="8"/><path d="M50 120c14-20 30-20 38-16c-6 14-22 22-38 16z" fill="#2f8a58"/><path d="M50 6C16 30 14 70 32 90h36c18-20 16-60-18-84z" fill="${c[1]}"/><path d="M50 6C30 34 30 70 42 92h16c12-22 12-58-8-86z" fill="${c[0]}"/><path d="M28 74q10 18 22 20q12-2 22-20q4 22-22 28q-26-6-22-28z" fill="#2f8a58"/><text x="50" y="66" text-anchor="middle" font-size="34" font-weight="800" fill="#7a4a00">?</text></svg>`
  : `<svg viewBox="0 0 100 130" aria-hidden="true"><path d="M8 14l6-6 7 6 7-6 7 6 7-6 8 6 8-6 7 6 7-6 7 6 7-6 6 6v104a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6z" fill="${c[0]}"/><path d="M68 12l4-4 7 6 7-6 6 6v104a6 6 0 0 1-6 6H40C70 100 80 50 68 12z" fill="${c[1]}"/><path d="M8 24h84" stroke="#fffaf0" stroke-width="2.500" stroke-dasharray="5 4"/><circle cx="50" cy="70" r="33" fill="#fffaf0"/><g transform="translate(50 70) scale(.62)">${tete('mystere')}</g></svg>`; };
const tire = (max, min = 0) => { let t = 0; for (let i = min; i <= max; i++) t += RARETES[i].w; let x = Math.random() * t; for (let i = min; i <= max; i++) if ((x -= RARETES[i].w) < 0) return i; return max; };
function tirage(k) {
  const pris = new Set(), rs = SACHETS[k].tirage.map(m => m === 'EL' ? tire(4, 3) : tire(m));
  if (k === 'classic' && !rs.some(Boolean)) rs[4] = 1;
  return rs.sort((a, b) => a - b).map(r => { const c = pick(CARTES.filter(x => x.r === r && !pris.has(x.no))); pris.add(c.no); return c; });
}
function achete(k) {
  const w = Profils.bourse(), s = SACHETS[k]; if (!w || !peut(k, w)) return;
  if (gratuit(k, w)) { if (k === 'promo') w.jour = jour(); else w.sachets--; }
  else for (const j in s.prix) w[j] -= s.prix[j];
  if (k === 'box') {
    const poids = [50, 30, 15, 4, 2], vus = [0, 1, 2, 3, 4]; let x = Math.random() * 101, r = 0; for (r of vus) if ((x -= poids[r]) < 0) break;
    const f = pick(FIGURINES.filter(q => q.r === r)), neuve = !w.figs[f.id]; w.figs[f.id] = (w.figs[f.id] || 0) + 1; Profils.sauve(); eclore(f, neuve);
  } else {
    const cs = tirage(k), neuves = cs.map(c => !w.cartes[c.no]);   // tout est enregistré avant l'animation : rien ne se perd si on quitte
    cs.forEach(c => { const q = w.cartes[c.no] || (w.cartes[c.no] = { n: 0, e: 0 }); q.n++; }); Profils.sauve(); ouvrir(k, cs, neuves);
  }
}

/* ---------- Dessin d'une carte ---------- */
const etoiles = r => `<span class="ra" role="img" aria-label="${RARETES[r].nom}">${'<i></i>'.repeat(r + 1)}</span>`;
function carte(c, e = 0, grand = false) {
  const h = CHAPITRES[c.ch], d = el('div', 'carte r' + c.r + ' e' + e + (grand ? ' grand' : '')); d.style.cssText = `--c:${h.c};--f:${h.f};--r:${RARETES[c.r].c}`;
  const mot = /^[\p{L}\d+/!…^’ ]+$/u.test(c.s) && c.ch !== 'T';
  const art = c.ch === 'T' ? `<svg viewBox="-50 -50 100 100" aria-hidden="true">${tete(c.s)}</svg>`
    : `<svg viewBox="-50 -50 100 100" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<path transform="rotate(${i * 45})" fill="var(--f)" d="M0 0C-24-14-23-47 0-49S24-14 0 0z"/>`).join('')}<circle r="29" fill="#fffaf0"/></svg><span class="signe${mot ? ' mot' : ''}"></span>`;
  d.innerHTML = `<div class="haut"><span>${c.no}</span>${etoiles(c.r)}</div><div class="art">${art}</div><b class="nom"></b>${grand ? '<span class="date"></span><p class="txt"></p><span class="pied"></span>' : ''}${e ? '<span class="reflet"></span>' : ''}`;
  const s = d.querySelector('.signe'); if (s) { s.textContent = c.s; if (mot && c.s.length > 3) s.style.fontSize = (grand ? 40 : 62) / c.s.length + 'cqw'; }
  d.querySelector('.nom').textContent = c.nom;
  if (grand) { d.querySelector('.date').textContent = c.date; d.querySelector('.txt').textContent = c.txt; d.querySelector('.pied').textContent = h.nom + ' · ' + RARETES[c.r].nom + (e ? ' · ' + EFFETS[e] : ''); }
  return d;
}

/* ---------- Ouvertures ---------- */
const scene = $('#ouvre'); let retour = null;
const ecrans = () => document.querySelectorAll('main');
function entre() { retour = document.activeElement; scene.textContent = ''; scene.hidden = false; ecrans().forEach(m => { m.inert = true; }); document.body.dataset.magie = 3; Magie.sol = innerHeight; Magie.niveau = 3; }
function sort() { scene.hidden = true; scene.textContent = ''; ecrans().forEach(m => { m.inert = false; }); document.body.dataset.magie = 2; Magie.niveau = 2; affiche(); if (retour && retour.isConnected) retour.focus(); else $('#o' + onglet[0].toUpperCase()).focus(); }
const COUL = r => [[RARETES[r].c, '#ffffff'], ['#6fe0a0', '#ffffff'], ['#6db8ff', '#ffffff', '#c9f2ff'], ['#c48bff', '#ff8ad0', '#ffffff'], ['#ffe14d', '#ffffff', '#ffb347', '#ff8ad0']][r];
function feter(e, r) { const [x, y] = milieu(e); Magie.eclat(x, y, 12 + r * 16, .7 + r * .2, COUL(r)); if (r > 1) Magie.anneau(x, y, COUL(r)[0], 90 + r * 45); if (r > 2) { Magie.petales(x, y, 26, COUL(r), 1.2); Magie.papillons(x, y, 5); } S.carte(r); }
function ouvrir(k, cs, neuves) {
  entre();
  const b = el('button', 'sachet'); b.innerHTML = sachet(k); b.setAttribute('aria-label', 'Ouvrir : ' + SACHETS[k].nom);
  scene.append(el('h2', '', SACHETS[k].nom), b, el('p', '', 'Touche le sachet pour l’ouvrir')); b.focus();
  b.onclick = () => {
    b.onclick = null; b.classList.add('ouvert'); S.dechire(); const [x, y] = milieu(b);
    setTimeout(() => { Magie.eclat(x, y, 50, 1.4); Magie.petales(x, y, 40, [...SACHETS[k].c, '#ffffff'], 1.3); Magie.anneau(x, y, '#fff6b8', 220); }, 320);
    setTimeout(() => montrer(cs, neuves), 640);
  };
}
function montrer(cs, neuves) {
  scene.textContent = ''; const g = el('div', 'main n' + cs.length), go = el('button', 'go', 'Tout retourner'); let reste = cs.length;
  const p = el('p', '', 'Touche une carte pour la retourner');
  const boutons = cs.map((c, i) => {
    const b = el('button', 'dos'); b.style.animationDelay = i * .09 + 's'; b.setAttribute('aria-label', 'Carte cachée ' + (i + 1));
    b.innerHTML = `<span class="dosf r${c.r}">${fleur('mystere')}</span>`;
    b.retourne = () => {
      if (b.vue) return; b.vue = true; b.classList.add('vue'); b.setAttribute('aria-label', c.nom + ', ' + RARETES[c.r].nom + (neuves[i] ? ', nouvelle' : ''));
      setTimeout(() => { b.textContent = ''; b.append(carte(c)); if (neuves[i]) b.append(el('span', 'nouv', 'Nouvelle')); feter(b, c.r); }, 170);
      if (!--reste) { go.textContent = 'Ranger dans le carnet'; p.textContent = 'Touche une carte pour la lire'; }
    };
    b.onclick = () => b.vue ? fiche(c, true) : b.retourne(); g.append(b); return b;
  });
  go.onclick = () => { if (!reste) { sort(); return; } boutons.filter(b => !b.vue).forEach((b, i) => setTimeout(b.retourne, i * 320)); };
  scene.append(g, p, go); boutons[0].focus();
}
function eclore(f, neuve) {
  entre(); const b = el('button', 'sachet'); b.innerHTML = sachet('box'); b.setAttribute('aria-label', 'Ouvrir le bouton magique');
  const t = el('h2', '', 'Bouton magique'), p = el('p', '', 'Touche le bouton pour le faire éclore'); scene.append(t, b, p); b.focus();
  b.onclick = () => {
    b.onclick = null; b.classList.add('gonfle'); S.palier(); const [x, y] = milieu(b); Magie.eclat(x, y, 24, .8);
    setTimeout(() => {
      b.remove(); const d = el('div', 'socle r' + f.r); d.style.setProperty('--r', RARETES[f.r].c); d.innerHTML = f.svg; t.textContent = f.nom; p.textContent = f.txt; t.after(d);
      const go = el('button', 'go', 'Mettre dans la vitrine'); go.onclick = () => { onglet = 'vitrine'; sort(); };
      scene.append(el('p', 'pt', RARETES[f.r].nom + (neuve ? ' · Nouvelle !' : ' · Déjà dans ta vitrine')), go); go.focus(); feter(d, Math.max(2, f.r)); Magie.petales(x, y, 46, ['#ffd95a', '#ff8ad0', '#ffffff'], 1.4); S.fete();
    }, 900);
  };
}

/* ---------- Fiche d'une carte ---------- */
const RACHAT = [3, 10, 25, 60, 150], dlg = $('#fiche');
function fiche(c, simple) {
  const w = Profils.bourse(), q = w.cartes[c.no], doubles = q.n - 1;
  dlg.textContent = ''; const d = carte(c, q.e, true); dlg.append(d);
  const fin = el('button', 'plain', 'Fermer'); fin.onclick = () => dlg.close();
  if (!simple) {
    const p = el('p', 'info', doubles ? 'Tu as ' + doubles + ' double' + (doubles > 1 ? 's' : '') + '.' : 'Pas de double pour l’instant.'); dlg.append(p);
    if (q.e < 3) { const cout = q.e + 1, b = el('button', 'go', 'Rendre ' + EFFETS[q.e + 1].toLowerCase() + ' (' + cout + ' double' + (cout > 1 ? 's' : '') + ')'); b.disabled = doubles < cout; b.onclick = () => { q.n -= cout; q.e++; Profils.sauve(); affiche(); S.palier(); fiche(c); }; dlg.append(b); }
    if (doubles) { const b = el('button', 'plain'); b.innerHTML = 'Échanger un double contre ' + somme('g', RACHAT[c.r]); b.onclick = () => { q.n--; w.g += RACHAT[c.r]; Profils.sauve(); S.piece(0); affiche(); fiche(c); }; dlg.append(b); }
  }
  dlg.append(fin); if (!dlg.open) dlg.showModal();
}
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
function ficheFig(f, n) {
  dlg.textContent = ''; const d = el('div', 'socle r' + f.r); d.style.setProperty('--r', RARETES[f.r].c); d.innerHTML = f.svg;
  const fin = el('button', 'plain', 'Fermer'); fin.onclick = () => dlg.close(); dlg.append(d, el('h2', '', f.nom), el('p', 'info', f.txt), el('p', 'info', RARETES[f.r].nom + (n > 1 ? ' · ' + n + ' exemplaires' : ''))); 
  if (n > 1) { const w = Profils.bourse(), b = el('button', 'plain'); b.innerHTML = 'Échanger un double contre ' + somme('r', f.r + 1); b.onclick = () => { w.figs[f.id]--; w.r += f.r + 1; Profils.sauve(); S.piece(0); affiche(); ficheFig(f, w.figs[f.id]); }; dlg.append(b); }
  dlg.append(fin); if (!dlg.open) dlg.showModal();
}

/* ---------- Les trois onglets ---------- */
let onglet = 'boutique';
function affiche(o) {
  if (o && o !== onglet) $('#contenu').scrollTop = 0; if (o) onglet = o;
  const w = Profils.bourse(), c = $('#contenu'), y = c.scrollTop; if (!w) return;
  $('#bourse').innerHTML = [...'grm'].map(k => somme(k, w[k])).join('');
  document.querySelectorAll('.onglets button').forEach(b => { b.setAttribute('aria-selected', b.dataset.o === onglet); });
  c.textContent = ''; ({ boutique, carnet, vitrine })[onglet](c, w); c.scrollTop = y;
}
$('.onglets').onclick = e => { const b = e.target.closest('button'); if (b) { S.touche(); affiche(b.dataset.o); } };
$('.onglets').onkeydown = e => { const bs = [...e.currentTarget.children], i = bs.indexOf(e.target), d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const b = bs[(i + d + 3) % 3]; b.focus(); affiche(b.dataset.o); } };
function boutique(c, w) {
  const g = el('div', 'rayon');
  for (const k in SACHETS) {
    const s = SACHETS[k], ok = peut(k, w), a = el('article', ok ? 'ok' : ''), b = el('button', 'go');
    a.innerHTML = sachet(k); a.append(el('h3', '', s.nom), el('p', '', s.txt));
    if (gratuit(k, w)) b.textContent = 'Offert'; else if (!s.prix) b.textContent = 'Demain'; else b.innerHTML = Object.entries(s.prix).map(([j, n]) => somme(j, n)).join('');
    b.setAttribute('aria-label', s.nom + ' : ' + (gratuit(k, w) ? 'offert' : s.prix ? Object.entries(s.prix).map(([j, n]) => n + ' ' + JETONS[j][0]).join(', ') : 'revient demain'));
    b.disabled = !ok; b.onclick = () => achete(k); a.append(b); g.append(a);
  }
  const aide = el('div', 'bed aide'); aide.innerHTML = '<h2>Gagner des jetons</h2>' + [['g', 'Le pollen vient à chaque partie. Les verbes difficiles en donnent trois fois plus.'], ['r', 'La rosée récompense une nouvelle étoile, un record battu ou un score exceptionnel.'], ['m', 'Une gemme de lune pour ta première partie du jour et pour chaque score exceptionnel.']].map(([k, t]) => `<p>${jeton(k)}<span>${t}</span></p>`).join('');
  c.append(g, aide);
}
function carnet(c, w) {
  const nb = Object.keys(w.cartes).length; c.append(el('p', 'total', nb + (nb > 1 ? ' cartes' : ' carte') + ' sur ' + CARTES.length));
  for (const k in CHAPITRES) {
    const l = CARTES.filter(x => x.ch === k), s = el('section', 'bed'), g = el('div', 'planche'); s.append(el('h2', '', CHAPITRES[k].nom + ' · ' + l.filter(x => w.cartes[x.no]).length + ' / ' + l.length), g);
    for (const x of l) { const q = w.cartes[x.no];
      if (q) { const b = el('button', 'case'); b.append(carte(x, q.e)); if (q.n > 1) b.append(el('span', 'fois', '×' + q.n)); b.onclick = () => fiche(x); g.append(b); }
      else { const v = el('div', 'vide r' + x.r, x.no); v.setAttribute('aria-label', 'Carte ' + x.no + ' à trouver'); v.setAttribute('role', 'img'); g.append(v); } }
    c.append(s);
  }
}
function vitrine(c, w) {
  const nb = FIGURINES.filter(f => w.figs[f.id]).length; c.append(el('p', 'total', nb + (nb > 1 ? ' figurines' : ' figurine') + ' sur ' + FIGURINES.length));
  const g = el('div', 'etageres');
  for (const f of FIGURINES) { const n = w.figs[f.id] || 0, b = el(n ? 'button' : 'div', 'fig' + (n ? '' : ' cache')); b.style.setProperty('--r', RARETES[f.r].c); b.innerHTML = f.svg; b.append(el('b', '', n ? f.nom : '?')); if (n > 1) b.append(el('span', 'fois', '×' + n)); if (n) b.onclick = () => ficheFig(f, n); g.append(b); }
  c.append(g);
}
/* Le bouton de l'accueil : cartes trouvées et jetons */
function resume() {
  const w = Profils.bourse(); if (!w) return '';
  return `<span class="mc"><b>Ma collection</b><small>${Object.keys(w.cartes).length} / ${CARTES.length} cartes</small></span><span class="mj">${[...'grm'].map(k => somme(k, w[k])).join('')}</span>`;
}
return { gagne, affiche, pret, tirage, resume, somme };
})();
