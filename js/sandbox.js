(() => {
'use strict';
const ICONS = {'snow': '<path d="M10 2v16M3 6l14 8M17 6L3 14"/>', 'sprout': '<path d="M10 18V9"/><path d="M10 10C10 6 7 4 3 4c0 4 3 6 7 6z"/><path d="M10 9c0-3 2-5 6-5 0 3-2 5-6 5z"/>', 'sun': '<circle cx="10" cy="10" r="3.5"/><path d="M10 2v2M10 16v2M2 10h2M16 10h2M4.3 4.3l1.4 1.4M14.3 14.3l1.4 1.4M4.3 15.7l1.4-1.4M14.3 5.7l1.4-1.4"/>', 'leaf': '<path d="M4 16C4 8 9 4 16 4c0 7-4 12-12 12z"/><path d="M4 16l7-7"/>', 'cycle': '<path d="M16 8a6 6 0 0 0-11-2"/><path d="M4 2v4h4"/><path d="M4 12a6 6 0 0 0 11 2"/><path d="M16 18v-4h-4"/>', 'sliders': '<path d="M3 5h14M3 10h14M3 15h14"/><circle cx="7" cy="5" r="1.8" fill="currentColor"/><circle cx="13" cy="10" r="1.8" fill="currentColor"/><circle cx="8" cy="15" r="1.8" fill="currentColor"/>', 'full': '<circle cx="10" cy="10" r="6" fill="currentColor"/>', 'empty': '<circle cx="10" cy="10" r="6"/>', 'dice': '<rect x="4" y="4" width="12" height="12" rx="2.5"/><circle cx="7.5" cy="7.5" r="1" fill="currentColor"/><circle cx="12.5" cy="12.5" r="1" fill="currentColor"/><circle cx="12.5" cy="7.5" r="1" fill="currentColor"/><circle cx="7.5" cy="12.5" r="1" fill="currentColor"/>', 'spiral': '<path d="M10 10a1 1 0 1 1 1 1a3 3 0 1 1 2-4a5 5 0 1 1-7 6"/><path d="M15 3.5c-1.5.5-2.5 1.5-3 3M5 16.5c1.5-.5 2.5-1.5 3-3"/>', 'storm': '<path d="M5 13A4 4 0 0 1 6 5a5 5 0 0 1 9 1a3.5 3.5 0 0 1 0 7z"/><path d="M9 14l-2 4M13 14l-2 4"/>', 'moon': '<path d="M15.5 12.5A6.5 6.5 0 0 1 7.5 4.5a6.5 6.5 0 1 0 8 8z"/>', 'island': '<path d="M3 13c1-3 4-5 7-5s6 2 7 5z"/><path d="M2 16c2-1 4 1 8 0s6-1 8 0"/>', 'house': '<path d="M3.5 9.5L10 4l6.5 5.5V16h-13z"/><path d="M8.5 16v-4h3v4"/>', 'bird': '<path d="M3 11c1-4 5-6 9-5 1-3 5-3 6 0l-2 1c0 5-4 8-8 8-3 0-5-2-5-4z"/><circle cx="14.5" cy="6" r=".9" fill="currentColor"/><path d="M8 17l-1 2M11 17l1 2"/>', 'bulb': '<path d="M7.5 14h5M8.5 17h3M10 3a5 5 0 0 0-3 9v2h6v-2a5 5 0 0 0-3-9z"/>', 'lock': '<rect x="4.5" y="9" width="11" height="8" rx="1.5"/><path d="M7 9V6.5a3 3 0 0 1 6 0V9"/>', 'check': '<path d="M4 10.5l4 4 8-9"/>', 'down': '<path d="M10 3v13M5 11l5 5 5-5"/>', 'sea': '<path d="M2 8c2-2 4-2 6 0s4 2 6 0 3-1.5 4-1M2 13c2-2 4-2 6 0s4 2 6 0 3-1.5 4-1"/>'};
const ic = (n, cls = 'ic') => ICONS[n] ? `<svg class="${cls}" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>` : '';
// ---------- constants ----------
const g = 9.81, GAMMA = 0.78, SM1 = 1.585, POR = 0.4, SEC = 3.156e7, BERM = 2, TANB = 0.03;
const W_CS = 250, KE = 150, KA = 8;
const VEG_B = 0.4, VEG_G = 0.3, VEG_D = 0.4, VEG_R = 0.5; // mature dune grass (full cover): beach erosion 40% slower, recovery 30% faster, dune cut 40% slower, dune regrowth 50% faster; all scale with cover
const TIDE_P = 12.42 / (24 * 365.25);             // semidiurnal tide period, in years
const BETA_F = 0.08, Z_TOE = 2.9, Z_CREST = 7.7;   // foreshore slope; dune toe and crest (m above mean sea level; Camp Ellis fit)
const CS_D = 9.3e-4, RD = 0.41;                    // Larson dune-impact coefficient; dune regrowth (m/yr), both from the Camp Ellis fit
const DUNE_W = 28;                                 // the dune runs from the houses (y = 42 m) to its toe (y = 70 m)
          // cross-shore: response width (m), erosion / recovery rates (1/yr)
const XL = 1500, YL = 700, DX = 10, N = XL / DX, Y0 = 180, DUNE_TOE = 70, STEM_ROOT = 52;
const HOUSES = Array.from({ length: 15 }, (_, i) => 50 + i * 100);
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
// Illustrative monthly offshore climate for an east-facing Gulf of Maine beach: [H0 m, T s, angle deg (+ = from north/left)]
const CLIMATE = [[1.3,8.5,15],[1.4,9,20],[1.2,8.5,12],[1.0,8,2],[0.8,7.5,-10],[0.6,7,-20],[0.6,7,-22],[0.6,7.5,-18],[0.8,8.5,-8],[1.0,8.5,5],[1.2,8.5,12],[1.3,8.5,15]];
const SEASONS = { winter: [11,0,1], spring: [2,3,4], summer: [5,6,7], fall: [8,9,10] };
const STORMS = {
  noreaster: { name: "Nor'easter", H0: 4.5, T: 11, th: 24, surge: 0.9, days: 3 },
  tropical:  { name: 'Tropical storm', H0: 4.0, T: 13, th: -28, surge: 0.6, days: 2 }
};
const COL = { groin: '#c46a54', jetty: '#c46a54', tgroin: '#c46a54', spur: '#c46a54', headland: '#9a7b55', breakwater: '#8a6a7e', island: '#a5814f', seawall: '#9b968c', grass: '#6f8f4e', river: '#4f7f9c', fill: '#b08a50', storm: '#d4a245', slr: '#2f6a73', drift: '#4f7f9c' };
const START_MONTH = 8; // September

// ---------- state ----------
const S = {
  t: 0, yls: new Float64Array(N), y2: new Float64Array(N), structures: [], fills: [], sandAdded: 0,
  storm: null, storms: 0, mode: 'cycle', H0: 1, T: 8.5, th: 0, slr: 2, eta: 0, speed: 1 / 30, playing: false,
  K1: 0.2, d50: 0.3, hstar: 8, normal: 90, turn: 0, expo: 1, place: 'generic', tideAmp: 1.3, timing: 'random', dune: new Float64Array(N), over: new Float64Array(N), floods: 0, twl: 0, rq: 42000, mounds: [], houses: HOUSES.map(x => ({ x, gone: false })), riverW: 60, critters: [], nests: [], fledged: 0, lastMonth: -1, vol: 200000, tool: 'inspect', nextId: 1, placed: false, lastSurge: 0,
  y0: new Float64Array(N).fill(Y0)   // starting shoreline (each Maine preset sets its own from MGS beach widths)
};
const HIST = { snaps: [], last: -1e9, at: -1, ready: false };   // rewind history (see 'rewind' below)
const y = new Float64Array(N), Hc = new Float64Array(N), Kd = new Float64Array(N), Q = new Float64Array(N + 1), Q2 = new Float64Array(N + 1), FR = new Float64Array(N + 1), YB = new Float64Array(N + 1);
let W = null; // current waves (breaking info)

const Aprof = () => 0.21 * Math.pow(S.d50, 0.48);
const Dact = () => S.hstar + BERM;
const Wstar = () => Math.pow(S.hstar / Aprof(), 1.5);
// two-line model (Bakker 1968): line 1 is the shoreline, line 2 an offshore depth contour at depth h1
const H1 = () => Math.min(2.5, 0.4 * S.hstar);
const D1f = () => BERM + H1(), D2f = () => S.hstar - H1();
const Weq0 = () => Math.pow(H1() / Aprof(), 1.5);                  // calm distance from the shoreline to line 2 (Dean profile)
// equilibrium distance between the lines: storms (big waves, surge, tide) flatten the profile and push sand offshore.
// The storm term is scaled so the shoreline retreats as much as in Miller & Dean (2004).
const weqAt = (Hl, Stot) => Weq0() + W_CS * (0.068 * Hl + Stot) / (BERM + 1.28 * Hl) * (D1f() + D2f()) / D2f();
const a1f = () => S.K1 / (16 * SM1 * (1 - POR) * Math.pow(1.416, 2.5));
const a2f = () => 0.8 * S.K1 / (8 * SM1 * (1 - POR) * TANB * Math.pow(1.416, 3.5));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const sig = z => 1 / (1 + Math.exp(-z));
const rad = d => d * Math.PI / 180;

// ---------- waves ----------
function monthPos() { return ((START_MONTH + S.t * 12) % 12 + 12) % 12; }
function seasonAvg(key) {
  const m = SEASONS[key]; let H = 0, T = 0, th = 0;
  m.forEach(i => { H += CLIMATE[i][0]; T += CLIMATE[i][1]; th += CLIMATE[i][2]; });
  return { H0: H / 3, T: T / 3, th: th / 3 };
}
function baseWaves() {
  if (S.mode === 'cycle') {
    const mp = monthPos() - 0.5, i = ((Math.floor(mp) % 12) + 12) % 12, j = (i + 1) % 12, f = mp - Math.floor(mp);
    const a = CLIMATE[i], b = CLIMATE[j];
    return { H0: a[0] + (b[0] - a[0]) * f, T: a[1] + (b[1] - a[1]) * f, th: a[2] + (b[2] - a[2]) * f };
  }
  if (SEASONS[S.mode]) return seasonAvg(S.mode);
  return { H0: S.H0, T: S.T, th: S.th };
}
// climate angles are stored for an east-facing beach; rotate them to this site's shoreline,
// apply the bay's wave turning, and scale heights by the site's exposure
const siteTh = th => clamp(th + (S.normal - 90) - S.turn, -80, 80);
function siteBase() {
  if (S.mode === 'custom') return { H0: S.H0, T: S.T, th: S.th };
  const b = baseWaves(); return { H0: b.H0 * S.expo, T: b.T, th: siteTh(b.th) };
}
function currentWaves() {
  const b = siteBase(); let H0 = b.H0, T = b.T, th = b.th, surge = 0, sf = 0;
  if (S.storm) {
    const tau = (S.t - S.storm.t0) / S.storm.dur;
    if (tau >= 1) { S.storm = null; onStormEnd(); }
    else {
      const d = S.storm.def; sf = Math.pow(Math.sin(Math.PI * clamp(tau, 0, 1)), 2);
      const sc2 = 1, dH = d.H0 * S.expo * sc2, dth = siteTh(d.th);
      H0 = b.H0 + (dH - b.H0) * sf; T = b.T + (d.T - b.T) * sf; th = b.th + (dth - b.th) * Math.min(1, sf * 2); surge = d.surge * Math.pow(Math.sin(Math.PI * clamp(tau, 0, 1)), 24) * sc2; // the surge peaks sharply (about half a day), so the tide at the peak matters
    }
  }
  const w = breaking(H0, T, th); w.surge = surge; w.sf = sf; w.H0 = H0; w.thDeg = th;
  // the tide is resolved during storms (the sim slows to a day per second); between storms it averages out
  w.tide = S.storm ? S.tideAmp * Math.cos(2 * Math.PI * (S.t - S.storm.tHW) / TIDE_P) : S.tideAmp * 0.6;
  w.R2 = runup(H0, T);
  return w;
}
// 2% exceedance wave run-up on the beach (Stockdon et al. 2006)
function runup(H0, T) {
  const L0 = g * T * T / (2 * Math.PI), hl = Math.sqrt(Math.max(H0, 0.01) * L0);
  return 1.1 * (0.35 * BETA_F * hl + 0.5 * Math.sqrt(H0 * L0 * (0.563 * BETA_F * BETA_F + 0.004)));
}
function breaking(H0, T, thDeg) {
  const th0 = rad(thDeg), om = 2 * Math.PI / T, C0 = g / om, g5 = Math.pow(g, 0.2);
  let Hb = 0.39 * g5 * Math.pow(T * H0 * H0, 0.4), thb = th0;
  for (let k = 0; k < 4; k++) {
    const Cb = Math.sqrt(g * Hb / GAMMA);
    thb = Math.asin(clamp(Math.sin(th0) * Cb / C0, -0.99, 0.99));
    const Kr = Math.sqrt(Math.cos(th0) / Math.cos(thb));
    Hb = 0.39 * g5 * Math.pow(T * (H0 * Kr) * (H0 * Kr), 0.4);
  }
  return { Hb, thb, th0, hb: Hb / GAMMA, T, om, L0: g * T * T / (2 * Math.PI) };
}

// ---------- structures ----------
const isStem = s => s.type === 'groin' || s.type === 'jetty' || s.type === 'tgroin' || s.type === 'spur' || s.type === 'headland';
// the shore-parallel head of a T-groin (both sides) or a spur (one side only): [left end, right end], or null
const headSpan = s => s.type === 'tgroin' ? [s.x - s.head, s.x + s.head] : s.type === 'spur' ? (s.side < 0 ? [s.x - s.head, s.x] : [s.x, s.x + s.head]) : null;
function heads() {
  const out = [];
  for (const s of S.structures) {
    if (s.type === 'breakwater') out.push({ xa: s.x1, xb: s.x2, y: s.y });
    if (s.type === 'island') out.push({ xa: s.x - islHX(s) * 0.85, xb: s.x + islHX(s) * 0.85, y: s.y });
    const hsp = headSpan(s); if (hsp) out.push({ xa: hsp[0], xb: hsp[1], y: s.tip });
  }
  return out;
}
// wave height reduction factor (diffraction / sheltering) at world point (X, Y)
function shelterAt(X, Y, w, hs) {
  let K = 1;
  const thS = (w.th0 + w.thb) / 2, tn = Math.tan(thS), L = w.L0;
  for (const h of hs) {
    if (h.y <= Y + 1) continue;
    const r = h.y - Y, xi = X - r * tn, wd = 0.3 * Math.sqrt(L * r) + 10;
    const Sh = sig((xi - h.xa) / wd) * sig((h.xb - xi) / wd);
    K *= 1 - 0.85 * Sh;
  }
  if (Math.abs(tn) > 0.02) {
    const at = Math.abs(tn);
    for (const s of S.structures) {
      if (!isStem(s) || Y >= s.tip) continue;
      const dxl = tn > 0 ? X - s.x : s.x - X;
      if (dxl <= 0) continue;
      const yint = Y + dxl / at, r = Math.hypot(dxl, s.tip - Y), wd = 0.3 * Math.sqrt(L * r) + 12;
      K *= 1 - (s.type === 'headland' ? 0.8 : 0.5) * sig((s.tip - yint) / wd) * sig(dxl / 15 - 1);
    }
    // long jetties and headlands reflect waves back onto the beach on their updrift side (e.g. Camp Ellis, MGS)
    for (const s of S.structures) {
      if (!(s.type === 'jetty' || s.type === 'headland') || Y >= s.tip) continue;
      const dxu = tn > 0 ? s.x - X : X - s.x;
      if (dxu > 0 && dxu < 220) K *= 1 + 0.25 * Math.exp(-dxu / 70);
    }
  }
  return K;
}

// ---------- physics ----------
function totals() { for (let i = 0; i < N; i++) y[i] = S.yls[i]; }
function stableDt(w) {
  const E = w.Hb * w.Hb * Math.sqrt(g * w.Hb / GAMMA);
  const eps = 2 * E * a1f() * SEC / Math.min(D1f(), D2f());
  return 0.4 * DX * DX / Math.max(eps, 1);
}
// water depth at a point, from the two-line profile (without any offshore sand mounds)
function depthAt(X, Y) {
  const i = cellOf(X), d = Y - S.yls[i]; if (d <= 0) return 0;
  const wid = Math.max(3, S.y2[i] - S.yls[i]);
  return d < wid ? H1() * Math.pow(d / wid, 2 / 3) : Aprof() * Math.pow(d - wid + Weq0(), 2 / 3);
}
// islands are ellipses with half-length rx along their long axis, half-width ry, turned by rot (radians, from the
// shoreline direction toward the sea); islHX / islHY are their half extents along and across the beach
const islHX = s => Math.hypot(s.rx * Math.cos(s.rot || 0), s.ry * Math.sin(s.rot || 0));
const islHY = s => Math.hypot(s.rx * Math.sin(s.rot || 0), s.ry * Math.cos(s.rot || 0));
const inIsland = (s, X, Y, k = 1) => { const c = Math.cos(s.rot || 0), n = Math.sin(s.rot || 0), dx = X - s.x, dy = Y - s.y, u = (dx * c + dy * n) / s.rx, v = (-dx * n + dy * c) / s.ry; return u * u + v * v <= k; };
// the landward edge of the island at X (where it faces the beach), or Infinity if X misses it
const islandFront = (s, X) => {
  const c = Math.cos(s.rot || 0), n = Math.sin(s.rot || 0), a2 = s.rx * s.rx, b2 = s.ry * s.ry, dx = X - s.x;
  const A = n * n / a2 + c * c / b2, B = 2 * dx * c * n * (1 / a2 - 1 / b2), C = dx * dx * (c * c / a2 + n * n / b2) - 1, D = B * B - 4 * A * C;
  return D < 0 ? Infinity : s.y + (-B - Math.sqrt(D)) / (2 * A);
};
// nearshore (offshore) nourishment: a mound of sand in the water. Waves push it toward shore, fastest in shallow water;
// when it reaches line 2 it merges into the nearshore profile, and calm waves then carry it up onto the beach.
// Below the closure depth waves can't move it, so it just sits there.
const MSX = 130, MSY = 55;
const moundThick = (m, h) => Math.min(m.V / (2 * Math.PI * MSX * MSY), 0.75 * h);
// a breakwater, an island or a T-groin's head stops the shoreline: every cell of its stretch is held behind it, and the
// sand that would pass it is moved to the cells just beyond each end, so it builds out around the structure instead of
// through it (sand volume is conserved)
function capSpan(i1, i2, fOf) {
  i1 = Math.max(0, i1); i2 = Math.min(N - 1, i2); if (i2 < i1) return;
  let ex = 0;
  for (let i = i1; i <= i2; i++) { const e = S.yls[i] - fOf(i); if (e > 0) { ex += e; S.yls[i] -= e; } }
  if (ex <= 0) return;
  const L = i1 - 1, Rr = i2 + 1;
  if (L >= 0 && Rr < N) { S.yls[L] += ex / 2; S.yls[Rr] += ex / 2; } else if (L >= 0) S.yls[L] += ex; else if (Rr < N) S.yls[Rr] += ex;
}
function capAt(i, f) {
  const e = S.yls[i] - f; if (e <= 0) return;
  S.yls[i] = f;
  if (i > 0) S.yls[i - 1] += e / 2; else S.yls[i] += e / 2;
  if (i < N - 1) S.yls[i + 1] += e / 2; else S.yls[i] += e / 2;
}
const SLOPE_MAX = 0.7; // tan 35°
function limitSlope(a, skip) {
  const m = SLOPE_MAX * DX;
  for (let pass = 0; pass < 2; pass++) for (let j = 1; j < N; j++) {
    if (skip[j]) continue;
    const d = a[j] - a[j - 1];
    if (d > m) { const e = (d - m) / 2; a[j] -= e; a[j - 1] += e; }
    else if (d < -m) { const e = (-d - m) / 2; a[j] += e; a[j - 1] -= e; }
  }
}
function stepMounds(dt, w) {
  if (!S.mounds.length) return;
  const D2 = D2f(), sig = 100, add = (X, V) => { for (let k = 0; k < N; k++) { const d = (k + 0.5) * DX - X; S.y2[k] += V / (D2 * sig * Math.sqrt(2 * Math.PI)) * Math.exp(-d * d / (2 * sig * sig)); } };
  for (const m of S.mounds) {
    const i = cellOf(m.x), h = depthAt(m.x, m.y); m.h = h;
    if (h >= S.hstar) { m.stuck = true; continue; }
    m.stuck = false;
    const act = clamp(1 - h / S.hstar, 0, 1), Hb = w ? w.Hb : 1, storm = w && w.sf > 0.4;
    const u = (storm ? -60 : 150) * act * Hb;                // m/yr toward shore (storms push it back out a little)
    let ny = m.y - u * dt; const floor = S.y2[i] + 10;
    if (ny < floor) ny = Math.min(m.y, floor);                // it has arrived: the bar it builds never pushes it back out to sea
    m.y = Math.min(ny, YL - 20);
    const q = faceQ(m.x); m.x = clamp(m.x + Math.sign(q) * Math.min(60, 25 * Math.sqrt(Math.abs(q) / 1e5)) * act * dt, 20, XL - 20);
    if (m.y <= S.y2[i] + 30) { const dV = m.V * (1 - Math.exp(-3 * dt)); add(m.x, dV); m.V -= dV; }
  }
  for (const m of S.mounds) if (m.V < 3000) add(m.x, m.V);
  S.mounds = S.mounds.filter(m => m.V >= 3000);
}
function nourishOffshore(X, Y) {
  const V = S.vol, i = cellOf(X), d = Y - S.yls[i], wd = S.y2[i] - S.yls[i];
  S.fills.push({ x: X, V, t: S.t, off: true }); S.sandAdded += V;
  fx.push({ x: X, t0: performance.now() / 1000, label: '+' + fmtVol(V) + ' m³', y: Y });
  if (d < wd * 0.8) {                                         // inside line 2: it becomes part of the nearshore profile straight away
    const D2 = D2f(), sig = 120; for (let k = 0; k < N; k++) { const dd = (k + 0.5) * DX - X; S.y2[k] += V / (D2 * sig * Math.sqrt(2 * Math.PI)) * Math.exp(-dd * dd / (2 * sig * sig)); }
    toast(`${fmtVol(V)} m³ of sand dropped in the surf zone. It joins the nearshore bar and calm waves carry it up the beach.`);
  } else {
    const h = depthAt(X, Y);
    S.mounds.push({ x: X, y: Y, V, V0: V, h });
    toast(h >= S.hstar ? `${fmtVol(V)} m³ dumped ${h.toFixed(1)} m deep. That is below the closure depth, so waves can't move it: it will just sit there.` : `${fmtVol(V)} m³ dumped offshore, ${h.toFixed(1)} m deep. Watch the waves push it toward the beach.`);
  }
  placed(); totals(); refreshTerms(true);
}
// slow-changing inputs (wave sheltering, soft protection, seawalls) are refreshed every few dozen time steps
function prep(w) {
  const hs = heads(); totals();
  for (let i = 0; i < N; i++) Kd[i] = shelterAt((i + 0.5) * DX, y[i], w, hs);
  const skip = new Uint8Array(N + 1);
  for (const s of S.structures) {
    if (isStem(s)) { skip[s.face] = 1; if (s.type === 'headland') for (let j = cellOf(s.x - 50); j <= cellOf(s.x + 50) + 1; j++) skip[clamp(j, 0, N)] = 1; }
    if (s.type === 'river') { const c = riverCells(s); for (let j = c.i1; j <= c.i2 + 1; j++) skip[j] = 1; }
  }
  const lee = new Float64Array(N).fill(1e9);
  for (const s of S.structures) {
    if (s.type === 'breakwater') for (let i = cellOf(s.x1); i <= cellOf(s.x2); i++) lee[i] = Math.min(lee[i], s.y);
    if (s.type === 'island') for (let i = cellOf(s.x - islHX(s)); i <= cellOf(s.x + islHX(s)); i++) lee[i] = Math.min(lee[i], islandFront(s, (i + 0.5) * DX));
    const hsp = headSpan(s); if (hsp) for (let i = cellOf(hsp[0]); i <= cellOf(hsp[1]); i++) lee[i] = Math.min(lee[i], s.tip);
  }
  return { soft: softMask(), wall: wallMask(), veg: vegReach(), skip, lee };
}
function step(dt, w, pre) {
  const A = Aprof(), a1 = a1f(), a2 = a2f(), D1 = D1f(), D2 = D2f(), y2 = S.y2;
  totals();
  for (let i = 0; i < N; i++) { // light alongshore smoothing: diffraction never makes sharper steps than this
    const a = Kd[Math.max(0, i - 1)], b = Kd[Math.min(N - 1, i + 1)];
    Hc[i] = w.Hb * (0.25 * a + 0.5 * Kd[i] + 0.25 * b);
  }
  // longshore transport, shared between the two lines by how much of the surf zone lies inside line 2.
  // The breaking angle comes from the wave field, so it includes refraction and diffraction.
  const field = WF.ok;
  for (let j = 1; j < N; j++) {
    const Hf = 0.5 * (Hc[j - 1] + Hc[j]), Cg = Math.sqrt(g * Hf / GAMMA), E = Hf * Hf * Cg * SEC;
    const th = field ? 0.5 * (WF.th[j - 1] + WF.th[j]) : w.thb, dH = (Hc[j] - Hc[j - 1]) / DX;
    const yB = Math.pow(Math.max(0.05, Hf / GAMMA) / A, 1.5), wd = 0.5 * (y2[j - 1] - y[j - 1] + y2[j] - y[j]);
    const f = clamp(wd / yB, 0, 1);
    // the relative angle is capped at 45°: beyond it one-line theory turns anti-diffusive and cuts spikes and canyons into the shore
    const q = phi => { const a = clamp(th - phi, -Math.PI / 4, Math.PI / 4); return E * (a1 * Math.sin(2 * a) - clamp(a2 * Math.cos(a) * dH, -a1, a1)); };
    Q[j] = f * q(Math.atan((y[j] - y[j - 1]) / DX));
    Q2[j] = (1 - f) * q(Math.atan((y2[j] - y2[j - 1]) / DX));
    FR[j] = f; YB[j] = yB;
  }
  Q[0] = Q[1]; Q[N] = Q[N - 1]; Q2[0] = Q2[1]; Q2[N] = Q2[N - 1];
  // groins: each line loses the part of its share of the surf zone that the groin reaches
  for (const s of S.structures) {
    if (!isStem(s)) continue;
    // measured on the updrift side: once the sand piled against it reaches the tip, sand flows round it (GENESIS bypassing)
    const gi = s.face, up = Q[gi] >= 0 ? gi - 1 : gi, y1f = y[up], wf = Math.max(0, y2[up] - y1f), yB = YB[gi];
    const a = Math.min(wf, yB), b = s.tip - y1f;
    let b1 = a > 0.5 ? 1 - clamp(b, 0, a) / a : (b > 0 ? 0 : 1);
    let b2 = yB - a > 0.5 ? 1 - clamp(b - a, 0, yB - a) / (yB - a) : 1;
    // a headland reaches far past the surf zone, so it holds back all the sand until the fillet against it gets within
    // about 20 m of its tip; past that, sand spills round the point like any groin
    if (s.type === 'headland') { const f = 1 - clamp(b, 0, 20) / 20; b1 = f; b2 = f; }
    Q[gi] *= b1; Q2[gi] *= b2; s.byp = FR[gi] * b1 + (1 - FR[gi]) * b2;
  }
  for (const s of S.structures) {
    if (s.type !== 'seawall') continue;
    for (let i = s.i1; i <= s.i2; i++) {
      const avail = Math.max(0, y[i] - s.y) * D1 * DX / dt;
      const out = Math.max(0, Q[i + 1]) + Math.max(0, -Q[i]), inn = Math.max(0, Q[i]) + Math.max(0, -Q[i + 1]);
      if (out > 0 && out - inn > avail) {
        const f = Math.max(0, (avail + inn) / out);
        if (Q[i + 1] > 0) Q[i + 1] *= f;
        if (Q[i] < 0) Q[i] *= f;
      }
    }
  }
  const c1 = dt / (D1 * DX), c2 = dt / (D2 * DX);
  for (let i = 0; i < N; i++) { S.yls[i] -= c1 * (Q[i + 1] - Q[i]); y2[i] -= c2 * (Q2[i + 1] - Q2[i]); }
  // rivers: sand is delivered to the beach on both sides of the mouth; a river mouth held
  // between jetties sends its sand out past the jetties instead (it never reaches the beach)
  for (const s of S.structures) if (s.type === 'river') {
    const ch = riverCells(s);
    if (ch.jettied) continue;
    const band = 6, per = s.q * c1 / (2 * band);
    for (let k = 1; k <= band; k++) { if (ch.i1 - k >= 0) S.yls[ch.i1 - k] += per; if (ch.i2 + k < N) S.yls[ch.i2 + k] += per; }
  }
  const rate = S.slr;
  if (rate > 0) {                                                // Bruun: the whole profile, both lines, moves up and back
    const R = rate * 1e-3 * Wstar() / Dact() * dt;
    for (let i = 0; i < N; i++) { S.yls[i] -= R; y2[i] -= R; }
    S.eta += rate * 1e-3 * dt;
  }
  // cross-shore exchange between the lines: the distance between them relaxes toward its equilibrium,
  // fast when storms pull sand offshore, slowly when calm waves bring it back (sand volume is conserved)
  const soft = pre.soft, Stot = w.surge + (S.storm ? w.tide : 0), fr1 = D2 / (D1 + D2), fr2 = D1 / (D1 + D2);
  for (let i = 0; i < N; i++) {
    const we = weqAt(Hc[i], Stot), wc = y2[i] - S.yls[i];
    const k = wc < we ? KE * soft.cse[i] : KA * soft.csr[i];
    const dw = (we - wc) * (1 - Math.exp(-k * dt));
    S.yls[i] -= dw * fr1; y2[i] += dw * fr2;
  }
  // dunes: when run-up pushes the total water level above the dune toe, waves cut the dune back (Larson et al. 2004)
  const seaLvl = S.eta + w.tide + w.surge, fall = Math.exp(-dt / 0.3), wall = pre.wall, perM = (Z_CREST - Z_TOE) / D1;
  const veg = pre.veg;
  S.twl = seaLvl + w.R2;
  for (let i = 0; i < N; i++) {
    S.over[i] *= fall;
    if (wall[i]) continue;
    const yy = S.yls[i];
    if (DUNE_TOE - yy > S.dune[i]) S.dune[i] = Math.min(DUNE_W, DUNE_TOE - yy); // the sea itself has eaten into the dune
    const width = yy - (DUNE_TOE - S.dune[i]);
    const ex = seaLvl + w.R2 * Math.sqrt(Math.max(0.05, Hc[i] / Math.max(w.Hb, 1e-3))) - toeZ(width);
    if (ex > 0) {
      const inc = Math.min(DUNE_W - S.dune[i], 4 * CS_D * ex * ex / (w.T * (Z_CREST - Z_TOE)) * SEC * dt * soft.de[i]);
      S.dune[i] += inc; S.yls[i] += inc * perM;                 // the eroded dune sand feeds the beach
      if (S.dune[i] >= DUNE_W - 0.5 && ex > 0.8) S.over[i] = 1;   // dune gone: waves wash over onto the road
    } else if (width > 20 && S.dune[i] > 0) {
      const dec = Math.min(S.dune[i], RD * soft.dr[i] * dt);
      S.dune[i] -= dec; S.yls[i] -= dec * perM;                 // wind blows beach sand back into the dune
    } else if (veg[i] > 0 && width > 35 && S.dune[i] > -veg[i]) {
      const dec = Math.min(S.dune[i] + veg[i], GRASS_RATE * dt);     // grass on the upper beach traps blowing sand and builds a new foredune under it
      S.dune[i] -= dec; S.yls[i] -= dec * perM;
    }
  }

  // the river keeps its mouth open: the shoreline across the channel can't build out past the banks
  for (const s of S.structures) if (s.type === 'river') {
    const ch = riverCells(s), cap = S.y0[cellOf(s.x)] + 20; // the mouth can build out a little, but the river flushes anything more
    for (let i = ch.i1; i <= ch.i2; i++) if (S.yls[i] > cap) S.yls[i] = cap;
  }
  // plan-shape limiter: where a line turns steeper than about 35° (e.g. the sides of a tombolo), sand slumps sideways,
  // conserving volume; not across groins, jetties or river mouths, where real steps belong
  // constraints first; then the smoothing, which must not slide sand back across the ends of a stretch held behind a structure
  applyCaps(D1, D2, y2);
  limitSlope(S.yls, capSkip(pre.skip)); limitSlope(y2, pre.skip);
  for (let i = 0; i < N; i++) { if (S.yls[i] < 8) S.yls[i] = 8; if (y2[i] < S.yls[i] + 3) y2[i] = S.yls[i] + 3; }
  S.t += dt;
}
function applyCaps(D1, D2, y2) {
  for (const s of S.structures) {
    if (s.type === 'seawall') for (let i = s.i1; i <= s.i2; i++) if (S.yls[i] < s.y) { y2[i] -= (s.y - S.yls[i]) * D1 / D2; S.yls[i] = s.y; }
    if (s.type === 'island') { const hx = islHX(s); capSpan(cellOf(s.x - hx), cellOf(s.x + hx), i => { const f = islandFront(s, (i + 0.5) * DX); return isFinite(f) ? f - 3 : 1e9; }); }
    if (s.type === 'breakwater') capSpan(Math.floor(s.x1 / DX), Math.floor(s.x2 / DX), () => s.y - 4);
    const hsp = headSpan(s);                                        // a T-groin's or spur's head is a short breakwater too
    if (hsp) capSpan(Math.floor(hsp[0] / DX), Math.floor(hsp[1] / DX), () => s.tip - 4);
  }
}
// the faces at both ends of every capped stretch (breakwaters, islands, T-groin and spur heads), added to the usual skips
function capSkip(base) {
  const k = base.slice(), mark = (i1, i2) => { i1 = Math.max(0, i1); i2 = Math.min(N - 1, i2); if (i2 < i1) return; if (i1 >= 1) k[i1] = 1; if (i2 + 1 < k.length) k[i2 + 1] = 1; };
  for (const s of S.structures) {
    if (s.type === 'island') { const hx = islHX(s); mark(cellOf(s.x - hx), cellOf(s.x + hx)); }
    if (s.type === 'breakwater') mark(Math.floor(s.x1 / DX), Math.floor(s.x2 / DX));
    const hsp = headSpan(s); if (hsp) mark(Math.floor(hsp[0] / DX), Math.floor(hsp[1] / DX));
  }
  return k;
}
function advance(dtReal) {
  const simSpeed = S.storm ? 0.5 / 365 : S.speed; // storms run at 12 hours per second, so you can watch the tide
  let remaining = simSpeed * dtReal, n = 0, pre = null;
  while (remaining > 1e-12 && n < 1500) {
    W = currentWaves();
    if (n % 40 === 0) pre = prep(W);
    const dt = Math.min(stableDt(W), remaining);
    step(dt, W, pre); remaining -= dt; n++;
  }
  growGrass(simSpeed * dtReal); stepMounds(simSpeed * dtReal, W);
  totals();
}

// ---------- canvas ----------
const stage = document.getElementById('stage'), cv = document.getElementById('beach'), ctx = cv.getContext('2d');
const ch = document.getElementById('chart'), cctx = ch.getContext('2d');
let CW = 900, CH = 420, sc = 0.6, sy = 0.6, dpr = 1;
function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  CW = stage.clientWidth; sc = CW / XL;
  if (stage.classList.contains('fs')) { CH = Math.round(Math.min(YL * sc, window.innerHeight)); sy = CH / YL; cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr); cv.style.height = CH + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); return; }
  // fit the beach so the controls, the beach and the chart all show on one screen: on a short screen the
  // view is squeezed top-to-bottom (at most to 45%) instead of pushing the chart off the bottom
  const natural = YL * sc; let avail = natural;
  if (window.innerWidth > 900) {
    const cb = document.querySelector('.chartbox'), hd = document.querySelector('header.top'), bar = document.querySelector('.ctlbar');
    const below = (cb ? cb.offsetHeight : 130) + 16, rowH = bar ? bar.offsetHeight + 24 : 0, headH = hd ? hd.offsetHeight + 28 : 0;
    avail = window.innerHeight - below - rowH - headH;                        // everything, header included
    if (avail < natural * 0.62) avail = window.innerHeight - below - rowH - 12; // otherwise let the title scroll away
  }
  CH = Math.round(clamp(avail, natural * 0.45, natural)); sy = CH / YL;
  cv.width = Math.round(CW * dpr); cv.height = Math.round(CH * dpr); cv.style.height = CH + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const cw = ch.clientWidth; ch.width = Math.round(cw * dpr); ch.height = Math.round(96 * dpr);
  cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
