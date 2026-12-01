// Vérifie l'intégrité de l'arbre : liens entre nœuds, étiquettes, sources obligatoires pour les données « vérifiées ».
import { readFileSync } from "node:fs";
import vm from "node:vm";
const ctx = {};
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL("../public/data.js", import.meta.url), "utf8") + "\nthis.T=T;", ctx);
const T = ctx.T, errors = [];
if (!T.root) errors.push("nœud « root » manquant");
const reached = new Set(["root"]);
for (const [id, n] of Object.entries(T)) {
  const targets = n.q ? n.o.map(o => o[2]) : (n.n || []).map(x => x[1]);
  for (const t of targets) { if (!T[t]) errors.push(`${id} : cible inconnue « ${t} »`); reached.add(t); }
  if (!n.q) {
    if (!n.t || !n.s?.length || !n.d?.length) errors.push(`${id} : feuille incomplète`);
    for (const d of n.d || []) {
      if (!"VPEM".includes(d[1])) errors.push(`${id} : étiquette invalide « ${d[1]} »`);
      if (d[1] === "V" && !/^https:\/\//.test(d[2] || "")) errors.push(`${id} : donnée « vérifiée » sans lien https : ${d[0].slice(0, 50)}…`);
    }
  }
}
for (const id of Object.keys(T)) if (!reached.has(id)) errors.push(`${id} : nœud inaccessible`);
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`OK : ${Object.keys(T).length} nœuds valides.`);
