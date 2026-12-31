/* Joueurs et résultats, gardés dans le navigateur.
   Les profils sont ceux de Calculs Arc-en-ciel (clés « cae.profiles » et « cae.current ») : quand les deux jeux sont
   servis par le même site, un joueur créé dans l'un existe dans l'autre. Tout le reste (clés « cj.* ») est propre à ce jeu. */
'use strict';
const AVATARS = [
  ['🦄', '#ffc2ec'], ['🐴', '#ffd9a8'], ['🧚', '#c9f7ff'], ['🌈', '#fff1a8'], ['🦋', '#d6c8ff'], ['🐉', '#bfffd9'],
  ['🌟', '#ffe9a8'], ['🐱', '#ffd0d9'], ['🦊', '#ffcfa8'], ['🐰', '#e8dcff'], ['🧜‍♀️', '#b8f2ff'], ['👑', '#fff0b8'],
  // v27 — new avatars are always added at the end: scores and shared collections keep the number of the avatar.
  // animal portraits
  ['🐶', '#ffe0b8'], ['🐭', '#e6e0ff'], ['🐹', '#ffe6c2'], ['🐻', '#f3d2b0'], ['🐼', '#e2ecff'], ['🐻‍❄️', '#d4f1ff'],
  ['🐨', '#dde4f2'], ['🐯', '#ffd59e'], ['🦁', '#ffe3a0'], ['🐮', '#ffe0ef'], ['🐷', '#ffd0e4'], ['🐸', '#c8f7c0'],
  ['🐵', '#f2d7bd'], ['🐺', '#d9dcf5'], ['🦝', '#e2e2ee'], ['🦓', '#ececff'], ['🦒', '#ffeab0'], ['🐗', '#ead5c4'],
  ['🐲', '#c4f5d0'], ['🐔', '#fff0c8'], ['🐧', '#cfe9ff'], ['🦉', '#e9d7c2'], ['🐥', '#fff3a8'],
  // flowers
  ['🌸', '#ffd6ec'], ['🌺', '#ffc9d6'], ['🌻', '#fff0a0'], ['🌷', '#ffd2e0'], ['🌹', '#ffd0d0'], ['🌼', '#fff4b8'],
  ['💐', '#f3dcff'], ['🍀', '#d0f7cf'],
  // sport balls
  ['⚽', '#d8f5d0'], ['🏀', '#ffd8b8'], ['🏐', '#d8ecff'], ['🎾', '#efffb8'], ['🏉', '#ffe2c4'], ['⚾', '#ffe0e0'],
  ['🏈', '#f2dccb'], ['🎱', '#e0dcff'],
  // and more
  ['🍄', '#ffd8d8'], ['🌙', '#e3dcff'], ['🪐', '#ffe6c8'], ['🚀', '#d4e8ff'], ['🎈', '#ffd0dd'], ['🧁', '#ffdcef'],
  ['🍓', '#ffd2d6'], ['🍭', '#f6d6ff'], ['🐞', '#ffe0d8'], ['🐢', '#d2f5dc'], ['🐬', '#c8eeff'], ['🦕', '#d8f7c8']
];
/* ^ Même liste et même ordre que dans Calculs Arc-en-ciel : un avatar est enregistré par son numéro. Toute nouveauté s'ajoute à la fin, dans les deux jeux. */
const Store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const Profils = (() => {
  const liste = v => Array.isArray(v) ? v : [];
  let memoire = [];   // secours quand le navigateur refuse d'enregistrer
  const tous = () => { const p = liste(Store.get('cae.profiles', null)); return p.length ? p : memoire; };
  let id = Store.get('cj.current', null) || Store.get('cae.current', null);
  let repris = !Store.get('cj.current', null) && tous().length > 0;   // première visite avec des profils venus de Calculs
  /* Le joueur choisi ici, sinon celui choisi dans Calculs, sinon le premier : un profil existant est toujours repris. */
  function courant() {
    const ps = tous(); let p = ps.find(q => q.id === id);
    if (!p && ps.length) { const c = Store.get('cae.current', null); p = ps.find(q => q.id === c) || ps[0]; id = p.id; }
    return p || null;
  }
  const choisir = x => { id = x; repris = false; Store.set('cj.current', x); };
  const propre = nom => nom.trim().replace(/\s+/g, ' ').slice(0, 16);
  /* Change le nom ou l'avatar ; i vaut -1 pour garder l'avatar (une photo de Calculs, par exemple). */
  function modifier(pid, nom, i) {
    nom = propre(nom); if (!nom) return 'Écris ton nom de joueur.';
    const ps = tous(), p = ps.find(q => q.id === pid), cle = n => String(n).trim().toLowerCase(); if (!p) return 'Ce profil n’existe plus.';
    if (ps.some(q => q.id !== pid && cle(q.name) === cle(nom))) return 'Il y a déjà un joueur « ' + nom + ' » sur cet appareil. Choisis un autre nom.';
    if (cle(p.name) !== cle(nom)) p.nameCheck = true;   // Calculs vérifiera que ce nom est libre en ligne
    p.name = nom; if (i >= 0) { p.avatar = { kind: 'emoji', i }; p.emote = i; p.public = false; }
    memoire = ps; Store.set('cae.profiles', ps); return '';
  }
  function creer(nom, i) {
    nom = propre(nom);
    if (!nom) return 'Écris ton nom de joueur.';
    const avant = tous();   // relu juste avant d'écrire : l'autre jeu a pu ajouter un joueur
    if (avant.some(p => String(p.name).trim().toLowerCase() === nom.toLowerCase())) return 'Il y a déjà un joueur « ' + nom + ' » sur cet appareil. Choisis un autre nom.';
    const p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), name: nom, avatar: { kind: 'emoji', i }, emote: i, public: false, nameCheck: true };
    memoire = [...avant, p]; Store.set('cae.profiles', memoire); choisir(p.id); return '';
  }
  /* Résultats : { pid, m (temps), n (niveau d'autrefois, 0 à 2 ; 3 depuis que les parties mélangent tout), d (durée), v (points ou ms), ok, ko, t } */
  let res = liste(Store.get('cj.res', []));
  /* joueurs dont les scores en ligne sont à effacer (voir en-ligne.js) */
  function aEffacer(pid) { Store.set('cj.efface', [...liste(Store.get('cj.efface', [])).filter(x => x[0] !== pid), [pid, Date.now()]]); }   // les résultats d'avant cette heure
  { // un joueur supprimé depuis Calculs ne laisse rien ici
    const p = Store.get('cae.profiles', null);
    if (Array.isArray(p)) { const ids = new Set(p.map(q => q.id)), n = res.length; res.forEach(r => { if (!ids.has(r.pid)) aEffacer(r.pid); }); res = res.filter(r => ids.has(r.pid)); if (res.length !== n) Store.set('cj.res', res); }
  }
  /* Collection : { pid: { g, r, m (jetons), sachets (offerts), jour, gemme (derniers jours servis), cartes: { no: { n (exemplaires en main), e (effet) } }, figs: { id: n } } } */
  let coll = Store.get('cj.coll', {}); if (!coll || typeof coll !== 'object' || Array.isArray(coll)) coll = {};
  { const p = Store.get('cae.profiles', null); if (Array.isArray(p)) { const ids = new Set(p.map(q => q.id)); let n = 0; for (const k in coll) if (!ids.has(k)) { delete coll[k]; n++; } if (n) Store.set('cj.coll', coll); } }
  const bourse = () => courant() ? coll[id] || (coll[id] = { g: 0, r: 0, m: 0, sachets: 1, jour: '', gemme: '', cartes: {}, figs: {} }) : null;
  const sauve = () => Store.set('cj.coll', coll);
  const mieux = (d, a, b) => d ? a > b : a < b;
  const record = (pid, m, n, d) => res.reduce((b, r) => r.pid === pid && r.m === m && r.n === n && r.d === d && (b == null || mieux(d, r.v, b)) ? r.v : b, null);
  function ajouter(r) {
    res.push(Object.assign({ pid: id, t: Date.now() }, r));
    if (res.length > 4000) {   // les plus anciens partent, sauf les records
      const garde = new Set(); res.forEach(x => { if (x.v === record(x.pid, x.m, x.n, x.d)) garde.add(x); });
      let trop = res.length - 3600; res = res.filter(x => garde.has(x) || trop-- <= 0);
    }
    Store.set('cj.res', res);
  }
  /* Une étoile par durée : 10 points, 10 points en 1 min, 20 points en 2 min. Les étoiles gagnées autrefois par niveau de verbes sont gardées. */
  function etoiles(m) {
    const a = res.filter(r => r.pid === id && r.m === m), e = [a.some(r => r.d === 0), a.some(r => r.d === 1 && r.v >= 10), a.some(r => r.d === 2 && r.v >= 20)];
    let plus = [0, 1, 2].filter(n => a.some(r => r.n === n && r.d === 0)).length - 1;
    return e.map(o => o || plus-- > 0);
  }
  /* Une fleur est gagnée quand elle a eu ses dix pétales au moins une fois ; avant, elle reste une surprise. */
  const fleurie = m => res.some(r => r.pid === id && r.m === m && (r.d === 0 || r.v >= 10));
  /* Efface les résultats de ce jeu ; le profil aussi s'il n'a jamais servi dans Calculs. */
  const ailleurs = pid => liste(Store.get('cae.scores', [])).some(s => s.pid === pid) || pid in (Store.get('cae.coll', {}) || {});
  function effacer() {
    aEffacer(id);
    res = res.filter(r => r.pid !== id); Store.set('cj.res', res); delete coll[id]; sauve();
    if (!ailleurs(id)) { memoire = tous().filter(p => p.id !== id); Store.set('cae.profiles', memoire); if (Store.get('cae.current', null) === id) Store.set('cae.current', memoire[0] ? memoire[0].id : null); choisir(memoire[0] ? memoire[0].id : null); }
  }
  function avatar(p) {
    const s = document.createElement('span'), a = p && p.avatar || {}; s.className = 'av';
    if (a.kind === 'photo' && /^data:image\//.test(a.src || '')) { const i = new Image(); i.src = a.src; i.alt = ''; s.append(i); }
    else if (a.kind === 'emoji') { const e = AVATARS[a.i] || AVATARS[0]; s.textContent = e[0]; s.style.setProperty('--bg', e[1]); }
    else s.textContent = String(p && p.name || '?').trim().charAt(0).toUpperCase();
    return s;
  }
  /* Classement de l'appareil pour un temps et une durée */
  const classement = (m, n, d) => tous().map(p => [p, record(p.id, m, n, d)]).filter(x => x[1] != null).sort((a, b) => d ? b[1] - a[1] : a[1] - b[1]);
  courant();
  const parties = () => courant() ? res.filter(r => r.pid === id) : [];
  /* Pour en-ligne.js. s : 1 envoyé, 2 refusé par le serveur, absent : à envoyer. D'un jour passé, seuls les records partent. */
  const aEnvoyer = (n, minuit) => { const vus = new Set(); return res.filter(r => { if (r.n !== n || r.s) return false; if (r.t >= minuit) return true; const k = [r.pid, r.m, r.d].join(); if (vus.has(k) || r.v !== record(r.pid, r.m, n, r.d)) return false; vus.add(k); return true; }); };
  const marque = (r, s) => { r.s = s; Store.set('cj.res', res); };
  const locaux = n => res.filter(r => r.n === n);
  return { aEnvoyer, marque, locaux, parties, tous, modifier, classement, repris: () => repris, courant, choisir, creer, record, ajouter, etoiles, fleurie, effacer, ailleurs, avatar, mieux, bourse, sauve };
})();
