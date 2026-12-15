// Page Outils : calculateurs vérifiables. Formules dans calc.js, matériaux dans cours-data.js (MATERIAUX, SALLE).
const F = CALC.fr;
const srcA = k => SRC[k] ? `<a href="${esc(SRC[k][1])}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a>` : "";
function tool(id, title, formula, hyp, srcs, body) {
  return `<section class="card tool" id="${id}" aria-labelledby="${id}-h"><h2 class="q" id="${id}-h">${esc(title)}</h2>${body}
  <details class="meta"><summary>Formule, hypothèses et sources</summary><p><span class="b P">CALCUL</span> ${formula.map(f => `<span class="fm">${fmtFormula(f)}</span>`).join(" ")}</p>
  <p><b>Hypothèses :</b> ${esc(hyp)}</p>${srcs.length ? `<p><b>Sources :</b> ${srcs.map(srcA).join(" ; ")}</p>` : ""}</details></section>`;
}
const num = (id, label, v, step = "any", extra = "") => `<label>${esc(label)}<input id="${id}" type="number" value="${v}" step="${step}" ${extra}></label>`;
const val = id => +$(id).value;
const list = id => $(id).value.split(/[;\s]+/).map(s => s.replace(",", ".")).filter(s => s !== "").map(Number).filter(Number.isFinite);

let html = `<nav class="card toc" aria-label="Outils"><b>Outils</b><ul>
<li><a href="#db">Convertisseur dB et niveaux</a></li><li><a href="#spl">SPL à distance et addition de sources</a></li><li><a href="#ret">Retard et température</a></li>
<li><a href="#t60">T60 par bandes d’octave</a></li><li><a href="#gen">Bruit rose, bruit blanc, balayage</a></li><li><a href="#ligne">Ligne 100 V</a></li></ul></nav>`;
html += tool("db", "Convertisseur dB et niveaux", ["dB = 20·log10(rapport) (tension, pression)", "dB = 10·log10(rapport) (puissance)", "dBu = 20·log10(V / 0,7746)", "dBV = 20·log10(V / 1)"],
  "Grandeurs efficaces ; le rapport de puissance suppose une même impédance.", ["sosdb", "sosint"],
  `<div class="calc">${num("db-v", "Écart en dB", 6)}${num("db-r", "Rapport (sans unité)", 2)}${num("db-u", "Tension (V efficaces)", 1.228)}</div><div class="res" id="db-o" aria-live="polite"></div>`);
html += tool("spl", "SPL à distance et addition de sources", ["L2 = L1 − 20·log10(r2 / r1)", "Ltotal = 10·log10(Σ 10^(Li/10))"],
  "Source ponctuelle en champ libre (pas de réflexions) ; addition valable pour des sources incohérentes (signaux différents). Pour un même signal, voir le filtre en peigne.", ["hpinv", "sengadd"],
  `<div class="calc">${num("spl-l", "Niveau L1 (dB SPL)", 94)}${num("spl-r1", "À la distance r1 (m)", 1, "any", 'min="0.01"')}${num("spl-r2", "Distance r2 (m)", 8, "any", 'min="0.01"')}</div><div class="res" id="spl-o1" aria-live="polite"></div>
   <div class="calc"><label>Niveaux à additionner (dB, séparés par « ; »)<input id="spl-list" type="text" value="90 ; 90 ; 84" inputmode="decimal"></label></div><div class="res" id="spl-o2" aria-live="polite"></div>`);
html += tool("ret", "Retard et température", ["c = 331,3 + 0,606·T", "retard (ms) = d / c × 1000"],
  "Air au repos, température homogène ; la distance est celle du trajet réel (en 3D si les hauteurs diffèrent).", ["rit", "ucf"],
  `<div class="calc"><label>Distances (m, séparées par « ; »)<input id="ret-d" type="text" value="6 ; 12 ; 17,686" inputmode="decimal"></label>${num("ret-t", "Température (°C)", 20)}</div><div class="res" id="ret-o" aria-live="polite"></div>`);
