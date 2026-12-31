/* Scores partagés et familles.
   - Les scores vont dans la base de ce jeu (projet conjugaison-fleurs). Chaque appareil s'y connecte sans compte (anonyme) :
     il ne peut ajouter et effacer que les siens. Règles du serveur : firestore.rules.txt.
   - Les familles sont celles de Calculs Arc-en-ciel : lues dans sa base, jamais modifiées d'ici. Même site, donc même
     identifiant d'appareil : l'application Calculs doit rester celle par défaut de Firebase ('[DEFAULT]').
   Sans connexion, tout reste sur l'appareil et part plus tard. */
'use strict';
const EnLigne = (() => {
const BASE = { apiKey: 'AIzaSyAhW6rGDL1CcbMdawypzD9Vre3-cKBWZrM', authDomain: 'conjugaison-fleurs.firebaseapp.com', projectId: 'conjugaison-fleurs', storageBucket: 'conjugaison-fleurs.firebasestorage.app', messagingSenderId: '1005279443621', appId: '1:1005279443621:web:b2e02ca748e685f9316b4c' };
const CALCULS = { apiKey: 'AIzaSyBeJ7xPDxAI_RtIlZHe3_2wmCJWoF1fReE', authDomain: 'calculs-arc-en-ciel.firebaseapp.com', projectId: 'calculs-arc-en-ciel', appId: '1:985986042519:web:72bf6bbb66f7c98f33f7d2' };
const SDK = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-', MIXTE = 3;
let db = null, uid = Store.get('cj.appareil', '') || '', etat = 'attente', envoi = false, change = () => {}, essais = 0;   // etat : attente | ok | coupe
let scores = Store.get('cj.enligne', []); if (!Array.isArray(scores)) scores = [];
let caches = new Set(), groupes = {}, membres = {}, uidCalculs = '';
let familles = 'attente', lectureFam = 0;
const nomCle = n => String(n || '').trim().toLowerCase();
const delai = (p, ms) => Promise.race([p, new Promise((_, non) => setTimeout(() => non({ code: 'delai' }), ms))]);
const script = src => new Promise((oui, non) => { const s = document.createElement('script'); s.src = src; s.onload = oui; s.onerror = () => { s.remove(); non({ code: 'script' }); }; document.head.append(s); });
const idDe = r => [uid, r.pid, r.t].join('_').replace(/[^\w-]/g, '');
const aEffacer = () => { const l = Store.get('cj.efface', []); return Array.isArray(l) ? l : []; };
const perime = (pid, id) => aEffacer().some(([p, t]) => p === pid && +id.split('_').pop() <= t);   // un score effacé ici, pas encore sur le serveur
const minuit = () => new Date().setHours(0, 0, 0, 0);
const premier = auth => new Promise(ok => { let fin = null, deja = false; fin = auth.onAuthStateChanged(u => { ok(u); deja = true; if (fin) fin(); }); if (deja) fin(); });

/* ---------- Connexion ---------- */
async function connecte() {
  if (db || location.protocol === 'about:') return;
  try {
    for (const n of ['app', 'auth', 'firestore']) if (!(n === 'app' ? window.firebase : window.firebase[n])) await script(SDK + n + '-compat.js');
    const appli = (nom, cfg) => firebase.apps.find(a => a.name === nom) || firebase.initializeApp(cfg, nom);
    const calculs = appli('[DEFAULT]', CALCULS), a = appli('fleurs', BASE), base = a.firestore();
    for (const b of [base, calculs.firestore()]) try { b.settings({ experimentalAutoDetectLongPolling: true, merge: true }); } catch (e) {}
    const u = await premier(a.auth()) || (await delai(a.auth().signInAnonymously(), 20000)).user;
    db = base; uid = u.uid; Store.set('cj.appareil', uid);
    db.collection('scores').orderBy('date', 'desc').limit(2000).onSnapshot(s => {
      scores = []; s.forEach(d => { const x = lis(d.id, d.data({ serverTimestamps: 'estimate' })); if (x) scores.push(x); });
      if (!s.metadata.fromCache) etat = 'ok'; Store.set('cj.enligne', scores); change();
    }, () => { etat = 'coupe'; change(); });
    lisFamilles(calculs); envoie(); efface();
  } catch (e) { etat = 'coupe'; if (familles === 'attente') familles = 'coupe'; change(); if (essais++ < 5) setTimeout(connecte, 20000 * essais); }
}
function lis(id, d) {
  if (!d || typeof d.name !== 'string' || !(d.m === 'medley' || Verbes.parId[d.m]) || ![0, 1, 2].includes(d.d) || !Number.isInteger(d.v)) return null;
  return { id, uid: String(d.uid || ''), pid: String(d.pid || ''), name: d.name.slice(0, 16), av: d.avatar | 0, m: d.m, d: d.d, v: d.v, ok: d.ok | 0, t: d.date && d.date.toMillis ? d.date.toMillis() : 0 };
}
/* ---------- Familles de Calculs (lecture seule) ---------- */
async function lisFamilles(app) {
  app = app || window.firebase && firebase.apps.find(a => a.name === '[DEFAULT]'); if (!app || Date.now() - lectureFam < 30000) return;
  lectureFam = Date.now();
  try {
    const u = await premier(app.auth()); uidCalculs = u ? u.uid : '';
    const f = app.firestore(), [g, m, h] = await delai(Promise.all(['groups', 'members', 'hidden'].map(c => f.collection(c).get())), 20000);
    groupes = {}; g.forEach(d => { const v = d.data(); if (typeof v.name === 'string' && !v.dead) groupes[d.id] = v.name; });
    membres = {}; m.forEach(d => { const v = d.data(); if (typeof v.name === 'string' && v.g) membres[d.id] = v; });
    caches = new Set(); h.forEach(d => { const v = d.data(); if (typeof v.name === 'string') caches.add(nomCle(v.name)); });
    familles = 'ok';
  } catch (e) { if (familles !== 'ok') familles = 'coupe'; lectureFam = 0; }
  change();
}
/* La famille du joueur choisi : { nom, gens: [{ name, av }], cles } ou null */
function famille() {
  const p = Profils.courant(), moi = p && uidCalculs && membres[uidCalculs + '_' + p.id]; if (!moi || !groupes[moi.g]) return null;
  const gens = new Map(); Object.values(membres).filter(x => x.g === moi.g).forEach(x => gens.set(nomCle(x.name), { name: x.name, av: x.av | 0 }));
  return { nom: groupes[moi.g], gens: [...gens.values()].sort((a, b) => a.name.localeCompare(b.name, 'fr')), cles: new Set([...gens.keys(), nomCle(p.name)]) };
}

/* ---------- Envoi ----------
   Un résultat d'un autre jour part avec ok = 0 : il compte pour les records, pas pour le classement du jour (daté par le serveur). */
const avatarNum = p => p.avatar && p.avatar.kind === 'emoji' ? p.avatar.i | 0 : Number.isInteger(p.emote) ? p.emote : 0;
async function envoie() {
  if (!db || envoi) return; envoi = true;
  try {
    for (const r of Profils.aEnvoyer(MIXTE, minuit())) {
      const p = Profils.tous().find(q => q.id === r.pid); if (!p) continue;
      const jour = r.t >= minuit(), ref = db.collection('scores').doc(idDe(r));
      const doc = { uid, pid: String(r.pid).slice(0, 40), name: String(p.name || '?').trim().slice(0, 16) || '?', avatar: avatarNum(p), m: r.m, d: r.d, v: Math.round(r.v), ok: jour ? Math.min(1000, r.ok) : 0, ko: jour ? Math.min(1000, r.ko) : 0, date: firebase.firestore.FieldValue.serverTimestamp() };
      try { await delai(ref.set(doc), 12000); Profils.marque(r, 1); }
      catch (e) {
        if (e.code !== 'permission-denied') break;   // hors ligne : on réessaiera
        let la = false; try { la = (await delai(ref.get({ source: 'server' }), 12000)).exists; } catch (e2) { break; }
        Profils.marque(r, la ? 1 : 2);               // déjà arrivé, ou refusé par les règles : on n'insiste pas
      }
    }
  } finally { envoi = false; }
  change();
}
/* ---------- Effacement : les scores d'un joueur effacé ici partent aussi du serveur ---------- */
let effacement = false;
async function efface() {
  if (!db || effacement || envoi) return; effacement = true;
  try {
    for (const [pid, t] of aEffacer()) {
      const s = await delai(db.collection('scores').where('uid', '==', uid).where('pid', '==', pid).get({ source: 'server' }), 15000), refs = []; s.forEach(d => { if (perime(pid, d.id)) refs.push(d.ref); });
      for (const x of refs) await delai(x.delete(), 12000);
      Store.set('cj.efface', aEffacer().filter(x => x[0] !== pid || x[1] !== t));
    }
  } catch (e) {} finally { effacement = false; }
}

/* ---------- Classements ----------
   Une ligne par nom de joueur (comme Calculs), avec les résultats de l'appareil pas encore partis. */
function lignes(fam) {
  const ps = Profils.tous(), noms = {}, ids = new Set(scores.map(s => s.id));
  scores.forEach(s => { const k = s.uid + '_' + s.pid; if (!noms[k]) noms[k] = s; });   // les plus récents d'abord : le dernier nom connu
  const l = [];
  for (const s of scores) {
    const mien = uid && s.uid === uid, p = mien && ps.find(q => q.id === s.pid); if (mien && perime(s.pid, s.id)) continue;
    const n = noms[s.uid + '_' + s.pid], name = p ? p.name : n.name; if (!mien && caches.has(nomCle(name))) continue;
    l.push({ name, av: p ? null : n.av, p: p || null, m: s.m, d: s.d, v: s.v, ok: s.ok, t: s.t });
  }
  const j = minuit();
  for (const r of Profils.locaux(MIXTE)) { if (ids.has(idDe(r))) continue; const p = ps.find(q => q.id === r.pid); if (p) l.push({ name: p.name, av: null, p, m: r.m, d: r.d, v: r.v, ok: r.t >= j ? r.ok : 0, t: r.t }); }
  return fam ? l.filter(x => fam.cles.has(nomCle(x.name))) : l;
}
function records(m, d, fam) {
  const best = new Map();
  for (const x of lignes(fam)) { if (x.m !== m || x.d !== d) continue; const k = nomCle(x.name), b = best.get(k); if (!b || Profils.mieux(d, x.v, b.v) || x.v === b.v && x.p && !b.p) best.set(k, x); }
  return [...best.values()].sort((a, b) => d ? b.v - a.v : a.v - b.v);
}
/* Classement du jour : toutes les bonnes réponses depuis minuit, tous temps et toutes durées */
function duJour(fam) {
  const j = minuit(), par = new Map();
  for (const x of lignes(fam)) { if (x.t < j || !x.ok) continue; const k = nomCle(x.name), b = par.get(k) || { name: x.name, av: x.av, p: null, v: 0 }; b.v += x.ok; b.p = b.p || x.p; par.set(k, b); }
  return [...par.values()].sort((a, b) => b.v - a.v);
}
addEventListener('online', () => { connecte(); envoie(); efface(); });
setInterval(() => { envoie(); efface(); }, 60000);
return { demarre: f => { change = f; setTimeout(connecte, 400); }, envoie, efface, lisFamilles, famille, records, duJour, etat: () => etat, etatFamilles: () => familles, nomCle };
})();