const px = X => X * sc, py = Y => CH - Y * sy;
function shoreAt(X) {
  const f = X / DX - 0.5, i = clamp(Math.floor(f), 0, N - 1), j = Math.min(N - 1, i + 1), t = clamp(f - i, 0, 1);
  return y[i] + (y[j] - y[i]) * t;
}
function surfWidthAt(X) {
  const i = clamp(Math.floor(X / DX), 0, N - 1), A = Aprof();
  return Math.pow(Math.max(0.05, (Hc[i] || (W ? W.Hb : 1)) / GAMMA) / A, 1.5);
}
function seeded(n) { let s = n * 9301 + 49297; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

// ---------- wave field: refraction and diffraction ----------
// The wave phase psi solves the eikonal equation |grad psi| = k(x, y), where k comes from the linear dispersion
// relation over the two-line bathymetry. Waves enter from the offshore edge (and the upwave side) with the
// straight-contour (Snell) solution; land and structures are solid, so wave fronts bend around groin tips,
// breakwater ends and headlands (diffraction) and turn to face the depth contours (refraction).
// Crests are the contours psi = 2*pi*n + omega*t. The local angle at the breaker line drives the sand transport.
const WFDX = 5, WNX = XL / WFDX + 1, WNY = YL / WFDX + 1, WNN = WNX * WNY;
// three buffer sets: the field being computed (spread over a few frames so the animation never stalls),
// the newest finished field, and the one before it; the drawing glides from the older to the newer one
const wfBuf = () => ({ P: new Float64Array(WNN), K: new Float32Array(WNN), blk: new Uint8Array(WNN), fix: new Uint8Array(WNN), kd: new Float32Array(WNN),
  near: new Float32Array(WNN), draw: new Uint8Array(WNN), ybs: new Float64Array(WNX).fill(60) });
const WF = { cur: wfBuf(), prev: null, spare: wfBuf(), th: new Float64Array(N), ok: false, job: null, tStart: -1e9, tDone: 0, blend: 300,
  get P() { return this.cur.P; }, get draw() { return this.cur.draw; }, get kd() { return this.cur.kd; } };
const wfMix = () => WF.prev ? clamp((performance.now() - WF.tDone) / WF.blend, 0, 1) : 1;
const surfW = X => { const i = clamp(Math.round(X / WFDX), 0, WNX - 1), a = wfMix(); return WF.prev ? WF.prev.ybs[i] + a * (WF.cur.ybs[i] - WF.prev.ybs[i]) : WF.cur.ybs[i]; }; // surf-zone width, smoothed alongshore (for drawing)
function waveNumber(k0, h) { const x0 = k0 * h; return x0 * Math.pow(1 / Math.tanh(Math.pow(x0, 0.75)), 2 / 3) / h; } // Fenton & McKee (1990)
function smoothNodes(src, sig) {               // the line, smoothed alongshore, at each wave-grid column
  const out = new Float64Array(WNX), r = Math.ceil(3 * sig / DX);
  for (let i = 0; i < WNX; i++) {
    const X = i * WFDX, c = clamp(Math.floor(X / DX), 0, N - 1); let sw = 0, sv = 0;
    for (let k = Math.max(0, c - r); k <= Math.min(N - 1, c + r); k++) { const d = (k + 0.5) * DX - X, wgt = Math.exp(-d * d / (2 * sig * sig)); sw += wgt; sv += wgt * src[k]; }
    out[i] = sv / sw;
  }
  return out;
}
function stemHalfAt(s, Y) { if (s.type === 'headland') { const f = clamp(Y / s.tip, 0, 1); return 46 * (1 - 0.6 * f * f); } return s.type === 'jetty' ? 9 : 5; }
function computeWaveField(w) { WF.job = null; const job = fieldJob(w); while (!job.next().done); }
function* fieldJob(w) {
  const B = WF.spare, { P, K, blk, fix, kd, near, draw } = B, A = Aprof(), k0 = w.om * w.om / g, kx = k0 * Math.sin(w.th0), h1 = H1(), w0 = Weq0();
  const s1 = smoothNodes(y, 20), s2 = smoothNodes(S.y2, 20), hs = heads(), ybRaw = new Float64Array(WNX);
  for (let i = 0; i < WNX; i++) {
    const X = i * WFDX, c = cellOf(X), yb = Math.pow(Math.max(0.05, w.Hb * (Kd[c] || 1) / GAMMA) / A, 1.5), wid = Math.max(3, s2[i] - s1[i]);
    ybRaw[i] = yb;
    for (let j = 0; j < WNY; j++) {
      const id = j * WNX + i, d = j * WFDX - s1[i];
      P[id] = Infinity; fix[id] = 0; draw[id] = 0;
      if (d <= 1) { blk[id] = 1; continue; }
      blk[id] = 0;
      let h = Math.max(0.2, d < wid ? h1 * Math.pow(d / wid, 2 / 3) : A * Math.pow(d - wid + w0, 2 / 3));
      for (const m of S.mounds) { const dx = X - m.x, dy = j * WFDX - m.y; if (Math.abs(dx) < 3 * MSX && Math.abs(dy) < 3 * MSY) h -= moundThick(m, h) * Math.exp(-dx * dx / (2 * MSX * MSX) - dy * dy / (2 * MSY * MSY)); }
      h = Math.max(0.3, h);
      K[id] = waveNumber(k0, h);
      if (d > yb) { draw[id] = 1; near[id] = clamp(1 - (d - yb) / 260, 0, 1); }
    }
  }
  yield;
  const solid = (xa, xb, ya, yb2) => {
    for (let i = Math.max(0, Math.floor(xa / WFDX)); i <= Math.min(WNX - 1, Math.ceil(xb / WFDX)); i++)
      for (let j = Math.max(0, Math.floor(ya / WFDX)); j <= Math.min(WNY - 1, Math.ceil(yb2 / WFDX)); j++) blk[j * WNX + i] = 1;
  };
  for (const st of S.structures) {
    if (st.type === 'breakwater') solid(st.x1, st.x2, st.y - 6, st.y + 6);
    else if (st.type === 'island') {
      const hx = islHX(st), hy = islHY(st);
      for (let i = Math.max(0, Math.floor((st.x - hx) / WFDX)); i <= Math.min(WNX - 1, Math.ceil((st.x + hx) / WFDX)); i++)
        for (let j = Math.max(0, Math.floor((st.y - hy) / WFDX)); j <= Math.min(WNY - 1, Math.ceil((st.y + hy) / WFDX)); j++)
          if (inIsland(st, i * WFDX, j * WFDX)) blk[j * WNX + i] = 1;
    }
    else if (isStem(st)) {
      for (let Y = 0; Y <= st.tip; Y += WFDX) { const hw = stemHalfAt(st, Y); solid(st.x - hw, st.x + hw, Y, Y + WFDX); }
      const hsp = headSpan(st); if (hsp) solid(hsp[0], hsp[1], st.tip - 5, st.tip + 5);
    }
  }
  for (let i = 0; i < WNX; i++) { let sm = 0, n = 0; for (let k = Math.max(0, i - 8); k <= Math.min(WNX - 1, i + 8); k++) { sm += ybRaw[k]; n++; } B.ybs[i] = sm / n; }
  // sources: the offshore edge, and the upwave side, from the straight-contour solution
  const top = (WNY - 1) * WNX;
  for (let i = 0; i < WNX; i++) if (!blk[top + i]) { P[top + i] = kx * i * WFDX; fix[top + i] = 1; }
  const side = i => {
    let acc = 0;
    for (let j = WNY - 1; j >= 0; j--) {
      const id = j * WNX + i; if (blk[id]) break;
      if (j < WNY - 1) { const a = K[id], b = K[id + WNX]; acc += 0.5 * (Math.sqrt(Math.max(0, a * a - kx * kx)) + Math.sqrt(Math.max(0, b * b - kx * kx))) * WFDX; }
      P[id] = kx * i * WFDX + acc; fix[id] = 1;
    }
  };
  if (kx >= -1e-4) side(0);
  if (kx <= 1e-4) side(WNX - 1);
  // fast sweeping (Zhao 2005): Godunov upwind update, four sweep directions, twice
  for (let it = 0; it < 2; it++) for (let sw = 0; sw < 4; sw++) {
    const ia = sw & 1 ? WNX - 1 : 0, ib = sw & 1 ? -1 : WNX, di = sw & 1 ? -1 : 1;
    const ja = sw & 2 ? 0 : WNY - 1, jb = sw & 2 ? WNY : -1, dj = sw & 2 ? 1 : -1;
    for (let j = ja; j !== jb; j += dj) for (let i = ia; i !== ib; i += di) {
      const id = j * WNX + i; if (blk[id] || fix[id]) continue;
      const a = Math.min(i > 0 ? P[id - 1] : Infinity, i < WNX - 1 ? P[id + 1] : Infinity);
      const b = Math.min(j > 0 ? P[id - WNX] : Infinity, j < WNY - 1 ? P[id + WNX] : Infinity);
      if (a === Infinity && b === Infinity) continue;
      const f = K[id] * WFDX, dd = a - b;
      const u = Math.abs(dd) >= f ? Math.min(a, b) + f : 0.5 * (a + b + Math.sqrt(2 * f * f - dd * dd));
      if (u < P[id]) P[id] = u;
    }
    if (sw & 1) yield;
  }
  // wave height factor from sheltering (for drawing)
  for (let j = 0; j < WNY; j++) { for (let i = 0; i < WNX; i++) { const id = j * WNX + i; if (draw[id]) kd[id] = shelterAt(i * WFDX, j * WFDX, w, hs); } if (j % 40 === 39) yield; }
  // local wave angle at the breaker line, for the sand transport
  const th = WF.th, tmp = new Float64Array(N);   // (reads this job's buffer B)
  for (let c = 0; c < N; c++) {
    const X = (c + 0.5) * DX, yb = Math.pow(Math.max(0.05, w.Hb * (Kd[c] || 1) / GAMMA) / A, 1.5), Yb = y[c] + clamp(yb, 6, 200);
    const i = clamp(Math.round(X / WFDX), 1, WNX - 2), j = clamp(Math.round(Yb / WFDX), 1, WNY - 2), id = j * WNX + i;
    let t = w.thb;
    if (!blk[id] && isFinite(P[id])) {
      const L = P[id - 1], R = P[id + 1], D = P[id - WNX], U = P[id + WNX];
      const gx = isFinite(L) && isFinite(R) ? (R - L) / (2 * WFDX) : isFinite(R) ? (R - P[id]) / WFDX : isFinite(L) ? (P[id] - L) / WFDX : NaN;
      const gy = isFinite(D) && isFinite(U) ? (U - D) / (2 * WFDX) : isFinite(U) ? (U - P[id]) / WFDX : isFinite(D) ? (P[id] - D) / WFDX : NaN;
      if (isFinite(gx) && isFinite(gy) && gy < 0) t = Math.atan2(gx, -gy);
    }
    tmp[c] = clamp(t, w.thb - 0.8, w.thb + 0.8);
  }
  tmp[0] = tmp[1]; tmp[N - 1] = tmp[N - 2];               // the edge columns are the wave sources
  for (let c = 0; c < N; c++) th[c] = 0.25 * tmp[Math.max(0, c - 1)] + 0.5 * tmp[c] + 0.25 * tmp[Math.min(N - 1, c + 1)];
  // rotate the buffers: the new field becomes current, the old current is kept for the glide
  const now = performance.now(), oldCur = WF.cur, oldPrev = WF.prev;
  WF.cur = B;
  if (WF.ok) { WF.prev = oldCur; WF.spare = oldPrev || wfBuf(); } else { WF.prev = null; WF.spare = oldCur; }
  WF.blend = clamp(now - WF.tDone, 150, 600); WF.tDone = now; WF.ok = true;
}
const WPATHS = 8;
function drawCrests(w, time) {
  const { P, draw, kd, near } = WF.cur, Pp = WF.prev ? WF.prev.P : P, mix = wfMix(), TAU = 2 * Math.PI, ph = wavePhase;
  const paths = Array.from({ length: WPATHS }, () => new Path2D());
  const cx = (i, t) => px((i + t) * WFDX), cy = (j, t) => py((j + t) * WFDX);
  for (let j = 0; j < WNY - 1; j++) for (let i = 0; i < WNX - 1; i++) {
    const a = j * WNX + i, b = a + 1, c = a + WNX, d = c + 1;
    if (!(draw[a] && draw[b] && draw[c] && draw[d])) continue;
    const va = Pp[a] + mix * (P[a] - Pp[a]), vb = Pp[b] + mix * (P[b] - Pp[b]), vc = Pp[c] + mix * (P[c] - Pp[c]), vd = Pp[d] + mix * (P[d] - Pp[d]);
    if (!(isFinite(va) && isFinite(vb) && isFinite(vc) && isFinite(vd))) continue;
    const pa = (va - ph) / TAU, pb = (vb - ph) / TAU, pc = (vc - ph) / TAU, pd = (vd - ph) / TAU;
    const hi = Math.max(pa, pb, pc, pd), L = Math.floor(hi);
    if (L <= Math.min(pa, pb, pc, pd)) continue;
    const pts = [];                                   // where the crest crosses each cell edge
    if ((pa - L) * (pb - L) < 0) pts.push([cx(i, (L - pa) / (pb - pa)), cy(j, 0)]);
    if ((pb - L) * (pd - L) < 0) pts.push([cx(i + 1, 0), cy(j, (L - pb) / (pd - pb))]);
    if ((pc - L) * (pd - L) < 0) pts.push([cx(i, (L - pc) / (pd - pc)), cy(j + 1, 0)]);
    if ((pa - L) * (pc - L) < 0) pts.push([cx(i, 0), cy(j, (L - pa) / (pc - pa))]);
    if (pts.length < 2) continue;
    const alpha = (0.16 + 0.42 * (near[a] + near[d]) / 2) * (kd[a] + kd[d]) / 2;
    const p = paths[clamp(Math.round(alpha * 12), 1, WPATHS) - 1];
    p.moveTo(pts[0][0], pts[0][1]); p.lineTo(pts[1][0], pts[1][1]);
    if (pts.length === 4) { p.moveTo(pts[2][0], pts[2][1]); p.lineTo(pts[3][0], pts[3][1]); }
  }
  ctx.lineCap = 'round';
  paths.forEach((p, k) => { const al = Math.min(1, 0.12 + (k + 1) / 9); ctx.strokeStyle = `rgba(246,250,247,${al.toFixed(3)})`; ctx.lineWidth = 1 + al * 2.6; ctx.stroke(p); });
}

// sand particles in the surf zone
const PARTS = Array.from({ length: 240 }, (_, i) => ({ x: Math.random() * XL, f: Math.random(), j: Math.random() }));
const stemHalf = s => (s.type === 'headland' ? 45 : s.type === 'jetty' ? 10 : 6) + 3; // half-width of the rock, plus a small gap
function particleFree(x) { return !S.structures.some(s => (isStem(s) && Math.abs(x - s.x) < stemHalf(s)) || (s.type === 'river' && Math.abs(x - s.x) < s.w / 2 + 2)); }
function respawn(p) { let k = 0; do { p.x = Math.random() * XL; } while (!particleFree(p.x) && ++k < 20); p.f = Math.random(); p.stuck = 0; }
function scatterParticles() { for (const p of PARTS) { respawn(p); p.j = Math.random(); } } // spread the sand grains evenly again
function faceQ(X) { const j = clamp(Math.round(X / DX), 0, N); return Q[j]; }
function moveParticles(dtReal) {
  const scale = S.storm ? 0.6 : clamp(Math.sqrt(S.speed / 0.5), 0.45, 2);
  for (const p of PARTS) {
    const q = faceQ(p.x), v = Math.sign(q) * Math.min(95, 26 * Math.sqrt(Math.abs(q) / 1e5)) * scale * (0.6 + 0.8 * p.j);
    let nx = p.x + v * dtReal, blocked = false;
    for (const s of S.structures) {
      if (!isStem(s)) continue;
      const hw = stemHalf(s), sh = shoreAt(s.x), yp = sh + 3 + p.f * (surfWidthAt(s.x) - 3);
      if (yp >= s.tip - 2) continue;                           // out past the tip: this grain bypasses
      if (Math.abs(p.x - s.x) < hw) { p.x = s.x + (p.x < s.x ? -hw : hw); nx = p.x; } // never sit on the rocks
      const face = v > 0 ? s.x - hw : s.x + hw;
      if ((v > 0 && p.x <= face && nx > face) || (v < 0 && p.x >= face && nx < face)) { nx = face - Math.sign(v) * Math.random() * 6; blocked = true; break; }
    }
    p.x = nx;
    // grains piled against a groin are carried off after a while (offshore, or around the tip), so none stay stuck forever
    p.stuck = blocked ? (p.stuck || 0) + dtReal : 0;
    if (p.stuck > 1.5 + 2 * p.j) respawn(p);
    p.f = clamp(p.f + (Math.random() - 0.5) * 0.05, 0, 1);
    if (p.x < 0) p.x += XL; if (p.x > XL) p.x -= XL;
  }
}

function drawRocks(x1, y1, x2, y2, widthM, seed) {
  // flat gouache rock: a darker edge color under a lighter top, no outline
  const lw = Math.max(4, widthM * sc);
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#9b968c'; ctx.lineWidth = lw + 3;
  ctx.beginPath(); ctx.moveTo(px(x1), py(y1)); ctx.lineTo(px(x2), py(y2)); ctx.stroke();
  ctx.strokeStyle = '#bdb8ad'; ctx.lineWidth = Math.max(2, lw - 3);
  ctx.beginPath(); ctx.moveTo(px(x1), py(y1)); ctx.lineTo(px(x2), py(y2)); ctx.stroke();
}

let fx = []; // transient effects (nourishment sparkle)
let draft = null;

function draw(time) {
  const w = W || currentWaves();
  ctx.clearRect(0, 0, CW, CH);
  // sea
  const sg = ctx.createLinearGradient(0, py(YL), 0, py(Y0));
  sg.addColorStop(0, '#8fbcc4'); sg.addColorStop(0.6, '#a5cbd0'); sg.addColorStop(1, '#b4d6d7');
  ctx.fillStyle = sg; ctx.fillRect(0, 0, CW, CH);
  // shallow water band + offshore bar
  ctx.beginPath();
  for (let X = 0; X <= XL; X += 10) { const Y = shoreAt(X) + Math.min(420, surfW(X) * 2.2 + 30); X ? ctx.lineTo(px(X), py(Y)) : ctx.moveTo(px(X), py(Y)); }
  for (let X = XL; X >= 0; X -= 10) ctx.lineTo(px(X), py(shoreAt(X)));
  ctx.closePath(); ctx.fillStyle = 'rgba(205, 230, 222, 0.55)'; ctx.fill();
  // line 2 (the offshore contour of the two-line model); in storms sand moves out to it and builds a bar
  let wMean = 0; for (let i = 0; i < N; i++) wMean += S.y2[i] - S.yls[i]; wMean /= N;
  const barA = clamp((wMean - Weq0() - 12) / 40, 0, 0.5);
  const line2 = () => { ctx.beginPath(); for (let i = 0; i < N; i++) { const X = (i + 0.5) * DX, Y = S.y2[i]; i ? ctx.lineTo(px(X), py(Y)) : ctx.moveTo(px(X), py(Y)); } };
  if (barA > 0.03) { ctx.strokeStyle = `rgba(232, 214, 160, ${barA.toFixed(3)})`; ctx.lineWidth = Math.max(3, 14 * sc); line2(); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(230, 240, 235, 0.35)'; ctx.lineWidth = 1; ctx.setLineDash([2, 5]); line2(); ctx.stroke(); ctx.setLineDash([]);
  // river plumes
  for (const s of S.structures) if (s.type === 'river') {
    const sy = shoreAt(s.x), pr = (90 + s.w) * sc, rg = ctx.createRadialGradient(px(s.x), py(sy), 2, px(s.x), py(sy), pr);
    rg.addColorStop(0, 'rgba(196, 182, 136, 0.5)'); rg.addColorStop(1, 'rgba(196, 182, 136, 0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(px(s.x), py(sy), pr, 0, 7); ctx.fill();
  }
  drawMounds();
  drawCrests(w, time);
  // surf foam
  ctx.beginPath();
  for (let X = 0; X <= XL; X += 10) { const Y = shoreAt(X) + surfW(X); X ? ctx.lineTo(px(X), py(Y)) : ctx.moveTo(px(X), py(Y)); }
  for (let X = XL; X >= 0; X -= 10) ctx.lineTo(px(X), py(shoreAt(X)));
  ctx.closePath(); ctx.fillStyle = 'rgba(251,250,244,0.45)'; ctx.fill();
  // sand
  ctx.beginPath(); ctx.moveTo(0, CH);
  for (let X = 0; X <= XL; X += 5) ctx.lineTo(px(X), py(shoreAt(X)));
  ctx.lineTo(CW, CH); ctx.closePath();
  ctx.fillStyle = '#efdcab'; ctx.fill();
  // wet sand strip
  ctx.beginPath();
  for (let X = 0; X <= XL; X += 5) { const Y = shoreAt(X); X ? ctx.lineTo(px(X), py(Y)) : ctx.moveTo(px(X), py(Y)); }
  for (let X = XL; X >= 0; X -= 5) ctx.lineTo(px(X), py(Math.max(DUNE_TOE, shoreAt(X) - 9)));
  ctx.closePath(); ctx.fillStyle = 'rgba(214, 190, 140, 0.55)'; ctx.fill();
  // swash line
  ctx.strokeStyle = 'rgba(251,250,244,0.95)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (let X = 0; X <= XL; X += 5) { const Y = shoreAt(X) + 2 + 1.5 * Math.sin(time * 1.3 + X * 0.02); X ? ctx.lineTo(px(X), py(Y)) : ctx.moveTo(px(X), py(Y)); }
  ctx.stroke();
  // everything on land is clipped to the land side of the shoreline, so when the sea
  // pushes inland it takes the dune, the houses and the road with it
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, CH);
  for (let X = 0; X <= XL; X += 5) ctx.lineTo(px(X), py(shoreAt(X)));
  ctx.lineTo(CW, CH); ctx.closePath(); ctx.clip();
  // dune + road + houses
  // the dune runs from the houses up to its toe; storms cut its face back (y_d = S.dune)
  const duneFace = X => DUNE_TOE - S.dune[cellOf(X)];
  ctx.fillStyle = '#e2c88e'; ctx.fillRect(0, py(DUNE_TOE), CW, (DUNE_TOE - 40) * sy);   // bare sand where the dune was cut away
  ctx.beginPath(); ctx.moveTo(0, py(40));
  for (let i = 0; i < N; i++) { ctx.lineTo(px(i * DX), py(DUNE_TOE - S.dune[i])); ctx.lineTo(px((i + 1) * DX), py(DUNE_TOE - S.dune[i])); }
  ctx.lineTo(CW, py(40)); ctx.closePath(); ctx.fillStyle = '#b3c48f'; ctx.fill();
  const rg2 = seeded(7);
  ctx.strokeStyle = 'rgba(130, 155, 100, 0.45)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 260; i++) { const X = rg2() * XL, Y = 42 + rg2() * 26; if (Y > duneFace(X) - 1) continue; ctx.beginPath(); ctx.moveTo(px(X), py(Y)); ctx.lineTo(px(X + 2), py(Y + 4)); ctx.stroke(); }
  // scarp: a steep, fresh cliff where waves have bitten into the dune
  ctx.strokeStyle = '#c4a473'; ctx.lineWidth = Math.max(2, 3 * sc); ctx.beginPath(); let pd = false;
  for (let i = 0; i < N; i++) { if (S.dune[i] > 0.6) { const Y = py(DUNE_TOE - S.dune[i]); if (!pd) ctx.moveTo(px(i * DX), Y); else ctx.lineTo(px(i * DX), Y); ctx.lineTo(px((i + 1) * DX), Y); pd = true; } else pd = false; }
  ctx.stroke();
  ctx.fillStyle = '#c3d2a2'; ctx.fillRect(0, py(40), CW, 40 * sy);
  ctx.fillStyle = '#8f979a'; ctx.fillRect(0, py(12), CW, 12 * sy);
  ctx.strokeStyle = 'rgba(247, 243, 234, 0.9)'; ctx.setLineDash([9, 9]); ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, py(6)); ctx.lineTo(CW, py(6)); ctx.stroke(); ctx.setLineDash([]);
  for (const h of S.houses) {
    if (!houseVisible(h)) continue;
    const st = houseStatus(h), hk = Math.min(sc, sy * 1.25), wpx = Math.max(10, 28 * hk), hpx = Math.max(8, 20 * hk), cx = px(h.x), cy = py(28);
    const fl = S.t - (h.flood ?? -9);
    if (fl >= 0 && fl < 0.6 && st !== 'gone') ell(cx, cy + hpx * 0.25, wpx * 0.95, hpx * 0.55, 0, `rgba(70, 140, 190, ${(0.55 * (1 - fl / 0.6)).toFixed(3)})`); // flood water around the house
    ctx.save(); ctx.translate(cx, cy);
    if (st === 'gone') { // empty lot with rubble
      ctx.strokeStyle = 'rgba(80,80,80,0.7)'; ctx.setLineDash([3, 2]); ctx.lineWidth = 1; ctx.strokeRect(-wpx / 2, -hpx / 2, wpx, hpx); ctx.setLineDash([]);
      const rr = seeded(Math.round(h.x));
      for (let i = 0; i < 7; i++) { ctx.fillStyle = i % 2 ? '#8a7d6b' : '#a8a29a'; ctx.fillRect(-wpx / 2 + rr() * wpx * 0.8, -hpx / 2 + rr() * hpx * 0.8, 2.5, 2); }
    } else drawHouse(wpx, hpx, h.x, st === 'risk');
    ctx.restore();
  }
  drawOverwash();
  drawGrass(time);
  drawNests(time);
  // rivers (channel)
  for (const s of S.structures) if (s.type === 'river') drawRiver(s, time);
  if (S.storm) drawStormWater(w, time);
  ctx.restore();
  for (const s of S.structures) if (s.type === 'river') drawRiverMouth(s, time);
  // erosion scarp where the sea has cut into the dune or beyond
  ctx.strokeStyle = '#c4a473'; ctx.lineWidth = 3; ctx.beginPath(); let pen = false;
  const rivMouths = S.structures.filter(r => r.type === 'river');   // no scarp across a river mouth: that's open water
  for (let X = 0; X <= XL; X += 5) { const Y = shoreAt(X); if (Y < DUNE_TOE + 3 && !rivMouths.some(r => Math.abs(X - r.x) < r.w / 2 + 12)) { pen ? ctx.lineTo(px(X), py(Y)) : ctx.moveTo(px(X), py(Y)); pen = true; } else pen = false; }
  ctx.stroke();
  // initial shoreline ghost
  ctx.strokeStyle = 'rgba(47, 70, 80, 0.5)'; ctx.setLineDash([6, 6]); ctx.lineWidth = 1.4;
  { const mouths = S.structures.filter(r => r.type === 'river'), inMouth = X => mouths.some(r => Math.abs(X - r.x) < r.w / 2);   // no ghost line across river mouths
  ctx.beginPath(); let on = false;
  for (let X = 0; X <= XL; X += 5) { const Y = py(S.y0[cellOf(X)]); if (inMouth(X)) { on = false; continue; } on ? ctx.lineTo(px(X), Y) : ctx.moveTo(px(X), Y); on = true; }
  ctx.stroke(); ctx.setLineDash([]); }
  // sand grains in the surf zone: drawn under the structures, and never over a river mouth (the river carries them out)
  ctx.fillStyle = 'rgba(232, 206, 150, 0.95)';
  const mouths = S.structures.filter(r => r.type === 'river');
  for (const p of PARTS) {
    if (mouths.some(r => Math.abs(p.x - r.x) < r.w / 2 + 2)) continue;
    const sh = shoreAt(p.x), yb = surfW(p.x), Y = sh + 3 + p.f * Math.max(4, yb - 3);
    ctx.beginPath(); ctx.arc(px(p.x), py(Y), Math.max(1.3, 2.2 * sc), 0, 7); ctx.fill();
  }
  // structures
  for (const s of S.structures) {
    if (s.type === 'seawall') {
      ctx.strokeStyle = '#9b968c'; ctx.lineWidth = Math.max(5, 7 * sc) + 3; ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.moveTo(px(s.x1), py(s.y)); ctx.lineTo(px(s.x2), py(s.y)); ctx.stroke();
      ctx.strokeStyle = '#bdb8ad'; ctx.lineWidth = Math.max(4, 7 * sc - 1);
      ctx.beginPath(); ctx.moveTo(px(s.x1), py(s.y)); ctx.lineTo(px(s.x2), py(s.y)); ctx.stroke();
    } else if (s.type === 'breakwater') drawRocks(s.x1, s.y, s.x2, s.y, 14, s.id);
    else if (s.type === 'island') drawIsland(s);
    else if (s.type === 'headland') drawHeadland(s);
    else if (isStem(s)) {
      drawRocks(s.x, STEM_ROOT, s.x, s.tip, s.type === 'jetty' ? 18 : 10, s.id);
      const hsp = headSpan(s); if (hsp) drawRocks(hsp[0], s.tip, hsp[1], s.tip, 11, s.id + 99);
    }
  }
  // draft preview
  if (draft) drawDraft();
  // effects
  fx = fx.filter(e => time - e.t0 < 2.2);
  for (const e of fx) {
    const a = clamp(1 - (time - e.t0) / 2.2, 0, 1), R = (30 + 120 * (1 - a)) * sc;
    ctx.strokeStyle = `rgba(90,122,74,${a})`; ctx.lineWidth = 3;
    const ey = e.y ?? shoreAt(e.x);
    ctx.beginPath(); ctx.arc(px(e.x), py(ey), R, 0, 7); ctx.stroke();
    ctx.fillStyle = `rgba(38,52,59,${a})`; ctx.font = '600 13px ' + getComputedStyle(document.body).fontFamily;
    ctx.fillText(e.label, px(e.x) + 8, py(ey + 40));
  }
  // storm tint
  if (w.sf > 0.02) {
    ctx.fillStyle = `rgba(20, 28, 45, ${0.32 * w.sf})`; ctx.fillRect(0, 0, CW, CH);
    ctx.strokeStyle = `rgba(210, 225, 240, ${0.35 * w.sf})`; ctx.lineWidth = 1;
    const rr = seeded(Math.floor(time * 20));
    for (let i = 0; i < 90; i++) { const x = rr() * CW, yy = rr() * CH; ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x - 6, yy + 14); ctx.stroke(); }
  }
  // compass + scale
  ctx.fillStyle = 'rgba(38,52,59,0.78)'; ctx.fillRect(8, CH - 30, 96, 22);
  ctx.fillStyle = '#f2f7f8'; ctx.font = '600 12px ' + getComputedStyle(document.body).fontFamily;
  ctx.fillText(`← ${leftDir()}   ${rightDir()} →`, 14, CH - 15);
  const bar = 200 * sc, bx = CW - bar - 16;
  ctx.fillStyle = 'rgba(38,52,59,0.78)'; ctx.fillRect(bx - 8, CH - 30, bar + 16, 22);
  ctx.fillStyle = '#f2f7f8'; ctx.fillRect(bx, CH - 14, bar, 3);
  ctx.fillText('200 m', bx + bar / 2 - 16, CH - 17);
}
const ROCK_TONES = ['#b39a77', '#c4ab88', '#d4bf9c', '#e2d0b0'];   // tan ledge: darkest at the waterline, lightest on top
function drawHeadland(s) {
  // a natural rocky point drawn as layered ledge: four nested bands, each smaller and lighter toward the land
  const hw = s.edge ? 30 : 48, r = seeded((s.id || 1) * 7 + 3), x0 = s.x, top = s.tip, n = 9;
  const wl = [], wr = [];
  for (let k = 0; k <= n; k++) wl.push((r() - 0.5) * 10);
  for (let k = 0; k <= n; k++) wr.push((r() - 0.5) * 10);
  const band = (f, g) => {
    ctx.beginPath(); ctx.moveTo(px(x0 - (hw + wl[0]) * f - 6 * f), py(0));
    for (let k = 0; k <= n; k++) { const t = k / n, Y = t * top * g, w2 = (hw + wl[k]) * f * (1 - 0.6 * t * t); ctx.lineTo(px(x0 - w2), py(Y)); }
    for (let k = n; k >= 0; k--) { const t = k / n, Y = t * top * g, w2 = (hw + wr[k]) * f * (1 - 0.6 * t * t); ctx.lineTo(px(x0 + w2), py(Y)); }
    ctx.closePath(); ctx.fill();
  };
  ctx.strokeStyle = 'rgba(246,248,243,0.85)'; ctx.lineWidth = Math.max(2, 3 * sc); ctx.lineCap = 'round'; ctx.beginPath();   // foam around the tip
  ctx.arc(px(x0), py(top - 4), Math.max(5, hw * 0.55 * sc), Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  [[1, 1], [0.8, 0.86], [0.6, 0.7], [0.4, 0.52]].forEach(([f, g], k) => { ctx.fillStyle = ROCK_TONES[k]; band(f, g); });
}
function drawMounds() {
  for (const m of S.mounds) {
    const h = m.h || depthAt(m.x, m.y), a = clamp(moundThick(m, Math.max(h, 0.5)) / Math.max(h, 0.5), 0.15, 0.8);
    const g = ctx.createRadialGradient(px(m.x), py(m.y), 1, px(m.x), py(m.y), 2.2 * MSX * sc);
    g.addColorStop(0, `rgba(225, 200, 140, ${a.toFixed(3)})`); g.addColorStop(1, 'rgba(225, 200, 140, 0)');
    ctx.save(); ctx.translate(px(m.x), py(m.y)); ctx.scale(1, (MSY * sy) / (MSX * sc)); ctx.translate(-px(m.x), -py(m.y));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px(m.x), py(m.y), 2.2 * MSX * sc, 0, 7); ctx.fill(); ctx.restore();
  }
}
function ledgeBlob(cx, cy, rx, ry, seed) {
  const r = seeded(seed), n = 14, rad = []; for (let k = 0; k < n; k++) rad.push(1 + (r() - 0.5) * 0.16);
  ctx.beginPath();
  for (let k = 0; k <= n; k++) {
    const a0 = (k % n) / n * Math.PI * 2, a1 = ((k + 1) % n) / n * Math.PI * 2, m0 = rad[k % n], m1 = rad[(k + 1) % n];
    const x0 = cx + Math.cos(a0) * rx * m0, y0 = cy + Math.sin(a0) * ry * m0, xm = (x0 + cx + Math.cos(a1) * rx * m1) / 2, ym = (y0 + cy + Math.sin(a1) * ry * m1) / 2;
    k ? ctx.quadraticCurveTo(x0, y0, xm, ym) : ctx.moveTo(xm, ym);
  }
  ctx.closePath(); ctx.fill();
}
function drawIsland(s) {
  // a rocky ledge: stepped tan bands, lightest on top, set in a soft ring of foam; drawn in meters, turned by rot
  const sd = (s.id || 1) * 31;
  ctx.save(); ctx.translate(px(s.x), py(s.y)); ctx.scale(sc, -sy); ctx.rotate(s.rot || 0);
  ctx.fillStyle = 'rgba(246,248,243,0.85)'; ledgeBlob(0, 0, s.rx + 12, s.ry + 10, sd + 1);
  [[0, 0, 1, 1], [-0.05, 0.08, 0.74, 0.7], [-0.1, 0.16, 0.48, 0.44], [-0.13, 0.2, 0.22, 0.2]].forEach(([dx, dy, fx, fy], k) => {
    ctx.fillStyle = ROCK_TONES[k]; ledgeBlob(dx * s.rx, dy * s.ry, s.rx * fx, s.ry * fy, sd + 2 + k);
  });
  ctx.restore();
}
function drawOverwash() {
  // fans of sand and water where waves have poured over a flattened dune onto the road and lots
  for (let i = 0; i < N; i++) {
    const o = S.over[i]; if (o < 0.05) continue;
    const X = (i + 0.5) * DX, Yt = DUNE_TOE - S.dune[i], reach = 18 + 40 * o;
    ctx.fillStyle = `rgba(232, 208, 150, ${(0.75 * Math.min(1, o * 1.4)).toFixed(3)})`;
    ctx.beginPath(); ctx.moveTo(px(X - 7), py(Yt)); ctx.quadraticCurveTo(px(X - 12), py(Yt - reach * 0.7), px(X), py(Yt - reach)); ctx.quadraticCurveTo(px(X + 12), py(Yt - reach * 0.7), px(X + 7), py(Yt)); ctx.fill();
  }
}
function drawStormWater(w, time) {
  // the sea surface on the beach during a storm: still water (tide + surge) and the run-up reach beyond it.
  // It is drawn stretch by stretch, skipping river mouths: there is no beach there for the water to run up.
  const lvl = S.eta + w.tide + w.surge, mouths = S.structures.filter(r => r.type === 'river');
  const runs = []; let rows = null, rows2 = null;
  for (let X = 0; X <= XL; X += 5) {
    if (mouths.some(r => Math.abs(X - r.x) < r.w / 2 + 12)) { rows = null; continue; }
    if (!rows) { rows = []; rows2 = []; runs.push([rows, rows2]); }
    const i = cellOf(X), sh = shoreAt(X), width = Math.max(0, sh - (DUNE_TOE - S.dune[i])), zt = toeZ(width);
    const reach = zl => width * clamp(zl / zt, 0, 1) + (zl > zt ? 6 : 0);
    const R = w.R2 * Math.sqrt(Math.max(0.05, (Hc[i] || w.Hb) / Math.max(w.Hb, 1e-3))) * (0.75 + 0.25 * Math.sin(time * 2.4 + X * 0.03));
    rows.push([X, sh - reach(lvl)]); rows2.push([X, sh - reach(lvl + R)]);
  }
  const band = (pts, fill) => { ctx.beginPath(); pts.forEach(([X, Y], k) => k ? ctx.lineTo(px(X), py(Y)) : ctx.moveTo(px(X), py(Y))); for (let k = pts.length - 1; k >= 0; k--) ctx.lineTo(px(pts[k][0]), py(shoreAt(pts[k][0]) + 1)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
  for (const [r1, r2] of runs) {
    if (r1.length < 2) continue;
    band(r2, 'rgba(235, 245, 250, 0.45)');   // swash / run-up
    band(r1, 'rgba(150, 196, 202, 0.9)');    // still water level
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.4; ctx.beginPath();
    r2.forEach(([X, Y], k) => k ? ctx.lineTo(px(X), py(Y)) : ctx.moveTo(px(X), py(Y))); ctx.stroke();
  }
}
const houseBlockedByStructure = h => S.structures.some(r => (r.type === 'river' && Math.abs(h.x - r.x) < riverBank(r) + 12) || (r.type === 'headland' && Math.abs(h.x - r.x) < 60));
const ell = (x, y, rx, ry, rot, fill) => { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, 7); ctx.fill(); };
const SOFT = { cse: new Float32Array(N), csr: new Float32Array(N), de: new Float32Array(N), dr: new Float32Array(N) };
function softMask() {
  // multipliers for beach (cross-shore) erosion/recovery and dune erosion/regrowth from dune grass
  SOFT.cse.fill(1); SOFT.csr.fill(1); SOFT.de.fill(1); SOFT.dr.fill(1);
  for (const s of S.structures) {
    if (s.type !== 'grass') continue;
    const i1 = clamp(Math.floor(s.x1 / DX), 0, N - 1), i2 = clamp(Math.floor(s.x2 / DX), 0, N - 1), c = grassDensity(s);
    for (let i = i1; i <= i2; i++) {
      const alive = S.yls[i] >= DUNE_TOE + 2;
      // the effect grows with plant cover: sparse new plantings have few stems and roots to slow the swash and hold the sand
      if (alive) { SOFT.cse[i] *= 1 - VEG_B * c; SOFT.csr[i] *= 1 + VEG_G * c; SOFT.de[i] *= 1 - VEG_D * c; SOFT.dr[i] *= 1 + VEG_R * c; }
    }
  }
  return SOFT;
}
function wallMask() {
  const m = new Uint8Array(N);
  for (const s of S.structures) if (s.type === 'seawall') for (let i = s.i1; i <= s.i2; i++) m[i] = 1;
  return m;
}
// height of the dune toe above mean sea level: the beach rises about 1 m every 12 m inland, so a wide beach shields the dune
const GRASS_RATE = 1.5, GRASS_MAX = 25;     // m/yr and m: how fast and how far grass can build the dune out onto the beach
const GRASS_SPREAD = 2, GRASS_SEAWARD = 1.5;  // m/yr: rhizomes spread along the beach, and toward the water where the beach is wide
const grassDensity = s => 0.3 + 0.7 * (1 - Math.exp(-Math.max(0, S.t - (s.t0 ?? S.t)) / 2)); // new plantings are sparse and fill in over a few years
// how far vegetation reaches onto the beach in front of the original dune toe (m), per cell; the foredune can build out under it
function vegReach() {
  const v = new Float64Array(N);
  for (const s of S.structures) if (s.type === 'grass') {
    for (let i = cellOf(s.x1); i <= cellOf(s.x2); i++) if (S.yls[i] >= DUNE_TOE + 2) v[i] = Math.max(v[i], Math.min(GRASS_MAX, s.y2 - DUNE_TOE - 4));
  }
  return v;
}
// grass slowly spreads: along the beach (until it meets a structure, river, or the map edge), up onto the dune,
// and seaward over the dry upper beach; it dies back where the sea gets close
function growGrass(dt) {
  for (const s of S.structures) if (s.type !== 'grass') continue; else {
    const blocked = X => X < 0 || X > XL || S.structures.some(o => o !== s && ((isStem(o) && Math.abs(o.x - X) < stemHalfAt(o, DUNE_TOE) + 4) || (o.type === 'seawall' && X >= o.x1 && X <= o.x2) || (o.type === 'river' && Math.abs(o.x - X) < riverBank(o))));
    const nx1 = s.x1 - GRASS_SPREAD * dt, nx2 = s.x2 + GRASS_SPREAD * dt;
    if (!blocked(nx1) && Math.min(shoreAt(nx1), shoreAt(s.x1)) > DUNE_TOE + 10) s.x1 = Math.max(0, nx1);
    if (!blocked(nx2) && Math.min(shoreAt(nx2), shoreAt(s.x2)) > DUNE_TOE + 10) s.x2 = Math.min(XL, nx2);
    s.y1 = Math.max(44, s.y1 - GRASS_SPREAD * dt);
    let front = 1e9; for (let i = cellOf(s.x1); i <= cellOf(s.x2); i++) front = Math.min(front, S.yls[i]);
    const room = front - 30;                                    // grass needs dry sand: it stays about 30 m back from the water
    if (s.y2 < Math.min(room, DUNE_TOE + 4 + GRASS_MAX)) s.y2 = Math.min(s.y2 + GRASS_SEAWARD * dt, room, DUNE_TOE + 4 + GRASS_MAX);
    else if (s.y2 > room + 10) s.y2 = Math.max(s.y1 + 4, room + 10);          // storms kill the front of the grass
    s.y = (s.y1 + s.y2) / 2;
  }
}
const toeZ = width => clamp(BETA_F * width, 1.5, 6);
const cellOf = X => clamp(Math.floor(X / DX), 0, N - 1);
function grassMask() {
  const m = new Uint8Array(N);
  for (const s of S.structures) if (s.type === 'grass') {
    const i1 = clamp(Math.floor(s.x1 / DX), 0, N - 1), i2 = clamp(Math.floor(s.x2 / DX), 0, N - 1);
    for (let i = i1; i <= i2; i++) if (S.yls[i] >= DUNE_TOE + 2) m[i] = 1; // grass drowns once the sea reaches the dune
  }
  return m;
}
function drawGrass(time) {
  for (const s of S.structures) if (s.type === 'grass') {
    const dens = grassDensity(s), y1 = s.y1, y2 = s.y2;
    ctx.fillStyle = `rgba(150, 175, 110, ${(0.18 + 0.32 * dens).toFixed(3)})`;
    ctx.fillRect(px(s.x1), py(y2), px(s.x2) - px(s.x1), (y2 - y1) * sy);
    // tufts sit on a fixed lattice, so as the grass spreads and thickens new tufts appear without the old ones moving
    ctx.lineWidth = Math.max(1, 1.1 * sc); ctx.lineCap = 'round';
    const gx = 3.5, gy = 4;
    for (let a = Math.floor(s.x1 / gx); a <= Math.ceil(s.x2 / gx); a++) for (let b = Math.floor(y1 / gy); b <= Math.ceil(y2 / gy); b++) {
      const r = seeded(a * 7919 + b * 104729 + 13); if (r() > dens) continue;
      const X = (a + r()) * gx, Y = (b + r()) * gy; if (X < s.x1 || X > s.x2 || Y < y1 || Y > y2) continue;
      const sway = Math.sin(time * 1.5 + X * 0.05) * 1.2, h = (2.5 + r() * 3) * (0.6 + 0.4 * dens);
      ctx.strokeStyle = r() < 0.5 ? '#7f9a5c' : '#9db57a';
      ctx.beginPath(); ctx.moveTo(px(X), py(Y)); ctx.lineTo(px(X - 1.5 + sway), py(Y + h)); ctx.moveTo(px(X), py(Y)); ctx.lineTo(px(X + sway * 0.5), py(Y + h * 1.2)); ctx.moveTo(px(X), py(Y)); ctx.lineTo(px(X + 1.5 + sway), py(Y + h)); ctx.stroke();
    }
  }
}
function riverCells(s) {
  const i1 = clamp(Math.floor((s.x - s.w / 2) / DX), 0, N - 1), i2 = clamp(Math.floor((s.x + s.w / 2) / DX), 0, N - 1);
  const jettied = S.structures.some(j => j.type === 'jetty' && Math.abs(j.x - s.x) < s.w / 2 + 120);
  return { i1, i2, jettied };
}
function drawRiver(s, time) {
  const sy = shoreAt(s.x), hw = s.w / 2, bank = riverBank(s);
  // salt marsh banks where the houses and dune would be (a jettied harbor mouth is built up right to the water)
  if (s.marsh !== false) {
  ctx.fillStyle = '#a9bd8c'; ctx.fillRect(px(s.x - bank), py(DUNE_TOE), px(2 * bank), (DUNE_TOE - 12) * sy); // from the road up to the dune line
  const rr = seeded(Math.round(s.x) + 3); ctx.strokeStyle = 'rgba(120, 145, 95, 0.5)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 40 + s.w / 2; i++) { const X = s.x - bank + rr() * 2 * bank, Y = 14 + rr() * (DUNE_TOE - 14); ctx.beginPath(); ctx.moveTo(px(X), py(Y)); ctx.lineTo(px(X - 1), py(Y + 5)); ctx.moveTo(px(X), py(Y)); ctx.lineTo(px(X + 2), py(Y + 5)); ctx.stroke(); }
  }
  // the channel: a straight rectangle from the back of the map to the shoreline
  const cx1 = px(s.x - hw), cx2 = px(s.x + hw), top = py(sy + 2);
  ctx.fillStyle = '#9ec8cd'; ctx.fillRect(cx1, top, cx2 - cx1, CH - top);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.setLineDash([6, 10]); ctx.lineDashOffset = -time * 12;
  ctx.beginPath(); ctx.moveTo(px(s.x), CH); ctx.lineTo(px(s.x), top); ctx.stroke();   // flow line
  ctx.setLineDash([]); ctx.lineDashOffset = 0;
  if (s.bridge === false) {
    // no bridge at the mouth: the road stops at the water on each side, with a barrier
    for (const [ex, dir] of [[s.x - hw, -1], [s.x + hw, 1]]) {
      const bx = px(ex + dir * 3), bw = Math.max(3, 2.2 * sc);
      ctx.fillStyle = '#8f979a'; ctx.fillRect(Math.min(px(ex), bx), py(12), Math.abs(bx - px(ex)) + 1, 12 * sy);
      for (let j = 0; j < 4; j++) { ctx.fillStyle = j % 2 ? '#ffffff' : '#d9412b'; ctx.fillRect(bx - bw / 2, py(11 - j * 2.6), bw, 2.6 * sy); }
    }
    return;
  }
  // bridge carrying the road over the river
  // the road continues straight across: pavement over the whole marsh, railings over the water
  const rx1 = px(s.x - bank), rx2 = px(s.x + bank), bx1 = px(s.x - hw - 8), bx2 = px(s.x + hw + 8);
  ctx.fillStyle = '#8f979a'; ctx.fillRect(rx1, py(12), rx2 - rx1, 12 * sy);
  ctx.fillStyle = '#dcd6c9'; ctx.fillRect(bx1, py(12.8), bx2 - bx1, Math.max(1.5, 1.2 * sc)); ctx.fillRect(bx1, py(0.4) - Math.max(1.5, 1.2 * sc), bx2 - bx1, Math.max(1.5, 1.2 * sc));
  ctx.strokeStyle = 'rgba(247, 243, 234, 0.9)'; ctx.setLineDash([9, 9]); ctx.lineWidth = 1.6;
  ctx.lineDashOffset = rx1; // keep the center-line dashes in step with the rest of the road
  ctx.beginPath(); ctx.moveTo(rx1, py(6)); ctx.lineTo(rx2, py(6)); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
}
// the river mouth: open water right across the channel (no beach, no swash line), with a muddy plume fading out to sea
function drawRiverMouth(s, time) {
  // a jetty right beside the river holds the water against it: fill the narrow gap between them too
  const jl = S.structures.filter(j => j.type === 'jetty' && j.x < s.x && s.x - s.w / 2 - j.x < 20).map(j => j.x), jr = S.structures.filter(j => j.type === 'jetty' && j.x > s.x && j.x - s.x - s.w / 2 < 20).map(j => j.x);
  const x1 = jl.length ? Math.max(...jl) : s.x - s.w / 2, x2 = jr.length ? Math.min(...jr) : s.x + s.w / 2;
  let lo = 1e9, hi = -1e9;
  for (let X = x1; X <= x2 + 0.1; X += 5) { const Y = shoreAt(X); lo = Math.min(lo, Y); hi = Math.max(hi, Y); }
  const top = hi + 6, a = px(x1), b = px(x2);
  ctx.fillStyle = '#9ec8cd'; ctx.fillRect(a, py(top), b - a, py(Math.max(DUNE_TOE, lo - 12)) - py(top) + 3);   // +3 px overlaps the channel, so no seam of sand shows between them
  const plume = 18 + s.w * 0.35, g = ctx.createLinearGradient(0, py(top), 0, py(top + plume));
  g.addColorStop(0, 'rgba(158,200,205,1)'); g.addColorStop(0.35, 'rgba(170,175,140,0.5)'); g.addColorStop(1, 'rgba(170,175,140,0)');
  ctx.fillStyle = g; ctx.fillRect(a, py(top + plume), b - a, py(top) - py(top + plume));
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.setLineDash([6, 10]); ctx.lineDashOffset = -time * 12;
  ctx.beginPath(); ctx.moveTo(px(s.x), py(Math.max(DUNE_TOE, lo - 12))); ctx.lineTo(px(s.x), py(top + plume * 0.5)); ctx.stroke(); ctx.setLineDash([]); ctx.lineDashOffset = 0;
}
function drawDraft() {
  const d = draft; ctx.globalAlpha = 0.75;
  if (d.type === 'island') drawIsland(Object.assign({ id: 1 }, d));
  else if (d.type === 'headland') drawHeadland(d);
  else if (isStem(d)) { drawRocks(d.x, STEM_ROOT, d.x, d.tip, d.type === 'jetty' ? 18 : 10, 1); const hsp = headSpan(d); if (hsp) drawRocks(hsp[0], d.tip, hsp[1], d.tip, 11, 2); }
  else if (d.type === 'breakwater') drawRocks(d.x1, d.y, d.x2, d.y, 14, 3);
  else if (d.type === 'grass') { ctx.fillStyle = 'rgba(150,175,110,0.5)'; ctx.fillRect(px(d.x1), py(d.y2), px(d.x2) - px(d.x1), (d.y2 - d.y1) * sy); ctx.strokeStyle = '#7f9a5c'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.2; ctx.strokeRect(px(d.x1), py(d.y2), px(d.x2) - px(d.x1), (d.y2 - d.y1) * sy); ctx.setLineDash([]); }
  else if (d.type === 'nest') {
    const xc = d.dragged ? (d.x1 + d.x2) / 2 : d.xs, back = nestBack(xc), x1 = d.dragged ? d.x1 : d.xs - 46, x2 = d.dragged ? d.x2 : d.xs + 46;
    ctx.fillStyle = 'rgba(179,139,93,0.18)'; ctx.fillRect(px(x1), py(back + 2 + d.d), px(x2) - px(x1), d.d * sy);
    ctx.strokeStyle = NEST_ROPE; ctx.lineWidth = 1.4; ctx.setLineDash([4, 2]); ctx.strokeRect(px(x1), py(back + 2 + d.d), px(x2) - px(x1), d.d * sy); ctx.setLineDash([]);
    ctx.fillStyle = '#4a3a2a'; ctx.font = '600 11px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`${Math.round(x2 - x1)} m · up to ${d.dragged && x2 - x1 >= 30 ? clamp(Math.floor(((x2 - x1) / 2 - 14) / 16), 1, 12) : 4} pairs`, px(xc), py(back + 2 + d.d) - 4); ctx.textAlign = 'start';
  }
  else if (d.type === 'seawall') { ctx.lineCap = 'butt'; for (const [c, lw] of [['#9b968c', Math.max(5, 7 * sc) + 3], ['#bdb8ad', Math.max(4, 7 * sc - 1)]]) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(px(d.x1), py(d.y)); ctx.lineTo(px(d.x2), py(d.y)); ctx.stroke(); } }
  ctx.globalAlpha = 1;
}
// ---------- shorebird nesting ----------
// Piping plovers and least terns (both endangered in Maine) nest on open, dry sand between the
// wrack line and the dunes, May 1 – Aug 31 (Maine IF&W). A site needs dry beach in front of the dune.
const CHICKS_PER_PAIR = 1.44; // Maine statewide productivity, 2025 (Maine Audubon); presets with their own 2025 counts override it (S.chicks)
// a nesting area's half-length along the beach (m): a user-sized area keeps the size it was roped off at; otherwise it
// grows with the number of pairs. Each pair needs about 32 m of beach, so a bigger area can hold more pairs.
const nestHW = n => n.hw ?? 14 + 16 * n.pairs, nestCap = n => n.hw ? clamp(Math.floor((n.hw - 14) / 16), 1, 12) : 4;
const NEST_ROPE = '#c9a273';
const HOLD_STEADY = 1.25;     // chicks per pair a piping plover population needs just to hold steady (Atlantic Coast estimates ~1.2–1.3; the recovery goal is 1.5)
const inSeason = () => { const m = Math.floor(monthPos()); return m >= 4 && m <= 7; };
// the back of the open sand. Plovers happily nest in sparse, young grass and along its edge, so only dense, established
// grass that has built out onto the beach pushes nests seaward (and even then they sit at its sparse front edge)
const nestBack = x => Math.max(DUNE_TOE + Math.max(0, -S.dune[cellOf(x)]), ...S.structures.filter(g => g.type === 'grass' && x >= g.x1 - 10 && x <= g.x2 + 10 && grassDensity(g) > 0.6).map(g => g.y2 - 8));
function nestStatus(n) {
  const w = Math.min(shoreAt(n.x - 20), shoreAt(n.x), shoreAt(n.x + 20)) - nestBack(n.x);
  if (w < 8) return 'lost';
  if (w < 20) return 'risk';
  return 'ok';
}
function nestSeasonTick(w) {
  const m = Math.floor(monthPos());
  if (S.lastMonth !== m) {
    if (m === 4) { S.nests.forEach(n => { n.washed = false; }); if (S.lastMonth === 3) plovReturn(); }
    if (S.lastMonth === 7 && m === 8) {                                    // Sep: count the season's chicks
      const before = S.fledged;
      for (const n of S.nests) {
        const st = nestStatus(n);
        n.good = !n.washed && st === 'ok';
        if (!n.washed && st !== 'lost') S.fledged += n.pairs * (S.chicks ?? CHICKS_PER_PAIR) * (st === 'risk' ? 0.5 : 1);
      }
    }
    S.lastMonth = m;
  }
  // a storm during nesting season washes over nests on narrow beaches
  if (w && w.sf > 0.4 && inSeason()) for (const n of S.nests) {
    const wid = Math.min(shoreAt(n.x - 20), shoreAt(n.x), shoreAt(n.x + 20)) - DUNE_TOE;
    if (wid < 25 + 30 * (w.surge + Math.max(0, w.tide || 0)) && !n.washed) { n.washed = true; toast('The storm washed over a nest!'); }
  }
}
// each spring, a successful nesting area may gain a pair; a failed one may lose one; and, if any chicks
// fledged last year, young birds may settle on a new stretch of wide, open beach (illustrative odds)
function plovReturn() {
  let good = 0;
  for (const n of S.nests) {
    const prod = S.chicks ?? CHICKS_PER_PAIR;
    if (n.good) {
      good++;
      if (n.pairs < nestCap(n) && Math.random() < clamp(0.1 + 0.4 * (prod - HOLD_STEADY), 0, 0.35) && (n.hw || !nestBlocked(n.x, 14 + 16 * (n.pairs + 1), n))) n.pairs++;
      else if (n.pairs > 1 && Math.random() < clamp(0.4 * (HOLD_STEADY - prod), 0, 0.35)) n.pairs--;   // too few chicks to replace the adults that die
    }
    else if (n.good === false && n.pairs > 1 && Math.random() < 0.5) n.pairs--;
    n.good = undefined;
  }
  if (good && S.nests.length < 8 && Math.random() < (0.15 + 0.05 * good) * clamp((S.chicks ?? CHICKS_PER_PAIR) / CHICKS_PER_PAIR, 0, 1.3)) {
    for (let tries = 0; tries < 40; tries++) {
      const x = snapX(60 + Math.random() * (XL - 120));
      if (nestBlocked(x, 30) || S.nests.some(n => Math.abs(n.x - x) < 160)) continue;
      if (Math.min(shoreAt(x - 40), shoreAt(x), shoreAt(x + 40)) - nestBack(x) < 35) continue;
      S.nests.push({ x, pairs: 1, washed: false, born: S.t }); break;
    }
  }
}
const PL_BODY = new Path2D('M-17 1 L-24 -2 L-15 -4 C-11 -9 -1 -11 5 -9 C6 -15 11 -18 16 -17 C21 -16 24 -12 23 -8 C22 -5 19 -3 16 -2 C16 4 11 10 1 10 C-7 10 -13 7 -17 1 Z');
const PL_BACK = new Path2D('M-30 -30 L40 -30 L40 -11 C30 -11 22 -12 15 -12 C10 -6 3 -4 -4 -3 C-12 -2 -19 0 -30 1 Z');
const PL_BAND = new Path2D('M9 -3 C13 0 18 0 22 -4 L24 1 C19 5 12 5 7 1 Z'), PL_BAR = new Path2D('M13 -18 L21 -18 L22 -14 C19 -15 15 -15 12 -14 Z');
const PL_BILL = new Path2D('M22.6 -10.2 L28 -8.6 L22.4 -7 Z'), PL_TIP = new Path2D('M26 -9.2 L28 -8.6 L26 -7.9 Z');
function drawPlover(cx, cy, k, time, look) {
  // piping plover as one simple silhouette: white body, sandy back and crown, black breast band and forehead bar,
  // orange bill and legs. It trots now and then, then stands still, like a feeding plover.
  const t = time || 0, run = Math.sin(t * 0.8 + cx * 0.37) > 0.35, step = run ? Math.sin(t * 14 + cx) : 0, q = k * 0.21;
  ctx.save(); ctx.translate(cx, cy - 1.5 * k); ctx.scale(q * (look < 0 ? -1 : 1), q); ctx.lineCap = 'round';
  ctx.strokeStyle = '#e08a3c'; ctx.lineWidth = 2.4; ctx.beginPath();
  ctx.moveTo(-1, 9); ctx.lineTo(-2 - 4 * step, 17); ctx.moveTo(5, 9); ctx.lineTo(6 + 4 * step, 16.5); ctx.stroke();
  ctx.fillStyle = '#fbf8f0'; ctx.fill(PL_BODY);
  ctx.save(); ctx.clip(PL_BODY); ctx.fillStyle = '#d6bd93'; ctx.fill(PL_BACK); ctx.fillStyle = '#2f3436'; ctx.fill(PL_BAND); ctx.fill(PL_BAR); ctx.restore();
  ctx.fillStyle = '#2f3436'; ctx.beginPath(); ctx.arc(17.2, -10.6, 1.8, 0, 7); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(17.8, -11.2, 0.6, 0, 7); ctx.fill();
  ctx.fillStyle = '#e08a3c'; ctx.fill(PL_BILL); ctx.fillStyle = '#2f3436'; ctx.fill(PL_TIP);
  ctx.restore();
}
const CH_BODY = new Path2D('M-9 2 C-10 -4 -4 -7 2 -6 C3 -10 7 -11 10 -10 C13 -9 14 -6 12 -3 C12 3 7 6 0 6 C-5 6 -8 5 -9 2 Z');
function drawChick(cx, cy, k, time, seed) {
  // plover chicks, "cotton balls on toothpicks": one round sandy shape on quick orange legs
  const t = time || 0, step = Math.sin(t * 9 + seed * 2.1), q = k * 0.2;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(q, q); ctx.lineCap = 'round';
  ctx.strokeStyle = '#e08a3c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-1, 5); ctx.lineTo(-2 + 2.5 * step, 11); ctx.moveTo(3, 5); ctx.lineTo(4 - 2.5 * step, 11); ctx.stroke();
  ctx.fillStyle = '#ead9b6'; ctx.fill(CH_BODY);
  ctx.save(); ctx.clip(CH_BODY); ctx.fillStyle = '#fbf8f0'; ctx.beginPath(); ctx.ellipse(1, 5, 9, 4, 0, 0, 7); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#2f3436'; ctx.beginPath(); ctx.arc(8.5, -7, 1.3, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(12.5, -7); ctx.lineTo(15, -6.2); ctx.lineTo(12.3, -5.4); ctx.fill();
  ctx.restore();
}
function drawScrape(cx, cy, r, eggs, wet) {
  // a plover "nest" is a shallow scrape in the sand, lined with bits of shell and pebbles
  ctx.fillStyle = wet ? 'rgba(150,196,202,0.7)' : '#e2c995';
  ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.25, r * 0.85, 0, 0, 7); ctx.fill();
  ctx.fillStyle = wet ? 'rgba(120,170,180,0.6)' : '#d6bb86';
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.1, r * 0.85, r * 0.55, 0, 0, 7); ctx.fill();
  const rr = seeded(Math.round(cx * 7 + cy));
  for (let i = 0; i < 14; i++) { // shell and pebble lining around the rim
    const a = (i / 14) * Math.PI * 2 + rr() * 0.3, d = r * (1.05 + rr() * 0.2);
    ctx.fillStyle = ['#f6f0e4', '#bcae99', '#ebe0c9', '#a99c88'][i % 4];
    ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.7, Math.max(0.9, r * 0.16), Math.max(0.7, r * 0.11), a, 0, 7); ctx.fill();
  }
  for (let i = 0; i < eggs; i++) { // speckled, sand-colored eggs, pointy ends to the middle
    const a = (i / Math.max(eggs, 1)) * Math.PI * 2 + 0.6, d = eggs > 1 ? r * 0.36 : 0;
    const ex = cx + Math.cos(a) * d * (wet ? 2.2 : 1), ey = cy + Math.sin(a) * d * 0.6 * (wet ? 2.2 : 1);
    ctx.fillStyle = '#f4ead3';
    ctx.beginPath(); ctx.ellipse(ex, ey, Math.max(1.6, r * 0.3), Math.max(1.2, r * 0.22), a, 0, 7); ctx.fill();
    ctx.fillStyle = '#7d6a55';
    for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(ex + (rr() - 0.5) * r * 0.35, ey + (rr() - 0.5) * r * 0.25, Math.max(0.35, r * 0.045), 0, 7); ctx.fill(); }
  }
}
function drawNests(time) {
  const season = inSeason(), m = Math.floor(monthPos());   // May: eggs; Jun–Jul: chicks; Aug: chicks have fledged
  for (const n of S.nests) {
    const st = nestStatus(n), sh = shoreAt(n.x), back = nestBack(n.x);
    const y1 = back + 2, y2 = Math.min(back + 2 + (n.d ?? 24), sh - 1);
    const half = nestHW(n);
    const x1 = px(n.x - half), x2 = px(n.x + half), top = py(Math.max(y1 + 2, y2)), bot = py(y1), cy = (top + bot) / 2;
    // symbolic fencing: rope strung between stakes
    const rope = st === 'lost' ? 'rgba(110,110,105,0.8)' : st === 'risk' ? '#c8613f' : NEST_ROPE;
    ctx.strokeStyle = rope; ctx.lineWidth = 1.1; ctx.setLineDash([4, 2]);
    ctx.strokeRect(x1, top, x2 - x1, bot - top); ctx.setLineDash([]);
    ctx.fillStyle = rope;
    for (const sx of [x1, (x1 + x2) / 2, x2]) for (const sy of [top, bot]) ctx.fillRect(sx - 1.2, sy - 2, 2.4, 4);
    if (st === 'lost') {
      ctx.strokeStyle = '#c8613f'; ctx.lineWidth = 2; const cx = (x1 + x2) / 2;
      ctx.beginPath(); ctx.moveTo(cx - 6, cy - 5); ctx.lineTo(cx + 6, cy + 5); ctx.moveTo(cx + 6, cy - 5); ctx.lineTo(cx - 6, cy + 5); ctx.stroke();
      continue;
    }
    const nk = Math.min(sc, sy * 1.3), r = clamp(nk * 9, 4, 12), k = clamp(nk * 2.1, 1, 2);
    for (let i = 0; i < n.pairs; i++) {
      const nx = x1 + (x2 - x1) * (i + 1) / (n.pairs + 1) - r * 0.6;
      if (season && !n.washed && m === 4) { drawScrape(nx, cy, r, 4, false); drawPlover(nx + r * 2.3, cy - r * 0.2, k, time, 1); }
      else if (season && !n.washed && m <= 6) {
        // hatched: an empty scrape, a parent keeping watch and the chicks that survive so far (more hatch than fledge)
        drawScrape(nx, cy, r * 0.9, 0, false);
        const prod = (S.chicks ?? CHICKS_PER_PAIR) * (st === 'risk' ? 0.5 : 1), nch = clamp(Math.round(prod * (m === 5 ? 1.6 : 1.1)), 0, 4);
        const t = time || 0;
        drawPlover(nx + r * 0.4, cy - r * 0.35, k, t, Math.sin(t * 0.7 + nx) > 0 ? 1 : -1);
        for (let c = 0; c < nch; c++) {
          const ph = t * 0.9 + c * 2.3 + nx * 0.01, dx = Math.sin(ph) * r * 1.3 + (c - (nch - 1) / 2) * r * 0.9, dy = Math.cos(ph * 1.3) * r * 0.35;
          drawChick(nx + r * 1.6 + dx, cy + r * 0.45 + dy, k * 0.95, t, c + nx);
        }
      }
      else if (season && !n.washed) { drawScrape(nx, cy, r * 0.85, 0, false); drawPlover(nx + r * 1.2, cy - r * 0.2, k, time, -1); }
      else if (season && n.washed) drawScrape(nx, cy, r, 3, true);
      else drawScrape(nx, cy, r * 0.85, 0, false);
    }
  }
}
const riverBank = r => r.w / 2 + (r.marsh === false ? 6 : 36); // half-width of the river plus any salt-marsh banks
const HOUSE_ROOFS = ['#c46a54', '#4f7f9c', '#d4a245', '#6f8f63'];
function drawHouse(w, h, seedX, atRisk) {
  // a simple painted cottage: a cream box, a colored gable roof and a door to match
  const r = seeded(Math.round(seedX) + 17), roof = HOUSE_ROOFS[Math.floor(r() * HOUSE_ROOFS.length)];
  const bw = w * 0.82, bh = h * 0.72, top = -h * 0.2;
  ctx.fillStyle = '#fbf8f0'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-bw / 2, top, bw, bh, Math.max(1, bw * 0.06)) : ctx.rect(-bw / 2, top, bw, bh); ctx.fill();
  ctx.fillStyle = roof; ctx.strokeStyle = roof; ctx.lineWidth = Math.max(1, w * 0.05); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-w / 2, top + 0.5); ctx.lineTo(0, top - h * 0.6); ctx.lineTo(w / 2, top + 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  const dw = bw * 0.28, dh = bh * 0.48;
  ctx.fillRect(-dw / 2, top + bh - dh, dw, dh);
  if (atRisk) { ctx.strokeStyle = '#c8613f'; ctx.lineWidth = 2; ctx.setLineDash([4, 2]); ctx.strokeRect(-w / 2 - 3, top - h * 0.66, w + 6, bh + h * 0.7); ctx.setLineDash([]); }
}
function houseVisible(h) { return !houseBlockedByStructure(h); }
function houseRaw(h) {
  for (const s of S.structures) if (s.type === 'seawall' && h.x >= s.x1 && h.x <= s.x2) return 'ok';
  const sh = Math.min(shoreAt(h.x - 15), shoreAt(h.x), shoreAt(h.x + 15));
  if (sh < 44) return 'lost';
  const i = cellOf(h.x), dn = Math.max(S.dune[Math.max(0, i - 1)], S.dune[i], S.dune[Math.min(N - 1, i + 1)]);
  if (sh - DUNE_TOE < 15 || dn > DUNE_W - 6) return 'risk';
  return 'ok';
}
function houseStatus(h) { return h.gone ? 'gone' : houseRaw(h); }
function checkHouses() {
  let changed = false;
  for (const h of S.houses) {
    if (h.gone || !houseVisible(h)) continue;
    if (houseRaw(h) === 'lost') { h.gone = true; changed = true; toast('Oh no! A house washed away. Use Rebuild once there is beach again.'); continue; }
    const i = cellOf(h.x); let o = 0; for (let k = -3; k <= 3; k++) o = Math.max(o, S.over[clamp(i + k, 0, N - 1)]);
    if (o > 0.9 && h.floodStorm !== S.storms) { h.floodStorm = S.storms; h.flood = S.t; S.floods++; changed = true; toast('Waves washed over the dune and flooded a house!'); }
  }
  if (S.storm && S.overToast !== S.storms) { for (let i = 0; i < N; i++) if (S.over[i] > 0.99) { S.overToast = S.storms; toast('The dune is gone here: waves are pouring over onto the road!'); break; } }
  if (changed) refreshTerms();
}
function canRebuild(h) { return Math.min(shoreAt(h.x - 15), shoreAt(h.x), shoreAt(h.x + 15)) - DUNE_TOE >= 20 || S.structures.some(s => s.type === 'seawall' && h.x >= s.x1 && h.x <= s.x2); }
function rebuild(h, quiet) {
  if (!h.gone) return false;
  if (!canRebuild(h)) { if (!quiet) toast('Too risky to rebuild here: less than 20 m of beach. Try adding sand first!'); return false; }
  h.gone = false; if (!quiet) toast('House rebuilt! Good as new.'); return true;
}