// --- T60
const G = CALC.roomGeometry(SALLE.L1, SALLE.W1, SALLE.H1, SALLE.L2, SALLE.W2, SALLE.H2), W = G.walls1 + G.walls2;
const ROWS0 = [["Sol grande salle", G.floor1, SALLE.sol1], ["Plafond grande salle", G.ceil1, SALLE.plafond1], ["Sol petite salle", G.floor2, SALLE.sol2], ["Plafond petite salle", G.ceil2, SALLE.plafond2],
  ["Murs (partie fermée)", W * (1 - SALLE.ouvert / 100), SALLE.murs], ["Murs ouverts (" + SALLE.ouvert + " %)", W * SALLE.ouvert / 100, "ouverture"], ["Public", SALLE.pers, "personne"]];
const matOpts = sel => MATERIAUX.map(m => `<option value="${m.k}"${m.k === sel ? " selected" : ""}>${esc(m.t)}</option>`).join("");
const rowHtml = (n, S, k) => { const m = MATERIAUX.find(x => x.k === k) || MATERIAUX[0]; return `<tr><td><input aria-label="Nom de la surface" value="${esc(n)}"></td><td><input type="number" step="any" min="0" aria-label="${m.pers ? "Nombre de personnes" : "Surface en m²"}" value="${+S.toFixed(2)}"></td><td><select aria-label="Matériau">${matOpts(m.k)}</select></td>${m.a.map((a, b) => `<td><input type="number" step="0.01" min="0" max="1.5" aria-label="Coefficient à ${CALC.BANDS[b]} Hz" value="${a}"></td>`).join("")}<td><button type="button" class="del" aria-label="Supprimer la ligne">×</button></td></tr>`; };
html += tool("t60", "T60 par bandes d’octave (Sabine et Eyring)", ["A = Σ S·α + Σ n·a(personne)", "Sabine : T60 = 0,161·V / A", "Eyring : T60 = 0,161·V / (−S·ln(1 − ᾱ)), ᾱ = A / S"],
  "Champ diffus et absorption répartie : ces hypothèses ne sont pas vérifiées dans la salle étudiée (absorption concentrée au plafond, deux volumes couplés) ; le résultat est un ordre de grandeur. Absorption de l’air négligée. Coefficients génériques de la table Sengpiel, modifiables ; la colonne « surface » d’une ligne « personne » est un nombre de personnes. Préréglage : dimensions du projet, 120 personnes, 10 % de murs ouverts, matériaux supposés.", ["sengrt", "uiuc", "prawda"],
  `<div class="calc">${num("t60-v", "Volume V (m³)", G.V.toFixed(1))}</div>
   <div class="tscroll"><table class="mat"><caption>Surfaces et coefficients d’absorption α (modifiables)</caption><thead><tr><th scope="col">Surface</th><th scope="col">S (m²) ou n</th><th scope="col">Matériau</th>${CALC.BANDS.map(b => `<th scope="col">${b >= 1000 ? b / 1000 + " k" : b}</th>`).join("")}<th scope="col"><span class="vh">Action</span></th></tr></thead><tbody id="t60-rows">${ROWS0.map(r => rowHtml(...r)).join("")}</tbody></table></div>
   <div class="row"><button type="button" id="t60-add">Ajouter une surface</button><button type="button" id="t60-reset">Revenir au préréglage de la salle</button></div>
   <div class="tscroll"><table class="mat" id="t60-o" aria-live="polite"></table></div>
   <p class="ns"><span class="b E">ESTIMATION</span> Pour comparaison, la simulation du projet (lancer de rayons) donne ≈ 0,96 s à 500 Hz dans les mêmes conditions. Un écart avec Sabine est attendu ici (voir la leçon « Acoustique : ce que vous devez savoir ») ; seule une mesure tranche.</p>`);
html += tool("gen", "Bruit rose, bruit blanc et balayage sinusoïdal", ["Bruit rose : puissance ∝ 1/f (spectre construit par FFT inverse, phases aléatoires)", "Balayage exponentiel : f(t) = f1·(f2/f1)^(t/T)", "phase(t) = 2π·f1·T/ln(f2/f1)·(e^(t·ln(f2/f1)/T) − 1)"],
  "Bruit généré de 20 Hz à la moitié de la fréquence d’échantillonnage, normalisé à une crête de 0 dBFS avant le réglage de niveau, joué en boucle (≈ 2,7 s à 48 kHz) ; la phase du balayage est l’intégrale de sa fréquence instantanée. Commencez à bas niveau : protégez votre audition et les tweeters.", ["hpnoise", "farina"],
  `<div class="calc"><label>Signal<select id="gen-type"><option value="pink">Bruit rose</option><option value="white">Bruit blanc</option><option value="sweep">Balayage exponentiel</option></select></label>${num("gen-l", "Niveau (dBFS crête)", -20, 1, 'max="0"')}${num("gen-f1", "Balayage : f1 (Hz)", 20)}${num("gen-f2", "Balayage : f2 (Hz)", 20000)}${num("gen-T", "Balayage : durée (s)", 10, "any", 'min="0.5" max="60"')}</div>
   <div class="row"><button type="button" class="go" id="gen-play">Lire</button><button type="button" id="gen-stop">Arrêter</button><button type="button" id="gen-wav">Télécharger en WAV (48 kHz, 16 bits)</button></div><p class="res" id="gen-o" aria-live="polite"></p>`);
