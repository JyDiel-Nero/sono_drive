// Bilan de progression (lecture seule du stockage local).
function draw() {
  const P = PROG.get(), seen = P.seen || {}, done = P.done || {}, ex = P.ex || {}, qz = P.quiz || {};
  let tl = 0, td = 0, te = 0, tx = 0;
  const rows = MODULES.map(m => {
    const ids = m.l.map(l => l.id), exs = ids.flatMap(id => (EXOS[id] || []).map(x => x.id));
    const d = ids.filter(id => done[id]).length, v = ids.filter(id => seen[id]).length, e = exs.filter(id => ex[id]).length, q = qz[m.id];
    tl += ids.length; td += d; te += exs.length; tx += e;
    return `<tr><th scope="row"><a href="/cours.html#${esc(ids[0])}">${esc(m.t)}</a></th><td>${v} / ${ids.length}</td><td>${d} / ${ids.length}</td><td>${e} / ${exs.length}</td><td>${q ? `${q.s} / ${q.n} <small>(${esc(new Date(q.d).toLocaleDateString("fr-FR"))})</small>` : `<a href="/cours.html#quiz-${esc(m.id)}">à faire</a>`}</td></tr>`;
  }).join("");
  const pct = Math.round(100 * (td + tx) / Math.max(1, tl + te));
  $("bilan").innerHTML = `<div class="card"><p class="q">Progression globale : ${pct} %</p><progress max="100" value="${pct}" aria-label="Progression globale">${pct} %</progress>
  <p>${td} leçon${td > 1 ? "s" : ""} terminée${td > 1 ? "s" : ""} sur ${tl} · ${tx} exercice${tx > 1 ? "s" : ""} fait${tx > 1 ? "s" : ""} sur ${te}.</p>
  <div class="tscroll"><table class="mat"><caption>Détail par module</caption><thead><tr><th scope="col">Module</th><th scope="col">Leçons vues</th><th scope="col">Leçons terminées</th><th scope="col">Exercices faits</th><th scope="col">Quiz</th></tr></thead><tbody>${rows}</tbody></table></div>
  <div class="row"><button type="button" id="exp">Exporter ma progression (JSON)</button><button type="button" id="rz">Remettre à zéro</button></div><p class="res" id="msg" aria-live="polite"></p></div>`;
}
document.addEventListener("click", e => {
  if (e.target.id === "exp") {
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(PROG.get(), null, 2)], { type: "application/json" }));
    a.download = "progression-cours-sonorisation.json"; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  if (e.target.id === "rz") {
    if (e.target.dataset.confirm) { PROG.clear(); draw(); $("msg").textContent = "Progression effacée."; }
    else { e.target.dataset.confirm = "1"; e.target.textContent = "Confirmer l’effacement"; $("msg").textContent = "Cliquez à nouveau pour confirmer : l’effacement est définitif."; }
  }
});
draw();
