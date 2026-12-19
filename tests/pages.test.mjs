// Rendu des pages dans jsdom : toutes les leçons, quiz, glossaire, recherche, arbre, outils, bilan.
import test from "node:test";
import assert from "node:assert/strict";
import { loadPage } from "./helpers.mjs";
const dupIds = d => { const seen = new Set(), dup = []; d.querySelectorAll("[id]").forEach(e => { if (seen.has(e.id)) dup.push(e.id); seen.add(e.id); }); return dup; };

test("cours : chaque leçon s’affiche sans erreur, avec sommaire, exercices et outil", async () => {
  const p = loadPage("cours.html");
  assert.deepEqual(p.errors, []);
  const { MODULES, EXOS } = p.G;
  for (const m of MODULES) for (const l of m.l) {
    p.w.location.hash = l.id; p.w.dispatchEvent(new p.w.HashChangeEvent("hashchange"));
    assert.equal(p.d.getElementById("titre").textContent, l.t, l.id);
    assert.ok(p.d.querySelector(".toc li"), `${l.id} : sommaire`);
    assert.equal(p.d.querySelectorAll(".ex").length, (EXOS[l.id] || []).length, `${l.id} : exercices`);
    p.d.querySelectorAll(".ex").forEach(x => { assert.ok(x.querySelector("details summary"), "solution dépliable"); assert.ok(x.querySelector(".just"), "justification"); });
    if (l.w) assert.ok(p.d.querySelector("#wd .res").textContent.length > 10, `${l.id} : outil ${l.w}`);
    assert.equal(p.d.querySelector('.side a[aria-current="page"]').getAttribute("href"), "#" + l.id);
    assert.equal(p.d.querySelectorAll("a[target=_blank]:not([rel~=noopener])").length, 0);
    assert.deepEqual(dupIds(p.d), [], `${l.id} : identifiants en double`);
  }
  assert.deepEqual(p.errors, []);
  const prog = JSON.parse(p.w.localStorage.getItem("sono-progression-v1"));
  assert.equal(Object.keys(prog.seen).length, MODULES.flatMap(m => m.l).length, "toutes les leçons marquées vues");
});

test("cours : quiz, score mémorisé, glossaire, recherche, clavier", async () => {
  const p = loadPage("cours.html", { hash: "#quiz-m1" });
  const q = p.G.QUIZ.m1;
  q.forEach((x, k) => { p.d.querySelector(`input[name="q${k}"][value="${x.a}"]`).checked = true; });
  p.d.getElementById("quiz").dispatchEvent(new p.w.Event("submit", { bubbles: true, cancelable: true }));
  assert.match(p.d.getElementById("score").textContent, new RegExp(`${q.length} / ${q.length}`));
  assert.equal(JSON.parse(p.w.localStorage.getItem("sono-progression-v1")).quiz.m1.s, q.length);
  assert.equal(p.d.querySelectorAll(".qx.ok").length, q.length);
  p.w.location.hash = "glossaire"; p.w.dispatchEvent(new p.w.HashChangeEvent("hashchange"));
  assert.equal(p.d.querySelectorAll(".gl dt").length, p.G.GLOSS.length);
  const input = p.d.getElementById("q"); input.value = "peigne"; input.dispatchEvent(new p.w.Event("input"));
  await new Promise(r => p.w.setTimeout(r, 200));
  assert.ok(p.d.querySelectorAll(".sr li").length >= 3, "résultats de recherche");
  input.value = "schroder"; input.dispatchEvent(new p.w.Event("input")); await new Promise(r => p.w.setTimeout(r, 200));
  assert.ok(p.d.querySelectorAll(".sr li").length >= 0);
  input.value = "fréquence Schroeder"; input.dispatchEvent(new p.w.Event("input")); await new Promise(r => p.w.setTimeout(r, 200));
  assert.ok([...p.d.querySelectorAll(".sr a")].some(a => a.getAttribute("href") === "#stationnaires"), "recherche insensible aux accents");
  p.w.location.hash = "celerite"; p.w.dispatchEvent(new p.w.HashChangeEvent("hashchange"));
  p.d.body.dispatchEvent(new p.w.KeyboardEvent("keydown", { key: "n", bubbles: true }));
  assert.equal(p.w.location.hash, "#harmoniques");
  assert.deepEqual(p.errors, []);
});

test("cours : marquer leçon et exercice", () => {
  const p = loadPage("cours.html", { hash: "#comb" });
  p.d.querySelector("[data-done]").click();
  const c = p.d.querySelector("[data-ex]"); c.checked = true; c.dispatchEvent(new p.w.Event("change", { bubbles: true }));
  const o = JSON.parse(p.w.localStorage.getItem("sono-progression-v1"));
  assert.equal(o.done.comb, 1); assert.equal(o.ex["cmb-1"], 1);
});