function drawChart() {
  // same horizontal scale as the beach: cell i sits right under the same stretch of beach
  const w = ch.clientWidth, h = 96; cctx.clearRect(0, 0, w, h);
  const cs = getComputedStyle(document.documentElement);
  const cOr = cs.getPropertyValue('--orange').trim(), cGr = cs.getPropertyValue('--green').trim(), cMu = cs.getPropertyValue('--muted').trim(), cLn = cs.getPropertyValue('--line').trim(), cBg = cs.getPropertyValue('--panel').trim();
  let mx = 10; for (let i = 0; i < N; i++) mx = Math.max(mx, Math.abs(y[i] - S.y0[i]));
  mx = Math.ceil(mx / 10) * 10;
  const top = 6, bottom = h - 20, mid = (top + bottom) / 2, sy = (bottom - top) / 2 / mx, bw = w / N;
  cctx.strokeStyle = cLn; cctx.lineWidth = 1;
  [top, mid, bottom].forEach(yy => { cctx.beginPath(); cctx.moveTo(0, yy + 0.5); cctx.lineTo(w, yy + 0.5); cctx.stroke(); });
  for (let i = 0; i < N; i++) {
    const d = y[i] - S.y0[i]; cctx.fillStyle = d >= 0 ? cGr : cOr;
    cctx.fillRect(i * bw, d >= 0 ? mid - d * sy : mid, Math.max(1, bw - 0.4), Math.abs(d) * sy);
  }
  for (const s of S.structures) {
    const X = s.x !== undefined ? s.x : (s.x1 + s.x2) / 2, x = X / XL * w;
    cctx.fillStyle = COL[s.type]; cctx.beginPath(); cctx.moveTo(x, bottom + 1); cctx.lineTo(x - 4, bottom + 8); cctx.lineTo(x + 4, bottom + 8); cctx.fill();
  }
  cctx.font = '11px ' + getComputedStyle(document.body).fontFamily;
  const label = (txt, x, yy, align) => { cctx.textAlign = align; const tw = cctx.measureText(txt).width, x0 = align === 'left' ? x : x - tw;
    cctx.globalAlpha = 0.85; cctx.fillStyle = cBg; cctx.fillRect(x0 - 3, yy - 10, tw + 6, 13); cctx.globalAlpha = 1; cctx.fillStyle = cMu; cctx.fillText(txt, x, yy); };
  label('+' + mx + ' m', 6, top + 11, 'left'); label('0', 6, mid + 4, 'left'); label('−' + mx + ' m', 6, bottom - 2, 'left');
  label(`← ${leftDir()} end`, 6, h - 4, 'left'); label(`${rightDir()} end · 1,500 m →`, w - 6, h - 4, 'right');
  cctx.textAlign = 'left';
}

