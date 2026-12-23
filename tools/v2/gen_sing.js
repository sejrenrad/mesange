// Fabrique les images clés du chant (bec + corps synchronisés) pour trois « répertoires » A, B, C, à partir de phrases simples.
// node tools/v2/gen_sing.js  → remplace le bloc entre /* SING:début */ et /* SING:fin */ dans tools/v2/anim.css et affiche les durées
const fs = require('fs'), path = require('path'), f = path.join(__dirname, 'anim.css');
const U = .14; // secondes par unité de temps
// phrases : suite de [durée, ouverture du bec en degrés]
const PH = {
  trille: [[1, 20], [1, 4], [1, 20], [1, 4], [1, 20], [1.5, 6], [1.5, 26], [4, 26], [1.5, 0]],     // trois trilles puis une note tenue
  cuicui: [[1, 16], [1.2, 3], [1.2, 22], [1.2, 3], [1, 16], [1.2, 0]],                              // petits cris à deux tons
  roulade: [[1, 14], [1.2, 8], [1.2, 20], [1.2, 10], [1.2, 24], [1.2, 12], [1.5, 26], [4.5, 26], [1.5, 0]], // montée puis longue note
  tuit: [[1, 24], [2.5, 24], [1, 0]],                                                               // une seule note
};
const pause = (n, bow) => [[n / 2, bow ? -8 : -4], [n / 2, 0]]; // angle négatif = repos (le corps se relâche, ou salue si bow)
const SETS = {
  A: [PH.trille, pause(3), PH.cuicui, pause(4, 1), PH.roulade, pause(3)],
  B: [PH.cuicui, pause(2.6), PH.tuit, pause(3), PH.trille, pause(4, 1), PH.cuicui, pause(3)],
  C: [PH.roulade, pause(4), PH.tuit, pause(2), PH.tuit, pause(3.4, 1), PH.trille, pause(3)],
};
const r = v => Math.round(v * 100) / 100;
let css = '', info = {};
for (const [name, seq] of Object.entries(SETS)) {
  const keys = seq.flat(), tot = keys.reduce((s, k) => s + k[0], 0);
  let t = 0, beak = `0%{transform:rotate(0)}`, body = `0%{transform:rotate(-3deg)}`;
  for (const [d, a] of keys) {
    t += d; const p = r(Math.min(100, t / tot * 100)) + '%', open = Math.max(0, a);
    beak += `${p}{transform:rotate(${open}deg)}`;
    body += `${p}{transform:${a === -8 ? 'rotate(2deg)' : a === -4 ? 'rotate(-1.2deg)' : `rotate(${r(-(3.4 + open * .18))}deg)` + (open >= 24 ? ' scale(1.012,1.03)' : open ? ' translateY(-.5px)' : '')}}`;
  }
  css += `@keyframes v2beak${name}{${beak}}\n@keyframes v2sing${name}{${body}}\n`;
  info[name] = r(tot * U);
}
const s = fs.readFileSync(f, 'utf8'), a = s.indexOf('/* SING:début */'), b = s.indexOf('/* SING:fin */');
fs.writeFileSync(f, s.slice(0, a) + '/* SING:début */\n' + css + s.slice(b));
console.log(JSON.stringify(info));
