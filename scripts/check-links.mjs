// Contrôle HTTP des liens sources (data.js et cours-data.js). Écrit link-report.md.
// Par défaut, sort toujours avec le code 0 (un site tiers indisponible ne doit pas bloquer le déploiement) ; --strict pour échouer.
import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
import vm from "node:vm";
const ctx = {}; vm.createContext(ctx);
for (const f of ["data.js", "cours-data.js"]) vm.runInContext(readFileSync(new URL("../public/" + f, import.meta.url), "utf8"), ctx);
const { A, SRC } = vm.runInContext("({A,SRC})", ctx);
const urls = new Map();
for (const [k, u] of Object.entries(A)) urls.set(u, (urls.get(u) || []).concat("arbre:" + k));
for (const [k, v] of Object.entries(SRC)) urls.set(v[1], (urls.get(v[1]) || []).concat("cours:" + k));
const UA = "Mozilla/5.0 (compatible; verificateur-de-liens-cours-sonorisation)";
async function check(u) {
  for (const method of ["HEAD", "GET"]) {
    try {
      const r = await fetch(u, { method, redirect: "follow", headers: { "user-agent": UA }, signal: AbortSignal.timeout(20000) });
      if (r.ok || method === "GET") return { status: r.status, final: r.url !== u ? r.url : "" };
    } catch (e) { if (method === "GET") return { status: 0, err: e.cause?.code || e.name }; }
  }
}
const rows = [], bad = [];
const list = [...urls.keys()];
for (let i = 0; i < list.length; i += 6) {
  const part = await Promise.all(list.slice(i, i + 6).map(async u => ({ u, ...(await check(u)) })));
  for (const r of part) { rows.push(r); if (!(r.status >= 200 && r.status < 400)) bad.push(r); }
}
const md = `# Rapport de liens (${new Date().toISOString()})\n\n${rows.length} liens, ${bad.length} en échec.\n\n| État | Lien | Utilisé par | Redirection |\n|---|---|---|---|\n` +
  rows.map(r => `| ${r.status >= 200 && r.status < 400 ? "OK " + r.status : "ÉCHEC " + (r.status || r.err)} | ${r.u} | ${urls.get(r.u).join(", ")} | ${r.final || ""} |`).join("\n") +
  "\n\nUn 403 ou 429 vient souvent d'un site qui refuse les robots : vérifier à la main avant de retirer une source.\n";
writeFileSync("link-report.md", md);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
console.log(`${rows.length} liens, ${bad.length} en échec. Rapport : link-report.md`);
if (bad.length && process.argv.includes("--strict")) process.exit(1);
