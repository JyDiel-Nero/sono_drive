// Cours : rendu des leçons, exercices, quiz, glossaire, recherche. Contenu : cours-data.js (et data.js pour les liens vers l'arbre).
const ALL = MODULES.flatMap(m => m.l.map(l => ({ ...l, m: m.t, mid: m.id })));
const fx = (x, n = 2) => CALC.fr(x, n);
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const srcLinks = keys => keys.filter(k => SRC[k]).map(k => `<a href="${esc(SRC[k][1])}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a>`).join(" ; ");
const nodeTitle = id => (typeof T !== "undefined" && T[id]) ? (T[id].t || T[id].q) : id;

// ---------- outils interactifs intégrés aux leçons
function mk(el, fs, fn, cv, alt) {
  el.innerHTML = `<div class="calc">${fs.map(f => `<label>${esc(f[0])}<input type="number" value="${f[1]}" step="${f[2] || "any"}"></label>`).join("")}</div><div class="res" aria-live="polite"></div>` +
    (cv ? `<canvas width="640" height="170" role="img" aria-label="${esc(alt || "graphique")}"></canvas>` : "");
  const ins = [...el.querySelectorAll("input")], o = el.querySelector(".res"), c = el.querySelector("canvas");
  const run = () => { o.textContent = fn(ins.map(i => +i.value), c); };
  ins.forEach(i => i.addEventListener("input", run)); run(); document.addEventListener("themechange", run);
  return { run, ins };
}
const NN = ["Do", "Do♯", "Ré", "Ré♯", "Mi", "Fa", "Fa♯", "Sol", "Sol♯", "La", "La♯", "Si"];
const nm = n => NN[((n % 12) + 12) % 12] + (Math.floor(n / 12) - 1);
function plot(c, yfn, xmax) {
  const x = c && c.getContext && c.getContext("2d"); if (!x) return;
  const W = c.width, H = c.height; x.clearRect(0, 0, W, H);
  x.strokeStyle = css("--line"); x.fillStyle = css("--mut"); x.font = "12px system-ui"; x.strokeRect(30, 8, W - 38, H - 30);
  x.strokeStyle = css("--acc"); x.lineWidth = 2; x.beginPath();
  for (let i = 0; i <= W - 40; i++) { const f = 20 * Math.pow(xmax / 20, i / (W - 40)), y = Math.max(-40, yfn(f)), py = 8 + (H - 30) * (-y / 40); i ? x.lineTo(30 + i, py) : x.moveTo(30 + i, py); }
  x.stroke();
  [20, 100, 1000, 10000].forEach(f => { const px = 30 + (W - 40) * Math.log(f / 20) / Math.log(xmax / 20); x.fillText(f >= 1000 ? f / 1000 + "k" : f, px, H - 8); });
  x.fillText("0 dB", 2, 16); x.fillText("−40", 2, H - 26);
}
const WID = {
  wave: e => mk(e, [["Fréquence (Hz)", 440], ["Température (°C)", 20]], ([f, t]) => { const c = CALC.c(t); return `c = ${fx(c, 1)} m/s · λ = ${fx(c / f * 100, 1)} cm · T = ${fx(1000 / f, 2)} ms · retard : ${fx(1000 / c, 2)} ms par mètre`; }),
  note: e => mk(e, [["Numéro MIDI (69 = La4)", 69, 1], ["Fréquence (Hz)", 440]], ([n, f]) => { const nn = Math.round(CALC.freqToMidi(f)), ct = CALC.cents(f, CALC.midiToFreq(nn)); return `MIDI ${n} = ${nm(Math.round(n))} = ${fx(CALC.midiToFreq(n), 2)} Hz · ${fx(f, 2)} Hz = ${nm(nn)} (${ct >= 0 ? "+" : ""}${fx(ct, 0)} cents)`; }),
  levels: e => mk(e, [["Niveau (dBu)", 4], ["Tension (V efficaces)", 1.228]], ([d, v]) => { const a = CALC.vFromDbu(d); return `${fx(d, 1)} dBu = ${fx(a, 3)} V eff. (${fx(a * Math.SQRT2, 3)} V crête) = ${fx(CALC.dbvFromV(a), 1)} dBV · ${fx(v, 3)} V = ${fx(CALC.dbuFromV(v), 1)} dBu = ${fx(CALC.dbvFromV(v), 1)} dBV`; }),
  sabine: e => mk(e, [["Volume V (m³)", 831], ["Absorption A (m²)", 140], ["Q (directivité)", 1]], ([V, A, Q]) => { const T = CALC.sabine(V, A); return `T60 = ${fx(T)} s · fréquence de Schroeder ≈ ${fx(CALC.schroeder(T, V), 0)} Hz · distance critique ≈ ${fx(CALC.critDist(Q, A))} m`; }),
  modes: e => mk(e, [["L (m)", 17.686], ["l (m)", 9.523], ["h (m)", 3.347], ["T (°C)", 20]], ([L, l, h, t]) => [["L", L], ["l", l], ["h", h]].map(([k, d]) => k + " : " + CALC.axialModes(d, 4, t).map(v => fx(v, 1)).join(" ; ") + " Hz").join("  |  ")),
  comb: e => mk(e, [["Retard (ms)", 1], ["Fréquence test (Hz)", 500]], ([ms, f], c) => {
    const t = ms / 1000, ph = CALC.phaseDeg(f, ms) % 360, g = CALC.coherentSumDb(CALC.phaseDeg(f, ms));
    plot(c, F => 20 * Math.log10(Math.max(Math.abs(Math.cos(Math.PI * F * t)), 1e-4)), 20000);
    return `Premier creux : ${fx(1 / (2 * t), 0)} Hz · phase à ${fx(f, 0)} Hz : ${fx(ph, 1)}° · somme : ${isFinite(g) ? fx(g, 1) : "−∞"} dB (0 dB = un seul signal ×1) · courbe : somme de deux signaux égaux (dB, normalisée)`;
  }, true, "Réponse en fréquence du filtre en peigne, de 20 Hz à 20 kHz"),
  spectre: e => {
    const amp = (k, w) => w == 1 ? (k == 1 ? 1 : 0) : w == 2 ? (k % 2 ? 1 / k : 0) : w == 3 ? 1 / k : (k % 2 ? 1 / (k * k) : 0);
    const m = mk(e, [["Forme (1 sinus · 2 carré · 3 dent de scie · 4 triangle)", 2, 1], ["Harmoniques", 10, 1]], ([w, n], c) => {
      n = Math.min(40, Math.max(1, Math.round(n)));
      const x = c && c.getContext && c.getContext("2d");
      if (x) {
        const W = c.width, H = c.height; x.clearRect(0, 0, W, H); x.fillStyle = css("--acc"); const bw = (W - 40) / n;
        for (let k = 1; k <= n; k++) { const h = amp(k, w) * (H - 30); x.fillRect(30 + (k - 1) * bw + 2, H - 20 - h, Math.max(bw - 4, 2), h); }
        x.fillStyle = css("--mut"); x.font = "12px system-ui"; x.fillText("rang n →  amplitude relative", 30, H - 4);
      }
      return `Amplitudes relatives (n = 1 à ${n}) : ${Array.from({ length: Math.min(n, 6) }, (_, i) => fx(amp(i + 1, w), 2)).join(" ; ")}…`;
    }, true, "Spectre : amplitude relative de chaque harmonique");
    const b = document.createElement("button"); b.type = "button"; b.textContent = "Écouter (220 Hz, 1,5 s)"; e.appendChild(b); let ac;
    b.addEventListener("click", () => {
      const [w, n0] = m.ins.map(i => +i.value), n = Math.min(40, Math.max(1, Math.round(n0)));
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = ac || new AC(); const re = new Float32Array(n + 1), im = new Float32Array(n + 1);
      for (let k = 1; k <= n; k++) im[k] = amp(k, w) * (w == 4 && ((k - 1) / 2) % 2 == 1 ? -1 : 1);
      const o = ac.createOscillator(), g = ac.createGain(); o.setPeriodicWave(ac.createPeriodicWave(re, im)); o.frequency.value = 220; g.gain.value = 0.1;
      o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + 1.5);
    });
  }
};

