/* Le défi du jour : dix questions, les mêmes pour tout le monde, et trois lots. Un défi manqué reste jouable sept jours. */
'use strict';
const Defi = (() => {
const w = s => s.split(' ');
const FACILES = w('être avoir aller faire venir dire voir prendre pouvoir vouloir savoir devoir partir mettre finir chanter manger');
const ETRE = Object.keys(Verbes.V).filter(v => Verbes.V[v].aux === 'être');
const TOUS = Object.keys(Verbes.V);
/* temps et verbes où tirer ; sec : durée limite ; filet : la première erreur arrête ; garde : tri des questions */
const TYPES = [
  { id: 'verbe', ico: '👑', nom: 'Le verbe du jour', txt: j => 'Un seul verbe, « ' + verbeDuJour(j) + ' », mais dix temps ou personnes différents.', temps: w('pres imp fut pc ps cpres spres ipres pqp'), verbes: j => [verbeDuJour(j)] },
  { id: 'etre', ico: '⚖️', nom: 'Être ou avoir', txt: () => 'Les deux verbes les plus utiles, à tous les temps simples.', temps: w('pres imp ps fut cpres ipres spres simp'), verbes: () => ['être', 'avoir'] },
  { id: 'eclair', ico: '⚡', nom: 'L’éclair', txt: () => 'Dix verbes au présent, en une minute et demie.', temps: ['pres'], verbes: () => Verbes.NIVEAUX[0].concat(Verbes.NIVEAUX[1]), sec: 90 },
  { id: 'accord', ico: '👯', nom: 'Les accords', txt: () => 'Des verbes avec « être » : accorde le participe avec le sujet.', temps: w('pc pqp fa cpas'), verbes: () => ETRE, garde: q => q.reponses.length === 1 && /e?s$|e$/.test(q.reponses[0]) },
  { id: 'filet', ico: '🎪', nom: 'Sans filet', txt: () => 'La première erreur arrête le défi. Prends ton temps !', temps: w('pres imp fut pc'), verbes: () => Verbes.NIVEAUX[0].concat(Verbes.NIVEAUX[1]), filet: true },
  { id: 'conte', ico: '🏰', nom: 'Il était une fois', txt: () => 'Un conte s’écrit à l’imparfait et au passé simple.', temps: ['imp', 'ps'], verbes: () => TOUS },
  { id: 'ordre', ico: '📣', nom: 'À vos ordres', txt: () => 'Dix ordres à donner, à l’impératif présent.', temps: ['ipres'], verbes: () => TOUS },
  { id: 'accent', ico: '🎩', nom: 'Chasse aux accents', txt: () => 'Des verbes dont l’accent change ou apparaît.', temps: w('pres fut spres cpres'), verbes: () => w('acheter semer lever geler promener peser enlever préférer espérer répéter protéger compléter accélérer sécher connaître reconnaître paraître disparaître plaire naître') },
  { id: 'jumeau', ico: '🎭', nom: 'Les jumeaux', txt: () => 'Futur ou conditionnel ? À la première personne, on entend la même chose.', temps: ['fut', 'cpres'], verbes: () => TOUS, garde: q => q.p === 0 || q.p === 3 },
  { id: 'rebelle', ico: '🐉', nom: 'Les rebelles', txt: () => 'Les verbes les plus irréguliers, au présent et au passé composé.', temps: ['pres', 'pc'], verbes: () => FACILES.slice(0, 14).concat(w('résoudre vaincre coudre moudre bouillir conquérir émouvoir peindre craindre recevoir')) },
  { id: 'faut', ico: '🎻', nom: 'Il faut que…', txt: () => 'Dix verbes au subjonctif présent.', temps: ['spres'], verbes: () => TOUS },
  { id: 'temps', ico: '🌙', nom: 'Le temps rare', txt: j => 'Dix verbes à un temps qu’on croise surtout dans les livres : ' + nomRare(j) + '.', temps: j => [rare(j)], verbes: () => FACILES.concat(Verbes.NIVEAUX[1]) }
];
const LOTS = [['g', 12, 'Défi terminé'], ['r', 1, 'Au moins 8 bonnes réponses'], ['m', 1, 'Sans aucune erreur']];
const RETARD = 7;   // un défi reste jouable pendant sept jours
const cle = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const date = j => { const [a, m, d] = j.split('-').map(Number); return new Date(a, m - 1, d, 12); };
const num = j => { const [a, m, d] = j.split('-').map(Number); return Math.round(Date.UTC(a, m - 1, d) / 864e5); };
const aujourdhui = () => cle(new Date());
const avant = n => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - n); return cle(d); };
const tour = j => Math.floor(num(j) / TYPES.length);
const type = j => TYPES[num(j) % TYPES.length];
const verbeDuJour = j => FACILES[tour(j) * 5 % FACILES.length];
const rare = j => w('ps pa simp spqp ipas')[tour(j) % 5];
const nomRare = j => { const t = Verbes.parId[rare(j)]; return t.mode.toLowerCase() + ', ' + t.nom.toLowerCase(); };
/* Dix questions tirées avec la date comme graine : identiques sur tous les appareils. */
function questions(j) {
  const t = type(j), temps = typeof t.temps === 'function' ? t.temps(j) : t.temps, vs = t.verbes(j), vues = new Set(), out = [], compte = {};
  const max = Math.max(1, Math.ceil(10 / vs.length));
  Verbes.semer(num(j) * 7919 + 17);
  try {
    for (let essai = 0; out.length < 10 && essai < 4000; essai++) {
      const q = Verbes.tire(temps[(out.length + Math.floor(essai / 300)) % temps.length], vs, 1, vues); if (!q || vues.has(q.cle) || t.garde && !t.garde(q)) continue;
      if ((compte[q.inf] || 0) >= max + (essai > 2000 ? 2 : 0)) continue;
      vues.add(q.cle); compte[q.inf] = (compte[q.inf] || 0) + 1; out.push(q);
    }
  } finally { Verbes.semer(null); }
  return out;
}
/* Résultats du joueur : { jour: { ok (meilleur nombre de bonnes réponses), got: [lots gagnés] } } */
function carnet() { const b = Profils.bourse(); if (!b) return {}; return b.defis || (b.defis = {}); }
const etat = j => carnet()[j] || { ok: null, got: [false, false, false] };
/* Range un résultat et donne les lots nouvellement gagnés. */
function range(j, ok, fini) {
  const c = carnet(), e = c[j] || (c[j] = { ok: null, got: [false, false, false] }), merite = [fini, fini && ok >= 8, fini && ok === 10], neufs = [];
  if (e.ok == null || ok > e.ok) e.ok = ok;
  merite.forEach((m, i) => { if (m && !e.got[i]) { e.got[i] = true; neufs.push(i); Profils.bourse()[LOTS[i][0]] += LOTS[i][1]; } });
  for (const k in c) if (num(aujourdhui()) - num(k) > 40) delete c[k];
  Profils.sauve(); return neufs;
}
const jouable = j => { const n = num(aujourdhui()) - num(j); return n >= 0 && n <= RETARD; };
return { TYPES, LOTS, RETARD, type, questions, etat, range, jouable, aujourdhui, avant, date };
})();
if (typeof module !== 'undefined') module.exports = Defi;
