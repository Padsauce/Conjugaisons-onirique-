/* Dessins du jeu, en SVG : les fleurs (une par temps), la fée et le paysage. */
'use strict';
/* [pétales, largeur, couleur, ombre, cœur] */
const FLEURS = {
  pres: ['la marguerite', 10, 13, '#ffffff', '#dfe3f7', '#ffc21f'], imp: ['le cosmos', 8, 19, '#f58ab8', '#d9659a', '#ffd23f'],
  ps: ['le coquelicot', 4, 34, '#ec3b2f', '#b92320', '#2b2230'], fut: ['le tournesol', 16, 9, '#ffbe1a', '#e8930c', '#6b3a1c'],
  pc: ['l’églantine', 5, 27, '#ffb0c8', '#f2809f', '#ffe27a'], pqp: ['le bleuet', 12, 10, '#4b7bec', '#2f56bd', '#29307e'],
  pa: ['l’anémone', 7, 22, '#8d5bd6', '#6a3bb0', '#231942'], fa: ['le souci', 18, 8, '#ff8b1f', '#dc6508', '#b44400'],
  cpres: ['la primevère', 5, 26, '#ffe34d', '#eec01c', '#ff9d1f'], cpas: ['l’hibiscus', 5, 30, '#f0427c', '#bd1f55', '#ffd95a'],
  ipres: ['le myosotis', 5, 25, '#7cc4ff', '#4a9ce6', '#fff07a'], ipas: ['la violette', 5, 23, '#6a4bc9', '#4a2fa0', '#ffce3a'],
  spres: ['le gerbera', 15, 9, '#ff6b57', '#d8432f', '#6b1f2a'], spas: ['la nigelle', 9, 16, '#9db8ff', '#6f8fe8', '#2e6b4a'],
  simp: ['le dahlia', 14, 11, '#b32672', '#861552', '#f58ab8'], spqp: ['le zinnia', 12, 13, '#ff5fa2', '#d53a7f', '#ffd23f'],
  medley: ['la fleur de tous les temps', 10, 14, '', '', '#fff3b0'],
  mystere: ['une graine', 0, 0, '#e0a45c', '#7ccf86', '']   // une fleur jamais gagnée n'est qu'une graine
};
const ARC = [['#ff6b8b', '#d9476a'], ['#ff9b54', '#e07a2e'], ['#ffd23f', '#e8ae18'], ['#a6e05a', '#7cbc34'], ['#4fd08c', '#2aa868'], ['#4fd3e6', '#28a9bf'], ['#5b9bff', '#3a74da'], ['#8f79ff', '#6a52dc'], ['#c873f0', '#a14ccb'], ['#ff8ad0', '#dc62ac']];
const couleurs = (f, i) => f === 'medley' ? ARC[i % 10] : [FLEURS[f][3], FLEURS[f][4]];
function petale(f, i, n = FLEURS[f][1], w = FLEURS[f][2], cls = '') {
  const [c, s] = couleurs(f, i);
  return `<g transform="rotate(${360 / n * i})"><g class="${cls}"><path fill="${c}" d="M0 0C${-w} -14 ${-w * 1.1} -46 0 -48C${w * 1.1} -46 ${w} -14 0 0z"/><path fill="${s}" opacity=".7" d="M0 0C${w * .1} -18 ${w * .3} -40 0 -48C${w * 1.1} -46 ${w} -14 0 0z"/></g></g>`;
}
const coeur = f => `<circle r="12" fill="${FLEURS[f][5]}"/><circle cx="-3.5" cy="-3.5" r="4" fill="#fff" opacity=".35"/>`;
const GRAINE = '<g transform="rotate(18)"><path d="M0 -40C15 -22 27 -6 27 12A27 26 0 0 1 -27 12C-27 -6 -15 -22 0 -40z" fill="#b97a3e"/><path d="M0 -40C15 -22 27 -6 27 12A27 26 0 0 1 -8 36.500C16 26 16 -10 0 -40z" fill="#8a5427"/><path d="M-15 12C-15 0 -10 -10 -5 -18" stroke="#e9bd84" stroke-width="5" stroke-linecap="round" fill="none"/></g>';
const tete = f => f === 'mystere' ? GRAINE : Array.from({ length: FLEURS[f][1] }, (_, i) => petale(f, i)).join('') + coeur(f);
const fleur = f => `<svg${f === 'mystere' ? ' class="droite"' : ''} viewBox="-50 -50 100 100" aria-hidden="true">${tete(f)}</svg>`;
/* La plante de la partie : autant de pétales que la vraie fleur `m` ; `f` vaut « mystere » quand elle n'est encore qu'une graine : une pousse en sort et finit en bouton. */
function plante(f, m) {
  if (f === 'mystere') return `<g id="semis"></g><g class="pousse"><path d="M150 84C157 126 146 164 150 204" stroke="#1f6a45" stroke-width="10" fill="none"/><path d="M148 88C155 126 144 164 148 204" stroke="#5cc083" stroke-width="3" fill="none"/>
  <path fill="#2f8a58" d="M151 166c20-34 52-36 70-30c-10 26-40 40-70 30z"/><path fill="#1f6a45" d="M150 180c-20-34-52-36-70-30c10 26 40 40 70 30z"/>
  <g class="coeur"><path d="M150 28C124 48 122 80 138 94h24C178 80 176 48 150 28z" fill="#5cc083"/><path d="M150 28C158 52 160 78 154 94h8C178 80 176 48 150 28z" fill="#2f8a58"/></g></g><g transform="translate(150 200) scale(.72)">${GRAINE}</g>`;
  const [, n, w] = FLEURS[m];
  return `<g id="semis"></g><path d="M150 90C158 130 146 170 150 226" stroke="#1f6a45" stroke-width="9" fill="none"/><path d="M148 90C156 130 144 170 148 226" stroke="#5cc083" stroke-width="2.5" fill="none"/>
  <path fill="#2f8a58" d="M151 196c20-34 52-36 70-30c-10 26-40 40-70 30z"/><path fill="#1f6a45" d="M150 208c-20-34-52-36-70-30c10 26 40 40 70 30z"/>
  <g transform="translate(150 84) scale(1.55)"><circle class="halo" r="56" fill="url(#gHalo)"/>${Array.from({ length: n }, (_, i) => petale(f, i, n, w, 'petal')).join('')}<g class="coeur">${coeur(f)}</g></g>`;
}
const FEE = `<svg viewBox="0 0 90 100" aria-hidden="true">
<g class="aile g"><path d="M44 46C20 6-2 12 4 32c4 14 24 20 40 16z" fill="#d9f3ff" opacity=".9"/><path d="M44 50C22 52 8 64 16 76c8 8 24-6 28-22z" fill="#ffd9f1" opacity=".9"/><path d="M42 45C28 26 16 20 10 24" stroke="#fff" stroke-width="1.6" fill="none"/></g>
<g class="aile d"><path d="M46 46C70 6 92 12 86 32c-4 14-24 20-40 16z" fill="#c4e8ff" opacity=".9"/><path d="M46 50c22 2 36 14 28 26c-8 8-24-6-28-22z" fill="#ffc6ea" opacity=".9"/><path d="M48 45C62 26 74 20 80 24" stroke="#fff" stroke-width="1.6" fill="none"/></g>
<path d="M41 76l-2 16M49 76l3 15" stroke="#f6c39c" stroke-width="4" stroke-linecap="round"/>
<path d="M45 44c-9 6-17 22-18 34c5 4 8-1 11 1c3 4 5 4 7 1c3 3 5 3 8-1c3-2 6 3 10-1c-1-12-9-28-18-34z" fill="#ff5fa2"/><path d="M45 44c3 10 4 24 0 36c3 3 5 3 8-1c3-2 6 3 10-1c-1-12-9-28-18-34z" fill="#d93a80"/>
<path d="M39 52l-9 10" stroke="#f6c39c" stroke-width="3.6" stroke-linecap="round"/>
<g class="bras"><path d="M51 52l14-6" stroke="#f6c39c" stroke-width="3.6" stroke-linecap="round"/><path d="M63 50l9-18" stroke="#8a5a2b" stroke-width="2.4" stroke-linecap="round"/><path id="etoile" d="M73 18l2.6 7 7.4.4-5.800 4.700 2 7.200-6.200-4.100-6.200 4.100 2-7.200-5.800-4.700 7.400-.4z" fill="#ffe14d"/></g>
<circle cx="45" cy="32" r="12.500" fill="#ffd9b8"/><path d="M32 33c-2-18 24-22 27-3c-7-1-12-4-14-8c-2 5-7 9-13 11z" fill="#6c3fb5"/><circle cx="45" cy="15.500" r="5.500" fill="#6c3fb5"/>
<path d="M36 18c3-4 15-4 18 0" stroke="#8fe38a" stroke-width="2.600" fill="none" stroke-linecap="round"/><circle cx="41" cy="17" r="2" fill="#fff"/><circle cx="49" cy="17" r="2" fill="#ffd23f"/>
<g class="yeux"><circle cx="41" cy="34" r="1.700" fill="#2b1b3f"/><circle cx="50" cy="34" r="1.700" fill="#2b1b3f"/></g><path class="bouche" d="M43 38.500q2.500 2.600 5 0" stroke="#b5475f" stroke-width="1.500" fill="none" stroke-linecap="round"/><circle cx="37.500" cy="37.500" r="2" fill="#ff9aa8" opacity=".7"/><circle cx="52.500" cy="37.500" r="2" fill="#ff9aa8" opacity=".7"/></svg>`;

