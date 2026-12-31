/* Moteur de conjugaison et phrases du jeu. Aucun accès à la page : ce fichier se teste avec Node (voir tests/). */
'use strict';
const Verbes = (() => {
const FINS = typeof Fins !== 'undefined' ? Fins : require('./fins.js');
/* ---------- Les 16 temps ----------
   simple : temps simple utilisé (seul, ou pour l'auxiliaire quand « compose » est vrai). */
const TEMPS = [
  { id: 'pres', mode: 'Indicatif', nom: 'Présent', simple: 'P' },
  { id: 'imp', mode: 'Indicatif', nom: 'Imparfait', simple: 'I' },
  { id: 'ps', mode: 'Indicatif', nom: 'Passé simple', simple: 'S' },
  { id: 'fut', mode: 'Indicatif', nom: 'Futur simple', simple: 'F' },
  { id: 'pc', mode: 'Indicatif', nom: 'Passé composé', simple: 'P', compose: true },
  { id: 'pqp', mode: 'Indicatif', nom: 'Plus-que-parfait', simple: 'I', compose: true },
  { id: 'pa', mode: 'Indicatif', nom: 'Passé antérieur', simple: 'S', compose: true },
  { id: 'fa', mode: 'Indicatif', nom: 'Futur antérieur', simple: 'F', compose: true },
  { id: 'cpres', mode: 'Conditionnel', nom: 'Présent', simple: 'C' },
  { id: 'cpas', mode: 'Conditionnel', nom: 'Passé', simple: 'C', compose: true },
  { id: 'ipres', mode: 'Impératif', nom: 'Présent', simple: 'Y' },
  { id: 'ipas', mode: 'Impératif', nom: 'Passé', simple: 'Y', compose: true },
  { id: 'spres', mode: 'Subjonctif', nom: 'Présent', simple: 'U' },
  { id: 'spas', mode: 'Subjonctif', nom: 'Passé', simple: 'U', compose: true },
  { id: 'simp', mode: 'Subjonctif', nom: 'Imparfait', simple: 'T' },
  { id: 'spqp', mode: 'Subjonctif', nom: 'Plus-que-parfait', simple: 'T', compose: true }
];
const parId = Object.fromEntries(TEMPS.map(t => [t.id, t]));

/* ---------- Verbes ---------- */
const V = {};
const w = s => s.split(' ');
const ajoute = (inf, d) => { V[inf] = Object.assign({ inf, aux: 'avoir' }, d); };

/* 1er groupe. fort : radical devant e muet ; fut : radical du futur s'il diffère ; alt : autres graphies admises. */
function er(inf, o = {}) {
  const r = inf.slice(0, -2), f = o.fort || r, doux = r.endsWith('g') ? r + 'e' : r.endsWith('c') ? r.slice(0, -1) + 'ç' : r;
  ajoute(inf, Object.assign({ pres: [f + 'e', f + 'es', f + 'e', doux + 'ons', r + 'ez', f + 'ent'], fut: o.fut || (o.fort ? f + 'er' : inf), ps: ['a', r, doux], pp: r + 'é' }, o));
}
/* 2e groupe */
function ir(inf) {
  const r = inf.slice(0, -1);
  ajoute(inf, { pres: [r + 's', r + 's', r + 't', r + 'ssons', r + 'ssez', r + 'ssent'], fut: inf, ps: ['i', r.slice(0, -1)], pp: r });
}
/* 3e groupe : présent complet, futur, passé simple [voyelle, radical], participe */
const irr = (inf, pres, fut, ps, pp, o) => ajoute(inf, Object.assign({ pres: w(pres), fut, ps, pp }, o));

w('chanter danser jouer parler marcher rêver planter arroser regarder écouter donner trouver sauter voler cacher chercher dessiner raconter murmurer briller inventer souffler tourner compter manger nager plonger voyager commencer lancer avancer').forEach(v => er(v));
w('aimer aider laver porter montrer fermer tirer pousser coller couper copier jongler siffler bavarder grimper glisser ramasser goûter préparer inviter gagner visiter deviner respirer chuchoter oublier crier étudier travailler réveiller changer partager ranger mélanger corriger bouger effacer placer tracer').forEach(v => er(v));
w('arriver rester tomber').forEach(v => er(v, { aux: 'être' }));
er('acheter', { fort: 'achèt' }); er('semer', { fort: 'sèm' }); er('lever', { fort: 'lèv' }); er('geler', { fort: 'gèl' });
er('promener', { fort: 'promèn' }); er('peser', { fort: 'pès' }); er('enlever', { fort: 'enlèv' });
er('rappeler', { fort: 'rappell' }); er('appeler', { fort: 'appell' }); er('jeter', { fort: 'jett' });
er('préférer', { fort: 'préfèr', fut: 'préférer', alt: { fut: 'préfèrer' } });
er('espérer', { fort: 'espèr', fut: 'espérer', alt: { fut: 'espèrer' } });
for (const [inf, f] of [['répéter', 'répèt'], ['protéger', 'protèg'], ['compléter', 'complèt'], ['accélérer', 'accélèr'], ['sécher', 'sèch']]) er(inf, { fort: f, fut: inf, alt: { fut: f + 'er' } });
/* « ll » ou « tt », ou bien un accent grave : les deux graphies sont admises */
for (const [inf, a, b] of [['épeler', 'épell', 'épèl'], ['étinceler', 'étincell', 'étincèl'], ['feuilleter', 'feuillett', 'feuillèt']])
  er(inf, { fort: a, alt: { pres: [b + 'e', b + 'es', b + 'e', inf.slice(0, -2) + 'ons', inf.slice(0, -2) + 'ez', b + 'ent'], fut: b + 'er' } });
for (const r of ['essa', 'bala', 'effra']) er(r + 'yer', { fort: r + 'i', alt: { pres: w('ye yes ye yons yez yent').map(x => r + x), fut: r + 'yer' } });
for (const r of ['appu', 'ennu', 'tuto', 'emplo']) er(r + 'yer', { fort: r + 'i' });
er('payer', { fort: 'pai', alt: { pres: w('paye payes paye payons payez payent'), fut: 'payer' } });
er('essuyer', { fort: 'essui' }); er('nettoyer', { fort: 'nettoi' }); er('envoyer', { fort: 'envoi', fut: 'enverr' });
w('finir choisir grandir fleurir rougir réussir obéir bondir applaudir guérir réfléchir remplir bâtir rugir nourrir saisir ralentir envahir').forEach(ir);

irr('être', 'suis es est sommes êtes sont', 'ser', ['u', 'f'], 'été', { impf: 'ét', subj: w('sois sois soit soyons soyez soient'), impe: w('sois soyons soyez') });
irr('avoir', 'ai as a avons avez ont', 'aur', ['u', 'e'], 'eu', { subj: w('aie aies ait ayons ayez aient'), impe: w('aie ayons ayez') });
irr('aller', 'vais vas va allons allez vont', 'ir', ['a', 'all', 'all'], 'allé', { aux: 'être', subj: w('aille ailles aille allions alliez aillent'), impe: w('va allons allez') });
irr('faire', 'fais fais fait faisons faites font', 'fer', ['i', 'f'], 'fait', { subj: w('fasse fasses fasse fassions fassiez fassent') });
irr('dire', 'dis dis dit disons dites disent', 'dir', ['i', 'd'], 'dit');
irr('voir', 'vois vois voit voyons voyez voient', 'verr', ['i', 'v'], 'vu');
for (const [p, aux] of [['', 'être'], ['re', 'être'], ['de', 'être']]) irr(p + 'venir', w('viens viens vient venons venez viennent').map(x => p + x).join(' '), p + 'viendr', ['in', p + 'v'], p + 'venu', { aux });
irr('tenir', 'tiens tiens tient tenons tenez tiennent', 'tiendr', ['in', 't'], 'tenu');
for (const p of ['', 'com', 'ap', 'sur', 're']) irr(p + 'prendre', w('prends prends prend prenons prenez prennent').map(x => p + x).join(' '), p + 'prendr', ['i', p + 'pr'], p + 'pris');
for (const p of ['re', 'ob', 'con']) irr(p + 'tenir', w('tiens tiens tient tenons tenez tiennent').map(x => p + x).join(' '), p + 'tiendr', ['in', p + 't'], p + 'tenu');
for (const [p, aux] of [['pré', 'avoir'], ['par', 'être']]) irr(p + 'venir', w('viens viens vient venons venez viennent').map(x => p + x).join(' '), p + 'viendr', ['in', p + 'v'], p + 'venu', { aux });
irr('pouvoir', 'peux peux peut pouvons pouvez peuvent', 'pourr', ['u', 'p'], 'pu', { subj: w('puisse puisses puisse puissions puissiez puissent'), impe: null, alt: { pres: w('puis peux peut pouvons pouvez peuvent') } });
irr('vouloir', 'veux veux veut voulons voulez veulent', 'voudr', ['u', 'voul'], 'voulu', { subj: w('veuille veuilles veuille voulions vouliez veuillent'), impe: null });
irr('savoir', 'sais sais sait savons savez savent', 'saur', ['u', 's'], 'su', { subj: w('sache saches sache sachions sachiez sachent'), impe: w('sache sachons sachez') });
irr('devoir', 'dois dois doit devons devez doivent', 'devr', ['u', 'd'], 'dû', { impe: null });
irr('partir', 'pars pars part partons partez partent', 'partir', ['i', 'part'], 'parti', { aux: 'être' });
irr('repartir', 'repars repars repart repartons repartez repartent', 'repartir', ['i', 'repart'], 'reparti', { aux: 'être' });
irr('servir', 'sers sers sert servons servez servent', 'servir', ['i', 'serv'], 'servi');
irr('mentir', 'mens mens ment mentons mentez mentent', 'mentir', ['i', 'ment'], 'menti');
irr('sentir', 'sens sens sent sentons sentez sentent', 'sentir', ['i', 'sent'], 'senti');
irr('dormir', 'dors dors dort dormons dormez dorment', 'dormir', ['i', 'dorm'], 'dormi');
irr('mettre', 'mets mets met mettons mettez mettent', 'mettr', ['i', 'm'], 'mis');
irr('promettre', 'promets promets promet promettons promettez promettent', 'promettr', ['i', 'prom'], 'promis');
irr('permettre', 'permets permets permet permettons permettez permettent', 'permettr', ['i', 'perm'], 'permis');
irr('relire', 'relis relis relit relisons relisez relisent', 'relir', ['u', 'rel'], 'relu');
irr('élire', 'élis élis élit élisons élisez élisent', 'élir', ['u', 'él'], 'élu');
irr('refaire', 'refais refais refait refaisons refaites refont', 'refer', ['i', 'ref'], 'refait', { subj: w('refasse refasses refasse refassions refassiez refassent') });
irr('interdire', 'interdis interdis interdit interdisons interdisez interdisent', 'interdir', ['i', 'interd'], 'interdit');
irr('prédire', 'prédis prédis prédit prédisons prédisez prédisent', 'prédir', ['i', 'préd'], 'prédit');
irr('revoir', 'revois revois revoit revoyons revoyez revoient', 'reverr', ['i', 'rev'], 'revu');
irr('lire', 'lis lis lit lisons lisez lisent', 'lir', ['u', 'l'], 'lu');
for (const r of w('attend entend répond perd vend rend mord fond')) irr(r + 're', [r + 's', r + 's', r, r + 'ons', r + 'ez', r + 'ent'].join(' '), r + 'r', ['i', r], r + 'u');
irr('moudre', 'mouds mouds moud moulons moulez moulent', 'moudr', ['u', 'moul'], 'moulu');
irr('coudre', 'couds couds coud cousons cousez cousent', 'coudr', ['i', 'cous'], 'cousu');
irr('résoudre', 'résous résous résout résolvons résolvez résolvent', 'résoudr', ['u', 'résol'], 'résolu');
irr('vaincre', 'vaincs vaincs vainc vainquons vainquez vainquent', 'vaincr', ['i', 'vainqu'], 'vaincu');
irr('convaincre', 'convaincs convaincs convainc convainquons convainquez convainquent', 'convaincr', ['i', 'convainqu'], 'convaincu');
for (const p of ['ac', 're']) irr(p + 'cueillir', w('cueille cueilles cueille cueillons cueillez cueillent').map(x => p + x).join(' '), p + 'cueiller', ['i', p + 'cueill'], p + 'cueilli');
for (const [r, pp] of [['découvr', 'découvert'], ['souffr', 'souffert']]) irr(r + 'ir', w('e es e ons ez ent').map(x => r + x).join(' '), r + 'ir', ['i', r], pp);
irr('cueillir', 'cueille cueilles cueille cueillons cueillez cueillent', 'cueiller', ['i', 'cueill'], 'cueilli');
irr('ouvrir', 'ouvre ouvres ouvre ouvrons ouvrez ouvrent', 'ouvrir', ['i', 'ouvr'], 'ouvert');
irr('offrir', 'offre offres offre offrons offrez offrent', 'offrir', ['i', 'offr'], 'offert');
irr('boire', 'bois bois boit buvons buvez boivent', 'boir', ['u', 'b'], 'bu');
irr('croire', 'crois crois croit croyons croyez croient', 'croir', ['u', 'cr'], 'cru');
irr('décrire', 'décris décris décrit décrivons décrivez décrivent', 'décrir', ['i', 'décriv'], 'décrit');
irr('inscrire', 'inscris inscris inscrit inscrivons inscrivez inscrivent', 'inscrir', ['i', 'inscriv'], 'inscrit');
irr('écrire', 'écris écris écrit écrivons écrivez écrivent', 'écrir', ['i', 'écriv'], 'écrit');
irr('connaître', 'connais connais connaît connaissons connaissez connaissent', 'connaîtr', ['u', 'conn'], 'connu', { alt: { pres: w('connais connais connait connaissons connaissez connaissent'), fut: 'connaitr' } });
irr('disparaître', 'disparais disparais disparaît disparaissons disparaissez disparaissent', 'disparaîtr', ['u', 'dispar'], 'disparu', { alt: { pres: w('disparais disparais disparait disparaissons disparaissez disparaissent'), fut: 'disparaitr' } });
irr('reconnaître', 'reconnais reconnais reconnaît reconnaissons reconnaissez reconnaissent', 'reconnaîtr', ['u', 'reconn'], 'reconnu', { alt: { pres: w('reconnais reconnais reconnait reconnaissons reconnaissez reconnaissent'), fut: 'reconnaitr' } });
irr('paraître', 'parais parais paraît paraissons paraissez paraissent', 'paraîtr', ['u', 'par'], 'paru', { alt: { pres: w('parais parais parait paraissons paraissez paraissent'), fut: 'paraitr' } });
irr('plaire', 'plais plais plaît plaisons plaisez plaisent', 'plair', ['u', 'pl'], 'plu', { alt: { pres: w('plais plais plait plaisons plaisez plaisent') } });
irr('naître', 'nais nais naît naissons naissez naissent', 'naîtr', ['i', 'naqu'], 'né', { aux: 'être', alt: { pres: w('nais nais nait naissons naissez naissent'), fut: 'naitr' } });
irr('mourir', 'meurs meurs meurt mourons mourez meurent', 'mourr', ['u', 'mour'], 'mort', { aux: 'être' });
irr('courir', 'cours cours court courons courez courent', 'courr', ['u', 'cour'], 'couru');
for (const p of ['par', 'se']) irr(p + 'courir', w('cours cours court courons courez courent').map(x => p + x).join(' '), p + 'courr', ['u', p + 'cour'], p + 'couru');
for (const p of ['con', 'ac']) irr(p + 'quérir', w('quiers quiers quiert quérons quérez quièrent').map(x => p + x).join(' '), p + 'querr', ['i', p + 'qu'], p + 'quis');
irr('émouvoir', 'émeus émeus émeut émouvons émouvez émeuvent', 'émouvr', ['u', 'ém'], 'ému');
irr('décevoir', 'déçois déçois déçoit décevons décevez déçoivent', 'décevr', ['u', 'déç'], 'déçu');
irr('recevoir', 'reçois reçois reçoit recevons recevez reçoivent', 'recevr', ['u', 'reç'], 'reçu');
irr('apercevoir', 'aperçois aperçois aperçoit apercevons apercevez aperçoivent', 'apercevr', ['u', 'aperç'], 'aperçu');
for (const [inf, r] of [['peindre', 'pei'], ['éteindre', 'étei'], ['craindre', 'crai'], ['rejoindre', 'rejoi'], ['atteindre', 'attei'], ['plaindre', 'plai']])
  irr(inf, [r + 'ns', r + 'ns', r + 'nt', r + 'gnons', r + 'gnez', r + 'gnent'].join(' '), inf.slice(0, -1), ['i', r + 'gn'], r + 'nt');
for (const r of ['condui', 'construi', 'tradui', 'produi', 'détrui', 'cui']) irr(r + 're', [r + 's', r + 's', r + 't', r + 'sons', r + 'sez', r + 'sent'].join(' '), r + 'r', ['i', r + 's'], r + 't');
irr('vivre', 'vis vis vit vivons vivez vivent', 'vivr', ['u', 'véc'], 'vécu');
irr('survivre', 'survis survis survit survivons survivez survivent', 'survivr', ['u', 'survéc'], 'survécu');
irr('poursuivre', 'poursuis poursuis poursuit poursuivons poursuivez poursuivent', 'poursuivr', ['i', 'poursuiv'], 'poursuivi');
irr('suivre', 'suis suis suit suivons suivez suivent', 'suivr', ['i', 'suiv'], 'suivi');
irr('rire', 'ris ris rit rions riez rient', 'rir', ['i', 'r'], 'ri');
irr('sourire', 'souris souris sourit sourions souriez sourient', 'sourir', ['i', 'sour'], 'souri');
irr('fuir', 'fuis fuis fuit fuyons fuyez fuient', 'fuir', ['i', 'fu'], 'fui');
irr('combattre', 'combats combats combat combattons combattez combattent', 'combattr', ['i', 'combatt'], 'combattu');
irr('bouillir', 'bous bous bout bouillons bouillez bouillent', 'bouillir', ['i', 'bouill'], 'bouilli');
irr('battre', 'bats bats bat battons battez battent', 'battr', ['i', 'batt'], 'battu');

/* ---------- Conjugaison ---------- */
const FIN = {
  I: w('ais ais ait ions iez aient'), F: w('ai as a ons ez ont'), U: w('e es e ions iez ent'),
  Sa: w('ai as a âmes âtes èrent'), Si: w('is is it îmes îtes irent'), Su: w('us us ut ûmes ûtes urent'), Sin: w('ins ins int înmes întes inrent'),
  Ta: w('asse asses ât assions assiez assent'), Ti: w('isse isses ît issions issiez issent'), Tu: w('usse usses ût ussions ussiez ussent'), Tin: w('insse insses înt inssions inssiez inssent')
};
const impf = v => {
  const r = v.impf || v.pres[3].slice(0, -3);   // mangeons -> mange, commençons -> commenç
  return FIN.I.map(f => (f[0] === 'i' ? (r.endsWith('ge') && v.inf.endsWith('ger') ? r.slice(0, -1) : v.inf.endsWith('cer') ? r.slice(0, -1) + 'c' : r) : r) + f);
};
/* Un temps simple : 6 formes (3 pour l'impératif : tu, nous, vous), ou null si la forme n'existe pas. */
function simple(v, t) {
  if (t === 'P') return v.pres;
  if (t === 'I') return impf(v);
  if (t === 'F') return FIN.F.map(f => v.fut + f);
  if (t === 'C') return FIN.I.map(f => v.fut + f);
  if (t === 'S' || t === 'T') {
    const [k, r, doux] = v.ps;
    return FIN[t + k].map(f => (f[0] === 'è' ? r : doux || r) + f);
  }
  if (t === 'U') {
    if (v.subj) return v.subj;
    const r = v.pres[5].slice(0, -3), i = impf(v);
    return FIN.U.map((f, p) => p === 3 || p === 4 ? i[p] : r + f);
  }
  if ('impe' in v) return v.impe;
  const tu = v.pres[1];
  return [/es$/.test(tu) ? tu.slice(0, -1) : tu, v.pres[3], v.pres[4]];
}
const uniq = a => [...new Set(a)];
/* Toutes les réponses admises, la forme à montrer en premier.
   p : personne 0 à 5 ; genre : 'm', 'f' ou '' quand la phrase ne le dit pas. */
function formes(inf, tempsId, p, genre = '', on = false) {
  const t = parId[tempsId], v = V[inf], i = t.simple === 'Y' ? { 1: 0, 3: 1, 4: 2 }[p] : p;
  if (i === undefined) return null;
  if (!t.compose) {
    const f = simple(v, t.simple); if (!f) return null;
    const out = [f[i]];
    if (v.alt) out.push(simple(Object.assign({}, v, v.alt), t.simple)[i]);
    return uniq(out);
  }
  if (t.simple === 'Y' && v.impe === null) return null;
  const a = simple(V[v.aux], t.simple)[i];
  if (v.aux === 'avoir') return [a + ' ' + v.pp];
  const m = v.pp, f = v.pp + 'e', G = genre === 'm' ? [m] : genre === 'f' ? [f] : [m, f];
  const plur = G.map(x => x + 's');
  // « vous » peut être une seule personne, « on » peut vouloir dire « nous »
  const pp = p === 3 || p === 5 ? plur : p === 4 && !genre ? [...plur, ...G] : on ? [...G, ...plur] : G;
  return pp.map(x => a + ' ' + x);
}

/* ---------- Difficulté : facile, courant, coriace. Le joueur ne choisit pas : chaque partie mélange les trois. ---------- */
const NIVEAUX = [
  w('être avoir chanter danser jouer parler marcher rêver planter arroser regarder écouter donner trouver sauter voler cacher chercher dessiner raconter murmurer briller inventer souffler tourner compter arriver rester tomber aimer aider laver porter montrer fermer tirer pousser coller couper copier jongler siffler bavarder grimper glisser ramasser goûter préparer inviter gagner visiter deviner respirer chuchoter'),
  w('être avoir finir choisir grandir fleurir rougir réussir obéir bondir applaudir aller faire dire voir venir revenir prendre pouvoir vouloir savoir devoir partir sentir dormir mettre lire attendre entendre répondre perdre manger nager plonger voyager commencer lancer avancer oublier crier étudier travailler réveiller changer partager ranger mélanger corriger bouger effacer placer tracer guérir réfléchir remplir bâtir rugir nourrir saisir ralentir envahir vendre rendre mordre fondre servir mentir relire refaire revoir reprendre'),
  w('acheter semer lever geler appeler jeter préférer espérer payer essuyer nettoyer envoyer cueillir ouvrir offrir boire croire écrire connaître disparaître naître mourir courir recevoir apercevoir peindre éteindre craindre rejoindre résoudre vaincre coudre conduire construire vivre suivre rire sourire devenir tenir comprendre apprendre promettre fuir battre promener peser enlever rappeler répéter protéger compléter accélérer sécher épeler étinceler feuilleter essayer balayer effrayer appuyer ennuyer tutoyer employer surprendre retenir obtenir contenir prévenir parvenir repartir permettre élire interdire prédire moudre convaincre accueillir recueillir découvrir souffrir décrire inscrire reconnaître paraître plaire parcourir secourir conquérir acquérir émouvoir décevoir atteindre plaindre traduire produire détruire cuire survivre poursuivre combattre bouillir')
];
/* Temps tirés par le medley selon la difficulté du verbe */
const MEDLEY = [
  ['pres', 'imp', 'fut', 'pc'],
  ['pres', 'imp', 'fut', 'pc', 'ps', 'pqp', 'cpres', 'ipres', 'spres'],
  TEMPS.map(t => t.id)
];

/* Hasard : avec une graine, les tirages sont les mêmes partout (défi du jour) ; sans graine, ordinaires. */
let alea = Math.random;
function semer(n) {
  if (n == null) { alea = Math.random; return; }
  let a = n >>> 0; alea = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/* ---------- Débuts de phrase ---------- */
const DEBUTS = {
  pres: ['En ce moment,', 'Chaque matin,', 'Aujourd’hui,', 'Au clair de lune,', 'Dans le jardin,'],
  imp: ['Autrefois,', 'Chaque été, jadis,', 'En ce temps-là,', 'Quand la lune était rose,'],
  ps: ['Soudain,', 'Cette nuit-là,', 'À minuit,', 'Un beau jour,'],
  fut: ['Demain,', 'Bientôt,', 'L’été prochain,', 'Un jour prochain,'],
  pc: ['Hier,', 'Ce matin,', 'La nuit dernière,', 'Samedi dernier,'],
  pqp: ['La veille,', 'Bien avant l’orage,', 'Ce soir-là, déjà,', 'Un an plus tôt,'],
  pa: ['Dès que', 'Aussitôt que', 'Lorsque', 'Après que'],
  fa: ['Demain à midi,', 'D’ici ce soir,', 'Avant l’aube,', 'Dans une heure,'],
  cpres: ['Si le jardin parlait,', 'Avec une baguette magique,', 'Si la lune chantait,', 'Dans un autre monde,'],
  cpas: ['Sans la pluie,', 'Si la lune avait chanté,', 'Avec un peu de magie,', 'Sans ce mauvais sort,'],
  spres: ['Il faut que', 'Il est possible que', 'Le vieux chêne souhaite que', 'Pourvu que'],
  spas: ['Il est possible que', 'C’est dommage que', 'Le vieux chêne doute que'],
  simp: ['Il fallait que', 'Le vieux chêne souhaitait que', 'Il était possible que'],
  spqp: ['Il était possible que', 'C’était dommage que', 'Le vieux chêne doutait que']
};
const IMPERATIF = [
  ['Petit lutin,', 1, 'm'], ['Petite fée,', 1, 'f'], ['Gentil dragon,', 1, 'm'], ['Douce licorne,', 1, 'f'],
  ['Tous ensemble,', 3, 'm'], ['Mes amis, avec moi,', 3, 'm'], ['Mes amies, avec moi,', 3, 'f'],
  ['Chers lutins,', 4, 'm'], ['Chères lucioles,', 4, 'f'], ['Petites fées,', 4, 'f'], ['Braves dragons,', 4, 'm']
];
/* [texte, personne, genre, « on » ?] */
const SUJETS = [
  [['je', 0, '']], [['tu', 1, '']],
  [['il', 2, 'm'], ['elle', 2, 'f'], ['on', 2, '', true], ['la fée', 2, 'f'], ['le lutin', 2, 'm'], ['la licorne', 2, 'f'], ['le dragon', 2, 'm']],
  [['nous', 3, '']], [['vous', 4, '']],
  [['ils', 5, 'm'], ['elles', 5, 'f'], ['les fées', 5, 'f'], ['les lutins', 5, 'm'], ['les lucioles', 5, 'f'], ['les papillons', 5, 'm']]
];
const SUJETS_DURS = [[], [], [['chacun', 2, 'm'], ['la reine des fleurs', 2, 'f']], [['toi et moi', 3, '']], [['le lutin et toi', 4, 'm+']], [['la fée et le dragon', 5, 'm'], ['la rose et la tulipe', 5, 'f']]];

/* Les difficultés de dix questions : une facile pour commencer, puis 3 faciles, 3 courantes et 3 coriaces dans le désordre. */
function melange() {
  const a = [0, 0, 0, 1, 1, 1, 2, 2, 2];
  for (let i = a.length - 1; i; i--) { const k = Math.floor(alea() * (i + 1)); [a[i], a[k]] = [a[k], a[i]]; }
  return [0, ...a];
}
const pick = a => a[Math.floor(alea() * a.length)];
const voyelle = s => /^[aeiouyàâéèêëîïôûœ]/i.test(s);
const PERSONNES = ['je', 'tu', 'il, elle', 'nous', 'vous', 'ils, elles'];

/* La fin de la phrase. Rend aussi le début : « Dans le jardin » laisse sa place quand la fin dit déjà un lieu. */
const LIEU = /^(aux? |à la (belle|bib|fête|font)|en haut|dans |sur |sous |près |vers |jusqu|chez |autour )/;
function finDe(debut, inf, id, simple) {
  const f = pick(FINS.F[inf]), s = id === 'pa' ? ', ' + pick(FINS.SUITES) : '';
  if (LIEU.test(f)) debut = debut.replace('Dans le jardin,', 'Aujourd’hui,');
  return [debut, ' ' + f + s + (simple === 'Y' || /^Pourvu/.test(debut) ? '\u00a0!' : '.')];
}
/* Une question : { cle, temps, inf, niveau, debut, fin, reponses, tu, p, compose } — tu : « tu », « nous » ou « vous » à l'impératif, sinon ''. */
function question(tempsId, niveau, evite) {
  const id = tempsId === 'medley' ? pick(MEDLEY[niveau]) : tempsId;
  return tire(id, NIVEAUX[niveau], niveau, evite) || (evite ? question(tempsId, niveau, null) : null);
}
/* Une question à ce temps, avec un verbe de la liste ; null si rien ne convient. */
function tire(id, verbes, niveau, evite) {
  const t = parId[id];
  for (let essai = 0; essai < 60; essai++) {
    const inf = pick(verbes);
    let debut, p, genre, on = false, tu = '';
    if (t.simple === 'Y') { [debut, p, genre] = pick(IMPERATIF); tu = PERSONNES[p]; debut += ' '; }
    else {
      p = Math.floor(alea() * 6);
      let s = pick(niveau === 2 && SUJETS_DURS[p].length && alea() < .3 ? SUJETS_DURS[p] : SUJETS[p]);
      [debut, genre, on] = [pick(DEBUTS[id]), s[2], !!s[3]];
      const r = formes(inf, id, p, genre === 'm+' ? 'm' : genre, on);
      if (!r) continue;
      let sujet = s[0] === 'je' && voyelle(r[0]) ? 'j’' : s[0] + ' ';
      debut = /que$/.test(debut) && voyelle(sujet) ? debut.slice(0, -1) + '’' + sujet : debut + ' ' + sujet;
    }
    const reponses = formes(inf, id, p, genre === 'm+' ? 'm' : genre, on), cle = id + inf + p;
    if (!reponses || (evite && evite.has(cle))) continue;
    // « le lutin et toi » : plusieurs personnes, donc toujours un pluriel
    if (genre === 'm+' && t.compose && V[inf].aux === 'être') reponses.splice(0, reponses.length, reponses[0].replace(/s?$/, 's'));
    if (genre && p === 4 && t.simple === 'Y' && t.compose && V[inf].aux === 'être') reponses.splice(0, reponses.length, reponses[0].replace(/s?$/, 's'));
    let fin; [debut, fin] = finDe(debut, inf, id, t.simple);
    return { cle, temps: id, inf, niveau, debut, fin, reponses, tu, p, compose: !!t.compose };
  }
  return null;
}
return { TEMPS, parId, V, NIVEAUX, MEDLEY, simple, formes, melange, question, tire, semer };
})();
if (typeof module !== 'undefined') module.exports = Verbes;
