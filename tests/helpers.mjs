// Charge une page du site dans jsdom et exécute ses scripts (dans l'ordre), sans réseau.
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { JSDOM, VirtualConsole } from "jsdom";
export const pub = f => new URL("../public/" + f, import.meta.url);
// Erreurs connues de jsdom sans rapport avec le code (canvas, défilement non implémentés).
const IGNORE = /Not implemented: (HTMLCanvasElement|window\.scrollTo)/;
export function loadPage(file, { hash = "", storage } = {}) {
  const errors = [], vc = new VirtualConsole();
  vc.on("jsdomError", e => { if (!IGNORE.test(e.message)) errors.push(e.message); });
  vc.on("error", m => errors.push(String(m)));
  const html = readFileSync(pub(file), "utf8").replace(/<script src="[^"]+"><\/script>/g, "");
  const dom = new JSDOM(html, { url: "https://exemple.test/" + file + hash, runScripts: "outside-only", pretendToBeVisual: true, virtualConsole: vc });
  const w = dom.window;
  if (storage) w.localStorage.setItem("sono-progression-v1", JSON.stringify(storage));
  const scripts = [...readFileSync(pub(file), "utf8").matchAll(/<script src="\/([^"]+)"><\/script>/g)].map(m => m[1]);
  // Les scripts du site partagent la portée globale : on les exécute comme un seul programme, dans l'ordre.
  const code = scripts.map(s => readFileSync(pub(s), "utf8")).join("\n;\n");
  try { w.eval(code + "\n;window.__G={CALC,PROG,...(typeof MODULES!=='undefined'?{MODULES,EXOS,QUIZ,GLOSS,SRC}:{}),...(typeof T!=='undefined'?{T}:{}),...(typeof CAHIER!=='undefined'?{CAHIER}:{})};"); }
  catch (e) { errors.push("exécution : " + e.message); }
  return { dom, w, d: w.document, errors, G: w.__G };
}
export function loadCalc() {
  const ctx = {}; vm.createContext(ctx);
  vm.runInContext(readFileSync(pub("calc.js"), "utf8") + ";this.C=CALC", ctx);
  return ctx.C;
}
export const tick = w => new Promise(r => w.setTimeout(r, 0));
