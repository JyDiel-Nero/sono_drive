// Arbre de décision : rendu de data.js. Lien direct vers un nœud : /#n=<id>.
let hist = [];
const lessonTitle = id => { for (const m of (typeof MODULES !== "undefined" ? MODULES : [])) for (const l of m.l) if (l.id === id) return l.t; return id; };
function go(id) { hist.push(id); render(true); }
function back(i) { hist = hist.slice(0, i + 1); render(true); }
function render(focus) {
  const id = hist[hist.length - 1], n = T[id];
  $("crumbs").innerHTML = hist.slice(0, -1).map((h, i) => `<button type="button" data-back="${i}">${esc(T[h].q || T[h].t)}</button>`).join("");
  let h = "";
  if (n.q) h = `<h2 class="q" id="titre" tabindex="-1">${esc(n.q)}</h2>` + n.o.map(o => `<button type="button" class="opt" data-go="${esc(o[2])}">${esc(o[0])}${o[1] ? `<small>${esc(o[1])}</small>` : ""}</button>`).join("");
  else {
    h = `<h2 class="q" id="titre" tabindex="-1">${esc(n.t)}</h2><h3>Marche à suivre</h3><ol>${n.s.map(s => `<li>${esc(s)}</li>`).join("")}</ol><h3>Données et sources</h3>` +
      n.d.map(d => `<div class="d"><span class="b ${d[1]}">${LABEL[d[1]]}</span><span>${esc(d[0])}${d[2] ? ` — <a href="${esc(d[2])}" target="_blank" rel="noopener">source</a>` : ""}</span></div>`).join("");
    if (n.r) h += `<p class="ns">${esc(n.r)}</p>`;
    if (n.c && n.c.length) h += `<h3>Pour comprendre : leçons liées</h3><ul>${n.c.map(c => `<li><a href="/cours.html#${esc(c)}">${esc(lessonTitle(c))}</a></li>`).join("")}</ul>`;
    h += `<div class="row">` + (n.n || []).map(x => `<button type="button" class="go" data-go="${esc(x[1])}">${esc(x[0])}</button>`).join("") + `</div>`;
  }
  h += `<div class="row">${hist.length > 1 ? `<button type="button" data-back="${hist.length - 2}">← Retour</button>` : ""}<button type="button" data-act="reset">Recommencer</button></div>`;
  $("view").innerHTML = h;
  const target = "#n=" + id;
  if (location.hash !== target) history.replaceState(null, "", id === "root" ? location.pathname : target);
  if (focus) { window.scrollTo(0, 0); $("titre").focus(); }
}
function calc() {
  const d = +$("dd").value, t = +$("tt").value;
  $("r1").textContent = `Vitesse du son : ${CALC.fr(CALC.c(t), 1)} m/s — retard à appliquer : ${CALC.fr(CALC.delayMs(d, t), 1)} ms`;
  const v = +$("vv").value, w = +$("ww").value, m = +$("mm").value;
  $("r2").textContent = `Impédance de ligne : ${CALC.fr(CALC.lineImpedance(v, w), 1)} Ω — amplificateur avec ${CALC.fr(m, 0)} % de marge : ${Math.ceil(CALC.ampWithMargin(w, m))} W (MC2 Audio conseille ≈ 50 % ; d’autres pratiquent 20 à 25 %)`;
}
["dd", "tt", "vv", "ww", "mm"].forEach(i => $(i).addEventListener("input", calc));
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || !b.closest("#view, #crumbs")) return;
  if (b.dataset.go) go(b.dataset.go);
  else if (b.dataset.back !== undefined) back(+b.dataset.back);
  else if (b.dataset.act === "reset") { hist = ["root"]; render(true); }
});
function fromHash() {
  const m = /^#n=([\w-]+)$/.exec(location.hash);
  hist = m && T[m[1]] && m[1] !== "root" ? ["root", m[1]] : ["root"];
}
window.addEventListener("hashchange", () => { const m = /^#n=([\w-]+)$/.exec(location.hash); if (m && m[1] !== hist[hist.length - 1]) { fromHash(); render(true); } });
fromHash(); render(false); calc();
