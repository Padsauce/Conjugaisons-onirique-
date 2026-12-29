/* Effets visuels (une seule toile, particules plafonnées) et sons. */
'use strict';
const Magie = (() => {
const c = document.getElementById('magie'), x = c.getContext('2d');
const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
const MAX = calme ? 0 : matchMedia('(pointer: coarse)').matches ? 260 : 480;
let W = 0, H = 0, P = [], sol = 400, niveau = 0, raf = 0, avant = 0, tPetale = 0;
const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const OR = ['#fff6b8', '#ffe14d', '#ffb3e6', '#ffffff', '#a8f0ff'];
function taille() { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); }
addEventListener('resize', taille); taille();
/* Halos dessinés une fois par couleur, puis recopiés : bien plus léger qu'un flou. */
const cache = {};
function lueur(col) {
  if (cache[col]) return cache[col];
  const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, '#fff'); r.addColorStop(.18, col); r.addColorStop(.4, col + '55'); r.addColorStop(1, col + '00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return cache[col] = k;
}
const add = p => { if (P.length < MAX) { p.t = 0; P.push(p); } wake(); };
const eclat = (px, py, n, f = 1, cols = OR) => { for (let i = 0; i < n; i++) { const a = R(0, 6.28), v = R(40, 260) * f; add({ k: 'e', x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * f, g: 160, d: R(.5, 1.2), s: R(6, 20), c: pick(cols), etoile: i % 4 === 0 }); } };
const petales = (px, py, n, cols, f = 1) => { for (let i = 0; i < n; i++) { const a = R(-2.8, -.3), v = R(120, 420) * f; add({ k: 'p', x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 230, fr: 1.4, d: R(1.8, 3.4), s: R(7, 14), a: R(0, 6), va: R(-5, 5), c: pick(cols), ph: R(0, 6) }); } };
const anneau = (px, py, col = '#fff6b8', r = 130) => add({ k: 'a', x: px, y: py, vx: 0, vy: 0, g: 0, d: .7, s: r, c: col });
const papillons = (px, py, n) => { for (let i = 0; i < n; i++) add({ k: 'b', x: px, y: py, vx: R(-110, 110), vy: R(-150, -50), g: 0, d: R(3.5, 6), s: R(9, 16), c: pick(['#ff8ad0', '#8f79ff', '#4fd3e6', '#ffd23f', '#ff9b54']), ph: R(0, 6) }); };
const filante = () => add({ k: 'f', x: R(W * .1, W * .7), y: R(10, sol * .3), vx: R(380, 520), vy: R(120, 190), g: 0, d: .9, s: 90, c: '#ffffff' });
/* Traînée de poudre entre deux points : la baguette fait pousser le pétale. */
function trait(ax, ay, bx, by, cols = OR) { const n = 22; for (let i = 0; i < n; i++) { const t = i / n, y = Math.sin(t * 3.14) * -46; setTimeout(() => add({ k: 'e', x: ax + (bx - ax) * t + R(-4, 4), y: ay + (by - ay) * t + y + R(-4, 4), vx: R(-20, 20), vy: R(-10, 40), g: 60, d: R(.4, .9), s: R(8, 18), c: pick(cols), etoile: i % 3 === 0 }), t * 260); } }
function ambiance(dt) {
  if (calme || document.hidden) return;
  tPetale -= dt;
  if (tPetale < 0) { tPetale = R(.5, 1.3); add({ k: 'p', x: R(-40, W * .9), y: -14, vx: R(14, 46), vy: R(24, 50), g: 0, fr: 0, d: 14, s: R(5, 9), a: R(0, 6), va: R(-1.6, 1.6), c: pick(['#ffc6dc', '#ffffff', '#ff9ec2', '#ffe3a8']), ph: R(0, 6), fond: 1 }); }
  const voulu = [3, 8, 16, 24][niveau], n = P.reduce((s, p) => s + (p.k === 'l'), 0);
  if (n < voulu) add({ k: 'l', x: R(0, W), y: R(sol * .25, sol), vx: 0, vy: 0, g: 0, d: R(4, 9), s: R(9, 20), c: pick(['#fff29a', '#ffe14d', '#b8ffcf', '#ffc6f2']), ph: R(0, 6) });
  if (niveau === 3 && Math.random() < dt * .35) filante();
}
function etoile4(px, py, s) { x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * .22 : s, a = i * Math.PI / 4; x.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r); } x.fill(); }
function pas(now) {
  raf = 0; const dt = Math.min(.05, (now - avant) / 1000 || .016); avant = now;
  ambiance(dt); x.clearRect(0, 0, W, H);
  P = P.filter(p => (p.t += dt) < p.d && !(p.fond && p.y > sol));
  for (const p of P) {
    const q = p.t / p.d, o = Math.min(1, (1 - q) * 2.2);
    if (p.fr) { p.vx *= 1 - p.fr * dt; p.vy *= 1 - p.fr * dt; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.k === 'e') { x.globalCompositeOperation = 'lighter'; x.globalAlpha = o; x.drawImage(lueur(p.c), p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); x.globalCompositeOperation = 'source-over'; x.fillStyle = p.c; if (p.etoile) etoile4(p.x, p.y, p.s * .7 * o); else { x.beginPath(); x.arc(p.x, p.y, p.s * .16, 0, 7); x.fill(); } }
    else if (p.k === 'l') { p.x += Math.sin(p.t * 1.1 + p.ph) * 16 * dt; p.y += Math.cos(p.t * .8 + p.ph) * 13 * dt; x.globalAlpha = Math.sin(q * 3.14) * (.55 + .45 * Math.sin(p.t * 3 + p.ph)); x.drawImage(lueur(p.c), p.x - p.s, p.y - p.s, p.s * 2, p.s * 2); }
    else if (p.k === 'p') { p.a += p.va * dt; x.globalAlpha = p.fond ? .9 : o; x.save(); x.translate(p.x + Math.sin(p.t * 2 + p.ph) * 10, p.y); x.rotate(p.a); x.scale(1, .35 + .65 * Math.abs(Math.cos(p.t * 2.4 + p.ph))); x.fillStyle = p.c; x.beginPath(); x.moveTo(-p.s, 0); x.quadraticCurveTo(0, -p.s, p.s, 0); x.quadraticCurveTo(0, p.s, -p.s, 0); x.fill(); x.restore(); }
    else if (p.k === 'a') { x.globalAlpha = 1 - q; x.strokeStyle = p.c; x.lineWidth = 10 * (1 - q) + 1; x.beginPath(); x.arc(p.x, p.y, p.s * (1 - (1 - q) ** 3), 0, 7); x.stroke(); }
    else if (p.k === 'b') { p.vx += Math.sin(p.t * 3 + p.ph) * 90 * dt; x.globalAlpha = o; const b = .25 + .75 * Math.abs(Math.sin(p.t * 11 + p.ph)); x.save(); x.translate(p.x, p.y); x.rotate(p.vx / 400); x.fillStyle = p.c; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * p.s * .55 * b, -p.s * .35, p.s * .6 * b, p.s * .62, s * .5, 0, 7); x.ellipse(s * p.s * .45 * b, p.s * .4, p.s * .42 * b, p.s * .42, 0, 0, 7); x.fill(); } x.fillStyle = '#3a2450'; x.fillRect(-1.2, -p.s * .6, 2.4, p.s * 1.2); x.restore(); }
    else { x.globalAlpha = Math.sin(q * 3.14); const g = x.createLinearGradient(p.x, p.y, p.x - p.s, p.y - p.s * .35); g.addColorStop(0, '#fff'); g.addColorStop(1, '#ffffff00'); x.strokeStyle = g; x.lineWidth = 3; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.s, p.y - p.s * .35); x.stroke(); }
  }
  x.globalAlpha = 1; wake();
}
function wake() { if (!raf && !calme && !document.hidden) raf = requestAnimationFrame(pas); }
document.addEventListener('visibilitychange', wake); wake();

