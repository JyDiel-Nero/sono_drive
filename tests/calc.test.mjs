// Tests des fonctions de calcul (valeurs de référence tirées des formules sourcées dans le cours).
import test from "node:test";
import assert from "node:assert/strict";
import { loadCalc } from "./helpers.mjs";
const C = loadCalc();
const near = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m || ""} ${a} ≠ ${b} ± ${t}`);
test("célérité et retard", () => { near(C.c(20), 343.42, 1e-9); near(C.delayMs(343.42, 20), 1000, 1e-9); });
test("niveaux : +4 dBu, −10 dBV, écart de 11,8 dB", () => {
  near(C.vFromDbu(4), 1.2277, 1e-4); near(C.vFromDbv(-10), 0.31623, 1e-5);
  near(20 * Math.log10(C.vFromDbu(4) / C.vFromDbv(-10)), 11.79, 0.01);
  near(C.dbuFromV(C.vFromDbu(-17.3)), -17.3, 1e-9);
});
test("dB SPL et addition de sources", () => { near(C.splFromPa(1), 93.98, 0.01); near(C.sumIncoherent([60, 60]), 63.01, 0.01); near(C.sumIncoherent([60, 60, 60, 60, 60, 60, 60, 60, 60, 60]), 70, 1e-9); near(C.splAtDistance(100, 1, 2), 93.98, 0.01); });
test("phase et peigne", () => { near(C.coherentSumDb(0), 6.02, 0.01); assert.equal(C.coherentSumDb(180), -Infinity); assert.deepEqual(Array.from(C.combNotches(1, 3000), Math.round), [500, 1500, 2500]); });
test("acoustique : Sabine, Eyring, Schroeder, distance critique", () => {
  near(C.sabine(1000, 161), 1, 1e-12);
  assert.ok(C.eyring(1000, 1000, 0.161) < C.sabine(1000, 161), "Eyring < Sabine");
  near(C.eyring(1000, 1000, 1e-6), C.sabine(1000, 1000 * 1e-6), 1e-3 * C.sabine(1000, 1e-3), "Eyring → Sabine aux faibles absorptions");
  near(C.schroeder(1, 400), 100, 1e-9); near(C.critDist(16 * Math.PI, 1), 1, 1e-12);
});
test("géométrie de la salle étudiée", () => {
  const g = C.roomGeometry(17.686, 9.523, 3.347, 15.453, 6.930, 2.498);
  near(g.V, 831.22, 0.01); near(g.opening, 15.453 * 2.498, 1e-9);
});
test("notes", () => { near(C.midiToFreq(69), 440, 1e-12); near(C.midiToFreq(81), 880, 1e-9); near(C.cents(880, 440), 1200, 1e-9); });
test("ligne 100 V", () => { near(C.lineImpedance(100, 240), 41.67, 0.01); near(C.lineCurrent(100, 240), 2.4, 1e-12); near(C.ampWithMargin(200, 50), 300, 1e-12); });
test("T60 par bandes = Sabine bande par bande", () => {
  const r = C.t60Bands(500, [{ S: 100, a: [.1, .2, .3, .4, .5, .6] }], [{ n: 10, a: [1, 1, 1, 1, 1, 1] }]);
  assert.equal(r.length, 6); near(r[0].A, 20, 1e-12); near(r[0].T, C.sabine(500, 20), 1e-12);
});
test("bruit rose : puissance égale par octave ; bruit blanc : +3 dB par octave", () => {
  const fs = 48000, n = 1 << 16, oct = [250, 500, 1000, 2000, 4000, 8000];
  const slope = e => (e[e.length - 1] - e[0]) / (e.length - 1);
  const pink = C.octaveEnergy(C.noise(n, fs, true, 7), fs, oct), white = C.octaveEnergy(C.noise(n, fs, false, 7), fs, oct);
  near(slope(pink), 0, 0.5, "pente rose (dB/octave)"); near(slope(white), 3.01, 0.5, "pente blanc (dB/octave)");
  const x = C.noise(4096, fs, true, 1); assert.equal(Math.max(...x.map(Math.abs)), 1, "crête normalisée à 1");
});
test("balayage exponentiel : fréquence instantanée = dérivée de la phase", () => {
  const f1 = 20, f2 = 20000, T = 10, t = 4.2, dt = 1e-6;
  const fi = (C.sweepPhase(t + dt, f1, f2, T) - C.sweepPhase(t - dt, f1, f2, T)) / (2 * dt) / (2 * Math.PI);
  near(fi, C.sweepFreq(t, f1, f2, T), 1e-3 * fi); near(C.sweepFreq(T, f1, f2, T), f2, 1e-9);
  assert.equal(C.sweep(48000, f1, f2, 1).length, 48000);
});
test("FFT : aller-retour", () => { const re = Float64Array.from([1, 2, 3, 4, 0, -1, -2, 5]), im = new Float64Array(8), o = Array.from(re); C.fft(re, im, false); C.fft(re, im, true); re.forEach((v, i) => near(v, o[i], 1e-12)); });
test("formatage français", () => { assert.equal(C.fr(-3.14159, 2), "−3,14"); assert.equal(C.fr(-Infinity), "−∞"); });
