/* Le jeu : menu, partie, écran de fin. */
'use strict';
const moi = document.currentScript.src;
{
const NOM = 'Conjugaisons oniriques';   // nom provisoire : à changer ici, dans index.html (title) et manifest.webmanifest
const $ = s => document.querySelector(s), pick = a => a[Math.floor(Math.random() * a.length)];
const T = Verbes.TEMPS, S = Magie.sons;
const nomTemps = id => id === 'medley' ? 'Medley' : Verbes.parId[id].mode + ', ' + Verbes.parId[id].nom.toLowerCase();
const OPT = { du: ['10 points', '1 min', '2 min'] }, SEC = [0, 60, 120];
const garde = Store.get('cj.choix', {}) || {};
const sel = { m: garde.m === 'medley' || Verbes.parId[garde.m] ? garde.m : 'pres', du: [0, 1, 2].includes(garde.du) ? garde.du : 0 };
let ecran = 'menu', G = null, run = 0;

$('#paysage').innerHTML = PAYSAGE; document.querySelectorAll('.fee').forEach(f => { f.innerHTML = FEE; });
document.querySelectorAll('.logo').forEach(n => { n.textContent = NOM; });
/* la barre du navigateur suit la couleur du ciel */
new MutationObserver(() => { const c = ['#ffb7d0', '#b66fd6', '#33237f', '#140f45'][document.body.dataset.magie]; $('meta[name="theme-color"]').content = document.documentElement.style.backgroundColor = c; }).observe(document.body, { attributeFilter: ['data-magie'] });
const magie = n => { document.body.dataset.magie = n; Magie.niveau = n; };
function sol() {
  const y = ecran === 'game' ? $('#card').getBoundingClientRect().top + 14 : ecran === 'menu' ? $('#beds').getBoundingClientRect().top + 24 : ecran === 'intro' ? $('.regles').getBoundingClientRect().top + 60 : ecran === 'coll' ? $('#contenu').getBoundingClientRect().top + 60 : innerHeight;
  document.documentElement.style.setProperty('--sol', Math.max(0, innerHeight - y) + 'px'); Magie.sol = Math.max(0, y);
}
function montre(id) { ecran = id; ['intro', 'menu', 'game', 'end', 'coll'].forEach(s => { $('#' + s).hidden = s !== id; }); sol(); }
addEventListener('resize', () => { sol(); if (ecran === 'game') placeFee(); });
$('#menu').addEventListener('scroll', sol, { passive: true });
if (document.fonts) document.fonts.ready.then(sol);

const FIN_PENDANT = true;   // true : la fin de la phrase est visible pendant l'exercice ; false : seulement à la solution
const MIXTE = 3;   // les parties d'avant la fusion des niveaux portent n = 0, 1 ou 2
/* ---------- Menu ---------- */
const fmt = ms => { const s = ms / 1000, m = Math.floor(s / 60); return (m ? m + ' min ' : '') + (m ? Math.floor(s % 60) : s.toFixed(1).replace('.', ',')) + ' s'; };
const dit = (d, v) => d ? v + (v > 1 ? ' points' : ' point') : fmt(v);
const etoiles = m => { const e = Profils.etoiles(m); return `<span class="et" role="img" aria-label="${e.filter(Boolean).length} étoile(s) sur 3">${e.map(o => `<i class="${o ? 'on' : ''}"></i>`).join('')}</span>`; };
const cache = m => Profils.fleurie(m) ? m : 'mystere';
function lits() {
  const cell = t => `<button class="t" data-m="${t.id}" aria-pressed="${sel.m === t.id}">${fleur(cache(t.id))}${t.nom}${etoiles(t.id)}</button>`;
  const lit = m => `<div><h2>${m}</h2><div class="row">${T.filter(t => t.mode === m).map(cell).join('')}</div></div>`;
  $('#beds').innerHTML = `<button class="t mix" data-m="medley" aria-pressed="${sel.m === 'medley'}">${fleur(cache('medley'))}Medley${etoiles('medley')}</button>` + lit('Indicatif') + `<div class="pair">${lit('Conditionnel')}${lit('Impératif')}</div>` + lit('Subjonctif');
}
function choix() {
  Store.set('cj.choix', sel);
  document.querySelectorAll('.t').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === sel.m));
  for (const k in OPT) $('#' + k).innerHTML = OPT[k].map((t, i) => `<button id="${k}${i}" data-i="${i}" aria-pressed="${sel[k] === i}">${t}</button>`).join('');
  const p = Profils.courant(), r = p && Profils.record(p.id, sel.m, MIXTE, sel.du);
  $('#note').textContent = (sel.m === 'medley' ? 'Medley, ' + T.length + ' temps mélangés. ' : nomTemps(sel.m) + '. ') + (Profils.fleurie(sel.m) ? 'Ta fleur : ' + FLEURS[sel.m][0] + '. ' : 'Atteins 10 points pour faire fleurir ta graine. ') +
    (Profils.fleurie(sel.m) && !Profils.etoiles(sel.m)[sel.du] ? 'Vise ' + (sel.du === 2 ? 20 : 10) + ' points pour une étoile.' : '');
  records();
}
/* ---------- Classement ---------- sorte : jour ou rec ; portee : fam ou tous */
const rang = { sorte: 'jour', portee: 'fam', m: sel.m, d: sel.du };
function rangs(ol, l, d, max) {
  const c = Profils.courant(), cle = c && EnLigne.nomCle(c.name), i0 = l.findIndex(x => EnLigne.nomCle(x.name) === cle); let place = 0;
  l.forEach((x, i) => {
    if (!i || x.v !== l[i - 1].v) place = i + 1; if (i >= max && i !== i0) return;
    const li = document.createElement('li'), m = document.createElement('span'), n = document.createElement('span'), s = document.createElement('b');
    m.className = 'rg'; m.textContent = place < 4 ? ['🥇', '🥈', '🥉'][place - 1] : place; n.className = 'n'; n.textContent = x.name; s.textContent = d < 0 ? x.v + ' ✓' : dit(d, x.v); if (i === i0) li.className = 'moi';
    li.append(m, Profils.avatar(x.p || { name: x.name, avatar: { kind: 'emoji', i: x.av } }), n, s); ol.append(li);
  });
}
const etatLigne = () => EnLigne.etat() === 'ok' ? '' : EnLigne.etat() === 'coupe' ? ' · hors ligne' : ' · connexion…';
const ou = f => f ? '👪 ' + f.nom : EnLigne.etat() === 'coupe' ? 'Sur cet appareil' : 'Tous les joueurs';
const segm = (l, actif, nom, attr) => `<div class="seg clair" role="group" aria-label="${nom}">${l.map(([k, t]) => `<button data-${attr}="${k}" aria-pressed="${k === actif}">${t}</button>`).join('')}</div>`;
/* Accueil : les trois premiers, de la famille s'il y en a une */
function records() {
  const box = $('#recs'), f = EnLigne.famille(), jour = rang.sorte === 'jour', l = jour ? EnLigne.duJour(f) : EnLigne.records(sel.m, sel.du, f);
  box.innerHTML = '<h2>Classement</h2>' + segm([['jour', '☀️ Aujourd’hui'], ['rec', '🏆 Records']], rang.sorte, 'Classement', 'sorte') + '<p class="petit"></p>';
  box.lastChild.textContent = (jour ? 'Bonnes réponses du jour' : nomTemps(sel.m) + ', ' + OPT.du[sel.du]) + ' · ' + ou(f) + etatLigne();
  if (l.length) { const ol = document.createElement('ol'); rangs(ol, l, jour ? -1 : sel.du, 3); box.append(ol); }
  else { const v = document.createElement('p'); v.className = 'rien'; v.textContent = (f ? 'Personne de ta famille n’a encore joué ' : 'Personne n’a encore joué ') + (jour ? 'aujourd’hui.' : 'ici.') + ' Lance la première partie !'; box.append(v); }
  const d = document.createElement('div'); d.className = 'duo'; d.innerHTML = '<button class="plain" data-va="tout">Tout voir</button><button class="plain" data-va="fam">👪 ' + (f ? 'Ma famille' : 'Famille') + '</button>'; box.append(d);
}
$('#recs').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.sorte) { rang.sorte = b.dataset.sorte; records(); $('#recs [data-sorte="' + rang.sorte + '"]').focus({ preventScroll: true }); } else if (b.dataset.va === 'fam') ouvreFamille(); else { rang.m = sel.m; rang.d = sel.du; classement(); } };
function classement() {
  const box = $('#kCorps'), f = EnLigne.famille(), fam = f && rang.portee === 'fam' ? f : null, jour = rang.sorte === 'jour', l = jour ? EnLigne.duJour(fam) : EnLigne.records(rang.m, rang.d, fam);
  box.innerHTML = segm([['jour', '☀️ Aujourd’hui'], ['rec', '🏆 Records']], rang.sorte, 'Classement', 'sorte') + (f ? segm([['fam', '👪 Ma famille'], ['tous', 'Tous']], rang.portee, 'Joueurs', 'portee') : '') +
    (jour ? '' : `<select id="kTemps" aria-label="Temps">${T.map(t => t.id).concat('medley').map(m => `<option value="${m}"${m === rang.m ? ' selected' : ''}>${nomTemps(m)}</option>`).join('')}</select>` + segm(OPT.du.map((t, i) => [i, t]), rang.d, 'Durée', 'duree')) + '<p class="petit"></p><ol></ol>';
  box.querySelector('.petit').textContent = (jour ? 'Les bonnes réponses depuis minuit, sauf celles des défis' : rang.d ? 'Le meilleur score de chacun' : 'Le meilleur temps de chacun') + ' · ' + ou(fam) + etatLigne();
  if (l.length) rangs(box.querySelector('ol'), l, jour ? -1 : rang.d, 50); else { const v = document.createElement('p'); v.className = 'rien'; v.textContent = 'Personne pour l’instant. À toi de jouer !'; box.append(v); }
  if (!$('#classement').open) { $('#classement').showModal(); EnLigne.lisFamilles(); }
}
$('#kCorps').onclick = e => { const b = e.target.closest('button'); if (!b) return; const x = b.dataset, a = x.sorte ? 'sorte' : x.portee ? 'portee' : 'duree'; if (x.sorte) rang.sorte = x.sorte; else if (x.portee) rang.portee = x.portee; else rang.d = +x.duree; classement(); $(`#kCorps [data-${a}="${x[a]}"]`).focus({ preventScroll: true }); };
$('#kCorps').onchange = e => { if (e.target.id === 'kTemps') { rang.m = e.target.value; classement(); $('#kTemps').focus({ preventScroll: true }); } };
$('#vRang').onclick = () => { rang.m = sel.m; rang.d = sel.du; classement(); };
$('#kFermer').onclick = () => $('#classement').close();
/* Les familles se créent et se règlent dans Calculs ; ce jeu les reprend */
function famille() {
  const box = $('#aCorps'), f = EnLigne.famille(), e = EnLigne.etatFamilles(); box.textContent = '';
  const dis = t => { const p = document.createElement('p'); p.textContent = t; box.append(p); };
  if (f) {
    const n = document.createElement('p'); n.className = 'dNom'; n.textContent = f.nom; box.append(n);
    const ol = document.createElement('ul'), jour = new Map(EnLigne.duJour(f).map(x => [EnLigne.nomCle(x.name), x.v])); ol.className = 'gens';
    f.gens.forEach(g => { const li = document.createElement('li'), s = document.createElement('span'), v = document.createElement('small'), k = jour.get(EnLigne.nomCle(g.name)); s.className = 'n'; s.textContent = g.name; v.textContent = k ? k + ' ✓ aujourd’hui' : ''; li.append(Profils.avatar({ name: g.name, avatar: { kind: 'emoji', i: g.av } }), s, v); ol.append(li); }); box.append(ol);
    dis('C’est la même famille que dans Calculs Arc-en-ciel. Pour inviter quelqu’un, la régler ou la quitter, ouvre Calculs.');
  } else if (e === 'ok') dis('Ta famille est la même que dans Calculs Arc-en-ciel. Ouvre Calculs avec ce joueur, touche « 👪 Famille » pour en créer une ou en rejoindre une, puis reviens ici : elle apparaîtra toute seule.');
  else dis(e === 'coupe' ? 'Les familles ont besoin d’Internet : reviens quand tu es connecté.' : 'Chargement des familles…');
  const a = document.createElement('a'); a.className = 'plain'; a.href = 'https://padsauce.github.io/calculs-arc-en-ciel/'; a.textContent = 'Ouvrir Calculs Arc-en-ciel'; box.append(a);
}
function ouvreFamille() { famille(); $('#famille').showModal(); EnLigne.lisFamilles(); }
$('#aFermer').onclick = () => $('#famille').close();
/* Des nouvelles du serveur : on redessine ce qui est à l'écran */
function nouvelles() {
  if ($('#classement').open) { if (document.activeElement.id !== 'kTemps') classement(); } else if ($('#famille').open) famille();
  if (ecran === 'menu' && Profils.courant()) records();
}
function menu() {
  run++; G = null; $('#count').hidden = true; magie(2);
  const p = Profils.courant(); if (!p) { montre('intro'); $('#intro').scrollTop = 0; return; }
  const w = $('#who'), t = document.createElement('span'), e = document.createElement('small'), n = document.createElement('b');
  e.textContent = Profils.repris() ? 'Profil repris de Calculs' : 'À toi de jouer'; n.textContent = p.name; t.append(e, n); w.textContent = ''; w.append(Profils.avatar(p), t);
  $('#vColl').innerHTML = Collection.resume(); encart();
  lits(); choix(); $('#menu').scrollTop = 0; montre('menu');
  $('#vColl').classList.toggle('neuf', Collection.pret());
  miseAJour();
}
$('#beds').onclick = e => { const b = e.target.closest('.t'); if (!b) return; sel.m = b.dataset.m; choix(); S.touche(); const r = b.querySelector('svg').getBoundingClientRect(); Magie.eclat(r.left + r.width / 2, r.top + r.height / 2, 14, .6, cols()); };
for (const k in OPT) $('#' + k).onclick = e => { const b = e.target.closest('button'); if (b) { sel[k] = +b.dataset.i; choix(); $('#' + k + sel[k]).focus({ preventScroll: true }); } };
let son = Store.get('cj.son', true) !== false;
const majSon = () => { Magie.muet = !son; $('#son').textContent = son ? '🔊 Son activé' : '🔇 Son coupé'; $('#son').setAttribute('aria-checked', son); };
$('#son').onclick = () => { son = !son; Store.set('cj.son', son); majSon(); S.partez(); }; majSon();
$('#opt').onclick = () => $('#options').showModal(); $('#oFermer').onclick = () => $('#options').close();