/* ---------- Sons ---------- */
let ctx = null, muet = false;
const GAMME = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98, 1760, 2093];
function note(f, t = 0, d = .3, type = 'triangle', g = .1) {
  if (muet) return;
  try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume();
    const o = ctx.createOscillator(), v = ctx.createGain(), s = ctx.currentTime + t; o.type = type; o.frequency.value = f;
    v.gain.setValueAtTime(.0001, s); v.gain.exponentialRampToValueAtTime(g, s + .012); v.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(v).connect(ctx.destination); o.start(s); o.stop(s + d + .02); } catch (e) {}
}
const sons = {
  touche: () => note(1400, 0, .05, 'sine', .035),
  juste: serie => { const b = Math.min(6, serie - 1); [0, 2, 4].forEach((k, i) => { note(GAMME[b + k], i * .07, .45); note(GAMME[b + k] * 2, i * .07, .25, 'sine', .04); }); },
  faux: () => { note(233, 0, .3, 'sine', .14); note(175, .13, .4, 'sine', .14); },
  compte: () => note(523, 0, .2), partez: () => { note(1046, 0, .4); note(1568, .06, .4, 'sine', .06); },
  dechire: () => { for (let i = 0; i < 7; i++) note(300 + i * 190, i * .025, .08, 'sawtooth', .025); },
  carte: r => { const n = [[4], [4, 5], [3, 5, 7], [2, 4, 6, 8], [0, 3, 5, 7, 8, 10]][r]; n.forEach((k, i) => note(GAMME[k], i * .075, .4 + r * .12, 'triangle', .08)); },
  piece: i => { note(1318, i * .09, .12, 'sine', .07); note(1760, i * .09 + .05, .2, 'sine', .07); },
  palier: () => GAMME.forEach((f, i) => note(f, i * .035, .5, 'sine', .05)),
  fete: () => { [0, 2, 3, 5, 7, 8, 10].forEach((k, i) => { note(GAMME[k], i * .1, .7); note(GAMME[k] / 2, i * .1, .6, 'sine', .07); }); [5, 7, 8, 10].forEach(k => note(GAMME[k], .85, 1.6, 'triangle', .06)); }
};
return { eclat, petales, anneau, papillons, trait, sons, calme,
  set niveau(n) { niveau = n; }, set sol(y) { sol = y; }, set muet(m) { muet = m; } };
})();