// ---------- rendus
function exHtml(x, n, done) {
  const kind = x.k === "c" ? `<span class="b P">CALCUL</span>` : `<span class="b M">TERRAIN</span>`;
  let h = `<article class="ex" id="ex-${esc(x.id)}"><h4>${kind} Exercice ${n}</h4><p>${esc(x.e)}</p>`;
  if (x.i) h += `<details><summary>Indice</summary><p>${esc(x.i)}</p></details>`;
  if (x.k === "t") h += `<details><summary>Protocole de mesure</summary><ol>${x.p.map(s => `<li>${esc(s)}</li>`).join("")}</ol></details>`;
  h += `<details><summary>${x.k === "t" ? "Méthode de calcul du résultat" : "Solution détaillée"}</summary><ol>${x.s.map(s => `<li>${esc(s)}</li>`).join("")}</ol>`;
  if (x.ref) h += `<p class="ref"><b>Valeurs de référence :</b> ${esc(x.ref)}</p>`;
  h += `<p class="just"><b>Justification :</b> ${esc(x.j)}${x.src && x.src.length ? ` Sources : ${srcLinks(x.src)}.` : ""}</p></details>`;
  h += `<label class="chk"><input type="checkbox" data-ex="${esc(x.id)}"${done ? " checked" : ""}> Exercice fait</label></article>`;
  return h;
}
function lesson(l, i) {
  const P = PROG.upd(o => { o.seen[l.id] = 1; }), ex = EXOS[l.id] || [];
  const mods = ALL.filter(x => x.mid === l.mid), last = mods[mods.length - 1].id === l.id;
  const toc = [["contenu", "Contenu"]];
  let body = `<section id="contenu">${l.b.map(p => `<p>${esc(p)}</p>`).join("")}</section>`;
  if (l.f.length) { toc.push(["formules", "Formules"]); body += `<h3 id="formules">Formules <span class="b P">CALCUL</span></h3>` + l.f.map(f => `<div class="fm">${fmtFormula(f)}</div>`).join(""); }
  if (l.w) { toc.push(["outil", "Outil interactif"]); body += `<h3 id="outil">Outil interactif</h3><div class="wd" id="wd"></div>`; }
  body += `<div class="ret"><b>À retenir :</b> ${esc(l.r)}</div>`;
  if (ex.length) { toc.push(["exercices", `Exercices (${ex.length})`]); body += `<h3 id="exercices">Exercices</h3>` + ex.map((x, k) => exHtml(x, k + 1, P.ex[x.id])).join(""); }
  if (l.s.length) { toc.push(["sources", "Sources"]); body += `<h3 id="sources">Sources <span class="b V">VÉRIFIÉ</span></h3><ul class="src">${l.s.map(k => `<li><a href="${esc(SRC[k][1])}" target="_blank" rel="noopener">${esc(SRC[k][0])}</a></li>`).join("")}</ul>`; }
  if (l.ns) body += `<div class="ns"><span class="b M">PRATIQUE</span> ${esc(l.ns)}</div>`;
  if (l.a && l.a.length) { toc.push(["arbre", "Dans l’arbre de décision"]); body += `<h3 id="arbre">Dans l’arbre de décision</h3><ul>${l.a.map(n => `<li><a href="/#n=${esc(n)}">${esc(nodeTitle(n))}</a></li>`).join("")}</ul>`; }
  let h = `<p class="sub">${esc(l.m)} · leçon ${i + 1} sur ${ALL.length}</p><h2 class="q" id="titre" tabindex="-1">${esc(l.t)}</h2>`;
  h += `<nav class="toc" aria-label="Sommaire de la leçon"><b>Sommaire</b><ul>${toc.map(([a, t]) => `<li><a href="#${l.id}/${a}">${esc(t)}</a></li>`).join("")}</ul></nav>` + body;
  h += `<div class="row"><button type="button" data-done="${esc(l.id)}" aria-pressed="${P.done[l.id] ? "true" : "false"}">${P.done[l.id] ? "✓ Leçon terminée" : "Marquer la leçon comme terminée"}</button>${last && QUIZ[l.mid] ? `<a class="btn go" href="#quiz-${l.mid}">Quiz du module</a>` : ""}</div>`;
  h += `<nav class="row" aria-label="Leçons voisines">${i > 0 ? `<a class="btn" href="#${ALL[i - 1].id}" rel="prev">← ${esc(ALL[i - 1].t)}</a>` : ""}${i < ALL.length - 1 ? `<a class="btn go" href="#${ALL[i + 1].id}" rel="next">${esc(ALL[i + 1].t)} →</a>` : ""}</nav>`;
  return h;
}
function quiz(mid) {
  const m = MODULES.find(x => x.id === mid), qs = QUIZ[mid], prev = (PROG.get().quiz || {})[mid];
  let h = `<p class="sub">Quiz de fin de module</p><h2 class="q" id="titre" tabindex="-1">${esc(m.t)}</h2>`;
  if (prev) h += `<p class="sub">Dernier score : ${prev.s} / ${prev.n} (${esc(new Date(prev.d).toLocaleDateString("fr-FR"))})</p>`;
  h += `<form id="quiz" data-mid="${esc(mid)}">` + qs.map((q, k) => `<fieldset class="qz" id="qz-${k}"><legend>${k + 1}. ${esc(q.q)}</legend>${q.o.map((o, j) => `<label><input type="radio" name="q${k}" value="${j}"> ${esc(o)}</label>`).join("")}<div class="qx" hidden></div></fieldset>`).join("");
  h += `<div class="row"><button type="submit" class="go">Valider mes réponses</button></div><p id="score" class="res" aria-live="polite"></p></form>`;
  const first = ALL.find(x => x.mid === mid);
  h += `<nav class="row"><a class="btn" href="#${first.id}">← Revenir au module</a><a class="btn" href="/bilan.html">Voir mon bilan</a></nav>`;
  return h;
}
function glossary() {
  const g = [...GLOSS].sort((a, b) => a.t.localeCompare(b.t, "fr"));
  return `<p class="sub">Glossaire</p><h2 class="q" id="titre" tabindex="-1">Glossaire</h2><dl class="gl">` + g.map(x => `<dt id="g-${esc(norm(x.t).replace(/[^a-z0-9]+/g, "-"))}">${esc(x.t)}</dt><dd>${esc(x.d)}` +
    (x.l.length ? `<br>Leçons : ${x.l.map(id => `<a href="#${esc(id)}">${esc(ALL.find(a => a.id === id).t)}</a>`).join(", ")}` : "") +
    (x.n && x.n.length ? `<br>Arbre : ${x.n.map(n => `<a href="/#n=${esc(n)}">${esc(nodeTitle(n))}</a>`).join(", ")}` : "") +
    (x.s.length ? `<br><small>Sources : ${srcLinks(x.s)}</small>` : "") + `</dd>`).join("") + `</dl>`;
}
// ---------- recherche plein texte locale
const INDEX = [
  ...ALL.map(l => ({ k: "Leçon", t: l.t, h: "#" + l.id, x: [l.t, ...l.b, ...l.f, l.r, l.ns || "", ...(EXOS[l.id] || []).map(e => e.e)].join(" ") })),
  ...GLOSS.map(g => ({ k: "Glossaire", t: g.t, h: "#glossaire", x: g.t + " " + g.d })),
  ...(typeof T !== "undefined" ? Object.entries(T).map(([id, n]) => ({ k: "Arbre", t: n.t || n.q, h: "/#n=" + id, x: [n.t || n.q, ...(n.s || []), ...(n.d || []).map(d => d[0]), ...(n.o || []).map(o => o[0] + " " + o[1])].join(" ") })) : [])
].map(r => ({ ...r, n: norm(r.x) }));
function search(q) {
  const terms = norm(q).split(/\s+/).filter(w => w.length > 1);
  if (!terms.length) return [];
  return INDEX.map(r => ({ r, s: terms.every(w => r.n.includes(w)) ? terms.reduce((a, w) => a + r.n.split(w).length - 1 + (norm(r.t).includes(w) ? 5 : 0), 0) : 0 }))
    .filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 30).map(x => x.r);
}
function snippet(r, q) {
  const w = norm(q).split(/\s+/).filter(x => x.length > 1)[0] || "", i = Math.max(0, r.n.indexOf(w) - 60);
  return (i > 0 ? "…" : "") + r.x.slice(i, i + 160) + "…";
}
function results(q) {
  const res = search(q);
  $("art").innerHTML = `<p class="sub">Recherche</p><h2 class="q" id="titre" tabindex="-1">« ${esc(q)} » : ${res.length} résultat${res.length > 1 ? "s" : ""}</h2>` +
    (res.length ? `<ul class="sr">${res.map(r => `<li><span class="b ${r.k === "Arbre" ? "E" : r.k === "Glossaire" ? "M" : "P"}">${r.k.toUpperCase()}</span> <a href="${esc(r.h)}">${esc(r.t)}</a><br><small>${esc(snippet(r, q))}</small></li>`).join("")}</ul>` : `<p>Aucun résultat. Essayez un autre mot (les accents sont ignorés).</p>`);
}

