// Cours sono : rendu du cahier de formation (cahier-data.js). Chapitres en navigation par ancre (#id), recherche locale.
const CH = CAHIER.ch, LAB = { V: ["V", "VÉRIFIÉ"], C: ["P", "CALCUL"], M: ["M", "PRATIQUE"] };
const isLi = l => /^[-•*→] /.test(l);
function body(lines) {
  let h = "", ul = [], tb = [];
  const flush = () => {
    if (ul.length) { h += `<ul>${ul.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`; ul = []; }
    if (tb.length) { h += `<div class="tw"><table class="tbl"><thead><tr>${tb[0].map(c => `<th scope="col">${esc(c)}</th>`).join("")}</tr></thead><tbody>${tb.slice(1).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`; tb = []; }
  };
  for (const l of lines) {
    if (l.startsWith("|")) { if (ul.length) { const t = tb; tb = []; flush(); tb = t; } tb.push(l.replace(/^\||\|$/g, "").split("|").map(c => c.trim())); continue; }
    if (isLi(l)) { if (tb.length) { const u = ul; ul = []; flush(); ul = u; } ul.push(l.slice(2)); continue; }
    flush(); h += `<p>${esc(l)}</p>`;
  }
  flush(); return h;
}
const pageId = p => "p" + p.n;
function chapter(c, i) {
  const pages = c.p.map(p => `<section class="cp" id="${pageId(p)}" aria-labelledby="${pageId(p)}-h"><h3 id="${pageId(p)}-h">${esc(p.t)}</h3>` +
    `<p class="meta"><span class="b M">PRATIQUE</span> Photo ${esc(p.n)}${p.d ? ` · daté du ${esc(p.d)}` : ""}${p.imp ? " · document imprimé collé, résumé" : ""}</p>` + body(p.b) +
    (p.img ? `<figure><img src="${esc(p.img)}" width="${p.w}" height="${p.h}" loading="lazy" alt="${esc("Photo " + p.n + " du cahier : " + p.il)}"><figcaption>Photo ${esc(p.n)} : ${esc(p.il)}</figcaption></figure>`
      : p.il ? `<p class="note">Illustration de la page (${esc(p.il)}) : reproduite dans le PDF du cours, pas sur le site.</p>` : "") + `</section>`).join("");
  const vig = c.v.length ? `<section class="vig" id="vig-${c.id}" aria-labelledby="vig-${c.id}-h"><h3 id="vig-${c.id}-h">Points de vigilance</h3><ul>${c.v.map(v =>
    `<li><span class="b ${LAB[v.k][0]}">${LAB[v.k][1]}</span> <a href="#${c.id}/p${esc(v.p)}">photo ${esc(v.p)}</a> : ${esc(v.t)}${v.s.length ? ` <small>Source : ${v.s.map(s => `<a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a>`).join(" ; ")}.</small>` : ""}</li>`).join("")}</ul></section>` : "";
  const nav = `<p class="row">${i > 0 ? `<a href="#${CH[i - 1].id}">← ${esc(CH[i - 1].t)}</a>` : ""}${i < CH.length - 1 ? ` <a href="#${CH[i + 1].id}">${esc(CH[i + 1].t)} →</a>` : ""}</p>`;
  return `<p class="sub">Chapitre ${i + 1} sur ${CH.length}</p><h2 class="q" id="titre" tabindex="-1">${esc(c.t)}</h2><p>${esc(c.d)}</p>` +
    `<nav class="toc" aria-label="Pages du chapitre"><b>Dans ce chapitre</b><ul>${c.p.map(p => `<li><a href="#${c.id}/${pageId(p)}">${esc(p.t)}</a></li>`).join("")}${vig ? `<li><a href="#${c.id}/vig-${c.id}">Points de vigilance</a></li>` : ""}</ul></nav>` +
    pages + vig + nav;
}
const INDEX = CH.flatMap(c => c.p.map(p => ({ c, p, n: norm(p.t + " " + p.b.join(" ")) })));
function results(q) {
  const w = norm(q).split(/\s+/).filter(x => x.length > 1), res = INDEX.filter(r => w.every(x => r.n.includes(x))).slice(0, 40);
  $("art").innerHTML = `<p class="sub">Recherche</p><h2 class="q" id="titre" tabindex="-1">« ${esc(q)} » : ${res.length} résultat${res.length > 1 ? "s" : ""}</h2>` +
    (res.length ? `<ul class="sr">${res.map(r => `<li><a href="#${r.c.id}/${pageId(r.p)}">${esc(r.p.t)}</a> <small>(${esc(r.c.t)})</small></li>`).join("")}</ul>` : "<p>Aucun résultat. Essayez un autre mot (les accents sont ignorés).</p>");
}
const side = cur => { $("side").innerHTML = CH.map((c, i) => `<a href="#${c.id}"${c.id === cur ? ' aria-current="page"' : ""}>${i + 1}. ${esc(c.t)}</a>`).join("") + `<p class="side-links"><small>${CAHIER.ch.reduce((a, c) => a + c.p.length, 0)} pages · ${esc(CAHIER.src)}</small></p>`; };
let current = null;
function render(focus) {
  const [id, anchor] = decodeURIComponent(location.hash.slice(1)).split("/");
  const i = Math.max(0, CH.findIndex(c => c.id === id)), c = CH[i];
  if (c.id !== current) { $("art").innerHTML = chapter(c, i); document.title = c.t + " — Cours sono"; side(c.id); }
  if (anchor && $(anchor)) { if ($(anchor).scrollIntoView) $(anchor).scrollIntoView(); }
  else if (c.id !== current) { window.scrollTo(0, 0); if (focus && $("titre")) $("titre").focus(); }
  current = c.id;
}
document.addEventListener("keydown", e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable) return;
  if (e.key === "/") { e.preventDefault(); $("q").focus(); return; }
  const i = CH.findIndex(c => c.id === current); if (i < 0) return;
  if (e.key === "n" && i < CH.length - 1) location.hash = CH[i + 1].id;
  if (e.key === "p" && i > 0) location.hash = CH[i - 1].id;
});
let st;
$("q").addEventListener("input", e => { clearTimeout(st); const v = e.target.value.trim(); st = setTimeout(() => { if (v.length > 1) { results(v); current = null; } else render(); }, 150); });
$("q").addEventListener("keydown", e => { if (e.key === "Escape") { e.target.value = ""; render(); } });
window.addEventListener("hashchange", () => render(true));
render(false);