html += tool("ligne", "Ligne 100 V (tension constante)", ["Z = U² / P", "I = P / U", "Pampli = P × (1 + marge)"],
  "Puissances nominales des prises de transformateurs ; pertes en ligne et rendement des transformateurs ignorés. La marge est un choix : MC2 Audio conseille ≈ 50 %, d’autres pratiquent 20 à 25 % (pratique non sourcée). Suivre la notice de l’amplificateur.", ["biamp", "mc2"],
  `<div class="calc"><label>Tension de ligne (V)<select id="li-u"><option>100</option><option>70.7</option></select></label><label>Prises des enceintes (W, séparées par « ; »)<input id="li-p" type="text" value="6 ; 6 ; 6 ; 6 ; 15 ; 15" inputmode="decimal"></label>${num("li-m", "Marge (%)", 50, 5, 'min="0"')}</div><div class="res" id="li-o" aria-live="polite"></div>`);
$("tools").innerHTML = html;

// --- calculs
function upd() {
  const d = val("db-v"), r = val("db-r"), u = val("db-u");
  $("db-o").textContent = `${F(d, 2)} dB = ×${F(CALC.ratioFromDb(d), 3)} en tension ou pression = ×${F(CALC.ratioFromDb(d, true), 3)} en puissance · rapport ${F(r, 3)} = ${F(CALC.dbFromRatio(r), 2)} dB (tension) = ${F(CALC.dbFromRatio(r, true), 2)} dB (puissance) · ${F(u, 3)} V = ${F(CALC.dbuFromV(u), 2)} dBu = ${F(CALC.dbvFromV(u), 2)} dBV`;
  $("spl-o1").textContent = `Niveau à ${F(val("spl-r2"), 2)} m : ${F(CALC.splAtDistance(val("spl-l"), val("spl-r1"), val("spl-r2")), 1)} dB SPL (champ libre)`;
  const ls = list("spl-list");
  $("spl-o2").textContent = ls.length ? `Total de ${ls.length} source${ls.length > 1 ? "s" : ""} : ${F(CALC.sumIncoherent(ls), 1)} dB` : "Entrez au moins un niveau.";
  const t = val("ret-t");
  $("ret-o").textContent = `c = ${F(CALC.c(t), 1)} m/s · ` + list("ret-d").map(x => `${F(x, 2)} m → ${F(CALC.delayMs(x, t), 2)} ms`).join(" · ");
  const U = +$("li-u").value, P = list("li-p"), tot = P.reduce((a, b) => a + b, 0), m = val("li-m");
  $("li-o").textContent = tot > 0 ? `Somme : ${F(tot, 1)} W · impédance de charge Z = ${F(CALC.lineImpedance(U, tot), 1)} Ω · courant ${F(CALC.lineCurrent(U, tot), 2)} A · amplificateur avec ${F(m, 0)} % de marge : ${F(CALC.ampWithMargin(tot, m), 0)} W` : "Entrez au moins une prise.";
  t60();
}
function t60() {
  const V = val("t60-v"), surfaces = [], persons = []; let S = 0;
  for (const tr of $("t60-rows").rows) {
    const ins = tr.querySelectorAll("input"), k = tr.querySelector("select").value, mat = MATERIAUX.find(x => x.k === k), n = +ins[1].value, a = [...ins].slice(2).map(i => +i.value);
    if (mat && mat.pers) persons.push({ n, a }); else { surfaces.push({ S: n, a }); S += n; }
  }
  const res = CALC.t60Bands(V, surfaces, persons);
  $("t60-o").innerHTML = `<caption>Résultats (CALCUL, ordre de grandeur)</caption><thead><tr><th scope="col">Bande (Hz)</th>${res.map(r => `<th scope="col">${r.f}</th>`).join("")}</tr></thead><tbody>
  <tr><th scope="row">A (m²)</th>${res.map(r => `<td>${F(r.A, 0)}</td>`).join("")}</tr>
  <tr><th scope="row">T60 Sabine (s)</th>${res.map(r => `<td>${F(r.T, 2)}</td>`).join("")}</tr>
  <tr><th scope="row">T60 Eyring (s)</th>${res.map(r => `<td>${r.A < S ? F(CALC.eyring(V, S, r.A / S), 2) : "—"}</td>`).join("")}</tr>
  <tr><th scope="row">Schroeder (Hz)</th>${res.map(r => `<td>${F(CALC.schroeder(r.T, V), 0)}</td>`).join("")}</tr></tbody>`;
}
$("tools").addEventListener("input", e => {
  const sel = e.target.closest("#t60-rows select");
  if (sel) { const m = MATERIAUX.find(x => x.k === sel.value), ins = sel.closest("tr").querySelectorAll("input"); m.a.forEach((a, b) => { ins[b + 2].value = a; }); }
  upd();
});
$("tools").addEventListener("click", e => {
  if (e.target.closest(".del")) { e.target.closest("tr").remove(); upd(); }
  if (e.target.id === "t60-add") { $("t60-rows").insertAdjacentHTML("beforeend", rowHtml("Nouvelle surface", 10, "placo")); upd(); }
  if (e.target.id === "t60-reset") { $("t60-rows").innerHTML = ROWS0.map(r => rowHtml(...r)).join(""); $("t60-v").value = G.V.toFixed(1); upd(); }
});
upd();