/* ---------- Défi du jour ---------- */
const lotsHTML = e => `<span class="lots">${Defi.LOTS.map(([k, n], i) => `<span class="${e.got[i] ? 'ok' : ''}">${Collection.somme(k, e.got[i] ? '✓' : n)}</span>`).join('')}</span>`;
function encart() {
  const j = Defi.aujourdhui(), t = Defi.type(j), e = Defi.etat(j), tout = e.got.every(Boolean);
  $('#vDefi').innerHTML = `<span class="mc"><small>Défi du jour</small><b>${t.ico} ${t.nom}</b>${tout ? '<small>Tout gagné ✓</small>' : lotsHTML(e)}</span><span class="joue">Jouer</span>`; $('#vDefi').classList.toggle('reste', !tout);
}
function ouvreDefis() {
  const box = $('#dCorps'), j0 = Defi.aujourdhui(), t = Defi.type(j0), e = Defi.etat(j0);
  box.innerHTML = `<p class="dNom">${t.ico} ${t.nom}</p><p>${t.txt(j0)}</p><ul class="dLots">${Defi.LOTS.map(([k, n, nom], i) => `<li class="${e.got[i] ? 'ok' : ''}"><span>${nom}</span>${Collection.somme(k, e.got[i] ? '✓' : '+' + n)}</li>`).join('')}</ul>${e.ok == null ? '' : `<p class="petit">Ton meilleur résultat : ${e.ok} / 10</p>`}
    <button class="go" data-j="${j0}">${e.ok == null ? 'Jouer le défi' : 'Rejouer le défi'}</button><p class="petit">Tout le monde a les mêmes dix questions. Chaque lot se gagne une seule fois.</p><h3>Défis précédents</h3><p class="petit">Un défi manqué reste jouable pendant ${Defi.RETARD} jours.</p>
    ${Array.from({ length: Defi.RETARD }, (_, i) => { const j = Defi.avant(i + 1), u = Defi.type(j), x = Defi.etat(j); return `<button class="passe" data-j="${j}"><span><small>${i ? Defi.date(j).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Hier'}</small><b>${u.ico} ${u.nom}</b></span>${lotsHTML(x)}</button>`; }).join('')}`;
  $('#defis').showModal(); $('#defis').scrollTop = 0;
}
$('#vDefi').onclick = $('#rappel').onclick = ouvreDefis; $('#dFermer').onclick = () => $('#defis').close();
$('#dCorps').onclick = e => { const b = e.target.closest('[data-j]'); if (b && Defi.jouable(b.dataset.j)) { $('#defis').close(); commence(b.dataset.j); } };

/* ---------- Progrès ---------- */
function ouvreProgres(m = sel.m, d = sel.du) { Progres.montre({ boite: $('#pCorps'), m, d, dit, change: ouvreProgres }); $('#pTitre').textContent = 'Les progrès de ' + Profils.courant().name; if (!$('#progres').open) $('#progres').showModal(); }
$('#vStats').onclick = () => ouvreProgres(); $('#pFermer').onclick = () => $('#progres').close();

/* ---------- Joueurs ---------- */
const dlg = $('#joueurs'); let avI = 0, puisJouer = false, sur = false, modif = null;   // modif : le profil en cours de modification
function ouvreJoueurs(neuf, p0 = null) {
  const ps = Profils.tous(), c = Profils.courant(), form = neuf || !ps.length; sur = false; modif = p0;
  $('#jListe').hidden = form; $('#jForm').hidden = !form;
  const l = $('#liste'); l.textContent = '';
  ps.forEach(p => { const b = document.createElement('button'); b.setAttribute('aria-pressed', !!c && c.id === p.id); b.append(Profils.avatar(p), p.name); b.onclick = () => { Profils.choisir(p.id); dlg.close(); menu(); };
    const m = document.createElement('button'), d = document.createElement('div'); m.className = 'modif'; m.textContent = '✎'; m.setAttribute('aria-label', 'Modifier ' + p.name); m.onclick = () => ouvreJoueurs(true, p); d.append(b, m); l.append(d); });
  $('#effacer').hidden = !c; if (c) $('#effacer').textContent = 'Effacer les résultats de ' + c.name;
  if (form) { avI = p0 ? (p0.avatar && p0.avatar.kind === 'emoji' && AVATARS[p0.avatar.i] ? p0.avatar.i : -1) : Math.floor(Math.random() * AVATARS.length); $('#fTitre').textContent = p0 ? 'Modifier le profil' : 'Nouveau profil'; $('#pseudo').value = p0 ? p0.name : ''; $('#pErr').hidden = true; avatars(); }
  if (!dlg.open) dlg.showModal();
  if (form) $('#avs').scrollTop = $('#avs').children[Math.max(0, avI)].offsetTop - $('#avs').offsetTop - 80;
}
function avatars() { $('#avs').innerHTML = AVATARS.map(([e, b], i) => `<button type="button" data-i="${i}" aria-pressed="${i === avI}" aria-label="Avatar ${i + 1}"><span class="av" style="--bg:${b}">${e}</span></button>`).join(''); }
$('#avs').onclick = e => { const b = e.target.closest('button'); if (!b) return; avI = +b.dataset.i; $('#avs').querySelectorAll('button').forEach((x, i) => x.setAttribute('aria-pressed', i === avI)); };
$('#bienvenue').onclick = () => { puisJouer = false; ouvreJoueurs(true); };
$('#who').onclick = $('#changer').onclick = () => { puisJouer = false; ouvreJoueurs(false); };
$('#nouveau').onclick = () => ouvreJoueurs(true); $('#jFermer').onclick = () => dlg.close();
$('#jAnnuler').onclick = () => Profils.tous().length ? ouvreJoueurs(false) : dlg.close();
$('#effacer').onclick = () => {
  const c = Profils.courant();
  if (!sur) { sur = true; $('#effacer').textContent = 'Sûr ? Touche encore pour tout effacer' + (Profils.ailleurs(c.id) ? ' (le joueur reste dans Calculs)' : ', joueur compris'); return; }
  Profils.effacer(); EnLigne.efface(); dlg.close(); menu();
};
$('#jForm').onsubmit = e => {
  e.preventDefault(); const err = modif ? Profils.modifier(modif.id, $('#pseudo').value, avI) : Profils.creer($('#pseudo').value, avI);
  $('#pErr').hidden = !err; $('#pErr').textContent = err; if (err) { $('#pseudo').focus(); return; }
  dlg.close(); if (puisJouer) commence(); else menu();
};

/* ---------- Clavier ---------- */
const efface = '<svg width="28" height="20" viewBox="0 0 28 20" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"><path d="M9 2h17v16H9L2 10zM14 7l6 6M20 7l-6 6"/></svg>';
$('#keys').innerHTML = ['éèêçàâîïôû', 'azertyuiop', 'qsdfghjklm', 'wxcvbn'].map((r, i) => `<div class="line ${i ? '' : 'acc'}">${[...r].map(c => `<button data-k="${c}">${c}</button>`).join('')}${i === 3 ? `<button class="del" data-k="del" aria-label="Effacer">${efface}</button>` : ''}</div>`).join('') + '<div class="bas"><button class="esp" data-k=" ">espace</button><button class="go" id="ok">Valider</button></div>';

/* ---------- Partie ---------- */
const temps = () => G.ms + (G.depuis ? performance.now() - G.depuis : 0);
const nu = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const centre = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const fee = $('#fee');
function placeFee(px, py) {   // px, py : point de l'écran que la baguette vise ; sans argument, sa place de repos
  const z = $('#zone').getBoundingClientRect(), w = fee.offsetWidth;
  let x = z.width * .06, y = z.height * .12;
  if (px != null) { const gauche = px < z.left + z.width / 2; x = px - z.left - (gauche ? w * 1.15 : w * -.15); y = py - z.top - w * .35; }
  fee.style.transform = `translate(${Math.max(0, Math.min(z.width - w, x))}px,${Math.max(-6, Math.min(z.height - w, y))}px)`;
}
const mode = () => G ? G.m : sel.m;
const maFleur = () => G && G.eclose ? mode() : cache(mode());   // la fleur à montrer : la vraie, ou la graine
const cols = () => { const f = maFleur(); return f === 'medley' ? ARC.map(a => a[0]) : [FLEURS[f][3], FLEURS[f][4], '#ffffff']; };
/* Dixième pétale d'une fleur jamais gagnée : le bouton s'ouvre sur la vraie fleur */
function eclot() {
  G.eclose = true; $('#plant').innerHTML = plante(G.m, G.m); void $('#zone').offsetWidth; pousse(); S.palier();
  const [x, y] = centre($('#plant .coeur')); Magie.petales(x, y, 40, cols(), 1.3); Magie.eclat(x, y, 34, 1.3); Magie.anneau(x, y, '#fff6b8', 220);
}
function pousse() {
  const n = G.score && G.score % 10 === 0 ? 10 : G.score % 10, faites = Math.floor(G.score / 10) - (n === 10 ? 1 : 0);
  /* Dix points font la fleur entière : moins elle a de pétales, plus chacun met de points à grandir. */
  const ps = document.querySelectorAll('#plant .petal'); ps.forEach((p, i) => { p.style.transform = `scale(${Math.max(0, Math.min(1, ps.length * n / 10 - i))})`; });
  const tige = $('#plant .pousse'); if (tige) tige.style.transform = `scale(${n / 10})`;
  $('#semis').innerHTML = Array.from({ length: Math.min(Math.max(0, faites), 6) }, (_, i) => `<g transform="translate(${[28, 272, 58, 242, 4, 296][i]} ${[150, 150, 186, 186, 190, 190][i]})"><path d="M0 0V60" stroke="#1f6a45" stroke-width="5"/><g transform="scale(.42)">${tete(maFleur())}</g></g>`).join('');
  $('#pts').textContent = G.score + (G.score > 1 ? ' points' : ' point');
  return n;
}
function suivant() {
  if (G.defi) { if (G.n >= G.qs.length || G.stop) { G.on = false; finDefi(); return; } G.q = G.qs[G.n]; }
  else {
    const i = G.revoir.findIndex(r => r.a <= G.n);
    G.q = i >= 0 ? G.revoir.splice(i, 1)[0].q : Verbes.question(sel.m, (G.sac.length ? G.sac : G.sac = Verbes.melange()).shift(), G.vues);
    G.vues.add(G.q.cle); if (G.vues.size > 40) G.vues.delete(G.vues.values().next().value);
  }
  G.n++; G.txt = ''; G.corrige = false; G.depuis = performance.now();
  $('#lab').textContent = nomTemps(G.q.temps) + (G.q.tu ? ', avec « ' + G.q.tu + ' »' : '') + (G.defi ? ' · ' + G.n + ' sur ' + G.qs.length : '');
  const b = document.createElement('b'); b.textContent = '[' + G.q.inf + ']'; $('#phrase').textContent = G.q.debut; $('#phrase').append(b, FIN_PENDANT ? G.q.fin : ' …');
  $('#card').classList.remove('fixing'); ['#fix', '#why', '#aussi', '#gRegle'].forEach(s => { $(s).hidden = true; }); $('#ok').textContent = 'Valider'; ecrit();
  fee.classList.remove('triste');
}
function ecrit() {
  const t = $('#typed'); while (t.childElementCount > G.txt.length) t.lastChild.remove();
  [...G.txt].forEach((c, i) => { let s = t.children[i]; if (!s) { s = document.createElement('span'); t.append(s); } if (s.textContent !== c) s.textContent = c; });
}
function tape(k) {
  if (!G || !G.on || G.corrige) return;
  if (k === 'del') G.txt = G.txt.slice(0, -1);
  else if (k === ' ' ? G.txt && !G.txt.endsWith(' ') : true) { if (G.txt.length < 28) G.txt += k; }
  const b = $(`#keys [data-k="${k}"]`); if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 110); const [x, y] = centre(b); Magie.eclat(x, y, 3, .45); }
  S.touche(); ecrit();
}
/* Pourquoi c'est faux : l'explication la plus utile qu'on puisse trouver. */
function pourquoi(q, t, bonne) {
  if (nu(t) === nu(bonne)) return 'Presque ! Regarde bien l’accent.';
  if (q.compose) {
    const [a, pp] = bonne.split(' '), [ta, tp] = t.split(' ');
    if (!tp) return 'Il faut deux mots : l’auxiliaire et le participe.';
    if (ta === a && tp.replace(/e?s?$/, '') === pp.replace(/e?s?$/, '')) return 'Regarde l’accord du participe.';
    const aux = Verbes.V[q.inf].aux, autre = aux === 'être' ? 'avoir' : 'être', id = Verbes.parId[q.temps].simple;
    if ((Verbes.simple(Verbes.V[autre], id) || []).includes(ta)) return 'Ici, l’auxiliaire est « ' + aux + ' ».';
  }
  for (const u of T) if (u.id !== q.temps) { const f = Verbes.formes(q.inf, u.id, q.p); if (f && f.includes(t)) return 'Tu as écrit : ' + nomTemps(u.id).toLowerCase() + '.'; }
  for (let p = 0; p < 6; p++) if (p !== q.p) { const f = Verbes.formes(q.inf, q.temps, p); if (f && f.includes(t)) return 'C’est le bon temps, mais pas la bonne personne.'; }
  return 'La bonne réponse :';
}
const commun = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
function valide() {
  if (!G || !G.on) return;
  if (G.corrige) { suivant(); return; }
  const c = $('#card'), q = G.q; let t = G.txt.trim();
  const pr = q.debut.trim().split(/[ ’]/).pop(); if (/^(je|tu|il|elle|on|nous|vous|ils|elles)$/.test(pr) && t.startsWith(pr + ' ')) t = t.slice(pr.length + 1);
  if (!t) { c.classList.remove('shake'); void c.offsetWidth; c.classList.add('shake'); return; }
  G.ms = temps(); G.depuis = 0;
  if (q.reponses.includes(t)) juste(c); else faux(c, q, t);
}
function juste(c) {
  G.score++; G.ok++; G.serie++; G.pollen += 1 + G.q.niveau;
  const n = G.score % 10 || 10, ps = document.querySelectorAll('#plant .petal'), ctm = ps.length && ps[Math.ceil(ps.length * n / 10) - 1].parentNode.getScreenCTM();
  const [x, y] = ctm ? [ctm.c * -34 + ctm.e, ctm.d * -34 + ctm.f] : centre($('#plant .coeur'));   // le pétale qui pousse, ou le haut de la pousse
  const [ax, ay] = centre($('#fee #etoile')), r = run;
  placeFee(x, y); fee.classList.remove('sort'); void fee.offsetWidth; fee.classList.add('sort');
  Magie.trait(ax, ay, x, y);
  setTimeout(() => { if (r === run && G) { pousse(); Magie.eclat(x, y, 26, 1); Magie.anneau(x, y); Magie.petales(x, y, 7, cols(), .7); } }, 230);
  S.juste(G.serie); c.classList.remove('bien'); void c.offsetWidth; c.classList.add('bien');
  const niv = G.serie >= 7 ? 3 : G.serie >= 4 ? 2 : G.serie >= 2 ? 1 : 0;
  if (niv > +document.body.dataset.magie) { magie(niv); S.palier(); if (niv > 1) Magie.papillons(innerWidth / 2, y + 40, niv * 3); }
  mot(G.serie >= 3 && G.serie % 3 === 0 ? G.serie + ' d’affilée !' : pick(['Bravo !', 'Ça pousse !', 'Superbe !', 'Éclatant !', 'Magique !', 'Féerique !', 'Abracadabra !', 'Enchanté !']));
  if (G.defi) { if (G.n >= G.qs.length) { G.on = false; setTimeout(() => { if (r === run) finDefi(); }, 1300); } else suivant(); return; }
  const surprise = G.score === 10 && maFleur() === 'mystere'; if (surprise) setTimeout(() => { if (r === run && ecran === 'game') eclot(); }, 700);
  if (!G.sec && G.score >= 10) { G.on = false; setTimeout(() => { if (r === run) fin(); }, surprise ? 2600 : 1300); return; }
  if (G.score % 10 === 0) { setTimeout(() => { if (r === run) { const [cx, cy] = centre($('#plant .coeur')); Magie.petales(cx, cy, 40, cols(), 1.2); Magie.papillons(cx, cy, 6); } }, 300); }
  suivant();
}
function faux(c, q, t) {
  G.ko++; G.serie = 0; G.corrige = true;   // une erreur ne retire jamais de point
  magie(Math.max(0, +document.body.dataset.magie - 1)); S.faux(); placeFee(); fee.classList.add('triste');
  if (G.defi) G.stop = !!G.defi.filet; else G.revoir.push({ q, a: G.n + 3 });
  const bonne = q.reponses.reduce((m, r) => commun(r, t) > commun(m, t) ? r : m); G.fautes.set(q.cle, [q, t, bonne]);
  const i = commun(bonne, t); let j = 0; while (j < bonne.length - i && j < t.length - i && bonne[bonne.length - 1 - j] === t[t.length - 1 - j]) j++;
  const f = $('#fix'), m = document.createElement('mark'); f.textContent = bonne.slice(0, i); m.textContent = bonne.slice(i, bonne.length - j); if (m.textContent) f.append(m); f.append(bonne.slice(bonne.length - j));
  const mot = document.createElement('b'); mot.textContent = bonne; $('#phrase').textContent = q.debut; $('#phrase').append(mot, q.fin);
  $('#why').textContent = pourquoi(q, t, bonne); $('#aussi').textContent = 'Aussi juste : ' + q.reponses.filter(r => r !== bonne).join(', ');
  f.hidden = $('#why').hidden = $('#gRegle').hidden = false; $('#aussi').hidden = q.reponses.length < 2;
  c.classList.add('fixing'); c.classList.remove('shake', 'bien'); void c.offsetWidth; c.classList.add('shake'); $('#ok').textContent = 'Continuer';
}
function mot(t) { const w = $('#cheer'); w.textContent = t; w.classList.remove('show'); void w.offsetWidth; w.classList.add('show'); }
/* jour : la date d'un défi, ou rien pour une partie libre */
function commence(jour) {
  if (!Profils.courant()) { puisJouer = true; ouvreJoueurs(true); return; }
  const defi = jour ? Defi.type(jour) : null;
  puisJouer = false; const r = ++run;
  G = { on: false, score: 0, ok: 0, ko: 0, serie: 0, n: 0, ms: 0, depuis: 0, sec: defi ? defi.sec || 0 : SEC[sel.du], m: defi ? 'medley' : sel.m, defi, jour, qs: defi ? Defi.questions(jour) : null, sac: [], pollen: 0, revoir: [], fautes: new Map(), vues: new Set(), q: null, txt: '' };
  $('#plant').innerHTML = plante(maFleur(), G.m); magie(0); $('#lab').textContent = defi ? defi.ico + ' ' + defi.nom : nomTemps(sel.m); $('#phrase').textContent = ''; $('#card').classList.remove('fixing', 'shake', 'bien');
  ['#fix', '#why', '#aussi', '#gRegle'].forEach(s => { $(s).hidden = true; }); ecrit(); $('#ok').textContent = 'Valider'; $('#clock').textContent = G.sec ? G.sec + ' s' : '0,0 s';
  montre('game'); pousse(); fee.classList.remove('triste', 'sort'); placeFee();
  if (document.activeElement) document.activeElement.blur();
  const c = $('#count'); c.hidden = false; c.textContent = '';
  [3, 2, 1].forEach((n, i) => setTimeout(() => { if (r !== run) return; c.innerHTML = '<span>' + n + '</span>'; S.compte(); Magie.eclat(innerWidth / 2, innerHeight / 2, 16, 1.1); }, i * 620));
  setTimeout(() => { if (r !== run) return; c.hidden = true; S.partez(); G.on = true; suivant(); sol(); horloge(r); }, 1860);
}
function horloge(r) {
  if (r !== run || !G.on) return;
  const u = temps(); $('#clock').textContent = G.sec ? Math.max(0, Math.ceil(G.sec - u / 1000)) + ' s' : fmt(u);
  if (G.sec && u >= G.sec * 1000) { G.on = false; if (G.defi) finDefi(true); else fin(); return; }
  setTimeout(() => horloge(r), 100);
}
function aRevoir() {
  const ul = $('#rev'); ul.textContent = ''; $('#revBox').hidden = !G.fautes.size;
  G.fautes.forEach(([q, t, a]) => { const li = document.createElement('li'), x = document.createElement('b'); x.textContent = a; li.append(q.debut, x, q.fin + ' (tu as écrit «\u00a0' + t + '\u00a0»)'); ul.append(li); });
}
/* Fin d'un défi. tard : le temps est écoulé */
function finDefi(tard) {
  const r = run, p = Profils.courant(), t = G.defi, fini = !tard && !G.stop && G.n >= G.qs.length, neufs = Defi.range(G.jour, G.ok, fini), e = Defi.etat(G.jour);
  $('#endFlower').innerHTML = `<span class="gros">${t.ico}</span>`; $('#endTitle').textContent = (fini ? 'Défi terminé, ' : tard ? 'Trop tard, ' : 'Presque, ') + p.name + ' !';
  $('#endMode').textContent = t.ico + ' ' + t.nom; $('#endBig').textContent = G.ok + ' / 10';
  $('#endSub').textContent = (tard ? 'Temps écoulé' : 'En ' + fmt(Math.round(G.ms || 0))) + (G.ko ? ', ' + G.ko + (G.ko > 1 ? ' erreurs' : ' erreur') : ', sans erreur');
  $('#endBest').textContent = neufs.length ? 'Tu gagnes :' : e.got.every(Boolean) ? 'Tu as gagné les trois lots de ce défi !' : 'Rejoue pour gagner les lots qui restent.';
  const g = $('#gains'); g.textContent = '';
  neufs.forEach((i, n) => { const x = document.createElement('span'); x.className = 'gain'; x.style.animationDelay = .4 + n * .2 + 's'; x.innerHTML = Collection.somme(Defi.LOTS[i][0], '+' + Defi.LOTS[i][1]); g.append(x); setTimeout(() => S.piece(0), 400 + n * 200); });
  aRevoir(); $('#rappel').hidden = true; $('#endColl').textContent = Collection.pret() ? 'Ouvrir un sachet' : 'Ma collection'; $('#endColl').classList.toggle('neuf', Collection.pret());
  magie(fini ? 3 : 1); montre('end'); $('#end').scrollTop = 0; S.fete();
  const [x, y] = centre($('#endFlower'));
  for (let i = 0; i < (fini ? 1 + 2 * neufs.length : 1); i++) setTimeout(() => { if (r !== run) return; Magie.petales(x, y, 30, cols(), 1.2); Magie.anneau(x, y, '#fff6b8', 200); }, 250 + i * 480);
}
function fin() {
  const d = sel.du, v = G.sec ? G.score : Math.round(G.ms), p = Profils.courant(), old = Profils.record(p.id, sel.m, MIXTE, d), rec = old != null && Profils.mieux(d, v, old), r = run;
  const compte = () => Profils.etoiles(sel.m).filter(Boolean).length, avant = compte();
  const surprise = !Profils.fleurie(sel.m);
  Profils.ajouter({ m: sel.m, n: MIXTE, d, v, ok: G.ok, ko: G.ko }); EnLigne.envoie();
  const f = maFleur(), gagnee = surprise && f !== 'mystere';
  $('#endFlower').innerHTML = fleur(f); $('#endTitle').textContent = gagnee ? 'Surprise ! C’est ' + FLEURS[f][0] + ' !' : (G.sec ? 'Temps écoulé, ' : 'En pleine fleur, ') + p.name + ' !';
  $('#endMode').textContent = nomTemps(sel.m) + ' · ' + OPT.du[d];
  $('#endBig').textContent = dit(d, v);
  $('#endSub').textContent = G.ok + (G.ok > 1 ? ' bonnes réponses, ' : ' bonne réponse, ') + G.ko + (G.ko > 1 ? ' erreurs' : ' erreur') + (f === 'mystere' ? '. Il faut 10 points pour faire fleurir ta graine.' : '');
  const b = $('#endBest'), s = document.createElement('span'); b.textContent = '';
  if (rec) { s.className = 'rec'; s.textContent = 'Nouveau record ! Avant : ' + dit(d, old); } else s.textContent = old == null ? 'Ton premier résultat ici' : 'Ton record : ' + dit(d, old);
  b.append(s);
  aRevoir();
  /* Réussite de 0 à 1,2 par rapport à une frappe très rapide */
  const etoile = compte() > avant, base = 3.8 + (sel.m === 'medley' ? 1.5 : Verbes.parId[sel.m].compose ? 2.6 : 0);
  const perf = Math.min(1.2, G.sec ? v / (G.sec / base) : 10 * base * 1000 / Math.max(1, v));
  Collection.gagne($('#gains'), { ok: G.ok, pollen: G.pollen, perf, record: rec, etoile });
  const reste = Defi.etat(Defi.aujourdhui()).got.filter(x => !x).length; $('#rappel').hidden = !reste; $('#rappel').textContent = '🎯 Défi du jour : encore ' + reste + (reste > 1 ? ' lots' : ' lot') + ' à gagner';
  magie(G.ok || !G.sec ? 3 : 1); montre('end'); $('#end').scrollTop = 0; S.fete();
  const [x, y] = centre($('#endFlower')), n = rec || !G.ko ? 5 : 3;
  for (let i = 0; i < n; i++) setTimeout(() => { if (r !== run) return; Magie.petales(x, y, 34, cols(), 1.3); Magie.eclat(x + (i % 2 ? 90 : -90) * (i ? 1 : 0), y, 34, 1.3); Magie.anneau(x, y, '#fff6b8', 220); if (i % 2 === 0) Magie.papillons(x, y, 5); }, 250 + i * 520);
}

