// Fonctions de calcul pures, partagées par le cours, les outils et les tests (aucun accès au DOM).
// Chaque fonction applique une formule citée dans le cours (étiquette CALCUL). Unités SI sauf mention.
var CALC = (function () {
  "use strict";
  var L10 = Math.log10, P = Math.pow;
  function c(T) { return 331.3 + 0.606 * T; }                       // célérité (m/s), T en °C
  function delayMs(d, T) { return d / c(T) * 1000; }                  // retard (ms) pour d mètres
  function lambda(f, T) { return c(T) / f; }                           // longueur d'onde (m)
  // Décibels : grandeurs de champ (pression, tension) 20·log, grandeurs de puissance 10·log
  function dbFromRatio(r, power) { return (power ? 10 : 20) * L10(r); }
  function ratioFromDb(db, power) { return P(10, db / (power ? 10 : 20)); }
  var DBU_REF = 0.7746;                                                // √(0,001 W × 600 Ω)
  function vFromDbu(d) { return DBU_REF * P(10, d / 20); }
  function dbuFromV(v) { return 20 * L10(v / DBU_REF); }
  function dbvFromV(v) { return 20 * L10(v); }
  function vFromDbv(d) { return P(10, d / 20); }
  function splFromPa(p) { return 20 * L10(p / 20e-6); }
  // Source ponctuelle en champ libre : −20·log(r2/r1)
  function splAtDistance(L1, r1, r2) { return L1 - 20 * L10(r2 / r1); }
  // Addition de sources incohérentes : 10·log Σ 10^(Li/10)
  function sumIncoherent(levels) { var s = 0; for (var i = 0; i < levels.length; i++) s += P(10, levels[i] / 10); return 10 * L10(s); }
  // Somme de deux signaux cohérents de même amplitude déphasés de φ degrés, en dB par rapport à un seul
  function coherentSumDb(phiDeg) { var g = Math.abs(2 * Math.cos(phiDeg * Math.PI / 360)); return g < 1e-9 ? -Infinity : 20 * L10(g); }
  function phaseDeg(f, dtMs) { return 360 * f * dtMs / 1000; }
  function combNotches(dtMs, fmax) { var t = dtMs / 1000, out = []; for (var k = 0; ; k++) { var f = (2 * k + 1) / (2 * t); if (f > fmax || out.length > 200) break; out.push(f); } return out; }
  // Acoustique des salles
  function sabine(V, A, m) { return 0.161 * V / (A + 4 * (m || 0) * V); }
  function eyring(V, S, alphaMean) { return 0.161 * V / (-S * Math.log(1 - alphaMean)); }
  function absorptionFromT(V, T) { return 0.161 * V / T; }
  function schroeder(T, V) { return 2000 * Math.sqrt(T / V); }
  function critDist(Q, A) { return Math.sqrt(Q * A / (16 * Math.PI)); }
  function diffuseLevel(Lw, A) { return Lw + 10 * L10(4 / A); }
  function axialModes(L, n, T) { var o = []; for (var k = 1; k <= n; k++) o.push(k * c(T) / (2 * L)); return o; }
  function roomMode(nx, ny, nz, L, W, H, T) { return c(T) / 2 * Math.sqrt(P(nx / L, 2) + P(ny / W, 2) + P(nz / H, 2)); }
  // Notes
  function midiToFreq(n, ref) { return (ref || 440) * P(2, (n - 69) / 12); }
  function freqToMidi(f, ref) { return 69 + 12 * Math.log2(f / (ref || 440)); }
  function cents(f, fref) { return 1200 * Math.log2(f / fref); }
  // Niveaux et gain
  function micGain(targetDbu, micDbu) { return targetDbu - micDbu; }
  function micOutDbu(sensMvPa, spl) { return 20 * L10(sensMvPa / 1000 / DBU_REF) + (spl - 94); }
  // Ligne à tension constante : Z = U² / P
  function lineImpedance(U, Ptot) { return U * U / Ptot; }
  function lineCurrent(U, Ptot) { return Ptot / U; }
  function ampWithMargin(Ptot, marginPct) { return Ptot * (1 + marginPct / 100); }
  // T60 par bandes. surfaces : [{S, a:[6 coefficients]}], persons : [{n, a:[6 m² par personne]}]
  var BANDS = [125, 250, 500, 1000, 2000, 4000];
  function t60Bands(V, surfaces, persons, m) {
    return BANDS.map(function (_, b) {
      var A = 0;
      surfaces.forEach(function (s) { A += s.S * s.a[b]; });
      (persons || []).forEach(function (p) { A += p.n * p.a[b]; });
      return { f: BANDS[b], A: A, T: sabine(V, A, m ? m[b] : 0) };
    });
  }
  // Géométrie de la salle étudiée (deux volumes connexes, ouverture commune)
  function roomGeometry(L1, W1, H1, L2, W2, H2) {
    var opening = Math.min(L1, L2) * Math.min(H1, H2);
    return {
      V: L1 * W1 * H1 + L2 * W2 * H2,
      floor1: L1 * W1, ceil1: L1 * W1, floor2: L2 * W2, ceil2: L2 * W2,
      walls1: 2 * L1 * H1 + 2 * W1 * H1 - opening, walls2: 2 * W2 * H2 + L2 * H2, opening: opening
    };
  }
  // Signaux d'essai
  function sweepPhase(t, f1, f2, T) { var R = Math.log(f2 / f1); return 2 * Math.PI * f1 * T / R * (Math.exp(t / T * R) - 1); }
  function sweepFreq(t, f1, f2, T) { return f1 * P(f2 / f1, t / T); }
  function sweep(fs, f1, f2, T) { var n = Math.round(fs * T), x = new Float32Array(n); for (var i = 0; i < n; i++) x[i] = Math.sin(sweepPhase(i / fs, f1, f2, T)); return x; }
  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function fft(re, im, inv) {                                          // FFT radix-2 en place
    var n = re.length, i, j = 0, k, m;
    for (i = 1; i < n; i++) { m = n >> 1; while (j & m) { j ^= m; m >>= 1; } j |= m; if (i < j) { k = re[i]; re[i] = re[j]; re[j] = k; k = im[i]; im[i] = im[j]; im[j] = k; } }
    for (var len = 2; len <= n; len <<= 1) {
      var a = (inv ? 2 : -2) * Math.PI / len, wr = Math.cos(a), wi = Math.sin(a);
      for (i = 0; i < n; i += len) {
        var cr = 1, ci = 0;
        for (j = 0; j < len / 2; j++) {
          var ur = re[i + j], ui = im[i + j], vr = re[i + j + len / 2] * cr - im[i + j + len / 2] * ci, vi = re[i + j + len / 2] * ci + im[i + j + len / 2] * cr;
          re[i + j] = ur + vr; im[i + j] = ui + vi; re[i + j + len / 2] = ur - vr; im[i + j + len / 2] = ui - vi;
          var t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t;
        }
      }
    }
    if (inv) for (i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
  }
  // Bruit rose : spectre de puissance ∝ 1/f (amplitude ∝ 1/√f), phases aléatoires, boucle sans raccord.
  // pink=false donne un bruit blanc (spectre plat). Normalisé à une crête de 1.
  function noise(n, fs, pink, seed, fmin) {
    var re = new Float64Array(n), im = new Float64Array(n), r = rng(seed || 1), f0 = fmin || 20;
    for (var k = 1; k < n / 2; k++) {
      var f = k * fs / n, a = f < f0 ? 0 : (pink ? 1 / Math.sqrt(f) : 1), ph = 2 * Math.PI * r();
      re[k] = a * Math.cos(ph); im[k] = a * Math.sin(ph); re[n - k] = re[k]; im[n - k] = -im[k];
    }
    fft(re, im, true);
    var pk = 0, out = new Float32Array(n);
    for (var i = 0; i < n; i++) pk = Math.max(pk, Math.abs(re[i]));
    for (i = 0; i < n; i++) out[i] = re[i] / pk;
    return out;
  }
  // Énergie par bande d'octave (pour vérifier la pente d'un bruit)
  function octaveEnergy(x, fs, centers) {
    var n = x.length, re = Float64Array.from(x), im = new Float64Array(n);
    fft(re, im, false);
    return centers.map(function (fc) {
      var lo = fc / Math.SQRT2, hi = fc * Math.SQRT2, e = 0;
      for (var k = Math.ceil(lo * n / fs); k < Math.min(n / 2, hi * n / fs); k++) e += re[k] * re[k] + im[k] * im[k];
      return 10 * L10(e);
    });
  }
  function fr(x, d) { if (Number.isNaN(+x)) return "—"; if (!isFinite(x)) return x > 0 ? "+∞" : "−∞"; return Number(x).toFixed(d === undefined ? 2 : d).replace(".", ",").replace("-", "−"); }
  return { c: c, delayMs: delayMs, lambda: lambda, dbFromRatio: dbFromRatio, ratioFromDb: ratioFromDb, vFromDbu: vFromDbu, dbuFromV: dbuFromV,
    dbvFromV: dbvFromV, vFromDbv: vFromDbv, splFromPa: splFromPa, splAtDistance: splAtDistance, sumIncoherent: sumIncoherent, coherentSumDb: coherentSumDb,
    phaseDeg: phaseDeg, combNotches: combNotches, sabine: sabine, eyring: eyring, absorptionFromT: absorptionFromT, schroeder: schroeder, critDist: critDist,
    diffuseLevel: diffuseLevel, axialModes: axialModes, roomMode: roomMode, midiToFreq: midiToFreq, freqToMidi: freqToMidi, cents: cents, micGain: micGain,
    micOutDbu: micOutDbu, lineImpedance: lineImpedance, lineCurrent: lineCurrent, ampWithMargin: ampWithMargin, BANDS: BANDS, t60Bands: t60Bands,
    roomGeometry: roomGeometry, sweepPhase: sweepPhase, sweepFreq: sweepFreq, sweep: sweep, rng: rng, fft: fft, noise: noise, octaveEnergy: octaveEnergy, fr: fr };
})();