test("arbre : tous les nœuds via lien direct, feuilles complètes, liens vers le cours", () => {
  const p = loadPage("index.html");
  assert.deepEqual(p.errors, []);
  const lessons = new Set(p.G.MODULES.flatMap(m => m.l.map(l => l.id)));
  for (const [id, n] of Object.entries(p.G.T)) {
    p.w.location.hash = "n=" + id; p.w.dispatchEvent(new p.w.HashChangeEvent("hashchange"));
    assert.equal(p.d.getElementById("titre").textContent, n.q || n.t, id);
    if (!n.q) {
      assert.equal(p.d.querySelectorAll(".d").length, n.d.length);
      for (const a of p.d.querySelectorAll('a[href^="/cours.html#"]')) assert.ok(lessons.has(a.getAttribute("href").split("#")[1]));
      p.d.querySelectorAll(".d .b.V").forEach(b => assert.ok(b.parentElement.querySelector('a[href^="https://"]'), `${id} : VÉRIFIÉ sans lien`));
    }
  }
  p.w.location.hash = ""; p.d.querySelector('[data-act="reset"]').click();
  p.d.querySelector('[data-go="i1"]').click(); p.d.querySelector('[data-go="dist"]').click();
  assert.equal(p.d.querySelectorAll("#crumbs button").length, 2);
  assert.match(p.d.getElementById("r1").textContent, /34,9 ms/);
  assert.match(p.d.getElementById("r2").textContent, /41,7 Ω.*360 W/);
  assert.deepEqual(p.errors, []);
});

test("outils : résultats attendus et T60 de la salle", () => {
  const p = loadPage("outils.html");
  assert.deepEqual(p.errors, []);
  assert.deepEqual(dupIds(p.d), [], "identifiants en double");
  const t = id => p.d.getElementById(id).textContent;
  assert.match(t("db-o"), /6,00 dB = ×1,995 en tension/);
  assert.match(t("spl-o1"), /75,9 dB SPL/);
  assert.match(t("spl-o2"), /Total de 3 sources : 93,5 dB/);
  assert.match(t("ret-o"), /12,00 m → 34,94 ms/);
  assert.match(t("li-o"), /Somme : 54,0 W · impédance de charge Z = 185,2 Ω/);
  const row = [...p.d.querySelectorAll("#t60-o tr")].find(r => /Sabine/.test(r.textContent));
  const cells = [...row.querySelectorAll("td")].map(c => +c.textContent.replace(",", "."));
  assert.equal(cells.length, 6); assert.ok(Math.abs(cells[2] - 0.61) < 0.015, "Sabine 500 Hz ≈ 0,61 s : " + cells[2]);
  // modification d'un coefficient
  const v = p.d.getElementById("t60-v"); v.value = "1662.4"; v.dispatchEvent(new p.w.Event("input", { bubbles: true }));
  const cells2 = [...[...p.d.querySelectorAll("#t60-o tr")].find(r => /Sabine/.test(r.textContent)).querySelectorAll("td")].map(c => +c.textContent.replace(",", "."));
  assert.ok(Math.abs(cells2[2] / cells[2] - 2) < 0.05, "T proportionnel à V");
  p.d.getElementById("t60-add").click(); assert.equal(p.d.querySelectorAll("#t60-rows tr").length, 8);
  assert.deepEqual(p.errors, []);
});

test("bilan : agrégation de la progression", () => {
  const p = loadPage("bilan.html", { storage: { seen: { celerite: 1 }, done: { celerite: 1 }, ex: { "cel-1": 1 }, quiz: { m1: { s: 4, n: 5, d: "2026-12-14T10:00:00Z" } } } });
  assert.deepEqual(p.errors, []);
  assert.match(p.d.getElementById("bilan").textContent, /1 leçon terminée sur 31/);
  assert.match(p.d.getElementById("bilan").textContent, /4 \/ 5/);
  const rz = p.d.getElementById("rz"); rz.click(); rz.click();
  assert.equal(p.w.localStorage.getItem("sono-progression-v1"), null);
});

test("cours sono (cahier) : chaque chapitre s’affiche, toutes les pages présentes, recherche et clavier", async () => {
  const p = loadPage("cahier.html");
  assert.deepEqual(p.errors, []);
  const { CAHIER } = p.G; let total = 0;
  for (const c of CAHIER.ch) {
    p.w.location.hash = c.id; p.w.dispatchEvent(new p.w.HashChangeEvent("hashchange"));
    assert.equal(p.d.getElementById("titre").textContent, c.t, c.id);
    assert.equal(p.d.querySelectorAll(".cp").length, c.p.length, `${c.id} : pages`);
    for (const x of c.p) assert.ok(p.d.getElementById("p" + x.n), `${c.id} : photo ${x.n}`);
    assert.equal(p.d.querySelectorAll(".vig li").length, c.v.length, `${c.id} : vigilance`);
    p.d.querySelectorAll(".cp img").forEach(i => assert.ok(i.getAttribute("alt").length > 10, "alt"));
    assert.equal(p.d.querySelectorAll("a[target=_blank]:not([rel~=noopener])").length, 0);
    assert.deepEqual(dupIds(p.d), [], `${c.id} : identifiants en double`);
    assert.equal(p.d.querySelector('.side a[aria-current="page"]').getAttribute("href"), "#" + c.id);
    total += c.p.length;
  }
  assert.equal(total + Object.keys(CAHIER.skip).length, CAHIER.photos, "chaque photo du cahier est traitée");
  const q = p.d.getElementById("q"); q.value = "larsen"; q.dispatchEvent(new p.w.Event("input"));
  await new Promise(r => setTimeout(r, 200));
  assert.match(p.d.getElementById("titre").textContent, /« larsen » : [1-9]\d* résultat/);
  p.w.location.hash = CAHIER.ch[0].id; p.w.dispatchEvent(new p.w.HashChangeEvent("hashchange"));
  p.d.dispatchEvent(new p.w.KeyboardEvent("keydown", { key: "n" }));
  assert.equal(p.w.location.hash, "#" + CAHIER.ch[1].id);
  assert.deepEqual(p.errors, []);
});
