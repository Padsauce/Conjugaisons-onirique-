/* Lancer : node tests/verbes.test.js
   Contrôle complet facultatif contre le dictionnaire Lefff : npm install --no-save french-verbs-lefff, puis relancer. */
'use strict';
const assert = require('assert'), E = require('../verbes.js');
const f = (...a) => E.formes(...a);
const attendu = [
  ['manger', 'pres', 3, 'mangeons'], ['manger', 'imp', 3, 'mangions'], ['commencer', 'ps', 0, 'commençai'], ['commencer', 'ps', 5, 'commencèrent'],
  ['appeler', 'fut', 1, 'appelleras'], ['acheter', 'spres', 3, 'achetions'], ['envoyer', 'cpres', 2, 'enverrait'], ['être', 'imp', 3, 'étions'],
  ['venir', 'ps', 3, 'vînmes'], ['venir', 'simp', 2, 'vînt'], ['finir', 'simp', 0, 'finisse'], ['vaincre', 'pres', 2, 'vainc'], ['faire', 'spres', 4, 'fassiez'],
  ['aller', 'ipres', 1, 'va'], ['savoir', 'ipres', 4, 'sachez'], ['chanter', 'ipres', 1, 'chante'], ['devoir', 'pc', 0, 'ai dû'], ['prendre', 'spqp', 2, 'eût pris'], ['finir', 'ipas', 1, 'aie fini']
];
for (const [v, t, p, r] of attendu) assert.strictEqual(f(v, t, p)[0], r, v + ' ' + t);
assert.deepStrictEqual(f('payer', 'pres', 2), ['paie', 'paye']);
assert.deepStrictEqual(f('partir', 'pc', 5, 'f'), ['sont parties']);
assert.deepStrictEqual(f('partir', 'pc', 0), ['suis parti', 'suis partie']);
assert.strictEqual(f('pouvoir', 'ipres', 1), null);
for (let n = 0; n < 3; n++) for (const t of [...E.TEMPS.map(x => x.id), 'medley']) for (let i = 0; i < 1500; i++) {
  const q = E.question(t, n, new Set());
  assert(q && q.reponses.length && q.reponses.every(r => /^[a-zàâçéèêîïôûù]+( [a-zàâçéèêîïôûù]+)?$/.test(r)), JSON.stringify(q));
  assert.strictEqual(/j’$/.test(q.debut), /\bj/.test(q.debut.slice(-3)) && /^[aeiouàâéèêîô]/.test(q.reponses[0]) && !/je $/.test(q.debut), JSON.stringify(q));
  assert(!/que (il|elle|on)/.test(q.debut), q.debut);
}
const { FICHES } = (global.Verbes = E, require('../regles.js'));
for (const t of E.TEMPS) {   // chaque temps a sa fiche ; un temps composé montre le bon auxiliaire, un temps simple ses terminaisons
  const f = FICHES[t.id]; assert(f && f.quand && f.ex.includes('**') && f.form && f.pieges.length, t.id);
  if (t.compose) assert.strictEqual(f.aux, t.simple, t.id);
  for (const [q, l] of f.fins || []) assert.strictEqual(l.split(' ').length, 6, t.id + q);
}
for (let i = 0; i < 200; i++) { const m = E.melange(); assert(m[0] === 0 && [4, 3, 3].every((k, n) => m.filter(x => x === n).length === k)); }
assert(E.NIVEAUX.flat().every(v => E.V[v]) && Object.keys(E.V).every(v => E.NIVEAUX.flat().includes(v)));
{ const fs = require('fs'), d = __dirname + '/../', v = JSON.parse(fs.readFileSync(d + 'version.json')).v, n = [...fs.readFileSync(d + 'index.html', 'utf8').matchAll(/(?:src|href)="[a-z]+\.(?:js|css)(\?v=\d+)?"/g)].map(m => m[1]);
  assert(n.length > 5 && n.every(x => x === '?v=' + v), 'version.json et les ?v= de index.html diffèrent'); }
{ const { F } = require('../fins.js');   // chaque verbe a deux fins, courtes, sans sujet du jeu ni mot qui s'accorde avec le sujet
  assert.deepStrictEqual(Object.keys(F).sort(), Object.keys(E.V).sort());
  for (const v in F) { assert(F[v].length === 2 && F[v][0] !== F[v][1], v); for (const f of F[v]) { assert(f.length <= 32, f); assert(!/(^| )(fées?|lutins?|licornes?|dragons?|lucioles?|papillons?|roses?|tulipes?|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|votre|leurs?)( |$)/.test(f), v + ' ' + f); } }
  for (const t of E.TEMPS) for (let i = 0; i < 300; i++) { const q = E.question(t.id, i % 3); assert(/^ .+(\.|\u00a0!)$/.test(q.fin)); assert(!q.reponses.some(r => q.fin.split(/[ .,]/).includes(r)), q.debut + q.inf + q.fin); } }
{ const D = require('../defi.js'), vus = new Set();   // chaque défi a dix questions différentes, les mêmes à chaque appel
  for (let i = 0; i < 240; i++) { const d = new Date(2027, 0, 1 + i, 12), j = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), a = D.questions(j), t = D.type(j);
    vus.add(t.id); assert(a.length === 10 && new Set(a.map(q => q.cle)).size === 10, j + ' ' + t.id + ' ' + a.length); assert.deepStrictEqual(a, D.questions(j)); assert(t.txt(j)); }
  assert.strictEqual(vus.size, D.TYPES.length); assert.notStrictEqual(E.question('pres', 0).cle + E.question('pres', 0).cle + E.question('pres', 0).cle, E.question('pres', 0).cle + E.question('pres', 0).cle + E.question('pres', 0).cle); }
let L; try { L = require('french-verbs-lefff/dist/conjugations.json'); } catch (e) { console.log('Lefff absent : contrôle du dictionnaire sauté.'); }
if (L) {
  let n = 0; const code = { P: 'P', I: 'I', F: 'F', C: 'C', U: 'S', S: 'J', T: 'T', Y: 'Y' };
  for (const inf in E.V) for (const t in code) { const m = E.simple(E.V[inf], t), alt = E.V[inf].alt ? E.simple({ ...E.V[inf], ...E.V[inf].alt }, t) : m; if (!m) continue;
    const l = L[inf][code[t]], d = t === 'Y' ? [l[1], l[3], l[4]] : l; m.forEach((x, i) => { n++; assert([x, alt[i]].includes(d[i]), inf + ' ' + t + ' ' + i + ' : ' + x + ' / ' + d[i]); }); }
  console.log(n + ' formes conformes au Lefff.');
}
console.log('Tout est juste.');