// ---------- navigation
function side(cur) {
  const P = PROG.get(), seen = P.seen || {}, done = P.done || {};
  $("side").innerHTML = `<p class="side-links"><a href="#glossaire"${cur === "glossaire" ? ' aria-current="page"' : ""}>Glossaire</a> · <a href="/bilan.html">Bilan</a></p>` +
    MODULES.map(m => `<details open><summary>${esc(m.t)}</summary>${m.l.map(x => `<a href="#${x.id}"${x.id === cur ? ' aria-current="page"' : ""}>${done[x.id] ? '<span class="tick" aria-label="terminée">✓</span> ' : seen[x.id] ? '<span class="dot" aria-label="vue">•</span> ' : ""}${esc(x.t)}</a>`).join("")}${QUIZ[m.id] ? `<a href="#quiz-${m.id}"${cur === "quiz-" + m.id ? ' aria-current="page"' : ""}>Quiz du module</a>` : ""}</details>`).join("");
}
let current = null;
function render(focus) {
  const raw = decodeURIComponent(location.hash.slice(1)), [id, anchor] = raw.split("/");
  let key;
  if (id === "glossaire") { key = id; $("art").innerHTML = glossary(); document.title = "Glossaire — Cours de sonorisation"; }
  else if (id.startsWith("quiz-") && QUIZ[id.slice(5)]) { key = id; $("art").innerHTML = quiz(id.slice(5)); document.title = "Quiz : " + MODULES.find(m => m.id === id.slice(5)).t + " — Cours de sonorisation"; }
  else {
    const i = Math.max(0, ALL.findIndex(l => l.id === id)), l = ALL[i]; key = l.id;
    if (key !== current || !anchor) { $("art").innerHTML = lesson(l, i); if (l.w) WID[l.w]($("wd")); }
    document.title = l.t + " — Cours de sonorisation";
  }
  side(key);
  if (anchor && $(anchor)) { if ($(anchor).scrollIntoView) $(anchor).scrollIntoView(); }
  else if (key !== current) { window.scrollTo(0, 0); if (focus && $("titre")) $("titre").focus(); }
  current = key;
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-done]");
  if (b) { const id = b.dataset.done, P = PROG.upd(o => { if (o.done[id]) delete o.done[id]; else o.done[id] = 1; }); b.textContent = P.done[id] ? "✓ Leçon terminée" : "Marquer la leçon comme terminée"; b.setAttribute("aria-pressed", P.done[id] ? "true" : "false"); side(current); }
});
document.addEventListener("change", e => {
  const c = e.target.closest("[data-ex]");
  if (c) PROG.upd(o => { if (c.checked) o.ex[c.dataset.ex] = 1; else delete o.ex[c.dataset.ex]; });
});
document.addEventListener("submit", e => {
  const f = e.target.closest("#quiz"); if (!f) return; e.preventDefault();
  const mid = f.dataset.mid, qs = QUIZ[mid]; let s = 0;
  qs.forEach((q, k) => {
    const sel = f.querySelector(`input[name="q${k}"]:checked`), ok = sel && +sel.value === q.a, box = f.querySelector(`#qz-${k} .qx`);
    if (ok) s++;
    box.hidden = false; box.className = "qx " + (ok ? "ok" : "ko");
    box.innerHTML = `<b>${ok ? "Juste" : sel ? "Faux" : "Sans réponse"}.</b> Réponse : ${esc(q.o[q.a])}. ${esc(q.x)}${q.s.length ? ` <small>Sources : ${srcLinks(q.s)}</small>` : " <small>(calcul)</small>"}`;
  });
  PROG.upd(o => { o.quiz[mid] = { s, n: qs.length, d: new Date().toISOString() }; });
  $("score").textContent = `Score : ${s} / ${qs.length}. Score enregistré sur cet appareil.`;
});
// Clavier : « / » recherche, « n » leçon suivante, « p » leçon précédente (hors champs de saisie).
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
  if (e.key === "/") { e.preventDefault(); $("q").focus(); return; }
  const i = ALL.findIndex(l => l.id === current); if (i < 0) return;
  if (e.key === "n" && i < ALL.length - 1) location.hash = ALL[i + 1].id;
  if (e.key === "p" && i > 0) location.hash = ALL[i - 1].id;
});
let st;
$("q").addEventListener("input", e => { clearTimeout(st); const v = e.target.value.trim(); st = setTimeout(() => { if (v.length > 1) { results(v); current = null; } else render(); }, 150); });
$("q").addEventListener("keydown", e => { if (e.key === "Escape") { e.target.value = ""; render(); } });
window.addEventListener("hashchange", () => render(true));
render(false);
