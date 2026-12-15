// Éléments communs à toutes les pages : utilitaires, thème, progression locale, mode hors ligne.
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const LABEL = { V: "VÉRIFIÉ", P: "CALCUL", E: "ESTIMATION", M: "PRATIQUE" };
// Normalisation pour la recherche : minuscules, sans accents ni ligatures.
const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe").replace(/æ/g, "ae");
// Mise en forme lisible d'une formule texte (échappée d'abord) : exposants, indices log10, racines.
function fmtFormula(f) {
  let h = esc(f);
  h = h.replace(/log10/g, "log<sub>10</sub>").replace(/log2/g, "log<sub>2</sub>");
  h = h.replace(/\^\(([^()]*(?:\([^()]*\)[^()]*)*)\)/g, "<sup>$1</sup>").replace(/\^([−\-]?[\w.,/]+)/g, "<sup>$1</sup>");
  return h;
}
// Progression mémorisée localement (aucune donnée personnelle : uniquement des identifiants de leçons, d'exercices et des scores).
const PROG = {
  key: "sono-progression-v1",
  get() { try { const o = JSON.parse(localStorage.getItem(this.key)); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } },
  set(o) { try { localStorage.setItem(this.key, JSON.stringify(o)); } catch (e) { /* stockage indisponible : la progression n'est pas conservée */ } },
  upd(fn) { const o = this.get(); for (const k of ["seen", "done", "ex", "quiz"]) o[k] = o[k] || {}; fn(o); this.set(o); return o; },
  clear() { try { localStorage.removeItem(this.key); } catch (e) { /* rien */ } }
};
// Thème : suit le système, ou le choix mémorisé (clair/sombre).
(function () {
  const root = document.documentElement, k = "sono-theme";
  let t = null; try { t = localStorage.getItem(k); } catch (e) { /* rien */ }
  if (t === "light" || t === "dark") root.dataset.theme = t;
  const isDark = () => root.dataset.theme ? root.dataset.theme === "dark" : !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  const b = document.getElementById("theme");
  if (!b) return;
  const lab = () => { const dark = isDark(); b.textContent = dark ? "Thème clair" : "Thème sombre"; b.setAttribute("aria-pressed", String(dark)); };
  b.addEventListener("click", () => {
    const dark = isDark();
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem(k, root.dataset.theme); } catch (e) { /* rien */ }
    lab(); document.dispatchEvent(new Event("themechange"));
  });
  lab();
})();
// Mode hors ligne (PWA) : le service worker met en cache les fichiers du site.
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("/sw.js").catch(() => {});