// ---------- tools ----------
const TOOLS = [
  { id: 'inspect', label: 'Look', hint: '<b>Look:</b> hover anywhere to see what is there, and click anything you built to change its size. Hovering shows water depth and waves, beach width and sand drift, or details of a structure, river, or nesting area.',
    svg: '<circle cx="10" cy="10" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15 15l5 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>' },
  { id: 'groin', label: 'Groin', hint: '<b>Groin:</b> click the water where you want the tip, or click the beach for a 80 m groin. Drag up or down to change its length.',
    svg: '<rect x="2" y="16" width="20" height="6" rx="1" fill="#efdcab"/><rect x="10" y="3" width="4" height="15" rx="2" fill="currentColor"/>' },
  { id: 'tgroin', label: 'T-groin', hint: '<b>T-groin:</b> a groin with a shore-parallel head on both sides that shelters the beach behind it. Click the water for the tip.',
    svg: '<rect x="2" y="16" width="20" height="6" rx="1" fill="#efdcab"/><rect x="10.5" y="6" width="3" height="12" rx="1.5" fill="currentColor"/><rect x="5" y="4" width="14" height="3.5" rx="1.5" fill="currentColor"/>' },
  { id: 'spur', label: 'Spur', hint: '<b>Spur:</b> a groin or jetty with an arm off one side only, like the new Camp Ellis spur. Click the water for the tip, then drag left or right to choose the side and length of the arm (a plain click points it toward the incoming waves).',
    svg: '<rect x="2" y="16" width="20" height="6" rx="1" fill="#efdcab"/><rect x="14" y="4" width="3" height="14" rx="1.5" fill="currentColor"/><rect x="4" y="4" width="13" height="3.5" rx="1.5" fill="currentColor"/>' },
  { id: 'jetty', label: 'Jetty', hint: '<b>Jetty:</b> a long, heavy groin, usually at a river mouth or harbor. Click the water far out for the tip.',
    svg: '<rect x="2" y="16" width="20" height="6" rx="1" fill="#efdcab"/><rect x="9.5" y="1" width="5" height="17" rx="2" fill="currentColor"/>' },
  { id: 'island', label: 'Island', hint: '<b>Island:</b> click in the water to place a small island; drag away from that spot in any direction to stretch it that way. Like a breakwater, it blocks the waves, which bend around it, so the beach behind it builds out into a salient or even a tombolo joining the island.',
    svg: '<path d="M1 19 Q6 17 12 19 T23 19" stroke="#2f82ad" stroke-width="1.6" fill="none"/><ellipse cx="12" cy="12" rx="10" ry="6" fill="#eef3ef"/><ellipse cx="12" cy="12" rx="8.5" ry="4.8" fill="#b39a77"/><ellipse cx="11" cy="11" rx="5.5" ry="3" fill="#c4ab88"/><ellipse cx="10.4" cy="10.4" rx="2.6" ry="1.4" fill="#e2d0b0"/>' },
  { id: 'breakwater', label: 'Breakwater', hint: '<b>Breakwater:</b> click in the water (drag sideways to set its length) to place a rock barrier parallel to shore.',
    svg: '<rect x="2" y="16" width="20" height="6" rx="1" fill="#efdcab"/><rect x="4" y="5" width="16" height="4" rx="2" fill="currentColor"/>' },
  { id: 'headland', label: 'Headland', hint: '<b>Rocky headland:</b> click the water for its tip. A natural point of rock: no sand gets around it, it shelters the beach in its lee, and it reflects waves back onto the beach beside it. Free, because nature built it.',
    svg: '<rect x="2" y="16" width="20" height="6" rx="1" fill="#efdcab"/><path d="M5 18 C4 10 8 3 12 2 C16 3 20 10 19 18Z" fill="#b39a77"/><path d="M7.5 18 C7 12 9.5 7 12 6 C14.5 7 17 12 16.5 18Z" fill="#c4ab88"/><path d="M10 18 C10 14 11 11 12 10.5 C13 11 14 14 14 18Z" fill="#e2d0b0"/>' },
  { id: 'grass', label: 'Dune grass', hint: '<b>Dune grass:</b> drag out a rectangle on the dune or upper beach to plant beach grass (a click plants a 120 m strip). It starts sparse and thickens over a few years, spreading about 2 m a year along the beach and 1.5 m a year toward the water while the beach is wide, building a new foredune. Its roots hold the dune together, so storms erode it more slowly. It won\'t stop sand drifting along the shore, and it dies back where the sea gets close.',
    svg: '<rect x="2" y="16" width="20" height="6" rx="1" fill="#efdcab"/><path d="M5 17 L4 9 M5 17 L6 10 M10 17 L9 7 M10 17 L11.5 8 M15 17 L14 9 M15 17 L16.5 8 M19 17 L18.5 10" stroke="#4f8a3a" stroke-width="1.6" stroke-linecap="round" fill="none"/>' },
  { id: 'seawall', label: 'Seawall', hint: '<b>Seawall:</b> drag along the back of the beach to armor it. The shoreline cannot retreat past the wall.',
    svg: '<rect x="2" y="16" width="20" height="6" rx="1" fill="#efdcab"/><rect x="2" y="11" width="20" height="4" fill="currentColor"/>' },
  { id: 'nourish', label: 'Add sand', hint: '<b>Add sand:</b> click the beach for a beach fill, or click the water to dump sand offshore and watch the waves push it toward shore (sand dumped deeper than the closure depth never moves). The size is set with the Sand fill size slider.',
    svg: '<rect x="2" y="16" width="20" height="6" rx="1" fill="#efdcab"/><path d="M5 16 Q12 5 19 16Z" fill="#d7b270" stroke="currentColor" stroke-width="1.4"/>' },
  { id: 'river', label: 'River', hint: '<b>River:</b> click the beach to add a river. Set its width and how much sand it carries with the River width and River sand sliders below. The sliders also change the river you placed last.',
    svg: '<rect x="2" y="16" width="20" height="6" rx="1" fill="#efdcab"/><path d="M11 23 C8 18 15 15 11 9 M11 9 l-3 -5" stroke="#2f82ad" stroke-width="3.2" fill="none" stroke-linecap="round"/>' },
  { id: 'nest', label: 'Nesting area', hint: '<b>Nesting area:</b> click the upper beach to rope off a shorebird nesting area, or drag to choose its size (sideways for length, toward the sea for depth; each pair needs about 30 m of beach). Piping plovers and least terns nest on open sand just in front of the dunes, May–August).',
    svg: '<rect x="2" y="16" width="20" height="6" rx="1" fill="#efdcab"/><path d="M4 16V9M20 16V9M4 10h16" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 1.5" fill="none"/><ellipse cx="12" cy="13" rx="4" ry="2.6" fill="#d8c7a0" stroke="currentColor" stroke-width="1"/><circle cx="15.2" cy="11" r="1.7" fill="#d8c7a0" stroke="currentColor" stroke-width="1"/><path d="M13.6 12.3h3" stroke="#1b1b1b" stroke-width="1.2"/>' },
  { id: 'build', label: 'Rebuild house', hint: '<b>Rebuild house:</b> click an empty lot to rebuild a washed-away house. It needs at least 20 m of beach in front (or a seawall).',
    svg: '<path d="M4 12l8-7 8 7v9H4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><rect x="10" y="15" width="4" height="6" fill="currentColor"/>' },
  { id: 'erase', label: 'Remove', hint: '<b>Remove:</b> click a structure, river, or nesting area to take it away.',
    svg: '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>' }
];
const toolbar = document.getElementById('toolbar'), toolHint = document.getElementById('toolHint');
// tools are grouped; the ones marked x appear only in Explorer mode
const TOOL_GROUPS = [
  ['Look', ['inspect', 'erase', 'build']],
  ['Hard fixes', ['groin', 'tgroin', 'spur', 'jetty', 'breakwater', 'seawall']],
  ['Soft fixes', ['grass', 'nourish']],
  ['Nature', ['nest', 'island', 'headland', 'river']]
];
const EXPLORER_TOOLS = new Set(['tgroin', 'spur', 'headland', 'river', 'island']);
const GROUP_TITLE = { 'Look': 'Look and edit' }, GROUP_ICON = {
  'Look': '<circle cx="9" cy="9" r="5.5"/><path d="M13 13 L17 17"/>', 'Hard fixes': '<path d="M10 17 V4"/><path d="M5 4 H15"/>',
  'Soft fixes': '<path d="M2 15 Q10 6 18 15 Z"/>', 'Nature': '<path d="M10 17 Q4 10 10 3 Q16 10 10 17 Z"/><path d="M10 17 V8"/>' };
