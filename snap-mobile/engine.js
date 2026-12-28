// Ball physics, ported from PangyaCalc's Engine.cs, itself from "Smart Calculator App/smart_calculator.js" in
// https://github.com/Acrisio-Filho/SuperSS-Dev - Copyright (c) 2021 Acrisio Fragoso Vieira Filho, MIT License.
const CLUBS = [['1W', 0, .55, 1.61, 236, 10, 230], ['2W', 0, .5, 1.41, 204, 13, 210], ['3W', 0, .45, 1.26, 176, 16, 190], ['2I', 1, .45, 1.07, 161, 20, 180], ['3I', 1, .45, .95, 149, 24, 170], ['4I', 1, .45, .83, 139, 28, 160], ['5I', 1, .45, .73, 131, 32, 150], ['6I', 1, .41, .67, 124, 36, 140], ['7I', 1, .36, .61, 118, 40, 130], ['8I', 1, .3, .57, 114, 44, 120], ['9I', 1, .25, .53, 110, 48, 110], ['PW', 2, .18, .49, 107, 52, 100], ['SW', 2, .17, .42, 93, 56, 80]].map(c => ({ name: c[0], type: c[1], rotSpin: c[2], rotCurve: c[3], factor: c[4], degree: c[5], base: c[6] }));
const KINDS = ['Dunk', 'Tomahawk', 'Spike', 'Cobra'], GAUGES = ['', ' · 1 เกจ', ' · 2 เกจ', ' · 15y'];
const STEP = .02, SPIN_DEG = .0698131695389748, CURVE_DEG = .349065847694874, MASS = .045926999, GRAVITY = 34.295295715332, SQRT08 = Math.sqrt(.8), RAD = Math.PI / 180, TICKS = 360;
// shot: pwr, aux, psCard, club, kind, ps, distance, height, wind, degree, ground, spin, curve, slope
const distClass = s => s.distance >= 58 ? 4 : s.distance < 10 ? 0 : s.distance < 15 ? 1 : s.distance < 28 ? 2 : 3;
const total = s => s.aux + (s.ps >= 1 ? s.psCard : 0), psAdd = ps => [0, 10, 20, 15][ps];
function range(s) {
  const c = CLUBS[s.club], dc = distClass(s); let r = c.base + total(s) + psAdd(s.ps);
  if (c.type === 0) r += (s.pwr - 15) * 2;
  if (c.type === 2) { if (dc <= 2) r = 30 + (s.ps ? 30 : 0) + total(s); else if (dc === 3) r = 60 + (s.ps ? 20 : 0) + total(s); }
  return r;
}
function power(s, spin01) {
  const c = CLUBS[s.club], dc = distClass(s), t = total(s), p = psAdd(s.ps);
  if (c.type === 0) return ((t + p + (s.pwr - 15) * 2) * 1.5 / c.base + 1) * c.factor;
  if (c.type === 1) return (p / c.base + 1) * c.factor + t * c.factor * 1.3 / c.base;
  const byDeg = .5 + .5 * (c.degree * RAD + spin01 * SPIN_DEG) / (56 * RAD);
  if (dc <= 2) return byDeg * (52 + (s.ps ? 28 : 0)) + t * c.factor / c.base;
  if (dc === 3) return byDeg * (80 + (s.ps ? 18 : 0)) + t * c.factor / c.base;
  return (p / c.base + 1) * c.factor + t * c.factor / c.base;
}
const spinPower = s => (s.aux / 2 + (s.pwr - 15) + (s.ps ? s.psCard / 2 : 0)) / 170 + 1.5;
class Sim {
  constructor(s) { this.s = s; this.c = CLUBS[s.club]; this.dc = distClass(s); this.slopeX = -s.slope * (s.kind === 2 ? .308 : 1) * .00875; // a Spike feels less of the slope
    const t = s.degree * RAD; this.wx = -s.wind * Math.sin(t); this.wz = s.wind * Math.cos(t); }
  init(pct, mira) {
    const s = this.s, c = this.c; this.spikeInit = this.spikeMed = this.cobraInit = -1; this.x = this.y = this.z = 0; this.count = 0; this.apexAt = -1;
    const sp = s.spin / 30, cv = s.curve / 30, ground = s.ground || 100; let p = power(s, sp);
    this.rangeShot = range(s); this.powerFactor = p; p *= Math.sqrt(pct); if (s.kind === 1 || s.kind === 2) p *= 1.3; p *= Math.sqrt(ground * .01); this.powerShot = p; this.pctSqrt = Math.sqrt(pct);
    const a = mira - cv * CURVE_DEG, d = c.degree * RAD + (this.dc === 4 ? 0 : sp * SPIN_DEG); this.spin = sp; const curva = cv - this.slopeX * Math.cos(mira) * .5; p *= Math.abs(curva) * .1 + 1;
    const f = Math.cos(d) * p; this.vx = -Math.sin(a) * f; this.vy = Math.sin(d) * p; this.vz = Math.cos(a) * f; this.rotCurve = curva * pct; this.rotSpin = this.dc === 4 ? spinPower(s) * pct * pct : 0;
  }
  setSpeed(v) { const l = Math.sqrt(this.vx * this.vx + this.vy * this.vy + this.vz * this.vz), k = l ? v / l : 0; this.vx *= k; this.vy *= k; this.vz *= k; }
  move(final) {
    const k = this.s.kind; if (k === 2 && this.apexAt >= 0 && this.apexAt + 60 > this.count) return;
    let fx = 0, fy = 0, fz = 0;
    if (!(k === 2 && this.spikeInit < 0)) {
      if (this.rotCurve) { const l = Math.sqrt(this.vx * this.vx + this.vz * this.vz); if (l) { let m = 1 / l; if (this.cobraInit < 0 || this.spikeInit < 0) m *= .75 * this.rotCurve * this.c.rotCurve; fx += -this.vz * m; fz += this.vx * m; } }
      if (!(k === 3 && this.cobraInit < 0)) {
        const w = k === 2 ? .01 : .02; fx += this.wx * w; fz += this.wz * w; fy -= GRAVITY * MASS; if (this.rotSpin) fy += this.c.rotSpin * 3 * this.rotSpin;
        const d = Math.sqrt(this.vx * this.vx + this.vy * this.vy + this.vz * this.vz) * .00008; fx -= this.vx * d; fy -= this.vy * d; fz -= this.vz * d;
      }
    }
    const q = STEP / MASS; this.vx += fx * q; this.vy += fy * q; this.vz += fz * q; this.x += this.vx * final; this.y += this.vy * final; this.z += this.vz * final;
  }
  process(final) {
    this.move(final); const k = this.s.kind, c = this.c;
    if (k === 3 && this.cobraInit < 0) {
      if (this.pctSqrt < SQRT08) this.pctSqrt = SQRT08; if (this.count === 0) { this.vy = 0; this.setSpeed(this.powerShot); }
      if (Math.sqrt(this.x * this.x + this.y * this.y + this.z * this.z) >= (this.rangeShot * this.pctSqrt - 100) * 3.2) { const pm = c.type === 0 ? [74, 76, 80][this.s.club] : 0; this.cobraInit = this.count; this.setSpeed(pm * this.pctSqrt); this.rotSpin = 2.5; }
    } else {
      if (this.spikeInit < 0 && this.cobraInit < 0 && this.dc === 4) this.rotSpin -= (.5 - this.spin * .1) * STEP; else if ((k === 2 && this.spikeInit >= 0) || (k === 3 && this.cobraInit >= 0)) this.rotSpin -= STEP;
      if (k === 2 && this.count === 0) { this.vy = 0; this.setSpeed(72.5 * this.pctSqrt * 2); this.rotSpin = 3.1; this.spikeInit = this.count; }
      if (k === 2 && this.apexAt >= 0 && this.apexAt + 60 < this.count && this.spikeMed < 0) {
        this.spikeMed = this.count;
        if (c.type === 0) { const i = this.s.club, full = [344, 306, 273][i], q = this.powerFactor * this.pctSqrt < full ? full - this.powerFactor * this.pctSqrt : 0; this.vy = -[8, 10.3, 10.8][i] - q / [112, 105, 100][i] * [21.5, 20.5, 20.2][i]; }
        const m = this.pctSqrt * 7; this.vx *= m; this.vy *= m; this.vz *= m; this.rotSpin = this.spin;
      }
    }
    if (this.vy < 0 && this.apexAt < 0) this.apexAt = this.count; this.count++;
  }
}
const DESVIO = .3125 / 1.5;
function findPower(s, mira, start) {
  const q = new Sim(s), alt = s.height * 1.094 * 3.2, dist = s.distance * 3.2; let pct = start || 1, feed = .00006, side = 0, n = 0;
  do {
    if (pct > 1.3) pct = 1.3; else if (pct < 0) pct = .1; q.init(pct, mira); let c = 0, b;
    do { b = [q.x, q.y, q.z, q.vx, q.vy, q.vz, q.count, q.apexAt]; q.process(STEP); } while ((q.y > alt || q.apexAt === -1) && c++ < 3000);
    const last = Math.abs((alt - b[1]) / (q.y - b[1])); [q.x, q.y, q.z, q.vx, q.vy, q.vz, q.count, q.apexAt] = b; q.process(STEP * last); // the original does not put the spin's turning back
    const ret = Math.abs(dist - q.z) <= .05 ? 0 : dist - q.z; if (isNaN(ret)) return null;
    if (ret === 0) return { power: pct, desvio: (q.x + Math.tan(mira) * dist) * DESVIO, range: range(s), alt, mira };
    if ((pct === 1.3 && ret > 0) || (pct === .1 && ret < 0)) return null;
    if (!side) side = ret < 0 ? -1 : 1; else if ((ret < 0 && side === 1) || (ret > 0 && side === -1)) feed *= .5;
    pct += ret * feed;
  } while (n++ < 1000);
  return null;
}
function solve(s) { let f = findPower(s, 0, 1), prev, i = 0; if (!f) return null; do { prev = f; i++; f = findPower(s, Math.atan2(prev.desvio * 1.5, s.distance), prev.power); } while (i < 40 && f && Math.abs(prev.desvio - f.desvio) >= .0005); return f; }
function land(s, f, pct) {
  const q = new Sim(s); q.init(pct, f.mira); let n = 0, b; do { b = [q.x, q.y, q.z]; q.process(STEP); } while ((q.y > f.alt || q.apexAt === -1) && n++ < 3000);
  const t = q.y === b[1] ? 0 : Math.max(0, Math.min(1, (f.alt - b[1]) / (q.y - b[1]))); return { long: (b[2] + (q.z - b[2]) * t) / 3.2 - s.distance, side: (b[0] + (q.x - b[0]) * t) / 3.2 };
}
function aimFor(s, f, pct) { const g = { ...f }; for (let i = 0; i < 60; i++) { const l = land(s, g, pct); if (!isFinite(l.side)) return f; if (Math.abs(l.side) < .0005) return g; g.desvio = (l.side + Math.tan(g.mira) * s.distance) / 1.5; g.mira = Math.atan2(g.desvio * 1.5, s.distance); } return f; }
// the answer for one shot: yards on the bar, %, degrees to aim (+ right, - left), where the ball first lands; null when it cannot get there
function answer(input) {
  const s = { ...input }; if (s.kind && !s.ps) s.ps = 1; const pc = Math.abs(s.curve) === 45; if (pc) s.spin = 0; if (!(s.distance > 0) || (!pc && s.spin * s.spin + s.curve * s.curve > 900)) return null;
  let f = solve(s); if (!f) return null; const up = Math.ceil(f.power * TICKS - 1e-9); let tick = 0, best = Infinity;
  for (let k = up - 1; k <= up + 1; k++) { if (k < 1 || k > TICKS) continue; const e = Math.abs(land(s, f, k / TICKS).long); if (e < best) { best = e; tick = k; } } if (!tick) tick = up;
  if (pc) f = aimFor(s, f, tick / TICKS); const l = land(s, f, tick / TICKS), side = -f.desvio * 1.5;
  return { shot: s, power: f.power, full: f.range, yards: tick / TICKS * f.range, pct: tick / TICKS * 100, pb: -f.desvio / .2167, sideYards: side, aimDeg: Math.atan2(side, s.distance) / RAD, long: l.long, miss: Math.hypot(l.long, l.side) };
}
// every way to reach the hole, in PangyaCalc's order
function options(hole, minDunk) {
  const o = [], can = (k, t) => !((k >= 2 && t !== 0) || (k === 1 && t === 2)), add = (kind, club, ps, curve) => {
    const s = { ...hole, kind, club, ps, ...(curve ? { curve, spin: 0 } : {}) }, f = solve(s), min = kind || curve ? .8 : hole.distance < 100 ? .1 : minDunk / 100; if (!f || f.power > 1 || f.power < min) return null;
    return { kind, club, ps, curve: curve || 0, zoom: -f.desvio / .2167, name: CLUBS[club].name + ' ' + (curve ? (kind ? KINDS[kind] + ' ' : '') + 'P.Curve ' + (curve < 0 ? 'ซ้าย' : 'ขวา') : KINDS[kind]) + GAUGES[ps] };
  };
  for (let k = 0; k < 4; k++) for (let c = 0; c < 13; c++) if (can(k, CLUBS[c].type)) {
    for (let p = k ? 1 : 0; p <= 2; p++) { const x = add(k, c, p); if (x) o.push(x); }
    if (k || c === 0) for (let p = k ? 1 : 0; p <= 2; p++) o.push(...[-45, 45].map(v => add(k, c, p, v)).filter(Boolean).sort((a, b) => Math.abs(a.zoom) - Math.abs(b.zoom)));
  }
  return o;
}
const shotFor = (hole, o) => ({ ...hole, kind: o.kind, club: o.club, ps: o.ps, ...(o.curve ? { curve: o.curve, spin: 0 } : {}) });