// --- générateur
let ac = null, srcNode = null;
function signal(fs) {
  const type = $("gen-type").value;
  if (type === "sweep") { const T = Math.min(60, Math.max(0.5, val("gen-T"))), x = CALC.sweep(fs, Math.max(1, val("gen-f1")), Math.min(fs / 2, val("gen-f2")), T), f = Math.round(fs * 0.01); for (let i = 0; i < f; i++) { x[i] *= i / f; x[x.length - 1 - i] *= i / f; } return { x, loop: false }; }
  return { x: CALC.noise(1 << 17, fs, type === "pink", 12345), loop: true };
}
function stop() { if (srcNode) { try { srcNode.stop(); } catch (e) { /* déjà arrêté */ } srcNode = null; } $("gen-o").textContent = "Arrêté."; }
$("gen-play").addEventListener("click", () => {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) { $("gen-o").textContent = "Lecture audio non disponible dans ce navigateur : utilisez le téléchargement WAV."; return; }
  stop(); ac = ac || new AC();
  const { x, loop } = signal(ac.sampleRate), g = Math.pow(10, Math.min(0, val("gen-l")) / 20), buf = ac.createBuffer(1, x.length, ac.sampleRate), ch = buf.getChannelData(0);
  for (let i = 0; i < x.length; i++) ch[i] = x[i] * g;
  srcNode = ac.createBufferSource(); srcNode.buffer = buf; srcNode.loop = loop; srcNode.connect(ac.destination); srcNode.start();
  $("gen-o").textContent = `Lecture à ${F(Math.min(0, val("gen-l")), 0)} dBFS crête, ${ac.sampleRate} Hz${loop ? ", en boucle" : ""}.`;
});
$("gen-stop").addEventListener("click", stop);
$("gen-wav").addEventListener("click", () => {
  const fs = 48000, { x } = signal(fs), g = Math.pow(10, Math.min(0, val("gen-l")) / 20), n = x.length, b = new DataView(new ArrayBuffer(44 + n * 2));
  const w = (o, s) => { for (let i = 0; i < s.length; i++) b.setUint8(o + i, s.charCodeAt(i)); };
  w(0, "RIFF"); b.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, fs, true); b.setUint32(28, fs * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); w(36, "data"); b.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) b.setInt16(44 + i * 2, Math.max(-32768, Math.min(32767, Math.round(x[i] * g * 32767))), true);
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([b], { type: "audio/wav" })); a.download = `signal-${$("gen-type").value}-48k.wav`;
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  $("gen-o").textContent = "Fichier WAV généré.";
});
