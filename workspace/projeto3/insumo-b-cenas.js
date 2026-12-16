/* GERADO por scripts/build_projeto3_cenas.py a partir de workspace/insumo-b/apresentacao.dc.html.
   Cenas do Insumo B sem texto: constantes, formas e cfg() de cada passo, sem alteração. Não editar à mão. */
(function (g) {
'use strict';
const PI = Math.PI, TAU = PI * 2;
const RB = [
  { r: .72, w: .045, arc: .86, start: .10, spin: .06, color: '#EC3013' },
  { r: 1.3, w: .05, arc: .78, start: .30, spin: .035, color: '#DCE7F8' },
  { r: 1.8, w: .05, arc: .72, start: .62, spin: -.028, color: '#4A9BEA' },
  { r: 2.3, w: .05, arc: .80, start: .05, spin: .022, color: '#2F6FDB' },
  { r: 2.8, w: .05, arc: .68, start: .45, spin: -.018, color: '#B8C2D1' },
  { r: 3.35, w: .022, arc: .9, start: .2, spin: .01, color: '#52627A' },
  { r: 3.85, w: .016, arc: .6, start: .7, spin: -.008, color: '#52627A' }
];

const TILT = [[0, 0], [.38, -.22], [-.28, .42], [.55, .18], [-.46, -.34], [.12, .22], [-.18, -.1]];

const LABELS = [{ id: 'core' }, { id: 'social' }, { id: 'econ' }, { id: 'env' }, { id: 'legal' }, { id: 'mit' }, { id: 'uk' }, { id: 'nl' }, { id: 'sci' }, { id: 'parl' }, { id: 'gap' }, { id: 'traffic' }, { id: 'orla' }, { id: 'infra' }, { id: 'seat' }]; // só ids: nenhum texto é importado

const HL = [5, 23, 41];
const NN = 72, CARS = 240, SEG = 160;
const TIER_R = k => 2.3 + (k - 1) * .55, TIER_Y = k => (k - 1) * .24;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const clone = o => JSON.parse(JSON.stringify(o));
function lerpObj(c, t, k) { for (const key in t) { const v = t[key]; if (typeof v === 'number') c[key] += (v - c[key]) * k; else if (v && typeof v === 'object') lerpObj(c[key], v, k); } }

function rrSetup(w, h, rad) {
  const hw = w / 2, hh = h / 2, ix = hw - rad, iy = hh - rad, al = rad * PI / 2;
  const L = (x0, y0, x1, y1, nx, ny) => ({ t: 0, x0, y0, x1, y1, nx, ny, len: Math.hypot(x1 - x0, y1 - y0) });
  const A = (cx, cy, a0) => ({ t: 1, cx, cy, a0, len: al });
  const segs = [L(hw, 0, hw, iy, 1, 0), A(ix, iy, 0), L(ix, hh, -ix, hh, 0, 1), A(-ix, iy, PI / 2), L(-hw, iy, -hw, -iy, -1, 0), A(-ix, -iy, PI), L(-ix, -hh, ix, -hh, 0, -1), A(ix, -iy, 3 * PI / 2), L(hw, -iy, hw, 0, 1, 0)];
  let tot = 0; segs.forEach(s => tot += s.len);
  return { segs, tot, rad };
}
function rrEval(S, t, o) {
  let d = t * S.tot;
  for (const s of S.segs) {
    if (d <= s.len || s === S.segs[S.segs.length - 1]) {
      const f = s.len ? Math.min(1, d / s.len) : 0;
      if (s.t === 0) { o[0] = s.x0 + (s.x1 - s.x0) * f; o[1] = s.y0 + (s.y1 - s.y0) * f; o[2] = s.nx; o[3] = s.ny; }
      else { const a = s.a0 + f * PI / 2; o[0] = s.cx + S.rad * Math.cos(a); o[1] = s.cy + S.rad * Math.sin(a); o[2] = Math.cos(a); o[3] = Math.sin(a); }
      return o;
    }
    d -= s.len;
  }
  return o;
}

function cfg(id, st) {
  const c = {
    cam: { px: 0, py: .3, pz: 9.5, lx: -2.2, ly: 0, lz: 0 },
    rings: RB.map(b => ({ op: 0, r: b.r, w: b.w, arc: b.arc, start: b.start, rx: 0, ry: 0, px: 0, py: 0, pz: 0, morph: 0, pw: 2, ph: 4.2, rad: .26, spin: b.spin })),
    core: { op: 0, s: 1, px: 0, py: 0 }, nodes: { op: 0, links: 0, hl: 0, gap: 0 }, conn: 0,
    city: { build: 0, traffic: 0, water: 0, orla: 0, infra: 0 }, ch: { build: 0, hl: 0, hand: 0, screen: 0 }, phone: 0, lb: {}
  };
  LABELS.forEach(l => c.lb[l.id] = 0);
  let mode = 'center', lock = false;
  const R = c.rings, tilt = (k, m) => { R[k].rx = TILT[k][0] * m; R[k].ry = TILT[k][1] * m; };
  const cam = a => Object.assign(c.cam, { px: a[0], py: a[1], pz: a[2], lx: a[3], ly: a[4], lz: a[5] });
  const S = id[0], sub = id.charCodeAt(1) - 97;
  const phoneRings = () => { R.forEach((r, k) => { r.op = k >= 5 ? .7 : 1; r.r = .55 + k * .36; r.w = .04; r.arc = 1; r.spin = 0; r.morph = 1; r.pw = 2 + k * .08; r.ph = 4.2 + k * .08; r.rad = .26 + k * .04; r.w = k === 0 ? .03 : .025; }); lock = true; };
  if (S === '1') {
    c.core.op = 1; R[0].op = 1; R[5].op = .22; R[6].op = .16; tilt(5, 1); tilt(6, 1);
    for (let k = 1; k <= 4; k++) {
      const on = k <= 2 ? sub >= k : sub >= 3;
      if (on) { R[k].op = 1; tilt(k, sub === 4 ? 1.7 : 1); } else { R[k].r *= .35; R[k].arc = .1; }
    }
    if (sub === 4) { R.forEach(r => r.spin *= 2.2); c.conn = .5; tilt(5, 1.6); tilt(6, 1.6); }
    c.lb.core = 1; if (sub >= 1) c.lb.social = 1; if (sub >= 2) c.lb.econ = 1; if (sub >= 3) { c.lb.env = 1; c.lb.legal = 1; }
    cam([[0, .2, 9.5, -2.2, 0, 0], [1.4, 1.1, 8.8, -2, 0, 0], [-1.2, 1.7, 9, -2, 0, 0], [2.2, 2.4, 10.2, -2.1, 0, 0], [5.2, 3.2, 9, -1.9, 0, 0]][sub]);
  } else if (S === '2') {
    R.forEach((r, k) => { r.op = k === 0 ? .45 : .13; r.r *= 1.45; tilt(k, 1.4); r.spin *= 1.6; });
    c.core.op = .95; c.core.s = .75; mode = 'network'; c.nodes.op = 1; c.nodes.links = sub === 0 ? .55 : .38;
    if (sub === 3) { c.nodes.hl = 1; c.lb.mit = c.lb.uk = c.lb.nl = 1; }
    if (sub === 4) { mode = 'gap'; R.forEach(r => r.op = 0); c.core.px = 3.6; c.core.s = .6; c.nodes.gap = 1; c.lb.sci = c.lb.parl = c.lb.gap = 1; }
    cam([[0, 1.2, 11, -2.2, 0, 0], [3.6, 2.2, 10, -1.8, 0, 0], [-3.2, .9, 10.5, -2.2, 0, 0], [0, 3.6, 10.5, -2.3, 0, 0], [0, .6, 12.5, -1.3, 0, 0]][sub]);
  } else if (S === '3') {
    R.forEach((r, k) => { r.op = k === 0 ? 0 : .16; r.rx = -PI / 2; r.ry = 0; r.r = 7 + k * .42; r.py = .03; r.w = .05; r.spin *= .5; });
    mode = 'grid'; c.nodes.op = sub === 0 ? .9 : .3;
    c.city.build = 1; c.city.water = sub >= 2 ? 1 : .45; c.city.orla = sub >= 2 ? 1 : 0;
    c.city.traffic = [0, .55, .38, .5, 0][sub]; if (sub === 3) c.city.infra = 1;
    if (sub === 4) { const a = st.adesao / 100; c.city.traffic = st.scenario === 'A' ? clamp(.95 - a * .45, .1, 1) : clamp(.72 - a * .55, .1, 1); c.city.infra = st.scenario === 'B' ? 1 : 0; }
    if (sub === 1) c.lb.traffic = 1; if (sub === 2) c.lb.orla = 1; if (sub === 3) c.lb.infra = 1;
    cam([[0, 10, 13, -2.5, 0, 1], [5, 3.2, 6.5, .5, 0, .5], [9, 3.4, 13, 0, .6, 5.2], [-7, 6, 7.5, .5, 0, 0], [0, 12.5, 10.5, 0, 0, 1.4]][sub]);
  } else if (S === '4') {
    if (sub === 0) { R.forEach((r, k) => { r.op = k >= 5 ? .7 : 1; r.r = .55 + k * .36; r.w = .04; r.arc = 1; r.spin = 0; }); lock = true; c.core.op = 1; c.core.s = .55; cam([0, 0, 14.5, 0, 0, 0]); }
    else { phoneRings(); cam(sub === 1 ? [0, 0, 9.5, 0, 0, 0] : [0, 0, 7.5, 0, 0, 0]); if (sub === 2) c.phone = 1; }
  } else if (S === '5') {
    phoneRings(); R.forEach((r, k) => r.op = .42 - k * .04); c.phone = 1; cam([0, 0, 7.5, -1.7, 0, 0]);
  } else if (S === '6') {
    R.forEach((r, k) => { r.rx = -PI / 2; r.ry = 0; r.start = .5; r.arc = .5; r.w = .035; r.op = .8; r.spin = 0; });
    lock = true; R[0].r = 1.2; R[0].py = .02; R[0].op = .9;
    for (let k = 1; k <= 5; k++) { R[k].r = TIER_R(k); R[k].py = TIER_Y(k); }
    R[6].r = 5; R[6].py = 1.25; R[6].op = .35;
    c.ch.build = 1; if (sub >= 1) { c.ch.hl = 1; c.ch.hand = 1; } if (sub === 1) c.lb.seat = 1; if (sub === 2) c.ch.screen = 1;
    cam([[0, 5.6, 10.5, 0, .6, -.4], [5.4, 2.6, 5.8, 1.4, .6, 1.6], [-1.9, 1.9, 3.4, -1.9, 1.9, -3.4]][sub]);
  } else if (S === '7') {
    c.core.op = 1;
    if (sub === 0) { R.forEach((r, k) => { r.op = k >= 5 ? .4 : 1; tilt(k, 1.3); r.px = 4; r.spin *= 1.4; }); c.core.px = 4; c.core.s = .9; }
    if (sub === 1) { R.forEach((r, k) => { r.op = k >= 5 ? .3 : .85; tilt(k, 1.3); r.px = 4.6; r.py = 1.9; r.r *= .62; r.w *= .8; }); c.core.px = 4.6; c.core.py = 1.9; c.core.s = .6; }
    if (sub === 2) { R.forEach((r, k) => { r.op = k >= 5 ? .5 : 1; tilt(k, .4); r.px = 3.6; r.spin *= .8; }); c.core.px = 3.6; c.core.s = .9; }
    cam(sub === 2 ? [0, 0, 10, 0, 0, 0] : [0, 0, 11, 0, 0, 0]);
  }
  return { c, mode, lock };
}

const STEP_IDS = ['1a', '1b', '1c', '1d', '1e', '2a', '2b', '2c', '2d', '2e', '3a', '3b', '3c', '3d', '3e', '4a', '4b', '4c', '5a', '5b', '5c', '5d', '5e', '5f', '5g', '6a', '6b', '6c', '7a', '7b', '7c'];
g.InsumoB = { PI, TAU, RB, TILT, LABELS, HL, NN, CARS, SEG, TIER_R, TIER_Y, clamp, clone, lerpObj, rrSetup, rrEval, cfg, STEP_IDS };
})(window);