$('#keys').addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (b) tape(b.dataset.k); });
$('#keys').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && e.detail === 0) tape(b.dataset.k); });
$('#ok').onclick = valide; $('#start').onclick = () => commence(); $('#again').onclick = () => commence(G && G.jour); $('#quit').onclick = menu; $('#back').onclick = menu;
/* Clavier d'ordinateur, touches mortes ^ et ¨ comprises */
let morte = '';
addEventListener('keydown', e => {
  if (ecran !== 'game' || $('dialog[open]') || e.ctrlKey || e.metaKey || e.key === 'Tab') return;
  const quitte = [$('#quit'), $('#gRegle')].includes(document.activeElement);
  if (quitte && (e.key === 'Enter' || e.key === ' ')) return;
  if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) valide(); return; }
  if (e.key === 'Backspace') { e.preventDefault(); tape('del'); return; }
  if (e.key === ' ') { e.preventDefault(); tape(' '); return; }
  if (e.key === 'Dead') { morte = e.shiftKey ? '\u0308' : '\u0302'; return; }
  let k = e.key.toLowerCase(); if (k.length !== 1) return;
  if (morte) { const c = (k + morte).normalize('NFC'); if (c.length === 1) k = c; morte = ''; }
  if (/[a-zàâçéèêëîïôûùü]/.test(k)) tape(k);
});
/* ---------- Règles ---------- */
$('#vRegle').onclick = () => Regles.ouvre(sel.m);
$('#gRegle').onclick = () => { if (G && G.corrige) Regles.ouvre(G.q.temps, G.q.inf); };
$('#eRegle').onclick = () => { const f = G && [...G.fautes.values()][0]; if (f) Regles.ouvre(f[0].temps, f[0].inf); };
$('#regle').addEventListener('close', () => { if (ecran === 'game' && document.activeElement) document.activeElement.blur(); });