const groupBar = document.getElementById('groupBar'), trayTitle = document.getElementById('hTools');
let openGroup = 'Look';
function showGroup(name) {
  openGroup = name; trayTitle.textContent = GROUP_TITLE[name] || name;
  toolbar.querySelectorAll('.tool-group').forEach(r => r.classList.toggle('open', r.dataset.group === name));
  groupBar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.group === name));
  document.querySelectorAll('.tool-extras [data-g]').forEach(e => e.classList.toggle('shown', e.dataset.g === name));
  const g = TOOL_GROUPS.find(([n]) => n === name);
  if (g && S.tool && !g[1].includes(S.tool)) toolHint.innerHTML = `<b>${name}:</b> pick one, then click the beach or the water where you want it.`;
}
TOOL_GROUPS.forEach(([name, ids]) => {
  const gb = document.createElement('button'); gb.type = 'button'; gb.className = 'gbtn' + (name === 'Look' ? ' look' : ''); gb.dataset.group = name;
  if (ids.every(id => EXPLORER_TOOLS.has(id))) gb.classList.add('x-only');
  gb.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true">${GROUP_ICON[name]}</svg><span>${name}</span>`;
  gb.addEventListener('click', () => { showGroup(name); if (name === 'Look') setTool('inspect'); });
  groupBar.appendChild(gb);
  const row = document.createElement('div'); row.className = 'tool-group' + (ids.every(id => EXPLORER_TOOLS.has(id)) ? ' x-only' : ''); row.dataset.group = name;
  row.innerHTML = `<span class="tg-label sr">${name}</span><div class="tg-btns"></div>`;
  const btns = row.querySelector('.tg-btns');
  for (const id of ids) {
    const t = TOOLS.find(x => x.id === id); if (!t) continue;
    const b = document.createElement('button'); b.className = 'tool' + (EXPLORER_TOOLS.has(id) ? ' x-only' : ''); b.type = 'button'; b.dataset.tool = t.id;
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${t.svg}</svg>${t.label}`;
    b.addEventListener('click', () => setTool(t.id)); btns.appendChild(b);
  }
  toolbar.appendChild(row);
});
function setTool(id) {
  S.tool = id; stage.dataset.tool = id;
  { const g = TOOL_GROUPS.find(([, ids]) => ids.includes(id)); if (g && g[0] !== openGroup) showGroup(g[0]); groupBar.querySelectorAll('button').forEach(b => b.classList.toggle('has-tool', !!g && b.dataset.group === g[0])); }
  toolbar.querySelectorAll('.tool').forEach(b => b.setAttribute('aria-pressed', b.dataset.tool === id));
  // one sentence first, the rest behind "more"
  const full = TOOLS.find(t => t.id === id).hint, cut = full.search(/\.\s/);
  toolHint.classList.remove('open');
  if (cut > 0 && cut < full.length - 3) {
    toolHint.innerHTML = full.slice(0, cut + 1) + ' <a href="#" class="more">more ▸</a><span class="rest" hidden>' + full.slice(cut + 1) + '</span>';
    toolHint.querySelector('.more').addEventListener('click', e => { e.preventDefault(); const r = toolHint.querySelector('.rest'), open = r.hidden; r.hidden = !open; toolHint.classList.toggle('open', open); e.target.textContent = open ? 'less ▴' : 'more ▸'; });
  } else toolHint.innerHTML = full;
}

function worldFromEvent(e) {
  const r = cv.getBoundingClientRect();
  return { X: clamp((e.clientX - r.left) / r.width * XL, 0, XL), Y: clamp((r.bottom - e.clientY) / r.height * YL, 0, YL) };
}
function snapX(X) { return clamp(Math.round(X / DX) * DX, DX, XL - DX); }
function makeDraft(tool, p) {
  const sh = shoreAt(p.X);
  if (tool === 'groin' || tool === 'tgroin' || tool === 'spur' || tool === 'jetty' || tool === 'headland') {
    const def = tool === 'jetty' ? 260 : tool === 'headland' ? 200 : tool === 'tgroin' || tool === 'spur' ? 90 : 80;
    const x = snapX(p.X), tip = p.Y > sh + 15 ? p.Y : sh + def, w = W || currentWaves();
    return { type: tool, x, tip: clamp(tip, sh + 10, YL - 20), head: tool === 'spur' ? 70 : 45, side: w.thb >= 0 ? -1 : 1, x0: p.X, y0: p.Y, userTip: p.Y > sh + 15 };
  }
  if (tool === 'island') { const Y = Math.max(p.Y, sh + 70); return { type: 'island', xs: p.X, ys: p.Y, x: clamp(p.X, 40, XL - 40), y: clamp(Y, sh + 60, YL - 50), rx: 70, ry: 40, rot: 0, isl: true }; }
  if (tool === 'breakwater') {
    const yb = clamp(Math.max(p.Y, sh + 40), sh + 30, YL - 30);
    return { type: 'breakwater', xs: p.X, x1: clamp(p.X - 110, 0, XL), x2: clamp(p.X + 110, 0, XL), y: yb, dragged: false };
  }
  if (tool === 'grass') { const Y = clamp(p.Y, 44, sh - 12); return { type: 'grass', xs: p.X, ys: Y, x1: clamp(p.X - 60, 0, XL), x2: clamp(p.X + 60, 0, XL), y1: DUNE_TOE - 4, y2: DUNE_TOE + 16, y: DUNE_TOE + 6, dragged: false, box: false }; }
  if (tool === 'seawall') {
    const yw = p.Y < sh - 5 && p.Y > DUNE_TOE - 5 ? p.Y : DUNE_TOE + 2;
    return { type: 'seawall', xs: p.X, x1: clamp(p.X - 150, 0, XL), x2: clamp(p.X + 150, 0, XL), y: yw, dragged: false };
  }
  return null;
}
function updateDraft(p) {
  if (!draft) return;
  if (draft.isl) {                     // drag away from the center in any direction: the island stretches that way
    const dX = p.X - draft.xs, dY = p.Y - draft.ys, r = Math.hypot(dX, dY);
    if (r > 10) { draft.rx = clamp(r, 30, 250); draft.ry = clamp(draft.rx * 0.5, 25, 90); let a = Math.atan2(dY, dX); if (a > Math.PI / 2) a -= Math.PI; if (a < -Math.PI / 2) a += Math.PI; draft.rot = Math.abs(a) < 0.12 ? 0 : a; }
    return;
  }
  if (isStem(draft)) {
    const sh = shoreAt(draft.x); if (Math.abs(p.Y - draft.y0) > 6) draft.tip = clamp(p.Y, sh + 10, YL - 20);
    if (draft.type === 'spur' && Math.abs(p.X - draft.x0) > 12) { draft.side = p.X < draft.x ? -1 : 1; draft.head = clamp(Math.abs(p.X - draft.x), 25, 250); }
  }
  if (draft.type === 'nest' && Math.abs(p.Y - draft.ys) > 6) {          // drag toward the sea to make the roped-off area deeper
    const xc = draft.dragged ? (draft.x1 + draft.x2) / 2 : draft.xs, back = nestBack(xc);
    draft.d = clamp(p.Y - back - 2, 10, Math.max(10, shoreAt(xc) - back - 4)); draft.deep = true;
  }
  if (!isStem(draft) && (Math.abs(p.X - draft.xs) > 15 || (draft.type === 'grass' && Math.abs(p.Y - draft.ys) > 6))) {
    draft.dragged = true; draft.x1 = clamp(Math.min(draft.xs, p.X), 0, XL); draft.x2 = clamp(Math.max(draft.xs, p.X), 0, XL);
    if (draft.type === 'grass') {                               // the grass patch is the rectangle you drag out, on dry land
      const Y = clamp(p.Y, 44, Math.min(shoreAt(draft.x1), shoreAt(draft.x2), shoreAt((draft.x1 + draft.x2) / 2)) - 12);
      if (Math.abs(Y - draft.ys) > 6) { draft.box = true; draft.y1 = Math.min(draft.ys, Y); draft.y2 = Math.max(draft.ys, Y); }
      draft.y = (draft.y1 + draft.y2) / 2;
    }
  }
}
function commitDraft() {
  const d = draft; draft = null; if (!d) return;
  if (d.type === 'nest') {
    const custom = d.dragged && d.x2 - d.x1 >= 30, hw = custom ? clamp((d.x2 - d.x1) / 2, 20, 250) : 46;
    const x = custom ? snapX((d.x1 + d.x2) / 2) : snapX(d.xs);
    if (nestBlocked(x, hw, null)) { toast('Something is in the way (a structure or another nesting area). Nesting areas need open sand.'); return; }
    const n = { x, pairs: 2, washed: false };
    if (custom) { n.hw = hw; n.pairs = Math.min(2, nestCap(n)); }
    if (d.deep) n.d = d.d;
    S.nests.push(n); placed();
    if (custom) toast(`A ${Math.round(2 * hw)} m nesting area, room for up to ${nestCap(n)} plover pair${nestCap(n) > 1 ? 's' : ''}.`);
    return;
  }
  if (d.x2 !== undefined && d.x2 - d.x1 < 40) { d.x1 = clamp(d.xs - 60, 0, XL); d.x2 = clamp(d.xs + 60, 0, XL); }
  if (d.type === 'island') { const hx = islHX(d), hy = islHY(d), sh = Math.max(shoreAt(d.x - hx), shoreAt(d.x), shoreAt(d.x + hx)); d.y = clamp(Math.max(d.y, sh + 20 + hy), 0, YL - hy - 5); delete d.isl; delete d.xs; delete d.ys; }
  if (d.type === 'grass') { if (d.y2 - d.y1 < 8) { d.y1 = DUNE_TOE - 4; d.y2 = DUNE_TOE + 16; } d.y = (d.y1 + d.y2) / 2; d.t0 = S.t; delete d.box; delete d.ys; }
  addStructure(d);
}
function addStructure(d) {
  const s = Object.assign({ id: S.nextId++ }, d);
  if (isStem(s)) { s.face = clamp(Math.round(s.x / DX), 1, N - 1); s.x = s.face * DX; s.byp = 1; }
  if (s.type === 'seawall') { s.i1 = clamp(Math.floor(s.x1 / DX), 0, N - 1); s.i2 = clamp(Math.floor(s.x2 / DX), 0, N - 1); }
  if (s.type === 'river') { s.cell = clamp(Math.floor(s.x / DX), 0, N - 1); if (!s.w) s.w = 60; }
  S.structures.push(s); placed(); refreshTerms();
  const before = S.nests.length; S.nests = S.nests.filter(n => !nestBlocked(n.x, nestHW(n)));
  if (S.nests.length < before && !S.silent) toast('A nesting area was in the way, so it was moved off the beach.');
}
function nestBlocked(x, hw, self) {
  if (self !== undefined && S.nests.some(n => n !== self && Math.abs(n.x - x) < hw + nestHW(n) + 10)) return true;
  return S.structures.some(s => (isStem(s) && Math.abs(s.x - x) < hw + 8) || (s.type === 'seawall' && x + hw > s.x1 && x - hw < s.x2) || (s.type === 'river' && Math.abs(s.x - x) < riverBank(s) + hw));
}
function toast(msg) {
  const box = $('toasts'); if (!box) return;
  while (box.children.length > 2) box.firstChild.remove();
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; box.appendChild(t);
  setTimeout(() => t.classList.add('out'), 3400); setTimeout(() => t.remove(), 4000);
}
function placed() { if (!S.placed) { S.placed = true; document.getElementById('hint').hidden = true; } }
function nourish(X) {
  const V = S.vol, sig0 = 120, Dd = Dact();
  for (let i = 0; i < N; i++) { const x = (i + 0.5) * DX; S.yls[i] += V / (D1f() * sig0 * Math.sqrt(2 * Math.PI)) * Math.exp(-((x - X) ** 2) / (2 * sig0 * sig0)); }
  S.fills.push({ x: X, V, t: S.t }); S.sandAdded += V;
  fx.push({ x: X, t0: performance.now() / 1000, label: '+' + fmtVol(V) + ' m³' });
  if (!S.silent) toast(`Beep beep! ${fmtVol(V)} m³ of sand delivered.`);
  placed(); totals(); refreshTerms(true);
}
function eraseAt(p) {
  let best = null, bd = 30;
  const seg = (x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1, t = clamp(((p.X - x1) * dx + (p.Y - y1) * dy) / L, 0, 1); return Math.hypot(p.X - x1 - t * dx, p.Y - y1 - t * dy); };
  for (const s of S.structures) {
    let d = 1e9;
    if (isStem(s)) { d = seg(s.x, STEM_ROOT, s.x, s.tip); const hsp = headSpan(s); if (hsp) d = Math.min(d, seg(hsp[0], s.tip, hsp[1], s.tip)); }
    else if (s.type === 'island') d = inIsland(s, p.X, p.Y, 1.2) ? 0 : 1e9;
    else if (s.type === 'grass') d = p.X >= s.x1 && p.X <= s.x2 && p.Y >= s.y1 - 4 && p.Y <= s.y2 + 4 ? 0 : 1e9;
    else if (s.type === 'breakwater' || s.type === 'seawall') d = seg(s.x1, s.y, s.x2, s.y);
    else if (s.type === 'river') d = seg(s.x, 0, s.x, shoreAt(s.x));
    if (d < bd) { bd = d; best = s; }
  }
  const mi = S.mounds.findIndex(m => Math.abs(m.x - p.X) < MSX && Math.abs(m.y - p.Y) < MSY);
  if (mi >= 0 && !best) { S.mounds.splice(mi, 1); return; }
  let bestNest = null;
  for (const n of S.nests) { const hw = nestHW(n); const d = p.X >= n.x - hw && p.X <= n.x + hw && p.Y > DUNE_TOE - 6 && p.Y < nestBack(n.x) + 6 + (n.d ?? 24) ? 0 : seg(n.x - hw, DUNE_TOE + 12, n.x + hw, DUNE_TOE + 12); if (d < bd) { bd = d; bestNest = n; } }
  if (bestNest) { S.nests = S.nests.filter(n => n !== bestNest); return; }
  if (best) { S.structures = S.structures.filter(s => s !== best); scatterParticles(); refreshTerms(); }
}
cv.addEventListener('pointerdown', e => {
  const p = worldFromEvent(e);
  if (S.tool === 'inspect') { const hit = pickAt(p); if (hit) openEditor(hit, e); else closeEditor(); return; }
  if (S.tool === 'erase') { eraseAt(p); return; }
  if (S.tool === 'nourish') { if (p.Y > shoreAt(p.X) + 8) nourishOffshore(snapX(p.X), p.Y); else nourish(snapX(p.X)); return; }
  if (S.tool === 'river') { addStructure({ type: 'river', x: snapX(p.X), w: S.riverW, q: S.rq }); toast(`A new river, ${S.riverW} m wide, bringing ${fmtVol(S.rq)} m³ of sand a year.`); return; }
  if (S.tool === 'build') {
    const h = S.houses.filter(h => houseVisible(h)).sort((a, b) => Math.abs(a.x - p.X) - Math.abs(b.x - p.X))[0];
    if (h && Math.abs(h.x - p.X) < 50) { if (h.gone) rebuild(h); else toast('That house is still standing.'); }
    return;
  }
  if (S.tool === 'nest') { draft = { type: 'nest', xs: p.X, ys: p.Y, x1: p.X - 46, x2: p.X + 46, d: 24, dragged: false }; cv.setPointerCapture(e.pointerId); return; }
  draft = makeDraft(S.tool, p);
  if (draft) cv.setPointerCapture(e.pointerId);
});
cv.addEventListener('pointermove', e => {
  const p = worldFromEvent(e);
  if (draft) { tip.hidden = true; updateDraft(p); return; }
  showTip(e, p);
});
cv.addEventListener('pointerup', e => { if (draft) { updateDraft(worldFromEvent(e)); commitDraft(); } });
cv.addEventListener('pointercancel', () => { draft = null; });
cv.addEventListener('pointerleave', () => { tip.hidden = true; });
const tip = document.getElementById('tip');
function showTip(e, p) {
  const r = stage.getBoundingClientRect();
  const sh = shoreAt(p.X), q = faceQ(p.X), width = sh - DUNE_TOE, i = clamp(Math.floor(p.X / DX), 0, N - 1);
  const nest = S.nests.find(n => Math.abs(n.x - p.X) < nestHW(n) && p.Y < nestBack(n.x) + 4 + (n.d ?? 24) && p.Y > DUNE_TOE - 10);
  const nestTxt = nest ? `<br><b>Shorebird nesting area</b>: ${nest.pairs} plover pair${nest.pairs > 1 ? 's' : ''} (room for ${nestCap(nest)}), ${Math.round(2 * nestHW(nest))} m long, ${{ ok: 'safe', risk: 'at risk (narrow beach)', lost: 'lost (no dry beach)' }[nestStatus(nest)]}${nest.washed && inSeason() ? ', washed out this season' : ''}` : '';
  const where = `<span class="mono">x = ${Math.round(p.X)} m</span>`;
  const grass = S.structures.find(st => st.type === 'grass' && p.X >= st.x1 && p.X <= st.x2);
  const grassTxt = grass ? (shoreAt(p.X) >= DUNE_TOE + 2 ? `<br>Dune grass here: storms erode the beach and dune ${Math.round(VEG_B * grassDensity(grass) * 100)}% slower (40% once fully grown)` + `<br>${Math.round(grassDensity(grass) * 100)}% cover, ${(grass.x2 - grass.x1).toFixed(0)} m long` + (S.dune[cellOf(p.X)] < -0.5 ? `; new foredune ${(-S.dune[cellOf(p.X)]).toFixed(0)} m out onto the beach` : '') : '<br>Dune grass here has been washed out') : '';
  const onWall = S.structures.find(st => st.type === 'seawall' && p.X >= st.x1 && p.X <= st.x2 && Math.abs(p.Y - st.y) < 8);
  const onHead = S.structures.find(st => st.type === 'headland' && Math.abs(p.X - st.x) < 45 && p.Y < st.tip + 6) ;
  const cell = cellOf(p.X), dn = S.dune[cell], faceY = DUNE_TOE - dn;
  const duneTxt = dn > 0.6 ? `<br>Storm waves have cut the dune back ${dn.toFixed(1)} m${dn >= DUNE_W - 0.5 ? ' (it is gone!)' : ''}` : '';
  const overTxt = S.over[cell] > 0.05 ? '<br>Waves have washed over the dune here' : '';
  const onRock = S.structures.find(st => (isStem(st) && st.type !== 'headland' && Math.abs(p.X - st.x) < 12 && p.Y > STEM_ROOT && p.Y < st.tip + 6) || (st.type === 'breakwater' && p.X > st.x1 && p.X < st.x2 && Math.abs(p.Y - st.y) < 10) || (headSpan(st) && Math.abs(p.Y - st.tip) < 10 && p.X >= headSpan(st)[0] - 4 && p.X <= headSpan(st)[1] + 4));
  const river = S.structures.find(st => st.type === 'river' && Math.abs(p.X - st.x) < st.w / 2 && p.Y < sh);
  const isl = S.structures.find(st => st.type === 'island' && inIsland(st, p.X, p.Y, 1.1));
  const mound = S.mounds.find(m => Math.abs(m.x - p.X) < MSX * 1.2 && Math.abs(m.y - p.Y) < MSY * 1.5);
  if (isl) {
    const gap = islandFront(isl, isl.x) - shoreAt(isl.x);
    tip.innerHTML = `<b>Island</b> · ${where}<br>${Math.round(2 * isl.rx)} m long and ${Math.round(2 * isl.ry)} m wide, ${Math.max(0, gap).toFixed(0)} m from the beach<br>${gap < 8 ? 'A tombolo now joins it to the beach' : 'Waves bend around it; the beach behind it builds out'}`;
  } else if (mound) {
    tip.innerHTML = `<b>Sand dumped offshore</b> · ${where}<br>${fmtVol(mound.V)} m³ left, ${(mound.h || 0).toFixed(1)} m deep<br>${mound.stuck ? 'Below the closure depth: waves can\'t move it' : 'Waves are pushing it toward the beach'}`;
  } else if (onHead) {
    tip.innerHTML = `<b>Rocky headland</b> · ${where}<br>Blocks waves from its side, so the beach in its lee is calm, and sand only gets around it once the beach has built out to its tip. Waves bounce off it, making them bigger on the beach just beside it.`;
  } else if (onRock) {
    const name = { groin: 'Groin', jetty: 'Jetty', tgroin: 'T-groin', spur: 'Spur', breakwater: 'Breakwater' }[onRock.type];
    tip.innerHTML = `<b>${name}</b> · ${where}` + (isStem(onRock) ? `<br>Sticks out ${Math.max(0, onRock.tip - sh).toFixed(0)} m past the shoreline<br>Sand bypassing it: ${Math.round((onRock.byp ?? 1) * 100)}%` : `<br>${(onRock.y - sh).toFixed(0)} m offshore`) + (onRock.type === 'jetty' ? '<br>Reflects waves onto the beach just updrift' : '');
  } else if (onWall) {
    tip.innerHTML = `<b>Seawall</b> · ${where}<br>Dry beach in front: ${Math.max(0, sh - onWall.y).toFixed(0)} m`;
  } else if (river) {
    tip.innerHTML = `<b>River</b> · ${where}<br>${river.w} m wide, bringing ${fmtVol(river.q)} m³ of sand a year` + (riverCells(river).jettied ? '<br>(its sand goes out past the jetties)' : '');
  } else if (p.Y > sh) {
    const d = p.Y - sh, wid = Math.max(3, S.y2[i] - S.yls[i]), depth = d < wid ? H1() * Math.pow(d / wid, 2 / 3) : Aprof() * Math.pow(d - wid + Weq0(), 2 / 3), inSurf = d < surfWidthAt(p.X);
    tip.innerHTML = `<b>Water</b> · ${where}<br>${d.toFixed(0)} m from the shoreline, about ${depth.toFixed(1)} m deep<br>${inSurf ? `In the surf zone: waves breaking at ${(Hc[i] || 0).toFixed(2)} m, ${Math.abs(WF.th[i] * 180 / Math.PI).toFixed(0)}° to the beach<br>Sand drifting ${fmtQ(q)}` : 'Beyond the breakers'}${(() => { const n = clamp(Math.round(p.Y / WFDX), 0, WNY - 1) * WNX + clamp(Math.round(p.X / WFDX), 0, WNX - 1); return WF.draw[n] && WF.kd[n] < 0.9 ? `<br>Sheltered: waves ${Math.round((1 - WF.kd[n]) * 100)}% smaller` : WF.draw[n] && WF.kd[n] > 1.03 ? `<br>Reflected waves: ${Math.round((WF.kd[n] - 1) * 100)}% bigger` : ''; })()}<br><span style="opacity:.75">Line 2 (the ${H1().toFixed(1)} m depth contour) is ${Math.max(0, S.y2[i] - S.yls[i]).toFixed(0)} m offshore here</span>`;
  } else if (p.Y < DUNE_TOE) {
    const hs = S.houses.find(h => Math.abs(h.x - p.X) < 20);
    const lot = p.Y >= 14 && p.Y < 42 && hs ? (hs.gone ? '<b>Empty lot</b>' : S.t - (hs.flood ?? -9) < 0.6 ? '<b>House</b> (flooded by overwash)' : '<b>House</b>') : null;
    const wid = sh - faceY;
    tip.innerHTML = `${p.Y < 14 ? '<b>Road</b>' : lot ? lot : p.Y < 42 ? '<b>Houses</b>' : p.Y > faceY ? '<b>Bare sand</b> where the dune was' : '<b>Dunes</b>'} · ${where}<br>Dry beach in front of the dune: ${Math.max(0, wid).toFixed(0)} m${duneTxt}${overTxt}${grassTxt}${nestTxt}`;
  } else {
    const wid = sh - faceY, ht = Math.max(0, wid - S.tideAmp / BETA_F);
    tip.innerHTML = `<b>Beach</b> · ${where}<br>Dry beach ${Math.max(0, wid).toFixed(0)} m wide at mid-tide, ${ht.toFixed(0)} m at high tide (${(sh - S.y0[cell] >= 0 ? '+' : '−') + Math.abs(sh - S.y0[cell]).toFixed(1)} m since the start)<br>Sand drifting ${fmtQ(q)}${duneTxt}${grassTxt}${nestTxt}`;
  }
  if (S.tool === 'inspect' && pickAt(p)) tip.innerHTML += '<br><b>Click it to change its size</b>';
  tip.style.left = Math.min(e.clientX - r.left, r.width - 280) + 'px'; tip.style.top = Math.min(e.clientY - r.top, r.height - 130) + 'px';
  tip.hidden = false;
}

// ---------- formatting ----------
function fmtVol(v) { const a = Math.abs(v); return a >= 1e6 ? (a / 1e6).toFixed(2) + 'M' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : Math.round(a).toString(); }
const leftDir = () => compass(S.normal - 90), rightDir = () => compass(S.normal + 90);
function fmtQ(q) { return Math.abs(q) < 500 ? 'about 0' : (q > 0 ? `toward ${rightDir()} → ` : `← toward ${leftDir()} `) + fmtVol(q) + ' m³/yr'; }
function compass(deg) { const n = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW']; return n[((Math.round(deg / 22.5) % 16) + 16) % 16]; }
const WIND8 = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
const word8 = deg => WIND8[((Math.round(deg / 45) % 8) + 8) % 8];
function plainDrift(q) {
  if (Math.abs(q) < 3000) return 'Sand is barely moving';
  const toRight = q > 0, dir = word8(S.normal + (toRight ? 90 : -90)), fast = Math.abs(q) > 100000 ? ' fast' : '';
  return toRight ? `Sand is moving${fast} ${dir} →` : `← Sand is moving${fast} ${dir}`;
}
const sgn = v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(1);

// ---------- controls ----------
const $ = id => document.getElementById(id);
const h0 = $('h0'), per = $('per'), slr = $('slr'), vol = $('vol'), k1 = $('k1'), d50 = $('d50'), hsIn = $('hs');
function setMode(m) {
  S.mode = m;
  $('modeSeg').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === m));
  const notes = {
    cycle: 'Waves change with the months: big from the ENE in winter, small from the SSE in summer.',
    winter: 'Winter waves all year: big, from the ENE. The calendar still runs.',
    spring: 'Spring waves all year: moderate, from the east. The calendar still runs.',
    summer: 'Summer waves all year: small, from the SSE. The calendar still runs.',
    fall: 'Fall waves all year: moderate, from the SE to E. The calendar still runs.',
    custom: 'Your own waves: set the direction, height, and period below.'
  };
  $('modeNote').textContent = notes[m];
  $('waveTag').textContent = m === 'cycle' ? 'Year-round waves' : m === 'custom' ? 'Custom waves' : { winter: '', spring: '', summer: '', fall: '' }[m] + ' ' + m[0].toUpperCase() + m.slice(1) + ' waves all year';
}
$('modeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.mode); });
function toCustom() { if (S.mode !== 'custom') { const b = siteBase(); S.H0 = b.H0; S.T = b.T; S.th = Math.round(b.th); setMode('custom'); } }
h0.addEventListener('input', () => { toCustom(); S.H0 = +h0.value; });
per.addEventListener('input', () => { toCustom(); S.T = +per.value; });
slr.addEventListener('input', () => { S.slr = +slr.value; refreshTerms(); });
$('tide').addEventListener('input', () => { S.tideAmp = +$('tide').value; });
function setSeg(id, attr, v) { $(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset[attr] === v)); }
$('timingSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { S.timing = b.dataset.timing; setSeg('timingSeg', 'timing', S.timing); } });
vol.addEventListener('input', () => { S.vol = +vol.value; });
$('rq').addEventListener('input', () => {
  S.rq = +$('rq').value;
  const last = [...S.structures].reverse().find(s => s.type === 'river');
  if (last) { last.q = S.rq; refreshTerms(true); }
});
$('rw').addEventListener('input', () => {
  S.riverW = +$('rw').value;
  const last = [...S.structures].reverse().find(s => s.type === 'river');
  if (last) { last.w = S.riverW; refreshTerms(true); }
});
k1.addEventListener('input', () => { S.K1 = +k1.value; });
d50.addEventListener('input', () => { S.d50 = +d50.value; });
hsIn.addEventListener('input', () => { S.hstar = +hsIn.value; });
$('nrm').addEventListener('input', () => { S.normal = +$('nrm').value; updateFrameNote(); });
$('trn').addEventListener('input', () => { S.turn = +$('trn').value; });
$('expo').addEventListener('input', () => { S.expo = +$('expo').value; });
function updateFrameNote() {
  $('frameNote').textContent = `The beach faces ${compass(S.normal)} (${Math.round(S.normal)}°): ${leftDir()} is to the left, ${rightDir()} to the right, open ocean at the top.`;
}
// speed slider: logarithmic, from 1 year every 30 s up to 2 years per second
const SP_MIN = 1 / 30, SP_MAX = 2;
const spFrom = v => SP_MIN * Math.pow(SP_MAX / SP_MIN, v / 1000);
const spTo = sp => Math.round(1000 * Math.log(sp / SP_MIN) / Math.log(SP_MAX / SP_MIN));
function speedLabel(sp) {
  if (sp < 0.95) { const s = 1 / sp; return `1 year every ${s >= 10 ? Math.round(s) : s.toFixed(1)} s`; }
  return `${sp < 1.05 ? '1 year' : sp.toFixed(1) + ' years'} per second`;
}
const SPEED_STEPS = [1 / 30, 1 / 15, 1 / 8, 1 / 4, 1 / 2, 1, 2];   // years per second
function setSpeed(sp) {
  S.speed = sp; const r = $('speed'); r.value = spTo(sp); r.setAttribute('aria-valuetext', speedLabel(sp));
  if (HIST.ready) histUI(); else $('speedo').textContent = speedLabel(sp);
}
// the speed slider runs smoothly from 1 year every 30 s to 2 years per second (log scale); Fast-forward jumps between steps
$('speed').addEventListener('input', e => setSpeed(spFrom(+e.target.value)));
function nextSpeed() {
  const k = SPEED_STEPS.findIndex(v => v > S.speed * 1.01);
  setSpeed(k < 0 ? SPEED_STEPS[0] : SPEED_STEPS[k]);
  toast(k < 0 ? `Back to the slowest speed: ${speedLabel(S.speed)}` : `Faster: ${speedLabel(S.speed)}`);
}
function setPlaying(v) {
  if (v && !S.playing && S.t === 0) toast('And we\'re off!');
  S.playing = v;
  $('btnStart').disabled = v; $('btnPause').disabled = !v; $('btnStart').classList.toggle('pulse', !v && S.t === 0);
  if (v) markStep('start');
  if (typeof fsBarUI === 'function' && HIST.ready) fsBarUI();
  $('runStatus').innerHTML = v ? '<b>Running.</b> Sand is moving; time is passing.' : (S.t > 0 ? '<b>Paused.</b> Waves still animate, but the beach and clock are frozen.' : '<b>Ready.</b> Add structures now, then press Start.');
}
$('btnStart').addEventListener('click', () => setPlaying(true));
$('btnPause').addEventListener('click', () => setPlaying(false));
// Undo and Remove all live in the Basics row of the Build box
(function () {
  const row = toolbar.querySelector('.tool-group .tg-btns'); if (!row) return;
  const mk = (id, txt, title, fn, first) => { const b = document.createElement('button'); b.type = 'button'; b.id = id; b.className = 'btn tool-act' + (first ? ' first' : ''); b.textContent = txt; b.title = title; b.addEventListener('click', fn); row.appendChild(b); };
  mk('btnUndo', 'Undo', 'Remove the last thing you built', () => { S.structures.pop(); scatterParticles(); refreshTerms(); }, true);
  mk('btnClear', 'Remove all', 'Remove every structure', () => { S.structures = []; scatterParticles(); refreshTerms(); });
})();
$('btnReset').addEventListener('click', () => { endChallenge(null); resetBeach(); refreshTerms(); });
$('btnNoreaster').addEventListener('click', () => startStorm('noreaster'));
$('btnNoreaster2').addEventListener('click', () => startStorm('noreaster'));
// the Weather tab's nor'easter button follows the bar's one (both are off while a storm is on)
new MutationObserver(() => { $('btnNoreaster2').disabled = $('btnNoreaster').disabled; }).observe($('btnNoreaster'), { attributes: true, attributeFilter: ['disabled'] });
$('btnTropical').addEventListener('click', () => startStorm('tropical'));
function startStorm(k) {
  if (S.storm) return;
  markStep('storm');
  const def = STORMS[k], dur = def.days / 365, tPeak = S.t + dur / 2;
  const tHW = S.timing === 'high' ? tPeak : S.timing === 'low' ? tPeak + TIDE_P / 2 : tPeak + Math.random() * TIDE_P;
  S.storm = { def, t0: S.t, dur, tHW }; S.storms++;
  const when = S.timing === 'high' ? ' It peaks at high tide!' : S.timing === 'low' ? ' Luckily it peaks at low tide.' : '';
  toast((k === 'noreaster' ? 'Nor\'easter incoming!' : 'Tropical storm incoming!') + when);
  $('btnNoreaster').disabled = $('btnTropical').disabled = true;
  setPlaying(true);
  refreshTerms(true);
}
function onStormEnd() { toast('The storm has passed. Watch the beach slowly heal.'); $('btnNoreaster').disabled = $('btnTropical').disabled = false; $('stormBanner').hidden = true; setTimeout(() => refreshTerms(), 0); }

// the wave picture beside the dial: a single (Gaussian) wave hump at the chosen height, with a width that grows with
// the period (deep-water wavelength L = gT²/2π), and a 0–3 m scale on the left so the height reads at a glance
let wavePicKey = '';
function drawWavePic(H, T) {
  const key = H.toFixed(2) + '|' + T.toFixed(1); if (key === wavePicKey) return; wavePicKey = key;
  // speed is set by the period and the depth, not chosen: c = gT/2π offshore, about √(g h) where the wave breaks
  const c0 = g * T / (2 * Math.PI), Hb = 0.39 * Math.pow(g, 0.2) * Math.pow(T * H * H, 0.4), cb = Math.sqrt(g * Hb / GAMMA);
  $('waveSpeed').innerHTML = `<span>Velocity: ${Math.round(c0)} m/s offshore ·</span> <span>${cb.toFixed(1)} m/s breaking</span>`;   // one centered line where it fits; wraps only at the dot
  $('waveSpeed').title = 'Wave speed is set by the period and the water depth: gT/2π offshore, about √(g h) where the wave breaks';
  const sea = 133, k = 26, A = H * k, sig = 8 + (T - 4) * 3.2, L = g * T * T / (2 * Math.PI), x0 = 140;
  let d = `M 34 ${sea}`;
  for (let x = 34; x <= 236; x += 2) d += ` L ${x} ${(sea - A * Math.exp(-((x - x0) ** 2) / (2 * sig * sig))).toFixed(1)}`;
  const crest = d;
  d += ` L 236 150 L 34 150 Z`;
  let ticks = '';
  for (let m = 0; m <= 3; m++) ticks += `<line x1="22" y1="${sea - m * k}" x2="28" y2="${sea - m * k}" class="wp-tick"/><text x="18" y="${sea - m * k + 4}" text-anchor="end" class="wp-lbl">${m}</text>`;
  const top = sea - A, half = sea - A / 2, w = sig * 2.355;
  $('wavePic').innerHTML = `<defs><clipPath id="wpClip"><rect x="0" y="0" width="240" height="150" rx="12"/></clipPath></defs>
    <g clip-path="url(#wpClip)"><rect x="0" y="0" width="240" height="150" class="wp-sky"/>
    <path d="${d}" class="wp-sea"/><path d="${crest}" class="wp-crest"/></g>
    <line x1="28" y1="${sea - 3 * k}" x2="28" y2="${sea}" class="wp-tick"/>${ticks}<text x="8" y="16" class="wp-lbl">m</text>
    <line x1="${x0}" y1="${sea}" x2="${x0}" y2="${top + 2}" class="wp-dim"/><path d="M ${x0 - 4} ${top + 7} L ${x0} ${top + 1} L ${x0 + 4} ${top + 7}" class="wp-dim"/>
    <line x1="${x0 - w / 2}" y1="${half}" x2="${x0 + w / 2}" y2="${half}" class="wp-dim wp-dash"/>
    <text x="${x0}" y="${top - 6}" text-anchor="middle" class="wp-val">H = ${H.toFixed(1)} m</text>
    <text x="232" y="18" text-anchor="end" class="wp-val">T = ${T.toFixed(1)} s</text>
    <text x="232" y="33" text-anchor="end" class="wp-lbl">wavelength L ≈ ${Math.round(L)} m</text>`;
}
// wave direction dial
const dial = $('dial'), DC = { x: 120, y: 128, r: 92 };
(function ticks() {
  let s = '';
  for (let a = -75; a <= 75; a += 15) { const t = rad(a); s += `<line class="tick" x1="${DC.x - 80 * Math.sin(t)}" y1="${DC.y - 80 * Math.cos(t)}" x2="${DC.x - 100 * Math.sin(t)}" y2="${DC.y - 100 * Math.cos(t)}"/>`; }
  $('dialTicks').innerHTML = s;
})();
function drawDial(th) {
  const t = rad(th), kx = DC.x - DC.r * Math.sin(t), ky = DC.y - DC.r * Math.cos(t);
  const ex = DC.x - 26 * Math.sin(t), ey = DC.y - 26 * Math.cos(t);
  $('dialKnob').setAttribute('cx', kx); $('dialKnob').setAttribute('cy', ky);
  const a = $('dialArrow'); a.setAttribute('x1', kx); a.setAttribute('y1', ky); a.setAttribute('x2', ex); a.setAttribute('y2', ey);
  const ux = Math.sin(t), uy = Math.cos(t); // direction toward knob
  const tipx = DC.x - 16 * Math.sin(t), tipy = DC.y - 16 * Math.cos(t), bx2 = DC.x - 30 * Math.sin(t), by2 = DC.y - 30 * Math.cos(t);
  $('dialHead').setAttribute('d', `M ${tipx} ${tipy} L ${bx2 + 7 * uy} ${by2 - 7 * ux} L ${bx2 - 7 * uy} ${by2 + 7 * ux} Z`);
  let cr = '';
  for (let k = -1; k <= 1; k++) { const cx = DC.x - (DC.r - 22 + k * 14) * Math.sin(t), cy = DC.y - (DC.r - 22 + k * 14) * Math.cos(t); cr += `<line class="crest" x1="${cx - 14 * Math.cos(t)}" y1="${cy + 14 * Math.sin(t)}" x2="${cx + 14 * Math.cos(t)}" y2="${cy - 14 * Math.sin(t)}"/>`; }
  $('dialCrests').innerHTML = cr;
  dial.setAttribute('aria-valuenow', Math.round(th));
  const comp = S.normal - th;
  $('dirBig').textContent = 'from ' + compass(comp);
  $('dirSmall').textContent = `${Math.round(((comp % 360) + 360) % 360)}° · ${Math.abs(Math.round(th))}° ${th > 0.5 ? 'from the ' + leftDir() + ' side' : th < -0.5 ? 'from the ' + rightDir() + ' side' : 'straight on'}`;
  $('dlL').textContent = leftDir(); $('dlC').textContent = compass(S.normal); $('dlR').textContent = rightDir();
}
let dialDrag = false;
function dialFromEvent(e) {
  const r = dial.getBoundingClientRect(), vx = (e.clientX - r.left) / r.width * 240, vy = (e.clientY - r.top) / r.height * 150;
  const th = clamp(Math.atan2(DC.x - vx, DC.y - vy) * 180 / Math.PI, -75, 75);
  toCustom(); S.th = Math.round(th);
}
dial.addEventListener('pointerdown', e => { dialDrag = true; dial.setPointerCapture(e.pointerId); dialFromEvent(e); });
dial.addEventListener('pointermove', e => { if (dialDrag) dialFromEvent(e); });
dial.addEventListener('pointerup', () => { dialDrag = false; });
dial.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { toCustom(); S.th = clamp(S.th + 5, -75, 75); e.preventDefault(); }
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { toCustom(); S.th = clamp(S.th - 5, -75, 75); e.preventDefault(); }
});

// experiments
document.querySelectorAll('[data-exp]').forEach(b => b.addEventListener('click', () => runExperiment(b.dataset.exp)));
function runExperiment(k) {
  endChallenge(null);
  S.structures = []; S.storm = null; $('btnNoreaster').disabled = $('btnTropical').disabled = false;
  S.slr = 2; S.y0.fill(Y0);
  if (k === 'groins') { setMode('winter'); [450, 650, 850, 1050].forEach(x => addStructure({ type: 'groin', x, tip: Y0 + 130 })); }
  if (k === 'jetty') { setMode('cycle'); addStructure({ type: 'jetty', x: 900, tip: Y0 + 320 }); addStructure({ type: 'river', x: 960, w: 60, q: 40000 }); }
  if (k === 'salient') { setMode('custom'); S.H0 = 1.2; S.T = 9; S.th = 0; addStructure({ type: 'breakwater', x1: 620, x2: 860, y: Y0 + 120 }); }
  if (k === 'squeeze') { setMode('winter'); S.slr = 15; addStructure({ type: 'groin', x: 420, tip: Y0 + 140 }); addStructure({ type: 'seawall', x1: 600, x2: 1150, y: DUNE_TOE + 2 }); }
  slr.value = S.slr;
  resetBeach(); placed(); refreshTerms();
  try { stage.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); } catch (e) {}
  setPlaying(true);
}

// ---------- Maine beach presets ----------
// Each place is a stylised 1.5 km stretch. Structure sizes and positions are approximate; the wave
// settings are teaching estimates (normal = direction the beach faces; turn = clockwise bending of
// the offshore waves by headlands and the bay; expo = offshore wave-height factor).
const FT = 0.3048;
// dbw: mean high-tide dry beach width (m) along the stretch, from Maine Geological Survey beach mapping (2017–2025 means,
// MGS_Beach_Mapping layer 3), read as [x, width] points. The starting shoreline (mean sea level) sits that far in front of
// the dune toe plus the extra beach uncovered between high tide and mid-tide.
const sh0 = x => S.y0[cellOf(x)];
const lerpPts = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let k = 1; k < pts.length; k++) if (x <= pts[k][0]) { const [a, A] = pts[k - 1], [b, B] = pts[k]; return A + (B - A) * (x - a) / (b - a); } return pts[pts.length - 1][1]; };
const PLACES = {
  generic: { nests: [[230, 2], [570, 1], [930, 2], [1270, 1]], name: 'Generic beach', normal: 90, turn: 0, expo: 1, d50: 0.3, hstar: 8, K1: 0.2, build: () => {},
    blurb: 'A straight, open beach with nothing built on it yet. A blank sandbox.' },
  campEllis: { nests: [[140, 1], [380, 1]], name: 'Camp Ellis', normal: 78, turn: 0, expo: 0.45, d50: 0.2, hstar: 7, K1: 0.2, chicks: 3 / 13,
    dbw: [[0, 22], [200, 20], [500, 5], [700, 2], [1240, 1]],
    build: () => {
      addStructure({ type: 'jetty', x: 1250, tip: YL - 25 });
      addStructure({ type: 'river', x: 1340, w: 160, q: 13000, bridge: false, marsh: false });
      addStructure({ type: 'jetty', x: 1430, tip: YL - 55 });
      addStructure({ type: 'seawall', x1: 930, x2: 1240, y: DUNE_TOE + 2 });
    },
    blurb: 'Saco, at the south end of Saco Bay. The Saco River reaches the sea at the SSE end between its north jetty (about 6,600 ft or 2 km long, finished in the 1930s; here it is cut off at the edge of the map) and south jetty (about 4,800 ft). Sand drifts north along the bay (about 15,000–20,000 m³ a year in the UNE model), so the beach beside the jetty gets no new supply and has eroded for over a century (about 1 m a year); riprap now fronts many homes, and Maine Geological Survey mapping finds almost no dry sand at high tide along the jetty end (0–3 m), widening to about 22 m toward Ferry Beach. The river brings roughly 10,000–17,000 m³ of sand a year, but most is carried out past the jetties instead of feeding the beach. Waves are gentle most of the time (UNE buoy: mean 0.4 m, energy-weighted direction 81°), and all storms come from the E–ENE. The river fills the whole gap between the two jetties; there is no bridge at the mouth. Plovers nest toward Ferry Beach; the Camp Ellis–Pine Point stretch had 13 pairs in 2025 but fledged only 3 chicks, so plovers here raise about 0.23 chicks per pair (too few to keep the colony going).' },
  campEllisSpur: { nests: [[140, 1], [380, 1]], name: 'Camp Ellis + spur jetty', normal: 78, turn: 0, expo: 0.45, d50: 0.2, hstar: 7, K1: 0.2, chicks: 3 / 13,
    dbw: [[0, 22], [200, 20], [500, 5], [700, 2], [1240, 1]],
    build: () => {
      addStructure({ type: 'jetty', x: 1250, tip: YL - 25 });
      addStructure({ type: 'breakwater', x1: 1250 - 750 * FT, x2: 1246, y: sh0(1150) + 150 });
      addStructure({ type: 'river', x: 1340, w: 160, q: 13000, bridge: false, marsh: false });
      addStructure({ type: 'jetty', x: 1430, tip: YL - 55 });
      addStructure({ type: 'seawall', x1: 930, x2: 1240, y: DUNE_TOE + 2 });
    },
    fill: { x: 1150, V: 56000 },
    blurb: 'Camp Ellis with the Army Corps\' 750-ft (230 m) spur jetty, built off the north jetty and running parallel to shore (construction began in 2026, due to finish in August 2027). It shelters the beach behind it. The first nourishment (about 73,000 yd³, 56,000 m³) is planned for 2028 and is already placed here.' },
  oob: { nests: [[240, 1], [1250, 1]], name: 'Old Orchard Beach', normal: 125, turn: 47, expo: 0.65, d50: 0.2, hstar: 7, K1: 0.2,
    dbw: [[0, 30], [600, 28], [1500, 33]],
    build: () => { addStructure({ type: 'seawall', x1: 520, x2: 1050, y: DUNE_TOE + 2 }); },
    blurb: 'The middle of Saco Bay: a wide, flat, fine-sand beach. Seawalls and riprap back its most built-up stretch. The Pier stands on open piles, so sand passes under it and it is not modeled. Net drift in Saco Bay is toward the north. The high-tide beach is about 28–35 m wide (MGS).' },
  pinePoint: { nests: [[420, 2], [700, 2], [1020, 1]], name: 'Pine Point', normal: 135, turn: 57, expo: 0.6, d50: 0.2, hstar: 7, K1: 0.2, chicks: 3 / 13,
    dbw: [[200, 21], [450, 24], [750, 27], [1100, 23], [1500, 19]],
    build: () => { addStructure({ type: 'jetty', x: 200, tip: sh0(260) + 180 }); addStructure({ type: 'river', x: 100, w: 110, q: 5000, bridge: false, marsh: false }); },
    blurb: 'Scarborough, at the north end of Saco Bay, beside the Scarborough River jetty (1962, about 800 ft or 245 m long, extending seaward from Pine Point). Sand drifting north along the bay piles up against the jetty. The high-tide beach is about 19–27 m wide (MGS). Plovers use the Camp Ellis–Pine Point rate of 0.23 chicks per pair from 2025.' },
  wells: { nests: [[520, 2], [620, 3], [760, 2]], name: 'Wells Beach', normal: 113, turn: 35, expo: 0.9, d50: 0.25, hstar: 8, K1: 0.2, chicks: 45 / 23,
    dbw: [[0, 4], [295, 3], [435, 50], [700, 45], [1000, 35], [1200, 24], [1350, 10], [1500, 6]],
    build: () => {
      addStructure({ type: 'jetty', x: 300, tip: sh0(470) + 190 });
      addStructure({ type: 'river', x: 365, w: 110, q: 2000, bridge: false });
      addStructure({ type: 'jetty', x: 430, tip: sh0(470) + 210 });
      addStructure({ type: 'seawall', x1: 850, x2: 1440, y: DUNE_TOE + 2 });
    },
    blurb: 'Wells Harbor\'s twin rubble jetties (built 1961–65; the north one about 2,000 ft and the south one about 2,200 ft long in total, 425 ft or 130 m apart, ending about 8 ft below low water) guard the Webhannet River inlet at the NNE end, with Drakes Island beyond them. A seawall backs much of the developed Wells Beach to the south. The unarmored sand near the jetties is Maine\'s busiest plover beach: 23 pairs fledged 45 chicks in 2025 (about 2 per pair). The high-tide beach is about 45–55 m wide by the jetties and narrows to a few meters at the south end, while Drakes Island just north of the jetties has little dry sand (MGS). That pattern means sand drifts north along Wells Beach and piles up against the south jetty, so the sim\'s waves are set to push sand that way.' },
  kennebunk: { nests: [], name: 'Kennebunk Beach', normal: 155, turn: 70, expo: 0.6, d50: 0.25, hstar: 7, K1: 0.2,
    dbw: [[130, 24], [400, 22], [700, 12], [1000, 7], [1200, 5], [1500, 4]],
    build: () => {
      addStructure({ type: 'jetty', x: 30, tip: sh0(160) + 110 });
      addStructure({ type: 'river', x: 75, w: 70, q: 5000, bridge: false, marsh: false });
      addStructure({ type: 'jetty', x: 120, tip: sh0(160) + 130 });
      addStructure({ type: 'seawall', x1: 200, x2: 1300, y: DUNE_TOE + 2 });
    },
    blurb: 'Gooch\'s, Middle, and Mother\'s beaches along Beach Avenue face south-southeast, with a long seawall behind them. The Kennebunk River reaches the sea at the ENE end between two short stone jetties (the west jetty is about 590 ft or 180 m long after its 1966 extension). Most waves here come from the south-southeast. With the seawall and no dry upper beach, there is no nesting habitat here. Gooch\'s high-tide beach is about 20–27 m wide near the river and only a few meters at the west end (MGS).' },
  ogunquit: { nests: [[280, 3], [600, 3], [920, 3], [1230, 3]], name: 'Ogunquit Beach', normal: 105, turn: 19, expo: 0.9, d50: 0.25, hstar: 8, K1: 0.2,
    dbw: [[0, 36], [500, 35], [1000, 33], [1500, 34]],
    build: () => { addStructure({ type: 'river', x: 1440, w: 45, q: 8000 }); },
    blurb: 'A natural barrier spit with dunes and the Ogunquit River behind it, reaching the sea at the south end. With no hard structures, it is a good control to compare with the others. It is one of Maine\'s main plover beaches (12+ pairs in 2025). The high-tide beach is a steady 33–40 m wide (MGS).' },
  popham: { nests: [[620, 2], [880, 2], [1320, 2]], name: 'Popham Beach', normal: 180, turn: 94, expo: 0.8, d50: 0.3, hstar: 8, K1: 0.2,
    dbw: [[130, 26], [380, 33], [650, 42], [900, 80], [1200, 85], [1330, 46], [1440, 55]],
    build: () => {
      addStructure({ type: 'river', x: 60, w: 140, q: 60000, bridge: false, marsh: false });
      addStructure({ type: 'seawall', x1: 150, x2: 380, y: DUNE_TOE + 2 });
      addStructure({ type: 'island', x: 1100, y: sh0(1100) + 150, rx: 85, ry: 45 });
      addStructure({ type: 'river', x: 1460, w: 40, q: 5000, bridge: false });
    },
    blurb: 'Phippsburg. A south-facing beach between the Kennebec River (E end) and the Morse River (W end). Fox Island, a rock island just offshore, acts like a natural breakwater with a tombolo that comes and goes. A riprap seawall at Hunnewell Beach causes erosion at its end. The beach swings hundreds of feet as the river channels move, which the model can\'t capture. The high-tide beach ranges from about 26 m by the Kennebec to over 85 m near Fox Island (MGS).' }
};
function syncSliders() {
  slr.value = S.slr; vol.value = S.vol; $('rw').value = S.riverW; $('rq').value = S.rq; k1.value = S.K1; d50.value = S.d50; hsIn.value = S.hstar;
  $('nrm').value = S.normal; $('trn').value = S.turn; $('expo').value = S.expo;
  $('tide').value = S.tideAmp;
  setSeg('timingSeg', 'timing', S.timing);
  updateFrameNote();
}
const chips = $('placeChips');
Object.entries(PLACES).forEach(([k, pl]) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.place = k; b.textContent = pl.name;
  b.addEventListener('click', () => loadPlace(k)); chips.appendChild(b);
});
function loadPlace(k) {
  if (!CHL.starting) endChallenge(null);
  markStep('place');
  const pl = PLACES[k]; S.place = k;
  Object.assign(S, { normal: pl.normal, turn: pl.turn, expo: pl.expo, d50: pl.d50, hstar: pl.hstar, K1: pl.K1, slr: 2, tideAmp: 1.3, chicks: pl.chicks ?? CHICKS_PER_PAIR });
  for (let i = 0; i < N; i++) S.y0[i] = pl.dbw ? DUNE_TOE + lerpPts(pl.dbw, (i + 0.5) * DX) + 1.3 / BETA_F : Y0;
  S.structures = []; S.storm = null;
  S.nests = (pl.nests || []).map(([x, pairs]) => ({ x, pairs, washed: false }));
  setMode('cycle'); resetBeach(); S.silent = true; pl.build(); S.silent = false;
  if (pl.fill) { const keep = S.vol; S.vol = pl.fill.V; S.silent = true; nourish(pl.fill.x); S.silent = false; S.vol = keep; }
  S.sandAdded = pl.fill ? pl.fill.V : 0;
  syncSliders(); refreshTerms(); setPlaying(false);
  chips.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.place === k));
  $('placeName').textContent = pl.name;
  $('placeBlurb').innerHTML = `<b>${pl.name}.</b> ${pl.blurb}` + (k === 'generic' ? '' : ' <span class="fine">This is a simplified 1.5 km stretch: structure sizes and positions are approximate, and the settings are teaching estimates, not a calibrated model. Press Start to run it.</span>');
  if (k !== 'generic') { placed(); toast(`Welcome to ${pl.name}! Press Start when you're ready.`); }
}

function resetBeach() {
  S.structures.forEach(st => { if (st.type === 'grass') st.t0 = 0; });
  S.alert = null; S.houses.forEach(h => { h.gone = false; h.flood = -9; h.floodStorm = -1; }); S.dune.fill(0); S.over.fill(0); S.overToast = -1; S.floods = 0; S.t = 0; S.eta = 0; S.fills = []; S.mounds = []; S.sandAdded = 0; S.storms = 0; S.storm = null; S.fledged = 0; S.lastMonth = -1; S.nests.forEach(n => { n.washed = false; });
  $('btnNoreaster').disabled = $('btnTropical').disabled = false;
  W = currentWaves();
  const yeq = -W_CS * (0.068 * W.Hb) / (BERM + 1.28 * W.Hb);
  for (let i = 0; i < N; i++) { S.yls[i] = S.y0[i]; S.y2[i] = S.y0[i] + weqAt(W.Hb, 0); Hc[i] = W.Hb; }
  WF.ok = false; WF.job = null; WF.prev = null; WF.tStart = -1e9;
  Q.fill(0); totals(); scatterParticles(); HIST.snaps = []; HIST.last = -1e9; HIST.at = -1; if (HIST.ready) histUI();
}

// ---------- equations panel ----------
const HX = { grass: '6F8F4E', blue: '4F7F9C', orange: 'B0563F', purple: '8A6A7E', slate: '6B7578', green: '5A7A4A', amber: 'A87A22', teal: '2F6A73', navy: '3F5F80', rock: '9A7B55', sand: 'A0783C', money: '5A7A4A' };
const col = (c, s) => String.raw`{\color{#${c}}{${s}}}`;
function activeSet() {
  const t = new Set(S.structures.map(s => s.type));
  return {
    groin: t.has('groin') || t.has('jetty') || t.has('tgroin') || t.has('spur') || t.has('headland'),
    breakwater: t.has('breakwater') || t.has('tgroin') || t.has('spur') || t.has('island'),
    seawall: t.has('seawall'), grass: t.has('grass'), river: t.has('river'), fill: S.fills.length > 0,
    storm: S.storms > 0, tide: S.storms > 0, slr: S.slr > 0,
    coast: t.has('headland') || t.has('jetty')
  };
}
const SYM = {
  x: 'distance along the beach', t: 'time', y: 'distance out from the road', y_1: 'the shoreline (line 1)', y_2: 'the offshore line (line 2)', 'y_1,2': 'both lines: the shoreline y₁ and the offshore line y₂',
  y_B: 'width of the surf zone', ell_g: 'groin length past the shoreline', y_w: 'where a seawall stands',
  h: 'water depth', h_2: 'water depth at line 2', 'h_*': 'closure depth: the deepest the waves move sand', h_b: 'water depth where the waves break', B: 'berm height: the beach top above sea level',
  D: 'height of the whole moving profile, h* + B', D_1: 'profile height line 1 carries, B + h₂', D_2: 'profile height line 2 carries, h* − h₂',
  Q: 'sand moving along the beach (m³/yr)', Q_1: 'sand moving along line 1 (m³/yr)', Q_2: 'sand moving along line 2 (m³/yr)', Q_i: 'sand moving along line i (m³/yr)', 'Q_\\max': 'the most sand waves can move along the beach (at 45°)', Q_r: 'sand a river brings each year',
  q: 'sand added per meter of beach per year', q_y: 'sand moving between the two lines',
  'Δy_eq': 'the gap the two lines settle toward', 'Δy_c': 'gap between the lines in calm weather', "Δy'": 'how much storms widen the gap', 'Δy': 'gap between the two lines, y₂ − y₁', 'W_*': 'width of profile that moves with sea level',
  f_1: "line 1's share of the surf zone", f_2: "line 2's share of the surf zone", f_i: "line i's share of the surf zone",
  phi_i: 'local tilt of line i', phi: 'local tilt of the shoreline', a_1: 'longshore drift rate constant', a_2: 'rate constant for drift driven by changing wave height',
  K: 'how fast the two lines swap sand', K_v: 'that rate with dune grass', A: 'beach-profile shape factor, from grain size', alpha: 'tide amplitude (half the tidal range)',
  H_0: 'offshore wave height', H_b: 'wave height where waves break', T: 'wave period', theta_0: 'offshore wave angle', theta_b: 'wave angle where waves break',
  L_0: 'offshore (deep-water) wavelength', 'C_g,b': 'group speed (speed of wave energy) where the waves break', g: 'gravity, 9.81 m/s²',
  psi: 'wave phase (crests are lines of equal phase)', k: 'wave number', omega: 'angular frequency', n: 'crest count (0, 1, 2, …)',
  K_d: 'how much a wave shrinks in a shadow', K_c: 'wave-height factor near the coast', f_s: 'share of the waves a headland blocks (0 open, 1 fully)', d_h: 'distance to a headland or long jetty',
  eta: 'mean sea level', 'eta_\\text{tide}': 'the tide', S: 'storm surge', t_HW: 'time of high water', 'R_2\\%': 'wave run-up exceeded by only 2% of waves', TWL: 'total water level: sea level + tide + surge + run-up',
  beta_f: 'slope of the beach face', y_d: 'how far the dune is cut back', z_t: 'height of the dune toe', z_c: 'height of the dune crest', C_s: 'dune erosion rate constant',
  BYP_i: "share of line i's drift that gets past a groin", BYP_1: "share of line 1's drift that gets past a groin", BYP_2: "share of line 2's drift that gets past a groin", w: 'part of the surf zone inside line 2', x_g: 'where a groin stands',
  c: 'dune grass cover (0 to 1)', t_g: 'how long the grass has grown', m_d: 'grass factor on dune cutting', m_r: 'grass factor on dune regrowth',
  V: 'volume of a sand fill', sigma: 'how widely a fill is spread', x_n: 'middle of a sand fill', t_n: 'when a fill was placed', x_r: 'where a river mouth is',
  delta: 'puts it all at one spot or moment', u: 'how fast dumped sand creeps ashore', varepsilon: 'how fast shoreline bumps smooth out'
};
// wrap each symbol in a TeX string in \class{gs-N}{…} so the page can explain it on hover or tap
const GS_KEYS = [], GS_ID = {};
const GREEK = new Set(['theta', 'phi', 'psi', 'omega', 'eta', 'varepsilon', 'sigma', 'delta', 'beta', 'ell', 'alpha']);
const SKIPARG = new Set(['text', 'begin', 'end', 'color', 'mathrm', 'operatorname', 'class', 'hspace']);
function gsWrap(key, tex) {
  if (!SYM[key]) return tex;
  if (GS_ID[key] === undefined) { GS_ID[key] = GS_KEYS.length; GS_KEYS.push(key); }
  return `\\class{gs-${GS_ID[key]}}{${tex}}`;
}
function tagTeX(src) {
  let out = '', i = 0;
  const group = j => { let d = 0, k = j; do { if (src[k] === '{') d++; else if (src[k] === '}') d--; k++; } while (d > 0 && k < src.length); return k; };
  const sub = j => {                     // a subscript right after a symbol: _x or _{…}
    if (src[j] !== '_') return [j, ''];
    if (src[j + 1] === '{') { const k = group(j + 1); return [k, src.slice(j + 2, k - 1)]; }
    if (src[j + 1] === '\\') { let k = j + 2; while (/[a-zA-Z]/.test(src[k])) k++; return [k, src.slice(j + 1, k)]; }
    return [j + 2, src[j + 1]];
  };
  while (i < src.length) {
    const ch = src[i];
    if (ch === '\\') {
      let j = i + 1; while (/[a-zA-Z]/.test(src[j] || '')) j++;
      const name = src.slice(i + 1, j);
      if (!name) { out += src.slice(i, i + 2); i += 2; continue; }
      if (name === 'mathrm' && src.startsWith('{BYP}', j)) {
        const [k, sb] = sub(j + 5); out += gsWrap('BYP' + (sb ? '_' + sb : ''), src.slice(i, k)); i = k; continue;
      }
      if (SKIPARG.has(name) && src[j] === '{') { let k = group(j); if (name === 'class' && src[k] === '{') k = group(k); out += src.slice(i, k); i = k; continue; }
      if (name === 'Delta' && /^\s*y/.test(src.slice(j, j + 3))) {   // the gap between the lines, Δy with its subscript or prime
        const jy = src.indexOf('y', j); let [k, sb] = sub(jy + 1); let key = 'Δy' + (sb ? '_' + sb : ''); if (src[k] === "'") { key += "'"; k++; }
        out += gsWrap(key, src.slice(i, k)); i = k; continue;
      }
      if (GREEK.has(name)) { const [k, sb] = sub(j); const key = name + (sb ? '_' + sb : ''); out += gsWrap(SYM[key] ? key : name, src.slice(i, k)); i = k; continue; }
      out += src.slice(i, j); i = j; continue;
    }
    if (/[A-Za-z]/.test(ch) && (!/[A-Za-z]/.test(src[i - 1] || '') || (src[i - 1] === 'd' && src[i - 2] === '{'))) {   // also the y in {dy_d}
      if (src.startsWith('TWL', i)) { out += gsWrap('TWL', 'TWL'); i += 3; continue; }
      let [k, sb] = sub(i + 1); let key = ch + (sb ? '_' + sb.replace(/\s/g, '').replace(/^\{|\}$/g, '') : '');
      if (src[k] === "'") { key += "'"; k++; }
      if (sb === 'eq') key = ch + '_eq'; if (sb === 'HW') key = 't_HW';
      out += SYM[key] ? gsWrap(key, src.slice(i, k)) : (SYM[ch] && !sb ? gsWrap(ch, src.slice(i, k)) : src.slice(i, k)); i = k; continue;
    }
    out += ch; i++;
  }
  return out;
}
// after MathJax draws, give each symbol an invisible box so the whole symbol, not just its thin strokes, answers to the pointer
function padSyms(root) {
  (root || document).querySelectorAll('#math g[class*="gs-"]').forEach(g => {
    if (g.firstChild && g.firstChild.getAttribute && g.firstChild.getAttribute('data-hit')) return;
    try { const b = g.getBBox(); const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
      r.setAttribute('x', b.x - 20); r.setAttribute('y', b.y - 20); r.setAttribute('width', b.width + 40); r.setAttribute('height', b.height + 40);
      r.setAttribute('fill', 'transparent'); r.setAttribute('data-hit', '1'); g.insertBefore(r, g.firstChild); } catch (e) {}
  });
}
const tagInline = html => html.replace(/\\\((.*?)\\\)/g, (m, t) => '\\(' + tagTeX(t) + '\\)');
function masterTeX(a) {
  let src = '';
  if (a.river || a.fill) src += col(HX.green, String.raw`+\,\frac{q}{D_1}`);
  const slr = a.slr ? col(HX.teal, String.raw`-\,\frac{W_*}{D}\frac{d\eta}{dt}`) : '';
  let q = String.raw`a_1 \sin 2(\theta_b-\phi_i)`;
  if (a.breakwater || a.coast) q += col(HX.purple, String.raw`-a_2\cos(\theta_b-\phi_i)\frac{\partial H_b}{\partial x}`);
  const surge = (a.storm ? col(HX.amber, '+\\,S') : '') + (a.tide ? col(HX.navy, '+\\,\\eta_{\\text{tide}}') : '');
  const lines = [
    String.raw`\frac{\partial y_1}{\partial t} &= -\frac{1}{D_1}\frac{\partial Q_1}{\partial x} + \frac{q_y}{D_1}` + src + slr,
    String.raw`\frac{\partial y_2}{\partial t} &= -\frac{1}{D_2}\frac{\partial Q_2}{\partial x} - \frac{q_y}{D_2}` + slr,
    String.raw`Q_i &= f_i\,H_b^2 C_{g,b}\left[${q}\right]`,
    String.raw`q_y &= ${a.grass ? col(HX.grass, 'K_v') : 'K'}\left(\Delta y-\Delta y_{eq}\right),\quad \Delta y_{eq} = \Delta y_c + \Delta y'\,\frac{0.068H_b${surge}}{B+1.28H_b}`,
    String.raw`\left|\nabla\psi\right| &= k(h),\quad \theta_b = \angle\nabla\psi\ \text{at the breakers}`,
    String.raw`\frac{dy_d}{dt} &= ${a.grass ? col(HX.grass, 'm_d') : ''}\frac{4C_s}{T(z_c-z_t)}\left(TWL-z_t\right)_+^2,\quad TWL = \eta${a.tide ? col(HX.navy, '+\\eta_{\\text{tide}}') : ''}${a.storm ? col(HX.amber, '+S') : ''}+R_{2\%}`
  ];
  const bc = [];
  if (a.groin) bc.push(col(HX.orange, String.raw`Q_i(x_g) = \mathrm{BYP}_i\,Q_i`));
  if (a.coast) bc.push(col(HX.rock, String.raw`H_b \to K_c\,H_b`));
  if (a.seawall) bc.push(col(HX.slate, String.raw`y_1 \ge y_w`));
  if (bc.length) lines.push(String.raw`&\text{with}\;\; ` + bc.join(String.raw`,\;\; `));
  return String.raw`\begin{aligned}` + lines.join(String.raw`\\[4pt]`) + String.raw`\end{aligned}`;
}
const TERMS = [
  { key: 'budget', core: true, c: 'blue', title: 'Sand budget: two lines', tag: '✓ always on',
    tex: String.raw`\begin{gathered}\frac{\partial y_1}{\partial t} = -\frac{1}{D_1}\frac{\partial Q_1}{\partial x} + \frac{q_y}{D_1}\\ \frac{\partial y_2}{\partial t} = -\frac{1}{D_2}\frac{\partial Q_2}{\partial x} - \frac{q_y}{D_2}\end{gathered}`,
    text: 'The model follows two lines along the beach (Bakker, 1968): the shoreline \\(y_1\\) and an offshore depth contour \\(y_2\\) (the dotted line in the sea). Each is a row of buckets: where more sand leaves a stretch than arrives, the line moves back. \\(D_1 = B + h_2\\) is the part of the profile that moves with the shoreline and \\(D_2 = h_* - h_2\\) the part below it. \\(q_y\\) moves sand between the lines.',
    live: [['\\(h_2\\)', 'h1'], ['\\(D_1,\\ D_2\\)', 'D12'], ['Beach length', 'len']] },
  { key: 'drift', core: true, c: 'blue', title: 'Longshore drift', tag: '✓ always on',
    tex: String.raw`\begin{gathered}Q_i = f_i\,H_b^2C_{g,b}\,a_1\sin 2(\theta_b-\phi_i)\\ f_1 = \min\!\left(1,\ \frac{y_2-y_1}{y_B}\right),\quad\SB f_2 = 1-f_1\end{gathered}`,
    text: 'Waves that hit the beach at an angle push sand along it, fastest at 45° and not at all when they arrive straight on. The surf zone (width \\(y_B\\)) is shared: the part inside line 2 carries line 1\'s sand, the part beyond carries line 2\'s. In storms the surf zone widens and more sand moves along the outer line. \\(\\phi_i\\) is each line\'s own tilt, so a line that turns to face the waves slows its own drift.',
    live: [['Drift mid-beach', 'Qmid'], ['Share on line 1', 'fshare'], ['\\(a_1\\)', 'a1']] },
  { key: 'waves', core: true, c: 'blue', title: 'Waves: refraction and diffraction', tag: '✓ always on',
    tex: String.raw`\begin{gathered}H_b = 0.39\,g^{1/5}\left(T H_0^2\right)^{2/5}\\ \left|\nabla\psi\right| = k,\qquad \omega^2 = g k\tanh k h\\ \text{crests: } \psi = 2\pi n + \omega t\end{gathered}`,
    text: 'Offshore waves of height \\(H_0\\) grow as the water shallows and break at height \\(H_b\\). The sim tracks the wave phase \\(\\psi\\) over the whole sea bed. Waves slow down in shallow water, so crests bend to face the depth contours (refraction), and they wrap around the ends of groins, jetties, breakwaters, and headlands into their shadows (diffraction). The wave angle at the breakers, \\(\\theta_b\\), drives the drift.',
    live: [['\\(H_0\\)', 'H0'], ['\\(H_b\\)', 'Hb'], ['\\(\\theta_0 \\to \\theta_b\\)', 'ang'], ['\\(\\theta_b\\) along the beach', 'thRange'], ['Surf zone', 'yB']] },
  { key: 'cross', core: true, c: 'blue', title: 'Beach breathing (cross-shore)', tag: '✓ always on',
    tex: String.raw`\begin{gathered}q_y = K\,(\Delta y-\Delta y_{eq}),\quad \Delta y = y_2-y_1\\ \Delta y_{eq} = \Delta y_c + \Delta y'\,\frac{0.068H_b+S}{B+1.28H_b}\end{gathered}`,
    text: 'Big waves pull sand off the beach (line 1) out to line 2, where it builds a bar; calm waves bring it back. The lines move apart or together until their distance reaches \\(\\Delta y_{eq}\\): fast in storms (days, about 150 per year) and slowly afterward (weeks, about 8 per year). \\(\\Delta y_c\\) is the calm distance from the Dean profile. This is why beaches are narrower in winter.',
    live: [['\\(\\Delta y_{eq}\\) now', 'yeq'], ['\\(\\Delta y = y_2-y_1\\) now', 'yc']] },
  { key: 'dune', core: true, c: 'blue', title: 'Dunes and wave run-up', tag: '✓ always on',
    tex: String.raw`\begin{gathered}TWL = \eta + \eta_{\text{tide}} + S + R_{2\%}\\ R_{2\%} \approx 1.1\sqrt{H_0L_0}\,\big(0.35\,\beta_f\;+\SBI \tfrac12\sqrt{0.563\,\beta_f^2+0.004}\,\big)\\ \frac{dy_d}{dt} = \frac{4C_s\left(TWL-z_t\right)_+^2}{T\,(z_c-z_t)}\end{gathered}`,
    text: 'Waves run up the beach past the waterline; \\(R_{2\\%}\\) is the height only 2% of waves run past (Stockdon et al. 2006). When the total water level climbs above the dune toe \\(z_t\\), waves bite into the dune (Larson et al. 2004; \\(C_s\\) fit to Camp Ellis). A wide beach lifts the toe higher, so it protects the dune. Once the dune is gone, waves wash over onto the road and houses. Between storms, wind slowly rebuilds the dune.',
    live: [['Run-up \\(R_{2\\%}\\)', 'R2'], ['Water level now', 'twl'], ['Most dune lost', 'duneMax'], ['Dune gone along', 'overLen']] },
  { key: 'smooth', core: true, c: 'blue', title: 'Why bumps spread out', tag: 'the big idea',
    tex: String.raw`\frac{\partial y}{\partial t} \approx \varepsilon\,\frac{\partial^2 y}{\partial x^2},\qquad \varepsilon = \frac{2Q_{\max}}{D}`,
    text: 'For small angles the drift equation turns into the heat equation (Pelnard-Considère, 1956). A bump of sand spreads out along the shore the way heat spreads along a metal bar.',
    live: [['\\(\\varepsilon\\)', 'eps'], ['A 500 m bump spreads in', 'tspread']] },
  { key: 'groin', c: 'orange', title: 'Groins, spurs, and jetties', tag: 'from your structures',
    tex: String.raw`\begin{gathered}Q_i(x_g) = \mathrm{BYP}_i\,Q_i,\qquad y_B = \left(\frac{h_b}{A}\right)^{3/2}\\ \mathrm{BYP}_1 = 1-\frac{\min(\ell_g,\,w)}{w}\\ \mathrm{BYP}_2 = 1-\frac{(\ell_g-w)_+}{y_B-w}\end{gathered}`,
    text: 'A groin blocks the part of the surf zone it reaches, so sand piles up on the updrift side and the downdrift side starves. \\(\\ell_g\\) is how far it sticks out past the shoreline, \\(y_B\\) is the surf-zone width and \\(w\\) the part of it inside line 2. A short groin blocks only line 1; a long one blocks both lines. Once the beach reaches the tip, sand bypasses. Waves are also calmer in its lee (Bakker, 1968). Long jetties and headlands reflect waves too, making them up to 25% bigger just updrift. A headland is a giant natural groin: \\(\\mathrm{BYP}=0\\).',
    live: [['Bypassing', 'byp']], lock: 'Add a groin, spur, jetty, or headland' },
  { key: 'breakwater', c: 'purple', title: 'Breakwater and island shadow', tag: 'from your structures',
    tex: String.raw`\begin{gathered}Q = H_b^2C_{g,b}\big[a_1\sin2(\theta_b-\phi)\SBI -\,a_2\cos(\theta_b-\phi)\,\frac{\partial H_b}{\partial x}\big]\\ H_b \to K_d\,H_b\ \text{(in its shadow)}\end{gathered}`,
    text: 'Behind a breakwater the waves are smaller (\\(K_d \\lt 1\\)) because they only reach it by bending around the ends (diffraction). Sand flows from where waves are big to where they are small, building a bulge called a salient. If it reaches the breakwater it becomes a tombolo.',
    live: [['Smallest \\(K_d\\) on shore', 'kd'], ['Shape', 'salient']], lock: 'Add a breakwater, T-groin, spur, or island' },
  { key: 'seawall', c: 'slate', title: 'Seawall', tag: 'from your structures',
    tex: String.raw`y(x,t) \ge y_w`,
    text: 'A seawall stops the shoreline from moving landward, but it does not stop sand from leaving. The beach in front narrows and can disappear. This is called coastal squeeze.',
    live: [['Wall with no dry beach', 'wallbare']], lock: 'Add a seawall' },
  { key: 'grass', c: 'grass', title: 'Dune grass', tag: 'from your planting',
    tex: String.raw`\begin{gathered}c(t) = 0.3 + 0.7\left(1 - e^{-t_g/2\,\mathrm{yr}}\right)\ \text{(cover)}\\ K_v = (1-0.4\,c)\,K \ \text{(erosion)},\quad\SB K_v = (1+0.3\,c)\,K \ \text{(recovery)}\\ m_d = 1 - 0.4\,c\ \text{(dune cut)},\quad\SB m_r = 1 + 0.5\,c\ \text{(dune regrowth)}\\ \text{foredune: } \frac{dy_d}{dt} = -1.5\ \mathrm{m/yr}\ \SB\text{under the grass}\end{gathered}`,
    text: 'Beach grass roots bind the dune and its stems trap blowing sand. On planted stretches, storms pull sand off the beach and cut the dune more slowly, and both rebuild faster afterward. New plantings are sparse (about 30% cover) and fill in over three to five years, and the protection grows with the cover: a new planting slows storm erosion about 12%, a mature one 40%. The grass spreads about 2 m a year along the beach and 1.5 m a year toward the water while the dry beach is wide, and the sand it traps builds a new foredune under it (up to 25 m out). Plovers still nest in sparse young grass and along its edge; only thick, established grass pushes them seaward. Grass does not stop sand drifting along the shore, and it dies where the sea reaches the dune.',
    live: [['Planted', 'grassLen'], ['Cover', 'grassCover'], ['Still growing', 'grassOk'], ['New foredune', 'grassSpread']], lock: 'Plant dune grass' },
  { key: 'river', c: 'green', title: 'River sand supply', tag: 'from your rivers',
    tex: String.raw`q(x,t) = Q_r\,\delta(x-x_r)`,
    text: 'A river delivers new sand at one point along the shore. The drift then spreads it out, so beaches downdrift of a river mouth are fed. Use the River sand slider to see what happens when a river brings more sand, or less (for example after a dam traps it upstream).',
    live: [['Supply', 'qr']], lock: 'Add a river' },
  { key: 'fill', c: 'green', title: 'Beach nourishment', tag: 'from your fills',
    tex: String.raw`q(x,t) = \frac{V}{\sqrt{2\pi}\,\sigma}\,e^{-(x-x_n)^2/2\sigma^2}\,\delta(t-t_n)`,
    text: 'Trucks or dredges add a volume \\(V\\) of sand in one go. The bump then spreads along the shore (the heat equation again), feeding the neighbors and slowly flattening out. Sand dumped offshore forms a mound that shallows the water (so waves refract over it) and is pushed shoreward at a speed \\(u \\approx 150\\,H_b\\,(1 - h/h_*)\\) m/yr until it joins line 2; below the closure depth \\(h_*\\) it never moves.',
    live: [['Fills', 'nfill'], ['Total added', 'vfill']], lock: 'Add sand' },
  { key: 'storm', c: 'amber', title: 'Storm surge', tag: 'from your storms',
    tex: String.raw`\Delta y_{eq} = \Delta y_c + \Delta y'\,\frac{0.068H_b + S}{B+1.28H_b}`,
    text: 'During a storm the water rises by the surge \\(S\\) and the waves are huge, so the two lines want to be much further apart: sand races from the beach out to line 2 for a few days, building a bar, then slowly comes back.',
    live: [['Surge \\(S\\)', 'surge'], ['Storms so far', 'nstorm']], lock: 'Send a storm' },
  { key: 'tide', c: 'navy', title: 'Tides and storm timing', tag: 'from your storms',
    tex: String.raw`\eta_{\text{tide}}(t) = \alpha\cos\frac{2\pi\,(t-t_{HW})}{12.42\ \mathrm{h}}`,
    text: 'Maine\'s tides rise and fall about 2.6 m twice a day. During a storm the sim follows the tide hour by hour: the same surge on top of high tide reaches meters further up the beach than at low tide, so a storm that peaks at high tide cuts the dune much harder. Between storms the tide averages out.',
    live: [['Tide amplitude \\(\\alpha\\)', 'tideR'], ['Tide now', 'tideNow'], ['Storm peaks at', 'timing']], lock: 'Send a storm' },
  { key: 'coast', c: 'rock', title: 'Waves blocked and focused by the coast', tag: 'from your headlands and jetties',
    tex: String.raw`\begin{gathered}H_b \to K_c\,H_b\\ K_c = \underbrace{\left(1-0.8\,f_s\right)}_{\text{blocked}}\;\underbrace{\left(1+0.25\,e^{-d_h/70\,\mathrm{m}}\right)}_{\text{focused}}\end{gathered}`,
    text: 'A rocky headland blocks waves coming from its side: in its shadow (\\(f_s \\to 1\\)) the waves are small and the beach is calm, and no sand gets around it (\\(\\mathrm{BYP}=0\\)) until the beach against it builds out to its tip. Waves that hit a headland or long jetty bounce back and add to the incoming waves, so the beach within about 200 m updrift (distance \\(d_h\\)) gets bigger waves and erodes faster, as beside the Camp Ellis jetty.',
    live: [['Headlands', 'nhead'], ['Biggest wave boost', 'kmax'], ['Calmest spot', 'kd']], lock: 'Add a headland or a jetty' },
  { key: 'slr', c: 'teal', title: 'Sea-level rise (Bruun rule)', tag: 'from the sea-level slider',
    tex: String.raw`\frac{\partial y_{1,2}}{\partial t} \mathrel{+}= -\frac{W_*}{h_*+B}\,\frac{d\eta}{dt}`,
    text: 'As the sea rises, the whole beach profile shifts up and landward to keep its shape. Each millimeter of rise moves the shoreline back by \\(W_*/(h_*+B)\\) millimeters, often 50 to 100 times more.',
    live: [['Rise rate', 'slrr'], ['Retreat', 'slrret'], ['Total rise', 'eta']], lock: 'Raise the sea level' }
];
const COLVAR = { grass: 'var(--grass)', blue: 'var(--blue)', orange: 'var(--orange)', purple: 'var(--purple)', slate: 'var(--slate)', green: 'var(--green)', amber: 'var(--amber)', teal: 'var(--teal)', navy: '#3a5fa8', rock: '#7a7068', sand: '#b07a2a', money: '#2e7d32' };
let lastSig = '', firstBuild = true;
const HIDDEN_TERMS = new Set();   // math cards folded with Hide
function typeset(els) {
  if (window.MathJax && MathJax.typesetPromise) { MathJax.typesetClear(els); return MathJax.typesetPromise(els).catch(() => {}); }
}
// the legend lists only the symbols of the parts that are on, unless Show all is pressed
let GLOSS_ALL = false;
function filterGloss(a) {
  let hid = 0;
  document.querySelectorAll('.glossary [data-t]').forEach(el => {
    const on = GLOSS_ALL || el.dataset.t.split(' ').some(k => a[k]);
    el.hidden = !on; if (!on && el.tagName === 'DT') hid++;
  });
  const b = $('glossAll'); if (b) { b.textContent = GLOSS_ALL ? 'Only what\u2019s on' : (hid ? `Show all (${hid} more)` : 'Show all'); b.setAttribute('aria-pressed', GLOSS_ALL); }
}
function refreshTerms(flash) {
  const a = activeSet();
  filterGloss(a);
  const sig = JSON.stringify(a);
  if (sig === lastSig && !flash) return;
  const prev = lastSig ? JSON.parse(lastSig) : {};
  lastSig = sig;
  const master = $('master');
  renderMaster(tagTeX(masterTeX(a)));
  if (!firstBuild) { master.classList.remove('flash'); void master.offsetWidth; master.classList.add('flash'); }
  const core = $('termsCore'), extra = $('termsExtra'), pCore = $('partsCore'), pExtra = $('partsExtra');
  core.innerHTML = ''; extra.innerHTML = ''; pCore.innerHTML = ''; pExtra.innerHTML = '';
  const onList = [], offList = [];
  for (const t of TERMS) {
    const on = t.core || a[t.key];
    const el = document.createElement('article'); el.className = 'term'; el.id = 'term-' + t.key; el.dataset.key = t.key; el.style.setProperty('--c', COLVAR[t.c]);
    if (on) {
      if (!firstBuild && !t.core && !prev[t.key]) el.classList.add('new');
      el.innerHTML = `<header><h3>${t.title}</h3><span class="tag">${t.tag}</span><button type="button" class="term-hide" aria-expanded="${!HIDDEN_TERMS.has(t.key)}">${HIDDEN_TERMS.has(t.key) ? 'Show ▸' : 'Hide ▾'}</button></header>${texBlock(t.tex)}<p class="desc">${tagInline(t.text)}</p><button type="button" class="desc-more" hidden>more ▸</button><dl class="live">${t.live.map(([k, id]) => `<div><dt>${k}</dt><dd data-live="${id}">–</dd></div>`).join('')}</dl>`;
    } else {
      el.classList.add('locked-card');
      el.innerHTML = `<header><h3>${t.title}</h3><span class="tag">${ic('lock')} not on yet</span><button type="button" class="term-hide" aria-expanded="${!HIDDEN_TERMS.has(t.key)}">${HIDDEN_TERMS.has(t.key) ? 'Show ▸' : 'Hide ▾'}</button></header>${texBlock(t.tex)}<p class="lock"><b>${t.lock}</b> to switch this on.</p>`;
    }
    if (HIDDEN_TERMS.has(t.key)) el.classList.add('folded');
    (t.core ? core : extra).appendChild(el);
    const li = document.createElement('li'); li.style.setProperty('--c', COLVAR[t.c]);
    li.innerHTML = `<i></i><a href="#term-${t.key}">${t.title}</a>`; if (!on) li.title = 'Not on yet';
    if (!on) li.className = 'off';
    if (t.core) pCore.appendChild(li); else (on ? onList : offList).push(li);
  }
  // active additions first among the extras, locked ones after
  [...extra.querySelectorAll('.term.locked-card')].forEach(el => extra.appendChild(el));
  onList.concat(offList).forEach(li => pExtra.appendChild(li));
  firstBuild = false;
  const done = typeset([core, extra, document.querySelector('.math-head'), document.querySelector('.glossary')]);
  checkDescs(); if (done && done.then) done.then(() => { checkDescs(); padSyms(); fitTex(true); });
  document.querySelectorAll('#math .term .tex').forEach(t => texRO.observe(t));
  updateLive();
}
// Hide folds a card down to its title and its on/off tag (HIDDEN_TERMS, above refreshTerms, keeps the choice when the cards are rebuilt)
document.addEventListener('click', e => {
  const b = e.target.closest('.term-hide'); if (!b) return;
  const card = b.closest('.term'), k = card.dataset.key, f = card.classList.toggle('folded');
  if (f) HIDDEN_TERMS.add(k); else HIDDEN_TERMS.delete(k);
  b.textContent = f ? 'Show ▸' : 'Hide ▾'; b.setAttribute('aria-expanded', !f);
  if (!f) checkDescs();
});
// hover over (or tap) a symbol in any equation to see what it means
(function () {
  const tipEl = document.createElement('div'); tipEl.className = 'sym-tip'; tipEl.hidden = true; tipEl.setAttribute('role', 'tooltip'); document.body.appendChild(tipEl);
  const find = t => t && t.closest ? t.closest('[class*="gs-"]') : null;
  const show = (g, x, y) => {
    const m = /gs-(\d+)/.exec(g.getAttribute('class') || ''); if (!m) return;
    const key = GS_KEYS[+m[1]]; tipEl.textContent = SYM[key]; tipEl.hidden = false;
    const r = tipEl.getBoundingClientRect();
    tipEl.style.left = Math.min(window.innerWidth - r.width - 8, Math.max(8, x - r.width / 2)) + 'px';
    tipEl.style.top = Math.max(8, y - r.height - 12) + 'px';
    document.querySelectorAll('.gs-on').forEach(e => e.classList.remove('gs-on')); g.classList.add('gs-on');
  };
  const hide = () => { tipEl.hidden = true; document.querySelectorAll('.gs-on').forEach(e => e.classList.remove('gs-on')); };
  // find the symbol by its box, not by its ink: inside a symbol's box (padded 4 px) wins, the smallest box first;
  // otherwise the nearest symbol within 10 px. So the gaps inside and around letters still count.
  const pick = (x, y, target) => {
    const box = target && target.closest ? target.closest('#master, .term .tex, .term .desc, .term .live') : null; if (!box) return null;
    let best = null, bestScore = Infinity;
    box.querySelectorAll('g[class*="gs-"]').forEach(g => {
      const r = g.getBoundingClientRect(); if (!r.width) return;
      const dx = Math.max(r.left - 4 - x, 0, x - r.right - 4), dy = Math.max(r.top - 4 - y, 0, y - r.bottom - 4), d = Math.hypot(dx, dy);
      const score = d === 0 ? -1e6 + r.width * r.height : d;
      if (d <= 10 && score < bestScore) { bestScore = score; best = g; }
    });
    return best;
  };
  const math = $('math'); let cur = null, raf = 0, lx = 0, ly = 0, lt = null;
  const update = () => { raf = 0; const g = pick(lx, ly, lt); if (g === cur) return; cur = g; if (g) { const r = g.getBoundingClientRect(); show(g, r.left + r.width / 2, r.top); } else hide(); };
  math.addEventListener('mousemove', e => { lx = e.clientX; ly = e.clientY; lt = e.target; if (!raf) raf = requestAnimationFrame(update); });
  math.addEventListener('mouseleave', () => { cur = null; hide(); });
  math.addEventListener('click', e => { const g = pick(e.clientX, e.clientY, e.target); if (g) { cur = g; const r = g.getBoundingClientRect(); show(g, r.left + r.width / 2, r.top); e.stopPropagation(); } });
  document.addEventListener('click', e => { if (!pick(e.clientX, e.clientY, e.target)) { cur = null; hide(); } });
  window.addEventListener('scroll', () => { cur = null; hide(); }, { passive: true });
  $('glossAll').addEventListener('click', () => { GLOSS_ALL = !GLOSS_ALL; filterGloss(activeSet()); });
})();
// each card's equations come in up to three layouts, widest first: everything on one line, each equation on its
// own line, and long equations broken in two (\SB marks where). The widest one that fits the card is shown.
function texVariants(src) {
  const narrow = src.replace(/\\SBI/g, '\\\\ \\qquad ').replace(/\\SB/g, '\\\\ '), mid = src.replace(/\\SBI?/g, '');
  const m = mid.match(/^\\begin\{gathered\}([\s\S]*)\\end\{gathered\}$/);
  const wide = m ? m[1].split('\\\\').map(x => x.trim()).filter(Boolean).join(',\\qquad ') : mid;
  return [...new Set([wide, mid, narrow])];
}
function texBlock(src) {
  return `<div class="tex">${texVariants(src).map((v, i) => `<div class="tv"${i ? ' hidden' : ''}>\\[${tagTeX(v)}\\]</div>`).join('')}</div>`;
}
function fitTex(force) {
  document.querySelectorAll('#math .term .tex').forEach(tex => {
    const vs = [...tex.querySelectorAll(':scope > .tv')]; if (vs.length < 2) return;
    const avail = tex.clientWidth; if (!avail || (!force && +tex.dataset.fitW === avail)) return;
    if (vs.some(v => !v.querySelector('mjx-container'))) return;      // not typeset yet
    vs.forEach(v => v.hidden = false);
    const ws = vs.map(v => { const svg = v.querySelector('mjx-container > svg'); return svg ? svg.getBoundingClientRect().width : 1e9; });
    let pick = ws.findIndex(w => w <= avail - 4); if (pick < 0) pick = vs.length - 1;
    vs.forEach((v, i) => v.hidden = i !== pick);
    tex.dataset.fitW = avail;
  });
}
const texRO = new ResizeObserver(() => fitTex(false));
// each card's description shows two lines; "more" opens the rest (like the beach notes)
function checkDescs() {
  requestAnimationFrame(() => document.querySelectorAll('#math .term').forEach(card => {
    const d = card.querySelector('.desc'), b = card.querySelector('.desc-more'); if (!d || !b) return;
    if (d.classList.contains('open')) { b.hidden = false; return; }
    b.hidden = d.scrollHeight <= d.clientHeight + 2;
  }));
}
document.addEventListener('click', e => {
  const b = e.target.closest('.desc-more'); if (!b) return;
  const d = b.previousElementSibling, o = d.classList.toggle('open');
  b.textContent = o ? 'less ▴' : 'more ▸'; b.setAttribute('aria-expanded', o);
});
window.addEventListener('resize', () => checkDescs());
let masterSrc = '';
function renderMaster(tex) {
  masterSrc = tex; const el = $('master');
  if (window.MathJax && MathJax.tex2svgPromise) {
    MathJax.tex2svgPromise(tex, { display: true }).then(node => { if (masterSrc === tex) { el.innerHTML = ''; el.appendChild(node); padSyms(el); } }).catch(() => { el.innerHTML = '<div class="tex-fallback"></div>'; el.firstChild.textContent = tex; });
  } else { el.innerHTML = '<div class="tex-fallback">Loading equations…</div>'; }
}
window.__mjReady = () => { renderMaster(masterSrc); const d = typeset([$('termsCore'), $('termsExtra'), document.querySelector('.math-head'), document.querySelector('.glossary')]); if (d && d.then) d.then(() => { checkDescs(); fitTex(true); }); };

function updateLive() {
  const w = W || currentWaves(), Dd = Dact(), A = Aprof();
  let Qm = 0; for (let j = 40; j <= 110; j++) Qm += Q[j]; Qm /= 71;
  const E = w.Hb * w.Hb * Math.sqrt(g * w.hb), Q0 = E * a1f() * SEC, eps = 2 * Q0 / Dd;
  const stems = S.structures.filter(isStem);
  let kdMin = 1; for (let i = 0; i < N; i++) kdMin = Math.min(kdMin, Kd[i] || 1);
  let shape = '—';
  for (const s of S.structures) if (s.type === 'breakwater' || s.type === 'tgroin' || s.type === 'spur' || s.type === 'island') {
    const yb = s.type === 'breakwater' ? s.y : s.type === 'island' ? islandFront(s, s.x) : s.tip, xm = s.type === 'breakwater' ? (s.x1 + s.x2) / 2 : headSpan(s) ? (headSpan(s)[0] + headSpan(s)[1]) / 2 : s.x;
    const gap = yb - shoreAt(xm); shape = gap < 8 ? 'tombolo (joined)' : `salient, ${gap.toFixed(0)} m gap`;
  }
  let bare = 0; for (const s of S.structures) if (s.type === 'seawall') for (let i = s.i1; i <= s.i2; i++) if (y[i] - s.y < 3) bare += DX;
  let yeqAvg = 0, ycAvg = 0; for (let i = 0; i < N; i++) { const Hl = Hc[i] || w.Hb; yeqAvg += weqAt(Hl, w.surge + (S.storm ? w.tide : 0)); ycAvg += S.y2[i] - S.yls[i]; }
  const vals = {
    D: `${Dd.toFixed(1)} m`, h1: `${H1().toFixed(1)} m`, D12: `${D1f().toFixed(1)} m, ${D2f().toFixed(1)} m`, len: '1,500 m',
    fshare: (() => { let f = 0; for (let j = 1; j < N; j++) f += FR[j]; return `${Math.round(f / (N - 1) * 100)}%`; })(),
    thRange: WF.ok ? (() => { let lo = 1e9, hi = -1e9; for (let i = 2; i < N - 2; i++) { const v = WF.th[i] * 180 / Math.PI; lo = Math.min(lo, v); hi = Math.max(hi, v); } return `${lo.toFixed(1)}° to ${hi.toFixed(1)}°`; })() : '—',
    grassSpread: (() => { let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, -S.dune[i]); return m > 0.5 ? `up to ${m.toFixed(0)} m` : 'not yet'; })(),
    grassCover: (() => { const g = S.structures.filter(t => t.type === 'grass'); return g.length ? `${Math.round(g.reduce((a, t) => a + grassDensity(t), 0) / g.length * 100)}%` : '—'; })(), Qmid: fmtQ(Qm), a1: a1f().toFixed(4),
    H0: `${w.H0.toFixed(2)} m`, Hb: `${w.Hb.toFixed(2)} m`, ang: `${Math.abs(w.thDeg).toFixed(0)}° → ${Math.abs(w.thb * 180 / Math.PI).toFixed(1)}°`,
    yB: `${Math.pow(w.hb / A, 1.5).toFixed(0)} m`, yeq: `${(yeqAvg / N).toFixed(1)} m`, yc: `${(ycAvg / N).toFixed(1)} m`,
    eps: `${fmtVol(eps)} m²/yr`, tspread: eps > 1 ? `${(500 * 500 / (4 * eps) * 12).toFixed(1)} months` : '—',
    byp: stems.length ? stems.map(s => `${s.type === 'jetty' ? 'J' : s.type === 'headland' ? 'H' : 'G'}@${s.x}m ${Math.round((s.byp ?? 1) * 100)}%`).join(' · ') : '—',
    grassLen: `${S.structures.filter(g => g.type === 'grass').reduce((a, g) => a + (clamp(Math.floor(g.x2 / DX), 0, N - 1) - clamp(Math.floor(g.x1 / DX), 0, N - 1) + 1) * DX, 0)} m`,
    grassOk: `${(() => { const m = grassMask(); let c = 0; for (const s of S.structures) if (s.type === 'grass') for (let i = clamp(Math.floor(s.x1 / DX), 0, N - 1); i <= clamp(Math.floor(s.x2 / DX), 0, N - 1); i++) c += m[i]; return c * DX; })()} m`,
    kd: kdMin.toFixed(2), salient: shape, wallbare: `${bare} m`,
    qr: S.structures.filter(s => s.type === 'river').map(s => `${fmtVol(s.q)} m³/yr`).join(', ') || '—',
    nfill: String(S.fills.length), vfill: `${fmtVol(S.sandAdded)} m³`,
    surge: `${w.surge.toFixed(2)} m`, nstorm: String(S.storms),
    slrr: `${S.slr.toFixed(1)} mm/yr`, slrret: `${(S.slr * 1e-3 * Wstar() / Dd).toFixed(2)} m/yr`, eta: `${(S.eta * 1000).toFixed(0)} mm`,
    R2: `${(w.R2 || 0).toFixed(1)} m`, twl: `${S.twl.toFixed(1)} m above sea level`,
    duneMax: (() => { let m = 0; for (let i = 0; i < N; i++) m = Math.max(m, S.dune[i]); return m < 0.1 ? 'none' : `${m.toFixed(1)} m of ${DUNE_W} m`; })(),
    overLen: (() => { let c = 0; for (let i = 0; i < N; i++) if (S.dune[i] >= DUNE_W - 0.5) c += DX; return `${c} m`; })(),
    tideR: `±${S.tideAmp.toFixed(1)} m`, tideNow: S.storm ? `${w.tide >= 0 ? '+' : '−'}${Math.abs(w.tide).toFixed(1)} m` : 'averaged (no storm)',
    timing: { high: 'high tide', low: 'low tide', random: 'random' }[S.timing],
    nhead: String(S.structures.filter(s => s.type === 'headland').length),
    kmax: (() => { let m = 1; for (let i = 0; i < N; i++) m = Math.max(m, Kd[i] || 1); return m > 1.005 ? `+${Math.round((m - 1) * 100)}%` : 'none'; })()
  };
  document.querySelectorAll('[data-live]').forEach(el => { const v = vals[el.dataset.live]; if (v !== undefined && el.textContent !== v) el.textContent = v; });
  document.querySelectorAll('.term[data-key="storm"]').forEach(el => el.classList.toggle('hot', !!S.storm));
  document.querySelectorAll('.term[data-key="cross"], .term[data-key="tide"]').forEach(el => el.classList.toggle('hot', !!S.storm));
  document.querySelectorAll('.term[data-key="dune"]').forEach(el => el.classList.toggle('hot', !!S.storm && S.twl > 3));
}

// ---------- readouts ----------
function updateReadouts() {
  const w = W || currentWaves();
  const mp = monthPos(), yr = Math.floor(S.t);
  $('clock').textContent = clockText(S.t);
  if (stage.classList.contains('fs')) fsBarUI();
  let Qm = 0; for (let j = 40; j <= 110; j++) Qm += Q[j]; Qm /= 71;
  $('driftPill').textContent = UI.mode === 'simple' ? plainDrift(Qm) : 'Sand drift ' + fmtQ(Qm);
  const sb = $('stormBanner');
  if (S.storm) { const left = (S.storm.t0 + S.storm.dur - S.t) * 365; sb.hidden = false; sb.textContent = `${S.storm.def.name}: waves ${w.H0.toFixed(1)} m, surge ${w.surge.toFixed(1)} m, tide ${w.tide >= 0 ? '+' : '−'}${Math.abs(w.tide).toFixed(1)} m ${w.tide > S.tideAmp * 0.7 ? '(high tide!)' : w.tide < -S.tideAmp * 0.7 ? '(low tide)' : ''} · ${Math.max(0, left).toFixed(1)} days left (slow motion)`; }
  // sliders follow waves
  const b = siteBase();
  if (document.activeElement !== h0) h0.value = b.H0; if (document.activeElement !== per) per.value = b.T;
  $('h0o').textContent = `${b.H0.toFixed(2)} m`; $('pero').textContent = `${b.T.toFixed(1)} s`; drawWavePic(b.H0, b.T);
  drawDial(b.th);
  $('slro').textContent = `${S.slr.toFixed(1)} mm/yr`; $('tideo').textContent = `±${S.tideAmp.toFixed(1)} m`; $('volo').textContent = `${fmtVol(S.vol)} m³`; $('rwo').textContent = `${S.riverW} m`; $('rqo').textContent = S.rq ? `${fmtVol(S.rq)} m³/yr` : 'none';
  $('nrmo').textContent = `${compass(S.normal)} ${Math.round(S.normal)}°`; $('trno').textContent = `${S.turn > 0 ? '+' : ''}${S.turn}°`; $('expoo').textContent = `× ${S.expo.toFixed(2)}`;
  $('k1o').textContent = S.K1.toFixed(2); $('d50o').textContent = `${S.d50.toFixed(2)} mm`; $('hso').textContent = `${S.hstar.toFixed(1)} m`;
  // stats
  let sum = 0, mn = 1e9, mnI = 0, mx = -1e9, mxI = 0;
  for (let i = 0; i < N; i++) { const d = y[i] - S.y0[i]; sum += d; if (d < mn) { mn = d; mnI = i; } if (d > mx) { mx = d; mxI = i; } }
  $('stAvg').textContent = `${sgn(sum / N)} m`;
  $('stWorst').textContent = `${sgn(Math.min(0, mn))} m`; $('stWorstS').textContent = mn < -0.5 ? `at ${Math.round((mnI + 0.5) * DX)} m` : 'none yet';
  $('stBest').textContent = `${sgn(Math.max(0, mx))} m`; $('stBestS').textContent = mx > 0.5 ? `at ${Math.round((mxI + 0.5) * DX)} m` : 'none yet';
  let risk = 0, lost = 0, vis = 0; for (const h of S.houses) { if (!houseVisible(h)) continue; vis++; const s = houseStatus(h); if (s === 'risk') risk++; if (s === 'gone') lost++; }
  if (S.playing && S.alert && risk > S.alert.risk) toast('A house is now at risk!');
  $('stHouses').textContent = `${risk + lost} / ${vis}`;
  $('stHousesS').textContent = (lost ? `${lost} washed away, ${risk} at risk` : 'narrow beach or cut dune') ;
  $('stHouseBox').className = 'stat' + (risk + lost ? ' bad' : '');
  let htSum = 0, htMin = 1e9, htI = 0;
  for (let i = 0; i < N; i++) { const v = Math.max(0, y[i] - (DUNE_TOE - S.dune[i]) - S.tideAmp / BETA_F); htSum += v; if (v < htMin) { htMin = v; htI = i; } }
  $('stTide').textContent = `${(htSum / N).toFixed(0)} m`;
  $('stTideS').textContent = htMin < 1 ? `none left at ${Math.round((htI + 0.5) * DX)} m` : `narrowest ${htMin.toFixed(0)} m`;
  $('stTideBox').className = 'stat' + (htMin < 1 ? ' bad' : '');
  $('stFloods').textContent = String(S.floods);
  let ow = 0; for (let i = 0; i < N; i++) if (S.dune[i] >= DUNE_W - 0.5) ow += DX;
  $('stFloodsS').textContent = ow ? `dune gone along ${ow} m` : S.floods ? 'houses flooded by overwash' : 'waves over the dune';
  $('stFloodBox').className = 'stat' + (S.floods || ow ? ' bad' : '');
  const nn = S.nests.length; let nOk = 0, nRisk = 0, nLost = 0, nWash = 0;
  for (const n of S.nests) { const st = nestStatus(n); if (st === 'ok') nOk++; else if (st === 'risk') nRisk++; else nLost++; if (n.washed && inSeason()) nWash++; }
  $('stNests').textContent = nn ? `${nOk} / ${nn} safe` : 'none';
  const chicks = Math.round(S.fledged);
  $('stNestsS').textContent = !nn ? 'add a nesting area' : `${inSeason() ? 'Nesting now' : 'Off season'} · ${chicks} chick${chicks === 1 ? '' : 's'} fledged` + (nWash ? ` · ${nWash} washed out` : '') + (nLost ? ` · ${nLost} lost` : '');
  $('stNestBox').className = 'stat' + (nn && (nRisk || nLost || nWash) ? ' bad' : '');
  let tomb = 0; for (const s of S.structures) { if (s.type === 'breakwater') { const xm = (s.x1 + s.x2) / 2; if (s.y - shoreAt(xm) < 8) tomb++; } if (s.type === 'island' && islandFront(s, s.x) - shoreAt(s.x) < 8) tomb++; }
  if (S.playing && S.alert) {
    if (nLost > S.alert.nLost) toast('A nesting area just lost its beach.');
    if (tomb > S.alert.tomb) toast('Tombolo! The beach has joined the breakwater.');
  }
  S.alert = { risk, nLost, tomb };
}

// ---------- main loop ----------
let last = performance.now(), lastUI = 0, wavePhase = 0;
// ---------- rewind ----------
// While the model runs it saves a snapshot of the beach about twice a month (and every couple of hours during a storm),
// so you can drag back through time. Pressing Start from an earlier moment throws away the old future and carries on from there.
const cloneNest = n => Object.assign({}, n);
function snapshot() {
  return {
    t: S.t, eta: S.eta, yls: S.yls.slice(), y2: S.y2.slice(), dune: S.dune.slice(), over: S.over.slice(),
    structures: JSON.parse(JSON.stringify(S.structures)), mounds: S.mounds.map(m => Object.assign({}, m)), fills: S.fills.map(f => Object.assign({}, f)),
    nests: S.nests.map(cloneNest), houses: S.houses.map(h => Object.assign({}, h)),
    storm: S.storm ? Object.assign({}, S.storm) : null, storms: S.storms, floods: S.floods, fledged: S.fledged, lastMonth: S.lastMonth, sandAdded: S.sandAdded, overToast: S.overToast
  };
}
function histClear() { HIST.snaps = []; HIST.last = -1e9; HIST.at = -1; histUI(); }
function histRecord(force) {
  const gap = S.storm ? 0.08 / 365 : 1 / 24;
  if (!force && S.t - HIST.last < gap) return;
  if (HIST.at >= 0 && HIST.at < HIST.snaps.length - 1) HIST.snaps.length = HIST.at + 1;   // a new future replaces the old one
  HIST.snaps.push(snapshot()); HIST.last = S.t; HIST.at = -1;
  if (HIST.snaps.length > 3000) HIST.snaps = HIST.snaps.filter((sn, k) => k % 2 === 0 || k > HIST.snaps.length - 200 || sn.storm); // thin out the distant past
  histUI();
}
function histRestore(k) {
  const sn = HIST.snaps[k]; if (!sn) return;
  setPlaying(false);
  S.t = sn.t; S.eta = sn.eta; S.yls.set(sn.yls); S.y2.set(sn.y2); S.dune.set(sn.dune); S.over.set(sn.over);
  S.structures = JSON.parse(JSON.stringify(sn.structures)); S.mounds = sn.mounds.map(m => Object.assign({}, m)); S.fills = sn.fills.map(f => Object.assign({}, f));
  S.nests = sn.nests.map(cloneNest); sn.houses.forEach((h, i) => Object.assign(S.houses[i], h));
  S.storm = sn.storm ? Object.assign({}, sn.storm) : null; S.storms = sn.storms; S.floods = sn.floods; S.fledged = sn.fledged; S.lastMonth = sn.lastMonth; S.sandAdded = sn.sandAdded; S.overToast = sn.overToast;
  $('btnNoreaster').disabled = $('btnTropical').disabled = !!S.storm; if (!S.storm) $('stormBanner').hidden = true;
  HIST.at = k; HIST.last = sn.t;
  W = currentWaves(); WF.ok = false; WF.job = null; WF.prev = null; WF.tStart = -1e9;
  totals(); scatterParticles(); refreshTerms(); updateReadouts(); drawChart(); histUI();
  if (k < HIST.snaps.length - 1) $('runStatus').innerHTML = '<b>Rewound.</b> Fast-forward steps ahead a month; Start carries on from here (what happened later is replaced).';
}
const clockText = t => `Year ${Math.floor(t + 1e-6)} · ${MONTHS[Math.floor(((START_MONTH + t * 12 + 1e-4) % 12 + 12) % 12)]}`;
function histUI() {
  const n = HIST.snaps.length, k = HIST.at >= 0 ? HIST.at : n - 1, past = n > 1 && k < n - 1;
  $('btnRew').disabled = !!CHL.active || n < 2 || k <= 0;
  $('btnRew').title = CHL.active ? 'Rewind is off during a challenge' : n < 2 ? 'Press Start first: then you can rewind to see what happened' : 'Back one month (hold to keep going)';
  document.querySelector('.timebar').classList.toggle('past', past);
  const short = t => clockText(t).replace('Year ', 'yr ');
  $('speedo').textContent = past ? `⏪\uFE0E ${short(HIST.snaps[k].t)} (⏸\uFE0E ${short(HIST.snaps[n - 1].t)})` : speedLabel(S.speed);
  $('btnFF').title = past ? 'Forward one month (hold to keep going)' : 'Run the model forward one month (hold to keep going)';
}
// hold a button to keep stepping; a quick click is one step
function holdButton(btn, step) {
  let timer = null, n = 0;
  const stop = () => { clearTimeout(timer); timer = null; };
  const go = () => { if (btn.disabled) return stop(); step(n++); timer = setTimeout(go, n < 3 ? 260 : 70); };
  btn.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); try { btn.setPointerCapture(e.pointerId); } catch (er) {} n = 0; stop(); go(); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => btn.addEventListener(ev, stop));
  btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); step(0); } });
}
const histPos = () => HIST.at >= 0 ? HIST.at : HIST.snaps.length - 1;
// the snapshot about a month from k: back (dir -1) or forward (+1)
function histMonth(k, dir) {
  const target = HIST.snaps[k].t + dir / 12, sn = HIST.snaps;
  if (dir < 0) { let j = k - 1; while (j > 0 && sn[j].t > target + 1e-6) j--; return Math.max(0, j); }
  let j = k + 1; while (j < sn.length - 1 && sn[j].t < target - 1e-6) j++; return Math.min(sn.length - 1, j);
}
// at the present, fast-forward runs the model itself forward one month, as fast as it can
function runMonth() {
  if (!HIST.snaps.length) histRecord(true);
  const target = S.t + 1 / 12; let k = 0;
  while (S.t < target - 1e-9 && k++ < 2000) {
    const sp = S.storm ? 0.5 / 365 : S.speed;
    advance(Math.min(0.05, (target - S.t) / sp)); nestSeasonTick(W); checkHouses(); histRecord(false);
  }
  histRecord(true); moveParticles(0.05); updateReadouts(); drawChart(); placed();
}
holdButton($('btnRew'), () => { if (CHL.active || HIST.snaps.length < 2) return; if (S.playing && HIST.at < 0) histRecord(true); histRestore(histMonth(histPos(), -1)); });
holdButton($('btnFF'), () => {
  const past = HIST.snaps.length > 1 && HIST.at >= 0 && HIST.at < HIST.snaps.length - 1;
  if (past && !CHL.active) histRestore(histMonth(HIST.at, 1));
  else { if (HIST.at >= 0) { HIST.snaps.length = HIST.at + 1; HIST.at = -1; } runMonth(); }
});
function frame(now) {
  requestAnimationFrame(frame);          // keep the loop alive even if one frame hits a problem
  const dtReal = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now;
  wavePhase += (W ? W.om : 0.75) * dtReal * 2.2; // accumulate, so a change in period never makes the crests jump or race
  if (!WF.ok) computeWaveField(W || currentWaves());
  else if (!WF.job && now - WF.tStart > 250) { WF.tStart = now; WF.job = fieldJob(W || currentWaves()); }
  if (WF.job && WF.job.next().done) WF.job = null;
  if (CHL.active && S.playing) challengeTick();
  if (S.playing) { if (HIST.at >= 0) { HIST.snaps.length = HIST.at + 1; HIST.at = -1; } if (!HIST.snaps.length) histRecord(true); advance(dtReal); moveParticles(dtReal); nestSeasonTick(W); checkHouses(); histRecord(false); }
  const tSec = now / 1000;
  draw(tSec);
  if (now - lastUI > 200) { lastUI = now; updateReadouts(); updateLive(); drawChart(); }
}

