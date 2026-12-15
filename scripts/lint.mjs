// Lint sans dépendance : syntaxe JS, règles CSP (pas de script ni de style en ligne), accessibilité et SEO de base des pages.
import { readFileSync, readdirSync } from "node:fs";
import vm from "node:vm";
const dir = new URL("../public/", import.meta.url), errors = [];
const files = readdirSync(dir);
const E = (f, m) => errors.push(`${f} : ${m}`);
for (const f of files.filter(f => f.endsWith(".js"))) {
  const src = readFileSync(new URL(f, dir), "utf8");
  try { new vm.Script(src, { filename: f }); } catch (e) { E(f, "erreur de syntaxe : " + e.message); }
  if (/\beval\s*\(|new Function\s*\(/.test(src)) E(f, "eval ou new Function interdits (CSP)");
  // Attributs interdits par la CSP dans le HTML généré : style="…" et gestionnaires on…="…"
  if (/<[a-z][^>]*\sstyle\s*=/i.test(src)) E(f, "attribut style en ligne dans un gabarit HTML (bloqué par la CSP)");
  if (/<[a-z][^>]*\son[a-z]+\s*=/i.test(src)) E(f, "gestionnaire d’événement en ligne (on…=) dans un gabarit HTML");
  for (const m of src.matchAll(/target="_blank"(?![^>]*rel="noopener)/g)) E(f, "target=\"_blank\" sans rel=\"noopener\"");
  if (/document\.write\s*\(/.test(src)) E(f, "document.write interdit");
}
for (const f of files.filter(f => f.endsWith(".html"))) {
  const h = readFileSync(new URL(f, dir), "utf8");
  if (/<script(?![^>]*\ssrc=)[^>]*>/i.test(h)) E(f, "script en ligne (bloqué par la CSP)");
  if (/<style[\s>]/i.test(h)) E(f, "élément style en ligne (bloqué par la CSP)");
  if (/\sstyle\s*=/i.test(h)) E(f, "attribut style en ligne");
  if (/\son[a-z]+\s*=/i.test(h)) E(f, "gestionnaire d’événement en ligne");
  if (!/<html lang="fr">/.test(h)) E(f, "attribut lang=\"fr\" manquant");
  if (!/<title>[^<]{10,}<\/title>/.test(h)) E(f, "titre manquant ou trop court");
  if (!/<meta name="description" content="[^"]{50,160}">/.test(h)) E(f, "meta description absente ou hors 50–160 caractères");
  if ((h.match(/<h1[\s>]/g) || []).length !== 1) E(f, "il faut exactement un h1");
  if (!/<meta name="viewport"/.test(h)) E(f, "meta viewport manquante");
  if (!/class="skip" href="#main"/.test(h) || !/<main id="main">/.test(h)) E(f, "lien d’évitement vers le contenu manquant");
  for (const m of h.matchAll(/<input(?![^>]*aria-label)[^>]*id="([^"]+)"/g)) if (!new RegExp(`<label[^>]*>[^<]*<input[^>]*id="${m[1]}"|for="${m[1]}"`).test(h)) E(f, `champ #${m[1]} sans étiquette`);
}
const headers = readFileSync(new URL("_headers", dir), "utf8");
for (const d of ["default-src 'none'", "script-src 'self'", "style-src 'self'", "frame-ancestors 'none'", "worker-src 'self'", "manifest-src 'self'"]) if (!headers.includes(d)) E("_headers", `directive CSP attendue : ${d}`);
if (/unsafe-inline|unsafe-eval/.test(headers)) E("_headers", "unsafe-inline ou unsafe-eval interdits");
if (errors.length) { console.error("Lint : " + errors.length + " problème(s)\n- " + errors.join("\n- ")); process.exit(1); }
console.log(`Lint OK : ${files.filter(f => /\.(js|html)$/.test(f)).length} fichiers.`);