/* ---------- Collection ---------- */
function collection() { if (!Profils.courant()) { puisJouer = false; ouvreJoueurs(true); return; } run++; G = null; magie(2); Collection.affiche(Collection.pret() ? 'boutique' : null); montre('coll'); }
$('#vColl').onclick = collection; $('#endColl').onclick = collection; $('#cRetour').onclick = menu;

/* ---------- Mise à jour ----------
   version.json donne le numéro de la version en ligne. S'il est plus grand que celui de cette page, le jeu se recharge
   tout seul, jamais pendant une partie, une ouverture ou une fenêtre. Le numéro de la page est le « ?v= » de ses fichiers. */
const VERSION = +(/[?&]v=(\d+)/.exec(moi) || [0, 0])[1], demandee = +new URLSearchParams(location.search).get('v') || 0;
let nouvelle = 0; $('#version').textContent = VERSION ? 'Version ' + VERSION : '';
async function verifie() {
  if (!VERSION || location.protocol === 'file:') return;
  try {
    const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) return;
    const v = +(await r.json()).v || 0; if (v > VERSION && v > demandee) { nouvelle = v; miseAJour(); }   // déjà demandée : ne pas recharger en boucle
  } catch (e) {}
}
function miseAJour() {
  const libre = () => ['intro', 'menu', 'coll'].includes(ecran) && !$('dialog[open]') && $('#ouvre').hidden;
  if (!nouvelle || !libre() || !$('#maj').hidden) return;
  $('#maj').hidden = false;
  setTimeout(() => { if (libre()) location.replace(location.pathname + '?v=' + nouvelle); else $('#maj').hidden = true; }, 1200);
}
document.querySelectorAll('dialog').forEach(d => d.addEventListener('close', () => miseAJour()));
/* Au retour dans le jeu : une version ou un profil a pu arriver entre-temps */
addEventListener('visibilitychange', () => { if (document.hidden) return; verifie(); EnLigne.lisFamilles(); if (['intro', 'menu'].includes(ecran) && !$('dialog[open]')) { const y = $('#menu').scrollTop; menu(); $('#menu').scrollTop = y; } });
setTimeout(verifie, 300); setInterval(verifie, 5 * 60e3);
menu(); EnLigne.demarre(nouvelles);
}