// ---------- collapsible math section ----------
function setMathOpen(open) {
  $('mathBody').hidden = !open; $('math').classList.toggle('collapsed', !open);
  if (open) { renderMaster(masterSrc); const d = typeset([$('termsCore'), $('termsExtra'), document.querySelector('.glossary')]); checkDescs(); if (d && d.then) d.then(() => { checkDescs(); fitTex(true); }); }
}
// the math body opens the first time the tab is shown


// ---------- Simple / Explorer ----------
const UI = { mode: 'simple' };
function setUI(m, save) {
  UI.mode = m; document.body.classList.toggle('simple', m === 'simple');
  $('uiSeg').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.ui === m));
  if (m === 'simple' && EXPLORER_TOOLS.has(S.tool)) setTool('inspect');
  if (m === 'simple' && S.mode === 'custom' && !CHL.active) setMode('cycle');
  if (m === 'simple' && typeof showTab === 'function') { const cur = document.querySelector('.tabs [aria-selected="true"]'); if (cur && cur.classList.contains('x-only')) showTab('tab-wx'); }
  if (m === 'simple' && typeof showGroup === 'function' && groupBar.querySelector(`[data-group="${openGroup}"]`)?.classList.contains('x-only')) showGroup('Look');
  if (save) { try { localStorage.setItem('shoreline-ui', m); } catch (e) {} }
  setTimeout(() => { resize(); drawChart(); }, 0);
}
$('uiSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) setUI(b.dataset.ui, true); });

// ---------- first-visit welcome: three steps ----------
const STEPS = ['place', 'start', 'storm'], STEP_TARGET = { place: '#placeBtn', start: '#btnStart', storm: '#btnNoreaster' };
const WEL = { on: false, done: new Set() };
function stepsRender() {
  const box = $('welcome'), next = STEPS.find(k => !WEL.done.has(k));
  box.querySelectorAll('li').forEach(li => { li.classList.toggle('done', WEL.done.has(li.dataset.step)); li.classList.toggle('now', li.dataset.step === next); });
  document.querySelectorAll('.coach').forEach(el => el.classList.remove('coach'));
  if (WEL.on && next) { const t = document.querySelector(STEP_TARGET[next]); if (t) t.classList.add('coach'); }
}
function markStep(k) {
  if (!WEL.on || WEL.done.has(k)) return;
  WEL.done.add(k); stepsRender();
  if (STEPS.every(x => WEL.done.has(x))) setTimeout(() => { toast('You\'ve got it! Now build something, or try a Challenge.'); closeWelcome(); }, 1500);
}
function closeWelcome() {
  WEL.on = false; $('welcome').hidden = true; stepsRender();
  try { localStorage.setItem('shoreline-welcome', 'done'); } catch (e) {}
}
$('welcomeX').addEventListener('click', closeWelcome);
$('tourBtn').addEventListener('click', () => startTour());
// the header's Tour button brings the checklist back (it hides for good once closed or finished) and starts the tour
$('helpBtn').addEventListener('click', () => {
  WEL.done = new Set(); WEL.on = true; $('welcome').hidden = false; stepsRender();
  try { localStorage.removeItem('shoreline-welcome'); } catch (e) {}
  startTour();
});

// ---------- "Show me around" tour ----------
const TOUR = [
  ['#placeBtn', 'Maine beaches', 'Load a real Maine beach, with its jetties, seawalls, and rivers already built, and read a little about it.'],
  ['#stage', 'The beach', 'Waves roll in from the top. The sand line moves as waves carry sand along the shore, and the little houses, dunes, and plover nests react.'],
  ['.chartbox', 'What changed', 'Green means the beach grew, orange means it eroded, lined up with the beach above.'],
  ['.ctlbar .timebar', 'Time', 'Start and pause the model here. Drag Speed to speed time up. Fast-forward jumps ahead a month at a time, and rewind steps back a month to see what happened.'],
  ['#groupBar', 'Build', 'Open a group, pick a tool in the tray below, then click the beach or the water. Hard fixes are rock structures; soft fixes add sand or hold it in place. Look tells you what anything is.'],
  ['#btnNoreaster', 'Storms', 'Send a nor\'easter and watch the beach take a beating, then slowly heal. Tropical storms and sea-level rise are under Weather and sea level.'],
  ['.stats', 'Scoreboard', 'How far the beach has moved, how much is left at high tide, houses at risk, and nesting shorebirds.'],
  ['#tab-chal', 'Challenges', 'Not sure what to try? Pick a goal, like saving Camp Ellis or growing a tombolo.'],
  ['#uiSeg', 'Simple or Explorer', 'Explorer adds more tools, the wave settings, and the math behind the model.']
];
let tourI = -1, tourEl = null, tourBubble = null;
function tourTarget(sel) { const el = document.querySelector(sel); return sel.startsWith('#h') ? el.closest('section') : el; }
function placeBubble() {
  if (!tourEl || !tourBubble) return;
  const r = tourEl.getBoundingClientRect(), b = tourBubble.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight;
  let top = r.bottom + 12; if (top + b.height > vh - 8) top = Math.max(8, r.top - b.height - 12);
  if (top < 8) top = Math.min(vh - b.height - 8, r.top + 12);
  const left = clamp(r.left + r.width / 2 - b.width / 2, 8, vw - b.width - 8);
  tourBubble.style.top = top + 'px'; tourBubble.style.left = left + 'px';
}
function tourShow(i) {
  if (tourEl) tourEl.classList.remove('tour-hl');
  tourI = i; if (i < 0 || i >= TOUR.length) return endTour();
  const [sel, title, text] = TOUR[i]; tourEl = tourTarget(sel);
  if (!tourEl || !tourEl.offsetParent) return tourShow(i + 1);
  tourEl.classList.add('tour-hl');
  tourEl.scrollIntoView({ block: 'center', behavior: 'auto' });
  tourBubble.innerHTML = `<h3>${title}</h3><p>${text}</p><div class="tb-foot"><span class="tb-count">${i + 1} of ${TOUR.length}</span><span class="btns"><button class="btn" data-t="skip">Skip</button>${i ? '<button class="btn" data-t="back">Back</button>' : ''}<button class="btn primary" data-t="next">${i === TOUR.length - 1 ? 'Done' : 'Next'}</button></span></div>`;
  requestAnimationFrame(placeBubble);
}
function startTour() {
  if (!tourBubble) {
    tourBubble = document.createElement('div'); tourBubble.className = 'tour-bubble'; tourBubble.setAttribute('role', 'dialog'); document.body.appendChild(tourBubble);
    tourBubble.addEventListener('click', e => { const t = e.target.dataset.t; if (t === 'next') tourShow(tourI + 1); if (t === 'back') tourShow(tourI - 1); if (t === 'skip') endTour(); });
    window.addEventListener('scroll', placeBubble, { passive: true }); window.addEventListener('resize', placeBubble);
  }
  tourBubble.hidden = false; tourShow(0);
}
function endTour() { if (tourEl) tourEl.classList.remove('tour-hl'); tourEl = null; tourI = -1; if (tourBubble) tourBubble.hidden = true; window.scrollTo({ top: 0, behavior: 'auto' }); }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && tourI >= 0) endTour(); });