const champi = (x, y, s, c, o, k) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-7 0C-4-14-5-28-6-38H6C5-28 5-12 9 0z" fill="#fff0dc"/><path d="M1-38C2-26 3-10 9 0C5-12 5-28 6-38z" fill="#d9bfae"/><path d="M-32-36C-30-62-14-74 0-74S30-62 32-36C16-30-16-30-32-36z" fill="${c}"/><path d="M6-73.500C22-70 31-56 32-36C26-34 18-32.500 10-32C20-44 18-62 6-73.500z" fill="${o}"/><g fill="#fff8e8"><ellipse cx="-14" cy="-52" rx="6" ry="5"/><ellipse cx="3" cy="-62" rx="5" ry="4"/><ellipse cx="8" cy="-44" rx="6" ry="4.500"/><ellipse cx="-22" cy="-40" rx="3.500" ry="2.500"/></g><ellipse class="lueur" cx="0" cy="-32" rx="${k}" ry="8" fill="#ffe98a" opacity="0"/></g>`;
const etoiles = Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 137.5) % 800}" cy="${(i * 53.3) % 210}" r="${1 + i % 3 * .6}"/>`).join('');
const PAYSAGE = `<svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
<linearGradient id="g0" x2="0" y2="1"><stop stop-color="#ffb7d0"/><stop offset="1" stop-color="#ffe9cf"/></linearGradient>
<linearGradient id="g1" x2="0" y2="1"><stop stop-color="#b66fd6"/><stop offset=".6" stop-color="#ff8fae"/><stop offset="1" stop-color="#ffc98f"/></linearGradient>
<linearGradient id="g2" x2="0" y2="1"><stop stop-color="#33237f"/><stop offset=".65" stop-color="#8a4bc4"/><stop offset="1" stop-color="#f08bc4"/></linearGradient>
<linearGradient id="g3" x2="0" y2="1"><stop stop-color="#140f45"/><stop offset=".7" stop-color="#2c4a9c"/><stop offset="1" stop-color="#3fae9f"/></linearGradient>
<linearGradient id="gA" x2="1" y2="0"><stop stop-color="#59ffc2" stop-opacity="0"/><stop offset=".3" stop-color="#59ffc2" stop-opacity=".75"/><stop offset=".65" stop-color="#ff8af0" stop-opacity=".7"/><stop offset="1" stop-color="#7ab8ff" stop-opacity="0"/></linearGradient>
<linearGradient id="gV" x2="0" y2="1"><stop stop-color="#1b1457" stop-opacity="0"/><stop offset=".5" stop-color="#1b1457"/></linearGradient><radialGradient id="gHalo"><stop stop-color="#fff6b8" stop-opacity=".95"/><stop offset="1" stop-color="#fff6b8" stop-opacity="0"/></radialGradient>
<radialGradient id="gLune"><stop offset=".55" stop-color="#fff4cf" stop-opacity=".55"/><stop offset="1" stop-color="#fff4cf" stop-opacity="0"/></radialGradient></defs>
<path fill="url(#g0)" d="M0-900h800v1320H0z"/><g class="ciel c1"><path fill="#b66fd6" d="M0-900h800V2H0z"/><path fill="url(#g1)" d="M0 0h800v420H0z"/></g><g class="ciel c2"><path fill="#33237f" d="M0-900h800V2H0z"/><path fill="url(#g2)" d="M0 0h800v420H0z"/></g><g class="ciel c3"><path fill="#140f45" d="M0-900h800V2H0z"/><path fill="url(#g3)" d="M0 0h800v420H0z"/></g>
<g class="nuit"><g fill="#fff">${etoiles}</g></g>
<g class="aurore"><path d="M60 150C200 40 330 190 470 90S700 60 780 120L780 170C660 120 590 190 470 160S220 130 60 220z" fill="url(#gA)"/><path d="M100 90C240 20 380 120 520 50S720 30 760 60L750 100C640 70 560 120 470 105S230 80 110 140z" fill="url(#gA)" opacity=".6"/></g>
<g class="lune"><circle cx="545" cy="92" r="78" fill="url(#gLune)"/><circle cx="545" cy="92" r="42" fill="#fff7dc"/><path d="M560 53a42 42 0 0 1 0 78a50 50 0 0 0 0-78z" fill="#f0d9a8"/><circle cx="530" cy="84" r="7" fill="#f3e2b8"/><circle cx="546" cy="110" r="5" fill="#f3e2b8"/></g>
<g class="nuage"><path d="M190 120c4-22 34-24 42-8c16-10 36 2 32 18c14 2 14 18 0 18H176c-18 0-16-26 14-28z" fill="#fff" opacity=".7"/></g><g class="nuage deux"><path d="M610 190c3-16 26-18 32-6c12-8 27 2 24 14c10 1 10 13 0 13h-68c-14 0-12-20 12-21z" fill="#fff" opacity=".55"/></g>
<path fill="#c3a6dd" d="M0 330C90 250 170 300 250 270S420 210 520 270s190-40 280 10v140H0z"/>
<g><path fill="#a88acb" d="M222 292v-62l-6-2 14-30 14 30-6 2v18h12v-46l-7-2 17-40 17 40-7 2v46h12v-24l-6-2 13-28 13 28-6 2v68z"/><path fill="#8d6db6" d="M260 162l17 40-7 2v46h12v-24l-6-2 13-28 13 28-6 2v68h-36z"/><g class="vitre" fill="#6d4d99"><path d="M256 222q4-9 8 0v12h-8zM227 246q3-7 6 0v9h-6zM287 246q3-7 6 0v9h-6zM252 292v-14q8-14 16 0v14z"/></g></g>
<path fill="#a9d68c" d="M0 330C110 270 210 340 330 310S560 270 650 310s110 0 150-14v124H0z"/><path fill="#8cc57a" d="M330 310C460 280 560 270 650 310s110 0 150-14v124H420C440 370 400 330 330 310z"/>
${champi(108, 362, .95, '#e8425f', '#b82647', 20)}${champi(236, 372, .55, '#8d5bd6', '#673aac', 18)}${champi(560, 368, .62, '#ff9b3d', '#d97316', 18)}${champi(690, 358, 1.05, '#d6489c', '#a82a75', 20)}
<path fill="#63b06c" d="M0 370C130 320 260 380 400 366s270-34 400 0v54H0z"/><path fill="#2f8a58" d="M0 398c160-34 300 6 420-6s260-20 380 6v22H0z"/>
<g stroke="#1f6a45" stroke-width="3" stroke-linecap="round" fill="none"><path d="M40 404q2-20-6-32M50 404q0-18 8-26M300 402q0-16-6-24M308 402q2-14 9-20M500 400q0-18-7-26M508 400q2-14 9-22M752 402q0-20-6-30M760 402q2-16 10-24"/></g>
<path class="voile" fill="url(#gV)" d="M0 200h800v220H0z"/></svg>`;
