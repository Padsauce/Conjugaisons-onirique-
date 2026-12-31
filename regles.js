/* Les fiches de règles : une par temps. Les tableaux viennent du moteur de verbes.js, donc ils disent toujours la même chose que le jeu. */
'use strict';
const Regles = (() => {
/* quand : à quoi sert le temps ; ex : exemple ; form : comment on le forme ; fins : [verbes, terminaisons] ; pieges */
const FICHES = {
  pres: { quand: 'Ce qui se passe maintenant, ce qu’on fait d’habitude, ou ce qui est toujours vrai.', ex: 'Les abeilles **butinent** les fleurs.',
    form: 'Radical du verbe + terminaisons du présent. Au 3e groupe, le radical change souvent : il faut apprendre les verbes courants.',
    fins: [['Verbes en -er', 'e es e ons ez ent'], ['2e groupe (finir)', 'is is it issons issez issent'], ['3e groupe, souvent', 's s t ons ez ent']],
    pieges: ['Pouvoir et vouloir prennent un « x » : je peux, tu veux.', 'Les verbes en « ‑dre » gardent leur « d » : il prend. Mais ceux en « ‑indre » et « ‑soudre » prennent un « t » : il peint, il résout.', '« ç » et « ge » devant « o » : nous lançons, nous mangeons.', 'Cueillir, ouvrir, offrir et souffrir se terminent comme les verbes en -er : j’ouvre.'] },
  imp: { quand: 'Le décor du passé, une habitude ou une action qui durait.', ex: 'Autrefois, la licorne **dormait** sous le chêne.',
    form: 'Prends le verbe avec « nous » au présent, enlève « ‑ons », ajoute les terminaisons : nous finissons → je finissais.',
    fins: [['Tous les verbes', 'ais ais ait ions iez aient']],
    pieges: ['Une seule exception : être → j’étais.', 'Garde le « i » de « ‑ions » et « ‑iez », même si on l’entend peu : nous essuyions, vous criiez.', '« ç » et « ge » devant « a » : je lançais, je mangeais. Mais : nous lancions, nous mangions.'] },
  ps: { quand: 'Une action du passé, finie, dans un récit écrit.', ex: 'Soudain, le dragon **ouvrit** un œil.',
    form: 'Radical + terminaisons. Le 3e groupe se partage entre les terminaisons en « i », en « u » et en « in ».',
    fins: [['Verbes en -er', 'ai as a âmes âtes èrent'], ['2e groupe, et une partie du 3e', 'is is it îmes îtes irent'], ['Vouloir, lire, courir…', 'us us ut ûmes ûtes urent'], ['Venir, tenir', 'ins ins int înmes întes inrent']],
    pieges: ['Accent circonflexe avec « nous » et « vous » : nous chantâmes, vous finîtes.', 'Jamais de « t » avec les verbes en -er : il chanta.', 'À retenir : je fus (être), j’eus (avoir), je fis (faire), je vis (voir).'] },
  fut: { quand: 'Ce qui se passera plus tard.', ex: 'Demain, nous **planterons** des tulipes.',
    form: 'Le plus souvent : infinitif + terminaisons. Les verbes en « ‑re » perdent leur « e » : prendre → je prendrai.',
    fins: [['Tous les verbes', 'ai as a ons ez ont']],
    pieges: ['Radicaux à connaître : être → ser-, avoir → aur-, aller → ir-, faire → fer-, venir → viendr-, savoir → saur-, vouloir → voudr-.', 'Deux « r » : je pourrai, je verrai, je courrai, je mourrai, j’enverrai.', 'N’oublie pas le « e » qu’on n’entend pas : je jouerai, j’essuierai.'] },
  pc: { quand: 'Une action passée et terminée, à l’oral comme à l’écrit.', ex: 'Hier, les fées **sont parties** à minuit.',
    form: 'Avoir ou être au présent + participe passé.', aux: 'P',
    pieges: ['La plupart des verbes prennent « avoir ». Aller, venir, arriver, partir, rester, tomber, naître, mourir, devenir et quelques autres prennent « être ».', 'Avec « être », le participe s’accorde avec le sujet : elle est venue, ils sont venus.', 'Avec « avoir », pas d’accord avec le sujet : elles ont chanté.'] },
  pqp: { quand: 'Une action finie avant une autre action du passé.', ex: 'Quand la pluie tomba, le lutin **avait arrosé** les roses.',
    form: 'Avoir ou être à l’imparfait + participe passé.', aux: 'I',
    pieges: ['L’auxiliaire est le même qu’au passé composé : j’avais fini, j’étais parti.', 'Avec « être », accorde le participe : elles étaient parties.'] },
  pa: { quand: 'Une action finie juste avant une autre au passé simple, souvent après « dès que », « quand » ou « lorsque ».', ex: 'Dès qu’elle **eut fini**, la fée s’envola.',
    form: 'Avoir ou être au passé simple + participe passé.', aux: 'S',
    pieges: ['« Eut » et « fut » n’ont pas d’accent ici : on est à l’indicatif.', 'Accent avec « nous » et « vous » : nous eûmes fini, vous fûtes partis.'] },
  fa: { quand: 'Une action qui sera finie à un moment du futur.', ex: 'Ce soir, les lucioles **auront allumé** le jardin.',
    form: 'Avoir ou être au futur simple + participe passé.', aux: 'F',
    pieges: ['J’aurai fini, sans « s » : c’est le futur. « J’aurais fini » est au conditionnel.', 'Avec « être », accorde le participe : elle sera partie.'] },
  cpres: { quand: 'Un rêve, une demande polie, ou ce qui arriverait à une condition.', ex: 'Si j’avais des ailes, je **volerais** jusqu’à la lune.',
    form: 'Radical du futur + terminaisons de l’imparfait : je finir-ai → je finir-ais.',
    fins: [['Tous les verbes', 'ais ais ait ions iez aient']],
    pieges: ['Après « si », on met l’imparfait, pas le conditionnel : « Si j’avais… »', 'Je chanterai ou je chanterais ? Essaie avec « nous » : nous chanterons (futur), nous chanterions (conditionnel).'] },
  cpas: { quand: 'Ce qui aurait pu arriver mais n’est pas arrivé, ou un regret.', ex: 'Sans la pluie, les tulipes **auraient séché**.',
    form: 'Avoir ou être au conditionnel présent + participe passé.', aux: 'C',
    pieges: ['Après « si », on met le plus-que-parfait : « Si j’avais su, je serais venu. »', 'Avec « être », accorde le participe : elles seraient tombées.'] },
  ipres: { quand: 'Un ordre, un conseil ou une invitation.', ex: '**Arrose** les fleurs, petite fée !',
    form: 'Le plus souvent, le présent de l’indicatif sans le sujet. Trois personnes : tu, nous, vous.',
    pieges: ['Pas de « s » avec « tu » pour les verbes en -er, ni pour aller, ouvrir, offrir, souffrir, cueillir et leur famille : chante, va, ouvre.', 'On remet un « s » devant « en » et « y » : manges-en, vas-y.', 'À apprendre : sois, soyons, soyez ; aie, ayons, ayez ; sache, sachons, sachez.'] },
  ipas: { quand: 'Un ordre à finir avant un moment donné. Il est très rare.', ex: '**Ayez rangé** vos ailes avant midi !',
    form: 'Avoir ou être à l’impératif présent + participe passé.', aux: 'Y',
    pieges: ['« Aie » n’a pas de « s » : aie fini.', 'Avec « être », accorde le participe : soyez parties, mes amies.'] },
  spres: { quand: 'Un souhait, un doute ou une obligation, souvent après « que ».', ex: 'Il faut que tu **viennes** au bal des fleurs.',
    form: 'Prends le verbe avec « ils » au présent, enlève « ‑ent », ajoute les terminaisons : ils prennent → que je prenne. Avec « nous » et « vous », la forme est le plus souvent celle de l’imparfait : que nous prenions.',
    fins: [['Presque tous les verbes', 'e es e ions iez ent']],
    pieges: ['Être et avoir sont à part : que je sois, qu’il soit ; que j’aie, qu’il ait.', 'Radicaux à connaître : fasse, puisse, sache, aille, veuille.', 'Un doute entre indicatif et subjonctif ? Remplace par « faire » : si tu dis « fasse », c’est le subjonctif.'] },
  spas: { quand: 'Un souhait, un doute ou un sentiment sur une action déjà faite.', ex: 'Je suis heureuse que le dragon **soit resté**.',
    form: 'Avoir ou être au subjonctif présent + participe passé.', aux: 'U',
    pieges: ['« Qu’il ait » et « qu’il soit » finissent par un « t ».', 'Avec « être », accorde le participe : qu’elle soit restée.'] },
  simp: { quand: 'Il remplace le subjonctif présent dans un récit au passé très soigné.', ex: 'Il fallait que la fée **chantât**.',
    form: 'Prends le passé simple avec « tu », ajoute « ‑se », « ‑ses »… : tu finis → que je finisse. Avec « il » ou « elle » : accent circonflexe et « t ».',
    fins: [['Verbes en -er', 'asse asses ât assions assiez assent'], ['Passé simple en « i »', 'isse isses ît issions issiez issent'], ['Passé simple en « u »', 'usse usses ût ussions ussiez ussent'], ['Venir, tenir', 'insse insses înt inssions inssiez inssent']],
    pieges: ['« Il fut » (passé simple) mais « qu’il fût » (subjonctif) : l’accent fait la différence.', 'Aujourd’hui, on dit plutôt : « Il fallait que la fée chante. »'] },
  spqp: { quand: 'Une action déjà finie, dans un récit au passé très soigné.', ex: 'Bien qu’il **eût couru**, le lutin arriva en retard.',
    form: 'Avoir ou être au subjonctif imparfait + participe passé.', aux: 'T',
    pieges: ['« Qu’il eût » et « qu’il fût » portent un accent, alors que « il eut » et « il fut » n’en ont pas.', 'Avec « être », accorde le participe : qu’elles fussent parties.'] }
};
if (typeof document === 'undefined') return { FICHES };

const $ = s => document.querySelector(s), dlg = $('#regle');
const PERS = ['je', 'tu', 'il, elle', 'nous', 'vous', 'ils, elles'], IMP = [1, 3, 4], MODELES = ['chanter', 'finir', 'prendre', 'être', 'avoir', 'partir'];
const gras = t => t.replace(/\*\*(.+?)\*\*/g, '<mark>$1</mark>');
let temps = 'pres', verbe = 'chanter';
/* « que j’ », « qu’il »… devant une forme */
function sujet(p, forme, t) {
  if (t.simple === 'Y') return '(' + PERS[p] + ')';
  const s = p === 0 && /^[aeiouàâéèêîôû]/.test(forme) ? 'j’' : PERS[p] + ' ';
  return t.mode === 'Subjonctif' ? (p === 2 || p === 5 ? 'qu’' : 'que ') + s : s;
}
function tableau() {
  const t = Verbes.parId[temps], ps = t.simple === 'Y' ? IMP : [0, 1, 2, 3, 4, 5], rows = ps.map(p => [p, Verbes.formes(verbe, temps, p, 'm')]), boite = $('#rTable');
  if (!rows[0][1]) { boite.innerHTML = '<p>Ce verbe ne s’emploie pas à l’impératif dans le jeu.</p>'; return; }
  boite.innerHTML = '<table><tbody>' + rows.map(([p, f]) => {
    const fem = t.compose && Verbes.V[verbe].aux === 'être' ? Verbes.formes(verbe, temps, p, 'f')[0].slice(f[0].length - (p > 2 ? 1 : 0)) : '';
    const aff = fem ? (p > 2 && f[0].endsWith('s') ? f[0].slice(0, -1) + '(e)s' : f[0] + '(e)') + (p === 4 && !f[0].endsWith('s') ? '(s)' : '') : f[0];
    return `<tr><th scope="row">${sujet(p, f[0], t)}</th><td>${aff}${f[1] && !t.compose ? ` <small>ou ${f[1]}</small>` : ''}</td></tr>`;
  }).join('') + '</tbody></table>';
}
function fiche() {
  const f = FICHES[temps], t = Verbes.parId[temps], tete3 = t.simple === 'Y' ? IMP : [0, 1, 2, 3, 4, 5];
  $('#rFleur').innerHTML = fleur(Profils.fleurie(temps) ? temps : 'mystere'); $('#rTitre').textContent = t.nom; $('#rMode').textContent = t.mode;
  let fins = '';
  if (f.fins) fins = '<h3>Les terminaisons</h3>' + f.fins.map(([q, l]) => `<div class="fins${/[^ ]{5}/.test(l) ? ' larges' : ''}"><b>${q}</b><div>${l.split(' ').map((x, i) => `<span><small>${PERS[tete3[i]].split(',')[0]}</small>-${x}</span>`).join('')}</div></div>`).join('');
  if (f.aux) fins = '<h3>Les auxiliaires</h3><div class="deux">' + ['avoir', 'être'].map(v => { const s = Verbes.simple(Verbes.V[v], f.aux); return `<div><b>${v}</b>${s.map((x, i) => `<span>${sujet(tete3[i], x, t)}${t.simple === 'Y' ? ' ' : ''}<mark>${x}</mark></span>`).join('')}</div>`; }).join('') + '</div>';
  $('#rCorps').innerHTML = `<h3>À quoi il sert</h3><p>${f.quand}</p><p class="ex">${gras(f.ex)}</p><h3>Comment le former</h3><p>${f.form}</p>${fins}<h3>Les pièges</h3><ul>${f.pieges.map(p => `<li>${p}</li>`).join('')}</ul>`;
  tableau();
}
/* temps voulu, verbe à montrer (facultatif) */
function ouvre(id, inf) {
  temps = FICHES[id] ? id : 'pres'; verbe = inf || 'chanter';
  $('#rTemps').value = temps; $('#rVerbe').value = verbe; fiche();
  if (inf) $('#rConj').after($('#rCorps')); else $('#rCorps').after($('#rConj'));   // après une erreur, le verbe raté vient en premier
  if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
const modes = [...new Set(Verbes.TEMPS.map(t => t.mode))];
$('#rTemps').innerHTML = modes.map(m => `<optgroup label="${m}">${Verbes.TEMPS.filter(t => t.mode === m).map(t => `<option value="${t.id}">${m === 'Indicatif' ? t.nom : m + ' ' + t.nom.toLowerCase()}</option>`).join('')}</optgroup>`).join('');
$('#rVerbe').innerHTML = `<optgroup label="Modèles">${MODELES.map(v => `<option>${v}</option>`).join('')}</optgroup><optgroup label="Tous les verbes du jeu">${Object.keys(Verbes.V).filter(v => !MODELES.includes(v)).sort((a, b) => a.localeCompare(b, 'fr')).map(v => `<option>${v}</option>`).join('')}</optgroup>`;
$('#rTemps').onchange = e => { temps = e.target.value; fiche(); };
$('#rVerbe').onchange = e => { verbe = e.target.value; tableau(); };
$('#rFermer').onclick = () => dlg.close();
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
return { FICHES, ouvre };
})();
if (typeof module !== 'undefined') module.exports = Regles;