// ---------- challenges ----------
const gapsToStructures = () => {
  let best = Infinity;
  for (const s of S.structures) {
    if (s.type === 'breakwater') { for (let i = cellOf(s.x1); i <= cellOf(s.x2); i++) best = Math.min(best, s.y - y[i]); }
    if (s.type === 'island') { for (let i = cellOf(s.x - islHX(s)); i <= cellOf(s.x + islHX(s)); i++) best = Math.min(best, islandFront(s, (i + 0.5) * DX) - y[i]); }
  }
  return best;
};
const housesStanding = () => S.houses.filter(h => houseVisible(h)), housesLost = () => housesStanding().filter(h => h.gone).length;
const CHALLENGES = [
  { id: 'tombolo', icon: 'island', title: 'Grow a tombolo', goal: 'Get the beach to grow out and join a breakwater or island within 15 years.', place: 'generic', years: 15, speed: 0.5,
    setup() { setMode('custom'); S.H0 = 1.2; S.T = 9; S.th = 0; },
    hint: 'Waves are coming straight in. Try a long breakwater (or a big island) fairly close to the beach.',
    check() {
      const gap = gapsToStructures();
      if (!isFinite(gap)) return { p: 0, text: 'Build a breakwater or island first' };
      return { p: clamp(1 - (gap - 12) / 140, 0, 1), text: gap < 12 ? 'Joined!' : `Closest gap: ${gap.toFixed(0)} m`, win: gap < 12 };
    } },
  { id: 'houses', icon: 'house', title: 'Save Camp Ellis', goal: 'Keep every house standing for 25 years while the sea rises fast and nor\'easters hit at high tide.', place: 'campEllis', years: 25, speed: 1,
    setup() { S.slr = 12; S.timing = 'high'; setSeg('timingSeg', 'timing', 'high'); slr.value = S.slr; }, storms: [2, 5, 8, 11, 14, 17, 20, 23],
    hint: 'Watch the houses beside the jetty. Sand fills, dune grass, a seawall, or a groin can all buy time.',
    check(end) {
      const lost = housesLost(), risk = housesStanding().filter(h => houseStatus(h) === 'risk').length;
      if (lost) return { p: 0, text: 'A house washed away', lose: `A house washed away in year ${Math.floor(S.t)}.` };
      return { p: (S.t - CHL.t0) / this.years, text: risk ? `${risk} house${risk > 1 ? 's' : ''} at risk` : 'All houses safe', win: end };
    } },
  { id: 'plovers', icon: 'bird', title: 'Plover paradise', goal: 'Help piping plovers fledge 160 chicks at Old Orchard Beach within 12 years.', place: 'oob', years: 12, speed: 0.6,
    setup() {}, target: 160,
    hint: 'Plovers need wide, open sand in front of the dunes. Use Nesting area to rope off more spots where the beach is wide, and keep erosion away from them.',
    check(end) { const c = Math.floor(S.fledged); return { p: clamp(c / this.target, 0, 1), text: `${c} of ${this.target} chicks`, win: c >= this.target, lose: end && c < this.target ? `Only ${c} chicks fledged in ${this.years} years.` : null }; } },
  { id: 'storms', icon: 'storm', title: 'Weather the storms', goal: 'This beach has already lost most of its sand. Get through 6 big nor\'easters at high tide without a single flooded or lost house.', place: 'generic', years: 12, speed: 0.6,
    setup() {
      S.slr = 10; S.timing = 'high'; S.tideAmp = 1.8; setSeg('timingSeg', 'timing', 'high'); slr.value = S.slr; $('tide').value = S.tideAmp;
      for (let i = 0; i < N; i++) { S.yls[i] -= 95; S.y2[i] -= 95; S.y0[i] -= 95; } totals();          // a narrow, eroded beach
    }, storms: [1, 3, 5, 7, 9, 11],
    hint: 'Once a dune is gone, waves pour over onto the road. Widen the beach with sand, plant dune grass, or armor it before the storms arrive.',
    check(end) {
      if (S.floods || housesLost()) return { p: 0, text: 'Flooded!', lose: S.floods ? 'Waves washed over the dune and flooded a house.' : 'A house washed away.' };
      const done = (this.storms || []).filter(t => S.t - CHL.t0 > t + 0.02).length;
      return { p: (S.t - CHL.t0) / this.years, text: `${done} of 6 storms survived`, win: end };
    } }
];
const CHL = { active: null, t0: 0, fired: new Set(), starting: false, wins: new Set() };
try { JSON.parse(localStorage.getItem('shoreline-challenges') || '[]').forEach(id => CHL.wins.add(id)); } catch (e) {}
function renderChallenges() {
  $('chalList').innerHTML = CHALLENGES.map(c => `<button class="chal" type="button" data-ch="${c.id}"><span class="ce" aria-hidden="true">${ic(c.icon)}</span><b>${c.title}</b><span class="cs">${CHL.wins.has(c.id) ? ic('check') + ' done' : ''}</span><span class="cg">${c.goal}</span></button>`).join('');
}
$('chalList').addEventListener('click', e => { const b = e.target.closest('[data-ch]'); if (b) startChallenge(b.dataset.ch); });
function startChallenge(id) {
  const def = CHALLENGES.find(c => c.id === id); if (!def) return;
  endChallenge(null); hideModal(); if (WEL.on) closeWelcome();
  CHL.starting = true; loadPlace(def.place); CHL.starting = false;
  def.setup(); syncSliders();
  CHL.active = def; CHL.t0 = S.t; CHL.fired = new Set();
  setSpeed(def.speed); placed();
  $('placeBlurb').innerHTML = `<b>${def.title}.</b> ${def.goal} <span class="fine">${def.hint}</span>`;
  $('chalBanner').hidden = false; challengeBanner(def.check(false));
  try { stage.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {}
  toast(`${def.title}: ${def.goal} Build what you like, then press ▶ Start.`);
  setTimeout(() => toast('' + def.hint), 3800);
  setPlaying(false); refreshTerms(true);
}
function challengeBanner(st) {
  const def = CHL.active; if (!def) return;
  const yr = Math.min(def.years, Math.floor(S.t - CHL.t0) + 1);
  const bn = $('chalBanner');
  if (!bn.querySelector('.cst')) {                     // build once, then only update the text (so "Give up" stays clickable)
    bn.innerHTML = '<div class="ct"></div><div class="bar"><i></i></div><div class="row2"><span class="cst"></span><button type="button" id="chalQuit">Give up</button></div>';
    $('chalQuit').onclick = () => endChallenge(null);
  }
  const ct = `${def.title}`, cs = `Year ${yr} of ${def.years} · ${st.text}`, w = `${Math.round((st.p || 0) * 100)}%`;
  if (bn.querySelector('.ct').textContent !== ct) bn.querySelector('.ct').textContent = ct;
  if (bn.querySelector('.cst').textContent !== cs) bn.querySelector('.cst').textContent = cs;
  bn.querySelector('.bar i').style.width = w;
}
function challengeTick() {
  const def = CHL.active, el = S.t - CHL.t0;
  for (const t of def.storms || []) if (el >= t && !CHL.fired.has(t) && !S.storm) { CHL.fired.add(t); startStorm('noreaster'); }
  const end = el >= def.years, st = def.check(end);
  if (st.win) return endChallenge(true, st);
  if (st.lose) return endChallenge(false, st);
  if (end) return endChallenge(false, { lose: 'Time ran out.' });
  challengeBanner(st);
}
function endChallenge(won, st) {
  const def = CHL.active; if (!def) return;
  CHL.active = null; $('chalBanner').hidden = true;
  if (won === null) return;
  setPlaying(false);
  if (won) {
    CHL.wins.add(def.id); try { localStorage.setItem('shoreline-challenges', JSON.stringify([...CHL.wins])); } catch (e) {}
    renderChallenges(); confetti();
    showModal(`<h3>You did it!</h3><p><b>${def.title}</b> complete${st && st.text ? ': ' + st.text.toLowerCase() : ''}, in year ${clamp(Math.ceil(S.t - CHL.t0 - 1e-6), 1, def.years)}.</p><div class="btns"><button class="btn primary" data-m="more">Try another challenge</button><button class="btn" data-m="close">Keep playing</button></div>`);
  } else {
    showModal(`<h3>Not this time</h3><p>${(st && st.lose) || ''}</p><p>${def.hint}</p><div class="btns"><button class="btn primary" data-m="again" data-id="${def.id}">Try again</button><button class="btn" data-m="close">Close</button></div>`);
  }
}
function showModal(html) { const m = $('chalModal'); m.innerHTML = `<div class="card">${html}</div>`; m.hidden = false; }
function hideModal() { $('chalModal').hidden = true; }
$('chalModal').addEventListener('click', e => {
  const b = e.target.closest('[data-m]'); if (!b) { if (e.target === $('chalModal')) hideModal(); return; }
  hideModal();
  if (b.dataset.m === 'again') startChallenge(b.dataset.id);
  if (b.dataset.m === 'more') $('challengeBox').scrollIntoView({ behavior: 'smooth', block: 'center' });
});
function confetti() {
  // paper confetti in the beach colors: sand, sea, sage, tan rock and the four roofs
  const cols = ['#efdcab', '#a9cfd2', '#c3d2a2', '#b39a77', '#c46a54', '#4f7f9c', '#d4a245', '#6f8f63'], w = stage.clientWidth, h = stage.clientHeight;
  for (let i = 0; i < 40; i++) {
    const c = document.createElement('span'); c.className = 'confetti'; c.style.background = cols[i % cols.length];
    c.style.left = Math.random() * w + 'px'; c.style.setProperty('--fall', (h * (0.7 + Math.random() * 0.4)) + 'px'); c.style.setProperty('--spin', (Math.random() * 720 - 360) + 'deg');
    c.style.animationDelay = (Math.random() * 0.6) + 's'; stage.appendChild(c); setTimeout(() => c.remove(), 3400);
  }
}
renderChallenges();

// ---------- light / dark ----------
function applyTheme(t, save) {
  const root = document.documentElement;
  if (t === 'auto') root.removeAttribute('data-theme'); else root.setAttribute('data-theme', t);
  $('themeSeg').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.themeSet === t));
  if (save) { try { localStorage.setItem('shoreline-theme', t); } catch (e) {} }
  drawChart();
}
$('themeSeg').addEventListener('click', e => { const b = e.target.closest('button'); if (b) applyTheme(b.dataset.themeSet, true); });
(function initTheme() {
  let t = null; try { t = localStorage.getItem('shoreline-theme'); } catch (e) {}
  if (t) applyTheme(t, false);
  else { const cur = document.documentElement.getAttribute('data-theme'); $('themeSeg').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.themeSet === (cur || 'auto'))); }
})();

