// Vérifie le contenu : arbre (data.js), cours (cours-data.js), exercices, quiz, glossaire, matériaux, cohérence du site.
// Aucune dépendance. Sortie non nulle en cas d'erreur ; les avertissements ne bloquent pas.
import { readFileSync, existsSync } from "node:fs";
import vm from "node:vm";
const pub = f => new URL("../public/" + f, import.meta.url);
const read = f => readFileSync(pub(f), "utf8");
const ctx = {}; vm.createContext(ctx);
for (const f of ["calc.js", "data.js", "cours-data.js"]) vm.runInContext(read(f), ctx, { filename: f });
const { CALC, T, A, SRC, MODULES, EXOS, QUIZ, GLOSS, MATERIAUX, SALLE } = vm.runInContext("({CALC,T,A,SRC,MODULES,EXOS,QUIZ,GLOSS,MATERIAUX,SALLE})", ctx);
const errors = [], warns = [];
const E = m => errors.push(m), W = m => warns.push(m);
const https = u => /^https:\/\/[^\s"'<>]+$/.test(u || "");

// --- arbre
if (!T.root) E("arbre : nœud « root » manquant");
const reached = new Set(["root"]), lessonIds = new Set(MODULES.flatMap(m => m.l.map(l => l.id)));
const REGLEMENTAIRE = ["decret", "lhf", "lloop"];
for (const [k, u] of Object.entries(A)) if (!https(u)) E(`arbre : lien A.${k} non https`);
for (const [id, n] of Object.entries(T)) {
  const targets = n.q ? n.o.map(o => o[2]) : (n.n || []).map(x => x[1]);
  for (const t of targets) { if (!T[t]) E(`arbre ${id} : cible inconnue « ${t} »`); reached.add(t); }
  if (!n.q) {
    if (!n.t || !n.s?.length || !n.d?.length) E(`arbre ${id} : feuille incomplète`);
    for (const d of n.d || []) {
      if (!"VPEM".includes(d[1]) || d[1].length !== 1) E(`arbre ${id} : étiquette invalide « ${d[1]} »`);
      if (d[1] === "V" && !https(d[2])) E(`arbre ${id} : donnée « vérifiée » sans lien https`);
      if (d[1] !== "V" && d[2]) W(`arbre ${id} : lien sur une donnée non vérifiée (« ${d[0].slice(0, 40)}… »)`);
    }
    for (const c of n.c || []) if (!lessonIds.has(c)) E(`arbre ${id} : leçon liée inconnue « ${c} »`);
    if (REGLEMENTAIRE.includes(id) && !/consultées? le \d{1,2} \S+ \d{4}/.test(n.r || "")) E(`arbre ${id} : feuille réglementaire sans date de consultation (champ r)`);
  }
}
for (const id of Object.keys(T)) if (!reached.has(id)) E(`arbre ${id} : nœud inaccessible`);

// --- cours
const W_OK = ["wave", "note", "levels", "sabine", "modes", "comb", "spectre"], ids = new Set(), mids = new Set();
const srcOk = (where, keys) => { for (const k of keys || []) if (!SRC[k]) E(`${where} : source inconnue « ${k} »`); };
for (const [k, v] of Object.entries(SRC)) { if (!https(v[1])) E(`cours source ${k} : lien non https`); if (!v[0]) E(`cours source ${k} : titre manquant`); }
let n = 0;
for (const m of MODULES) {
  if (!m.id || mids.has(m.id)) E(`cours : module sans id ou id en double (${m.t})`); mids.add(m.id);
  for (const l of m.l) {
    n++;
    if (ids.has(l.id)) E(`cours : id en double ${l.id}`); ids.add(l.id);
    if (!l.t || !l.b?.length || !l.r || !Array.isArray(l.f) || !Array.isArray(l.s)) E(`cours ${l.id} : champs manquants`);
    srcOk(`cours ${l.id}`, l.s);
    if (!l.s.length && !l.ns) E(`cours ${l.id} : ni source ni mention « non sourcé »`);
    if (l.w && !W_OK.includes(l.w)) E(`cours ${l.id} : outil inconnu ${l.w}`);
    for (const a of l.a || []) if (!T[a]) E(`cours ${l.id} : nœud d’arbre inconnu « ${a} »`);
  }
}
// --- exercices : énoncé, solution et justification obligatoires ; terrain : protocole, références sourcées
const exIds = new Set(); let nex = 0, nchk = 0;
for (const [lid, list] of Object.entries(EXOS)) {
  if (!lessonIds.has(lid)) E(`exercices : leçon inconnue « ${lid} »`);
  if (!Array.isArray(list) || !list.length) E(`exercices ${lid} : liste vide`);
  for (const x of list || []) {
    nex++;
    const w = `exercice ${x.id || "(sans id)"} (${lid})`;
    if (!x.id || exIds.has(x.id)) E(`${w} : id manquant ou en double`); exIds.add(x.id);
    if (!["c", "t"].includes(x.k)) E(`${w} : type invalide (c ou t)`);
    if (!x.e || x.e.length < 20) E(`${w} : énoncé manquant`);
    if (!Array.isArray(x.s) || !x.s.length || x.s.some(s => !s)) E(`${w} : solution manquante`);
    if (!x.j || x.j.length < 5) E(`${w} : justification manquante`);
    if (!x.i) W(`${w} : pas d’indice`);
    srcOk(w, x.src);
    if (x.k === "t") {
      if (!Array.isArray(x.p) || !x.p.length) E(`${w} : protocole de mesure manquant`);
      if (!x.ref) E(`${w} : valeurs de référence manquantes`);
      if (!x.src?.length) E(`${w} : exercice de terrain sans source pour ses valeurs de référence`);
      if (/valeur attendue\s*:\s*[≈~±]?\s*[−\-]?\d/i.test(x.ref || "")) E(`${w} : « valeur attendue » interdite pour un exercice de terrain`);
    }
    if (x.k === "c" && !x.chk && !/CALCUL/.test(x.j) && !x.src?.length) E(`${w} : calcul sans vérification ni justification CALCUL ou source`);
    for (const c of x.chk || []) {
      nchk++;
      const [fn, args, exp, tol, idx] = c;
      if (typeof CALC[fn] !== "function") { E(`${w} : contrôle sur une fonction inconnue CALC.${fn}`); continue; }
      let got = CALC[fn](...args); if (idx !== undefined) got = got[idx];
      if (!(Math.abs(got - exp) <= tol)) E(`${w} : contrôle ${fn}(${JSON.stringify(args)}) = ${got}, attendu ${exp} ± ${tol}`);
    }
  }
}
for (const id of lessonIds) if (!EXOS[id]) W(`cours ${id} : aucun exercice`);
// --- quiz
for (const [mid, qs] of Object.entries(QUIZ)) {
  if (!mids.has(mid)) E(`quiz : module inconnu « ${mid} »`);
  qs.forEach((q, i) => {
    const w = `quiz ${mid} q${i + 1}`;
    if (!q.q || !Array.isArray(q.o) || q.o.length < 2) E(`${w} : question ou choix manquants`);
    if (!Number.isInteger(q.a) || q.a < 0 || q.a >= (q.o || []).length) E(`${w} : index de bonne réponse invalide`);
    if (!q.x) E(`${w} : explication manquante`);
    if (new Set(q.o).size !== q.o.length) E(`${w} : choix en double`);
    srcOk(w, q.s);
  });
}
for (const mid of mids) if (!QUIZ[mid]) W(`quiz : module ${mid} sans quiz`);
// --- glossaire
const terms = new Set();
for (const g of GLOSS) {
  if (!g.t || !g.d) E(`glossaire : entrée incomplète ${g.t || ""}`);
  if (terms.has(g.t)) E(`glossaire : terme en double ${g.t}`); terms.add(g.t);
  for (const l of g.l || []) if (!lessonIds.has(l)) E(`glossaire ${g.t} : leçon inconnue ${l}`);
  for (const x of g.n || []) if (!T[x]) E(`glossaire ${g.t} : nœud inconnu ${x}`);
  srcOk(`glossaire ${g.t}`, g.s);
  if (!(g.s || []).length && !(g.n || []).length) E(`glossaire ${g.t} : ni source ni renvoi vers l’arbre sourcé`);
}
// --- matériaux de l'outil T60
const mk = new Set();
for (const m of MATERIAUX) {
  mk.add(m.k);
  if (!Array.isArray(m.a) || m.a.length !== 6 || m.a.some(v => typeof v !== "number" || v < 0 || v > 1.5)) E(`matériau ${m.k} : 6 coefficients entre 0 et 1,5 attendus`);
  if (m.k !== "ouverture" && !SRC[m.s]) E(`matériau ${m.k} : source manquante`);
}
for (const k of ["sol1", "plafond1", "sol2", "plafond2", "murs"]) if (!mk.has(SALLE[k])) E(`SALLE.${k} : matériau inconnu ${SALLE[k]}`);
// --- cours sono (cahier) : chaque photo du cahier est soit une page du cours, soit écartée avec une raison
vm.runInContext(read("cahier-data.js"), ctx, { filename: "cahier-data.js" });
const CAHIER = vm.runInContext("CAHIER", ctx), cpages = CAHIER.ch.flatMap(c => c.p), seenP = new Set();
for (const c of CAHIER.ch) {
  if (!c.id || !c.t || !c.p.length) E(`cahier ${c.id} : chapitre incomplet`);
  for (const v of c.v) {
    if (!"VCM".includes(v.k) || v.k.length !== 1) E(`cahier ${c.id} : étiquette de vigilance invalide`);
    if (v.k === "V" && !v.s.length) E(`cahier ${c.id} : vigilance « vérifiée » sans source`);
    for (const s of v.s) if (!https(s[1])) E(`cahier ${c.id} : source non https`);
    if (!cpages.some(p => p.n === v.p)) E(`cahier ${c.id} : vigilance liée à une photo inconnue ${v.p}`);
  }
}
for (const p of cpages) {
  if (seenP.has(p.n)) E(`cahier : photo ${p.n} en double`); seenP.add(p.n);
  if (!p.t || !p.b.length) E(`cahier : photo ${p.n} sans titre ou sans texte`);
  if (p.img && !existsSync(pub(p.img.slice(1)))) E(`cahier : image introuvable ${p.img}`);
  if (p.img && !p.il) E(`cahier : image ${p.n} sans description (alt)`);
}
for (const n of Object.keys(CAHIER.skip)) if (seenP.has(n)) E(`cahier : photo ${n} à la fois retenue et écartée`);
if (seenP.size + Object.keys(CAHIER.skip).length !== CAHIER.photos) E(`cahier : ${seenP.size} pages + ${Object.keys(CAHIER.skip).length} écartées ≠ ${CAHIER.photos} photos`);

// --- cohérence du site : versions, scripts, service worker, sitemap
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const sw = read("sw.js"), swv = /const VERSION = "([^"]+)"/.exec(sw)?.[1];
if (swv !== pkg.version) E(`sw.js : VERSION ${swv} ≠ package.json ${pkg.version}`);
const swList = /const FILES = \[([^\]]+)\]/.exec(sw)?.[1] || "", swFiles = [...swList.matchAll(/"(\/[^"]*)"/g)].map(m => m[1]);
for (const f of swFiles) if (f !== "/" && !existsSync(pub(f.slice(1)))) E(`sw.js : fichier en cache introuvable ${f}`);
const pages = ["index.html", "cours.html", "cahier.html", "outils.html", "bilan.html"];
for (const p of pages) {
  const h = read(p);
  for (const m of h.matchAll(/<script src="\/([^"]+)"/g)) { if (!existsSync(pub(m[1]))) E(`${p} : script introuvable ${m[1]}`); if (!swFiles.includes("/" + m[1])) E(`${p} : ${m[1]} absent du cache hors ligne (sw.js)`); }
  if (!swFiles.includes("/" + p)) E(`sw.js : page ${p} absente du cache`);
  const v = /class="ver">([^<]+)</.exec(h)?.[1]; if (v !== pkg.version) E(`${p} : version affichée ${v} ≠ ${pkg.version}`);
}
if (existsSync(pub("sitemap.xml"))) { const sm = read("sitemap.xml"); for (const p of pages.filter(p => p !== "bilan.html")) if (!sm.includes(p === "index.html" ? "/</loc>" : "/" + p + "</loc>")) E(`sitemap.xml : page ${p} absente`); }
else W("sitemap.xml absent : renseignez config.siteUrl dans package.json puis lancez npm run sitemap");

if (warns.length) console.warn("Avertissements :\n- " + warns.join("\n- "));
if (errors.length) { console.error("ERREURS :\n- " + errors.join("\n- ")); process.exit(1); }
console.log(`OK : ${Object.keys(T).length} nœuds, ${n} leçons, ${nex} exercices (${nchk} contrôles de calcul), ${Object.values(QUIZ).flat().length} questions de quiz, ${GLOSS.length} termes, ${Object.keys(SRC).length} sources ; cahier : ${CAHIER.ch.length} chapitres, ${seenP.size} pages.`);
