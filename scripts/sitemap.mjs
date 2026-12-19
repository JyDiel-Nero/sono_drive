// Génère public/sitemap.xml et la ligne Sitemap de robots.txt à partir de config.siteUrl (package.json).
// Usage : renseigner "config": { "siteUrl": "https://votre-domaine" } puis npm run sitemap. Aucune URL n'est inventée.
import { readFileSync, writeFileSync } from "node:fs";
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const base = (process.env.SITE_URL || pkg.config?.siteUrl || "").replace(/\/+$/, "");
if (!/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(base)) { console.error("siteUrl absent ou invalide (https://domaine attendu). Rien n'a été écrit."); process.exit(1); }
const pages = ["/", "/cours.html", "/cahier.html", "/outils.html"], today = new Date().toISOString().slice(0, 10);
writeFileSync(new URL("../public/sitemap.xml", import.meta.url), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(p => `  <url><loc>${base}${p}</loc><lastmod>${today}</lastmod></url>`).join("\n")}\n</urlset>\n`);
writeFileSync(new URL("../public/robots.txt", import.meta.url), `User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
console.log(`sitemap.xml et robots.txt écrits pour ${base}`);