// ---------- init ----------
h0.value = 1; per.value = 8.5; syncSliders();
S.nests = PLACES.generic.nests.map(([x, pairs]) => ({ x, pairs, washed: false }));
setTool('inspect'); setMode('cycle'); setSpeed(SP_MIN); setPlaying(false);
(function () {
  let m = null, w = null; try { m = localStorage.getItem('shoreline-ui'); w = localStorage.getItem('shoreline-welcome'); } catch (e) {}
  setUI(m === 'explorer' ? 'explorer' : 'simple', false);
  if (w !== 'done') { WEL.on = true; $('welcome').hidden = false; stepsRender(); }
})();
chips.querySelector('[data-place="generic"]').setAttribute('aria-pressed', 'true'); $('placeBlurb').innerHTML = '<b>Generic beach.</b> ' + PLACES.generic.blurb + ' Pick a Maine beach to load its structures and wave settings.';
resize(); window.addEventListener('resize', () => { resize(); });
if (window.ResizeObserver) { let lastH = ''; const ro = new ResizeObserver(() => { const k = ['.ctlbar', '.chartbox', 'header.top'].map(q => document.querySelector(q)?.offsetHeight).join(); if (k !== lastH) { lastH = k; resize(); } }); ['.ctlbar', '.chartbox', 'header.top'].forEach(q => { const e = document.querySelector(q); if (e) ro.observe(e); }); }
resetBeach();
refreshTerms(); updateReadouts(); drawChart();
if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { /* waves still animate slowly; user can pause */ }
// the place description shows two lines; "more" opens the rest
(function () {
  const pb = $('placeBlurb'), more = $('blurbMore');
  const check = () => { pb.classList.remove('open'); more.textContent = 'more ▸'; requestAnimationFrame(() => { more.hidden = pb.scrollHeight <= pb.clientHeight + 2; }); };
  more.addEventListener('click', () => { const o = pb.classList.toggle('open'); more.textContent = o ? 'less ▴' : 'more ▸'; });
  new MutationObserver(check).observe(pb, { childList: true, characterData: true, subtree: true });
  window.addEventListener('resize', () => { if (!pb.classList.contains('open')) check(); });
  check();
})();
// ---------- change a structure after placing it ----------
// In Look mode, clicking a structure, river, grass patch, or nesting area opens a small card with sliders for its size.
function pickAt(p) {
  let best = null, bd = 30;
  const seg = (x1, y1, x2, y2) => { const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy || 1, t = clamp(((p.X - x1) * dx + (p.Y - y1) * dy) / L, 0, 1); return Math.hypot(p.X - x1 - t * dx, p.Y - y1 - t * dy); };
  for (const s of S.structures) {
    let d = 1e9;
    if (s.type === 'headland') d = Math.abs(p.X - s.x) < stemHalfAt(s, p.Y) + 6 && p.Y < s.tip + 8 ? 0 : 1e9;
    else if (isStem(s)) { d = seg(s.x, STEM_ROOT, s.x, s.tip); const hsp = headSpan(s); if (hsp) d = Math.min(d, seg(hsp[0], s.tip, hsp[1], s.tip)); }
    else if (s.type === 'island') d = inIsland(s, p.X, p.Y, 1.2) ? 0 : 1e9;
    else if (s.type === 'grass') d = p.X >= s.x1 && p.X <= s.x2 && p.Y >= s.y1 - 4 && p.Y <= s.y2 + 4 ? 1 : 1e9;
    else if (s.type === 'breakwater' || s.type === 'seawall') d = seg(s.x1, s.y, s.x2, s.y);
    else if (s.type === 'river') d = seg(s.x, 0, s.x, shoreAt(s.x)) - s.w / 2;
    if (d < bd) { bd = d; best = s; }
  }
  if (best) return best;
  return S.nests.find(n => Math.abs(p.X - n.x) <= nestHW(n) && p.Y > DUNE_TOE - 6 && p.Y < nestBack(n.x) + 6 + (n.d ?? 24)) || null;
}
const ED = { s: null };
const NAMES = { groin: 'Groin', tgroin: 'T-groin', spur: 'Spur', jetty: 'Jetty', headland: 'Headland', breakwater: 'Breakwater', island: 'Island', seawall: 'Seawall', river: 'River', grass: 'Dune grass' };
function islandSettle(s) { const hx = islHX(s), hy = islHY(s), sh = Math.max(shoreAt(s.x - hx), shoreAt(s.x), shoreAt(s.x + hx)); s.y = clamp(Math.max(s.y, sh + 20 + hy), 0, YL - hy - 5); }
function editSpec(s) {
  const sh = shoreAt(s.x ?? (s.x1 + s.x2) / 2), mid = o => (o.x1 + o.x2) / 2;
  const span = (o, v, lo = 0, hi = XL) => { const m = mid(o); o.x1 = clamp(m - v / 2, lo, hi); o.x2 = clamp(m + v / 2, lo, hi); };
  if (s.pairs !== undefined) return [   // a nesting area
    { k: 'Length along the beach', u: 'm', min: 40, max: 500, step: 10, get: () => 2 * nestHW(s), set: v => { s.hw = v / 2; s.pairs = Math.min(s.pairs, nestCap(s)); } }];
  if (isStem(s)) {
    const out = [{ k: 'Sticks out past the shoreline', u: 'm', min: 10, max: Math.round(Math.min(s.type === 'jetty' || s.type === 'headland' ? 500 : 350, YL - 20 - sh)), step: 5,
      get: () => Math.round(s.tip - shoreAt(s.x)), set: v => { s.tip = clamp(shoreAt(s.x) + v, shoreAt(s.x) + 10, YL - 20); } }];
    if (s.type === 'tgroin') out.push({ k: 'Head length', u: 'm', min: 30, max: 300, step: 5, get: () => 2 * s.head, set: v => { s.head = v / 2; } });
    if (s.type === 'spur') out.push({ k: 'Arm length', u: 'm', min: 25, max: 250, step: 5, get: () => s.head, set: v => { s.head = v; } },
                                    { k: 'Arm points', side: true, get: () => s.side, set: v => { s.side = v; } });
    return out;
  }
  if (s.type === 'breakwater') return [
    { k: 'Length', u: 'm', min: 40, max: 600, step: 10, get: () => Math.round(s.x2 - s.x1), set: v => span(s, v) },
    { k: 'Distance from the beach', u: 'm', min: 30, max: Math.round(YL - 30 - shoreAt(mid(s))), step: 5, get: () => Math.round(s.y - shoreAt(mid(s))), set: v => { s.y = shoreAt(mid(s)) + v; } }];
  if (s.type === 'island') return [
    { k: 'Length', u: 'm', min: 60, max: 500, step: 10, get: () => Math.round(2 * s.rx), set: v => { s.rx = v / 2; islandSettle(s); } },
    { k: 'Width', u: 'm', min: 40, max: 300, step: 10, get: () => Math.round(2 * s.ry), set: v => { s.ry = v / 2; islandSettle(s); } },
    { k: 'Turn', u: '°', min: -90, max: 90, step: 5, get: () => Math.round((s.rot || 0) * 180 / Math.PI), set: v => { s.rot = v * Math.PI / 180; islandSettle(s); } },
    { k: 'Distance from the beach', u: 'm', min: 20, max: 450, step: 5, get: () => Math.max(20, Math.round(islandFront(s, s.x) - shoreAt(s.x))), set: v => { const f = islandFront(s, s.x); s.y += shoreAt(s.x) + v - (isFinite(f) ? f : s.y - islHY(s)); islandSettle(s); } }];
  if (s.type === 'seawall') return [
    { k: 'Length', u: 'm', min: 40, max: 1500, step: 10, get: () => Math.round(s.x2 - s.x1), set: v => { span(s, v); s.i1 = clamp(Math.floor(s.x1 / DX), 0, N - 1); s.i2 = clamp(Math.floor(s.x2 / DX), 0, N - 1); } }];
  if (s.type === 'river') return [
    { k: 'Width', u: 'm', min: 20, max: 200, step: 5, get: () => s.w, set: v => { s.w = v; } },
    { k: 'Sand it brings', u: 'm³/yr', min: 0, max: 120000, step: 2000, get: () => s.q, set: v => { s.q = v; }, fmt: v => fmtVol(v) }];
  if (s.type === 'grass') return [
    { k: 'Length along the beach', u: 'm', min: 20, max: 800, step: 10, get: () => Math.round(s.x2 - s.x1), set: v => span(s, v) }];
  return [];
}
function editChanged() { scatterParticles(); refreshTerms(); WF.tStart = -1e9; drawChart(); updateReadouts(); }
function openEditor(s, e) {
  const card = $('editCard'), spec = editSpec(s); if (!spec.length) return;
  ED.s = s; tip.hidden = true;
  const name = s.pairs !== undefined ? 'Nesting area' : NAMES[s.type] || 'Structure';
  card.innerHTML = `<div class="ed-head"><h3 id="editTitle">${name}</h3><button type="button" class="ed-x" aria-label="Close">✕</button></div>` +
    spec.map((f, i) => f.side
      ? `<div class="ed-row"><span>${f.k}</span><div class="seg ed-side" role="group" aria-label="${f.k}"><button type="button" data-v="-1">← ${leftDir()}</button><button type="button" data-v="1">${rightDir()} →</button></div></div>`
      : `<label class="ed-row"><span>${f.k}</span><input type="range" data-i="${i}" min="${f.min}" max="${Math.max(f.min + f.step, f.max)}" step="${f.step}"><output></output></label>`).join('') +
    `<div class="ed-foot"><button type="button" class="btn ed-del">Remove</button><button type="button" class="btn primary ed-ok">Done</button></div>`;
  const sync = () => {
    card.querySelectorAll('input[data-i]').forEach(inp => { const f = spec[+inp.dataset.i], v = f.get(); inp.value = v; inp.nextElementSibling.textContent = (f.fmt ? f.fmt(v) : Math.round(v)) + (f.u === '°' ? '°' : ' ' + f.u); });
    card.querySelectorAll('.ed-side button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === s.side));
  };
  card.querySelectorAll('input[data-i]').forEach(inp => inp.addEventListener('input', () => { spec[+inp.dataset.i].set(+inp.value); editChanged(); sync(); }));
  card.querySelectorAll('.ed-side button').forEach(b => b.addEventListener('click', () => { s.side = +b.dataset.v; editChanged(); sync(); }));
  card.querySelector('.ed-x').addEventListener('click', closeEditor);
  card.querySelector('.ed-ok').addEventListener('click', closeEditor);
  card.querySelector('.ed-del').addEventListener('click', () => {
    if (s.pairs !== undefined) S.nests = S.nests.filter(n => n !== s); else S.structures = S.structures.filter(o => o !== s);
    closeEditor(); editChanged();
  });
  sync(); card.hidden = false;
  const r = stage.getBoundingClientRect(), cw = card.offsetWidth, chh = card.offsetHeight;
  card.style.left = clamp(e.clientX - r.left + 14, 8, r.width - cw - 8) + 'px';
  card.style.top = clamp(e.clientY - r.top - chh / 2, 8, Math.max(8, r.height - chh - 8)) + 'px';
  card.querySelector('input, button').focus({ preventScroll: true });
}
function closeEditor() { ED.s = null; $('editCard').hidden = true; }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && ED.s) closeEditor(); });
// a rewind, a new beach or a reset swaps the structures out from under the card: close it then
setInterval(() => { if (ED.s && !S.structures.includes(ED.s) && !S.nests.includes(ED.s)) closeEditor(); if (ED.s && S.tool !== 'inspect') closeEditor(); }, 300);

// ---------- calmer layout: tabs, place picker, tray ----------
function showTab(id) {
  document.querySelectorAll('.tabs [role="tab"]').forEach(t => {
    const on = t.id === id; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
    $(t.getAttribute('aria-controls')).hidden = !on;
  });
  if (id === 'tab-math' && $('mathBody').hidden) setMathOpen(true);
  if (id === 'tab-math') { checkDescs(); fitTex(true); }
}
(function () {
  const tl = document.querySelector('.tabs');
  tl.addEventListener('click', e => { const t = e.target.closest('[role="tab"]'); if (t) showTab(t.id); });
  tl.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    const tabs = [...tl.querySelectorAll('[role="tab"]')].filter(t => t.offsetParent), i = tabs.indexOf(document.activeElement);
    const j = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    e.preventDefault(); tabs[j].focus(); showTab(tabs[j].id);
  });
  // the place picker: a button that opens the list of beaches and the note about the one loaded
  const btn = $('placeBtn'), pop = $('placePop');
  const setOpen = o => { pop.hidden = !o; btn.setAttribute('aria-expanded', o); if (o) window.dispatchEvent(new Event('resize')); };
  btn.addEventListener('click', e => { e.stopPropagation(); setOpen(pop.hidden); });
  document.addEventListener('click', e => { if (!pop.hidden && !pop.contains(e.target) && e.target !== btn) setOpen(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) { setOpen(false); btn.focus(); } });
  // the Sand fill slider belongs with Soft fixes; the river sliders with Nature
  $('vol').closest('.tsl-wrap').dataset.g = 'Soft fixes'; $('rw').closest('.tsl-wrap').dataset.g = 'Nature'; $('rq').closest('.tsl-wrap').dataset.g = 'Nature';
  showGroup('Look'); setTool(S.tool || 'inspect');
})();
// ---------- full screen beach ----------
// Uses the browser's real full screen where it can (and asks a phone to turn to landscape); where that isn't allowed
// (iPhone Safari, or inside an embedded page) the beach simply fills the window instead.
const FS = { pseudo: false };
const fsEl = () => document.fullscreenElement || document.webkitFullscreenElement;
function fsSync() {
  const on = !!fsEl() || FS.pseudo;
  stage.classList.toggle('fs', on); document.body.classList.toggle('fs-lock', on);
  setTimeout(() => { resize(); drawChart(); }, 50);
}
async function enterFS() {
  const req = stage.requestFullscreen || stage.webkitRequestFullscreen;
  let real = false;
  if (req) { try { await req.call(stage, { navigationUI: 'hide' }); real = true; } catch (e) {} }
  if (!real) FS.pseudo = true;
  fsSync();
  try { if (real && screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape'); } catch (e) {}
}
function exitFS() {
  FS.pseudo = false;
  try { if (screen.orientation && screen.orientation.unlock) screen.orientation.unlock(); } catch (e) {}
  if (fsEl()) { try { const r = (document.exitFullscreen || document.webkitExitFullscreen).call(document); if (r && r.catch) r.catch(() => {}); } catch (e) {} }
  fsSync();
}
$('btnFS').addEventListener('click', enterFS);
$('fsExit').addEventListener('click', exitFS);
document.addEventListener('fullscreenchange', () => { if (!fsEl()) FS.pseudo = false; fsSync(); });
document.addEventListener('webkitfullscreenchange', () => { if (!fsEl()) FS.pseudo = false; fsSync(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && FS.pseudo) exitFS(); });
$('fsPlay').addEventListener('click', () => setPlaying(!S.playing));
holdButton($('fsRew'), () => { if (CHL.active || HIST.snaps.length < 2) return; if (S.playing && HIST.at < 0) histRecord(true); histRestore(histMonth(histPos(), -1)); });
// full-screen rewind is on and off with the main one (off before the model has run, and during challenges)
new MutationObserver(() => { $('fsRew').disabled = $('btnRew').disabled; }).observe($('btnRew'), { attributes: true, attributeFilter: ['disabled'] });
$('fsRew').disabled = $('btnRew').disabled;
holdButton($('fsFF'), () => { const past = HIST.snaps.length > 1 && HIST.at >= 0 && HIST.at < HIST.snaps.length - 1; if (past && !CHL.active) histRestore(histMonth(HIST.at, 1)); else { if (HIST.at >= 0) { HIST.snaps.length = HIST.at + 1; HIST.at = -1; } runMonth(); } });
$('fsNor').addEventListener('click', () => startStorm('noreaster'));
function fsBarUI() {
  const b = $('fsPlay'); b.classList.toggle('on', S.playing);
  b.innerHTML = S.playing ? '<svg viewBox="0 0 14 14" aria-hidden="true"><rect x="2.5" y="1.5" width="3.2" height="11" rx="1" fill="currentColor"/><rect x="8.3" y="1.5" width="3.2" height="11" rx="1" fill="currentColor"/></svg><span>Pause</span>' : '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor"/></svg><span>Start</span>';
  $('fsNor').disabled = !!S.storm;
}

HIST.ready = true; histUI();
requestAnimationFrame(frame);

// The symbol legend follows the page without scrolling inside itself: when it is taller than the window,
// scrolling down slides it until its bottom shows, scrolling up slides it back until its top shows.
(function () {
  const card = document.querySelector('.gloss-card'); if (!card) return;
  const PAD = 12; let top = PAD, lastY = window.scrollY;
  function place() {
    const y = window.scrollY, dy = y - lastY; lastY = y;
    if (!window.matchMedia('(min-width: 901px)').matches) { card.style.top = ''; return; }
    const lo = Math.min(PAD, window.innerHeight - card.offsetHeight - PAD);
    top = Math.max(lo, Math.min(PAD, top - dy));
    card.style.top = top + 'px';
  }
  window.addEventListener('scroll', place, { passive: true });
  window.addEventListener('resize', () => { lastY = window.scrollY; place(); });
  new ResizeObserver(() => { lastY = window.scrollY; place(); }).observe(card);
})();
})();
