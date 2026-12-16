/* POLIS — palco 3D do Projeto 3. Todas as cenas do Insumo B (31 passos), sem texto.
   Dados das cenas: insumo-b-cenas.js (gerado, sem alteração). Este arquivo só:
   1) monta os mesmos objetos 3D com as cores do POLIS e fundo branco;
   2) enquadra a câmera a cada quadro para a cena inteira caber no domo (nunca corta);
   3) acrescenta o passo "P": o pentágono do logo, ponte do slide 01.
   Uso: const st = PolisStage.mount(host); st.snap('P'); st.go('1a'); st.setActive(true); */
(function (g) {
  'use strict';
  const B = g.InsumoB, { PI, TAU, RB, HL, NN, CARS, SEG, TIER_R, TIER_Y, clamp, clone, lerpObj, rrSetup, rrEval } = B;
  const UI = { scenario: 'B', adesao: 30 }; // estado padrão dos controles do Insumo B (cena 3e)

  // Palco D-02 dentro do slide 1920×1080: domo = meia elipse 1200×500, base em y 880
  const SLIDE = [1920, 1080], STAGE = { x: 360, y: 380, w: 1200, h: 500 }, FOV = 24;
  const DOME = { cx: 960, cy: 880, rx: 600, ry: 500, m: .9, base: 868 }; // m = folga
  const AX = { x: STAGE.x + STAGE.w / 2, y: STAGE.y + STAGE.h / 2 }; // eixo óptico (960, 630)
  const F = (STAGE.h / 2) / Math.tan(FOV / 2 * PI / 180); // px por unidade de tangente
  const AIM = { x: 960, y: 650 }; // centro desejado da cena no domo

  // Pentágono do slide 01 (lockup 1480 px em x 220, y 96; centro 907,450; raio 340 no viewBox 1776)
  const PCAM = 14.5, K = 1480 / 1776, UPX = PCAM / F;
  const PEN = { x: (220 + 907 * K - AX.x) * UPX, y: (AX.y - (96 + 450 * K)) * UPX, r: 340 * K * UPX };

  const ROLE = ['red', 'ink', 'blue', 'navy', 'gray', 'faint', 'faint']; // cor de cada anel (adaptador Insumo B → POLIS)
  function palette() {
    const cs = getComputedStyle(document.documentElement), v = (n, d) => (cs.getPropertyValue(n) || '').trim() || d;
    return {
      red: v('--polis-red', '#D7191F'), ink: v('--polis-ink', '#1E2226'), blue: v('--polis-blue', '#1462CF'),
      navy: v('--polis-navy', '#0C2779'), gray: v('--polis-gray-700', '#5A5F68'), faint: v('--polis-3d-faint', '#9AA0A8'),
      line: v('--polis-gray-300', '#D5D8DD'), ground: v('--polis-gray-200', '#E6E7EA'),
      mass: v('--polis-3d-mass', '#33496F'), mass2: v('--polis-3d-mass-2', '#1E2D4C'), bg: v('--polis-white', '#FFFFFF')
    };
  }

  // Pentágono invertido (vértice para baixo), no mesmo ângulo polar do círculo
  const AP = Math.cos(PI / 5), N0 = -PI / 2 + PI / 5, STEP = TAU / 5;
  function pentAt(R, a, o) {
    const rel = (((a - N0 + STEP / 2) % STEP) + STEP) % STEP - STEP / 2, d = R * AP / Math.cos(rel), n = a - rel;
    o[0] = d * Math.cos(a); o[1] = d * Math.sin(a); o[2] = Math.cos(n); o[3] = Math.sin(n); return o;
  }

  function state(id) {
    if (id === 'P') { // último quadro do slide 01
      const r = B.cfg('1a', UI), c = r.c;
      c.rings.forEach((p, k) => { p.op = 0; p.pg = 1; p.r = PEN.r * (.3 + .7 * k / 6); p.px = PEN.x; p.py = PEN.y; p.rx = p.ry = 0; p.arc = 1; p.spin = 0; p.w = .04; });
      c.core.op = 0; c.core.s = .2; c.core.px = PEN.x; c.core.py = PEN.y;
      c.pent = { op: 1, s: 1 }; c.fit = 0; return { c, mode: 'center', lock: true };
    }
    const r = B.cfg(id, UI); r.c.rings.forEach(p => p.pg = 0); r.c.pent = { op: 0, s: .4 }; r.c.fit = 1; return r;
  }

  function mount(host, opt) {
    opt = opt || {};
    const T = g.THREE, P = palette();
    let renderer = null;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { renderer = null; }
    if (!renderer || !renderer.getContext()) { host.setAttribute('data-nogl', '1'); return { ok: false, go() {}, snap() {}, setActive() {}, setScale() {}, check() { return 0; } }; }
    renderer.setSize(SLIDE[0], SLIDE[1], false); renderer.setClearColor(P.bg, 0);
    const cv = renderer.domElement; cv.style.cssText = 'width:100%;height:100%;display:block'; host.appendChild(cv);
    const setPR = s => renderer.setPixelRatio(Math.min(2, (g.devicePixelRatio || 1) * (s || 1))); setPR(opt.scale);

    const scene = new T.Scene(); scene.fog = new T.Fog(P.bg, 16, 42);
    const cam = new T.PerspectiveCamera(FOV, STAGE.w / STAGE.h, .1, 400);
    cam.setViewOffset(STAGE.w, STAGE.h, -STAGE.x, -STAGE.y, SLIDE[0], SLIDE[1]);
    scene.add(new T.AmbientLight(0xffffff, .45));
    scene.add(new T.HemisphereLight(P.blue, P.bg, .35));
    const dl = new T.DirectionalLight(0xffffff, .95); dl.position.set(6, 10, 8); scene.add(dl);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const gg = {};

    // Pentágono cheio (continuidade com o logo)
    const sh = new T.Shape(); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * STEP; i ? sh.lineTo(PEN.r * Math.cos(a), PEN.r * Math.sin(a)) : sh.moveTo(PEN.r * Math.cos(a), PEN.r * Math.sin(a)); }
    gg.pent = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: P.ink, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    gg.pent.position.set(PEN.x, PEN.y, -.02); scene.add(gg.pent);

    // Anéis (Insumo B)
    gg.rings = RB.map((b, k) => {
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array((SEG + 1) * 6), 3));
      const idx = []; for (let i = 0; i < SEG; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(idx);
      const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: P[ROLE[k]], transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
      m.frustumCulled = false; scene.add(m); return m;
    });
    const spinT = RB.map(() => 0);
    gg.core = new T.Mesh(new T.SphereGeometry(.3, 40, 40), new T.MeshStandardMaterial({ color: P.red, emissive: P.red, emissiveIntensity: .35, roughness: .45, transparent: true }));
    scene.add(gg.core);

    // Rede (Insumo B)
    const lay = { center: [], network: [], gap: [], grid: [] };
    const sph = (r) => { const u = rnd(), v = rnd(), rr = r * Math.cbrt(rnd()), th = TAU * u, ph = Math.acos(2 * v - 1); return [rr * Math.sin(ph) * Math.cos(th), rr * Math.cos(ph), rr * Math.sin(ph) * Math.sin(th)]; };
    for (let i = 0; i < NN; i++) {
      lay.center.push([0, 0, 0]);
      const p = sph(1); const rr = 1.3 + 2.2 * Math.hypot(p[0], p[1], p[2]); const l = Math.hypot(p[0], p[1], p[2]) || 1;
      lay.network.push([p[0] / l * rr * 1.25, p[1] / l * rr * .8, p[2] / l * rr]);
      const q = sph(i < 60 ? 1.8 : .6); lay.gap.push(i < 60 ? [q[0] - 3.6, q[1] * .9, q[2]] : [q[0] + 3.6, q[1], q[2]]);
      const id = (i * 7) % 100; lay.grid.push([-6.3 + 1.4 * (id % 10), .05, -6.3 + 1.4 * Math.floor(id / 10)]);
    }
    const npos = lay.center.map(p => new T.Vector3(p[0], p[1], p[2]));
    gg.nodes = new T.InstancedMesh(new T.SphereGeometry(.07, 12, 12), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0 }), NN);
    const cInk = new T.Color(P.ink), cBlue = new T.Color(P.blue), cRed = new T.Color(P.red);
    for (let i = 0; i < NN; i++) gg.nodes.setColorAt(i, HL.includes(i) ? cBlue : (i >= 60 ? cRed : cInk));
    gg.nodes.frustumCulled = false; scene.add(gg.nodes);
    const pairs = []; for (let i = 0; i < NN; i++) { const grp = i < 60; const d = []; for (let j = 0; j < NN; j++) if (j !== i && (j < 60) === grp) { const a = lay.network[i], b = lay.network[j]; d.push([j, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2]); } d.sort((x, y) => x[1] - y[1]); d.slice(0, 2).forEach(x => pairs.push([i, x[0]])); }
    const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(new Float32Array(pairs.length * 6), 3));
    gg.links = new T.LineSegments(lg, new T.LineBasicMaterial({ color: P.blue, transparent: true, opacity: 0 })); gg.links.frustumCulled = false; scene.add(gg.links);
    const gapG = new T.BufferGeometry().setFromPoints([new T.Vector3(-1.6, 0, 0), new T.Vector3(3.0, 0, 0)]);
    gg.gapLine = new T.Line(gapG, new T.LineDashedMaterial({ color: P.ink, dashSize: .18, gapSize: .14, transparent: true, opacity: 0 })); gg.gapLine.computeLineDistances(); scene.add(gg.gapLine);
    const cg = new T.BufferGeometry(); cg.setAttribute('position', new T.BufferAttribute(new Float32Array(8 * 6), 3));
    gg.conn = new T.LineSegments(cg, new T.LineBasicMaterial({ color: P.gray, transparent: true, opacity: 0 })); gg.conn.frustumCulled = false; scene.add(gg.conn);

    // Cidade (Insumo B)
    const city = new T.Group(); scene.add(city);
    gg.ground = new T.Mesh(new T.PlaneGeometry(15, 15), new T.MeshStandardMaterial({ color: P.ground, roughness: 1, transparent: true, opacity: 0 })); gg.ground.rotation.x = -PI / 2; gg.ground.position.y = -.01; city.add(gg.ground);
    const rl = []; for (let m = 0; m < 10; m++) { const c = -6.3 + 1.4 * m; rl.push(new T.Vector3(-6.3, .01, c), new T.Vector3(6.3, .01, c), new T.Vector3(c, .01, -6.3), new T.Vector3(c, .01, 6.3)); }
    gg.roads = new T.LineSegments(new T.BufferGeometry().setFromPoints(rl), new T.LineBasicMaterial({ color: P.blue, transparent: true, opacity: 0 })); city.add(gg.roads);
    const bg = new T.BoxGeometry(1, 1, 1); bg.translate(0, .5, 0);
    const bdata = [];
    for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) for (let s = 0; s < 4; s++) {
      const x = (i - 4) * 1.4 + (s % 2 ? .25 : -.25), z = (j - 4) * 1.4 + (s < 2 ? .25 : -.25), d = Math.hypot(x, z);
      bdata.push({ x, z, d, h: .15 + rnd() * .6 + Math.max(0, 1 - d / 7) * .7, beach: j === 8 && s < 2 });
    }
    gg.blds = new T.InstancedMesh(bg, new T.MeshStandardMaterial({ color: '#ffffff', roughness: .85, metalness: .1 }), bdata.length);
    const cb1 = new T.Color(P.mass2), cb2 = new T.Color(P.mass);
    bdata.forEach((b, i) => gg.blds.setColorAt(i, b.beach ? cb2 : cb1)); gg.blds.frustumCulled = false; city.add(gg.blds);
    gg.beach = new T.Mesh(new T.PlaneGeometry(13, .8), new T.MeshBasicMaterial({ color: P.line, transparent: true, opacity: 0 })); gg.beach.rotation.x = -PI / 2; gg.beach.position.set(0, .005, 6.75); city.add(gg.beach);
    // Mar: mesma margem; largura limitada à cidade para caber no domo (no Insumo B a névoa escura escondia as pontas)
    gg.water = new T.Mesh(new T.PlaneGeometry(15, 3.2), new T.MeshStandardMaterial({ color: P.navy, roughness: .3, metalness: .4, transparent: true, opacity: 0 })); gg.water.rotation.x = -PI / 2; gg.water.position.set(0, -.02, 8.75); city.add(gg.water);
    gg.shore = new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-7.5, .01, 7.15), new T.Vector3(7.5, .01, 7.15)]), new T.LineBasicMaterial({ color: P.blue, transparent: true, opacity: 0 })); city.add(gg.shore);
    const ig = new T.BoxGeometry(.16, .1, 1); ig.translate(0, 0, -.5);
    gg.infra = new T.Mesh(ig, new T.MeshStandardMaterial({ color: P.red, emissive: P.red, emissiveIntensity: .45 })); gg.infra.position.set(.7, .2, 6.3); city.add(gg.infra);
    const cdata = []; for (let i = 0; i < CARS; i++) { const dir = rnd() < .5 ? 1 : -1; cdata.push({ ax: rnd() < .5 ? 0 : 1, c: -6.3 + 1.4 * Math.floor(rnd() * 10), lane: .09 * dir, dir, u: rnd() * 12.6, sp: .9 + rnd() * .6 }); }
    gg.cars = new T.InstancedMesh(new T.BoxGeometry(.15, .07, .08), new T.MeshBasicMaterial({ color: '#ffffff' }), CARS);
    for (let i = 0; i < CARS; i++) gg.cars.setColorAt(i, cInk); gg.cars.frustumCulled = false; city.add(gg.cars); let lastCong = -1;

    // Plenário (Insumo B)
    const ch = new T.Group(); scene.add(ch);
    const sdata = []; let best = 1e9, hlSeat = 0;
    for (let k = 1; k <= 5; k++) { const n = 12 + (k - 1) * 3, r = TIER_R(k) - .22; for (let s = 0; s < n; s++) { const a = PI + .18 + (PI - .36) * s / (n - 1); sdata.push({ x: r * Math.cos(a), z: -r * Math.sin(a), y: TIER_Y(k), ry: -a - PI / 2, k }); if (k === 3) { const dd = Math.abs(a - 1.72 * PI); if (dd < best) { best = dd; hlSeat = sdata.length - 1; } } } }
    const sg = new T.BoxGeometry(.2, .16, .18); sg.translate(0, .08, 0);
    gg.seats = new T.InstancedMesh(sg, new T.MeshStandardMaterial({ color: '#ffffff', roughness: .8 }), sdata.length);
    const cSeat = new T.Color(P.mass); sdata.forEach((s, i) => gg.seats.setColorAt(i, cSeat)); gg.seats.frustumCulled = false; ch.add(gg.seats);
    gg.screen = new T.Mesh(new T.PlaneGeometry(4.4, 2.48), new T.MeshBasicMaterial({ color: P.navy, transparent: true, opacity: 0 })); gg.screen.position.set(0, 1.9, -3.4); ch.add(gg.screen);
    gg.frame = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(4.55, 2.63)), new T.LineBasicMaterial({ color: P.gray, transparent: true, opacity: 0 })); gg.frame.position.set(0, 1.9, -3.41); ch.add(gg.frame);
    gg.podium = new T.Mesh(new T.BoxGeometry(1.4, .5, .5), new T.MeshStandardMaterial({ color: P.mass, transparent: true, opacity: 0 })); gg.podium.position.set(0, .25, -1.7); ch.add(gg.podium);
    const hg = new T.BoxGeometry(.05, 1, .05); hg.translate(0, .5, 0);
    gg.hand = new T.Mesh(hg, new T.MeshBasicMaterial({ color: P.red })); const hs = sdata[hlSeat]; gg.hand.position.set(hs.x + .06, hs.y + .16, hs.z); ch.add(gg.hand);

    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = () => mq.matches || !!opt.forceReduced;
    const st = { id: 'P', active: false, raf: null, last: 0, T: 0, mx: 0, my: 0, mode: 'center', lock: true };
    let tgt, cur;
    { const r = state('P'); tgt = r.c; st.mode = r.mode; st.lock = r.lock; cur = clone(r.c); }
    lay[st.mode].forEach((p, i) => npos[i].set(p[0], p[1], p[2]));
    const dummy = new T.Object3D(), o = [0, 0, 0, 0], q = [0, 0, 0, 0], anc = Array.from({ length: 5 }, () => new T.Vector3());
    const V = () => new T.Vector3(), tv = V(), up = new T.Vector3(0, 1, 0), Dv = V(), Rv = V(), Uv = V(), Lv = V(), Cv = V();
    const fitS = { sx: 0, sy: 0, d: PCAM, ok: false }, pts = [];

    function ringPoint(p, t, out) {
      const a = TAU * t; let x = p.r * Math.cos(a), y = p.r * Math.sin(a), nx = Math.cos(a), ny = Math.sin(a);
      if (p.morph > .001) { const S = p._S || rrSetup(p.pw, p.ph, p.rad); rrEval(S, ((t % 1) + 1) % 1, q); const m = p.morph; x += (q[0] - x) * m; y += (q[1] - y) * m; nx += (q[2] - nx) * m; ny += (q[3] - ny) * m; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; }
      if (p.pg > .001) { pentAt(p.r, a, q); const m = p.pg; x += (q[0] - x) * m; y += (q[1] - y) * m; nx += (q[2] - nx) * m; ny += (q[3] - ny) * m; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; }
      out[0] = x; out[1] = y; out[2] = nx; out[3] = ny; return out;
    }

    // ---- Enquadramento: tudo o que está visível cabe no domo ----
    function collect() {
      pts.length = 0; const add = (x, y, z) => pts.push(x, y, z);
      cur.rings.forEach((p, k) => { if (p.op < .03) return; const m = gg.rings[k]; m.position.set(p.px, p.py, p.pz); m.rotation.set(p.rx, p.ry, 0); m.updateMatrixWorld(); for (let i = 0; i < 32; i++) { ringPoint(p, i / 32, o); tv.set(o[0] + o[2] * p.w, o[1] + o[3] * p.w, 0).applyMatrix4(m.matrixWorld); add(tv.x, tv.y, tv.z); } });
      if (cur.core.op > .03) { const r = .3 * cur.core.s * 1.05; add(cur.core.px - r, cur.core.py - r, 0); add(cur.core.px + r, cur.core.py + r, 0); add(cur.core.px, cur.core.py, r); }
      if (cur.nodes.op > .03) for (let i = 0; i < NN; i++) add(npos[i].x, npos[i].y, npos[i].z);
      const C = cur.city;
      if (C.build > .03) { const hmax = 1.6 * (1 + C.orla * .9); for (const x of [-7.5, 7.5]) for (const z of [-7.5, 7.5]) { add(x, 0, z); add(x * .85, hmax, z * .85); } }
      if (C.water > .03) for (const x of [-7.5, 7.5]) add(x, 0, 10.35);
      if (cur.ch.build > .03) { for (let i = 0; i <= 12; i++) { const a = PI + .18 + (PI - .36) * i / 12, r = TIER_R(5); add(r * Math.cos(a), TIER_Y(5) + .2, -r * Math.sin(a)); } for (const x of [-2.3, 2.3]) for (const y of [.55, 3.25]) add(x, y, -3.41); }
    }
    function project(sx, sy, d, out) { // out = [pior valor da elipse, centro x, centro y]
      Cv.copy(Lv).addScaledVector(Rv, sx).addScaledVector(Uv, sy).addScaledVector(Dv, -d);
      let worst = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let i = 0; i < pts.length; i += 3) {
        const vx = pts[i] - Cv.x, vy = pts[i + 1] - Cv.y, vz = pts[i + 2] - Cv.z;
        const z = vx * Dv.x + vy * Dv.y + vz * Dv.z; if (z < .2) { worst = 9; continue; }
        const px = AX.x + (vx * Rv.x + vy * Rv.y + vz * Rv.z) / z * F, py = AX.y - (vx * Uv.x + vy * Uv.y + vz * Uv.z) / z * F;
        const e = ((px - DOME.cx) / (DOME.rx * DOME.m)) ** 2 + ((py - DOME.cy) / (DOME.ry * DOME.m)) ** 2;
        worst = Math.max(worst, e, py > DOME.base ? 9 : 0);
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      out[0] = worst; out[1] = (x0 + x1) / 2; out[2] = (y0 + y1) / 2; return out;
    }
    const pr = [0, 0, 0];
    function solveFit() {
      Lv.set(cur.cam.lx, cur.cam.ly, cur.cam.lz); Dv.set(cur.cam.lx - cur.cam.px, cur.cam.ly - cur.cam.py, cur.cam.lz - cur.cam.pz);
      const d0 = Dv.length() || 1; Dv.normalize(); Rv.crossVectors(Dv, up); if (Rv.lengthSq() < 1e-6) Rv.set(1, 0, 0); Rv.normalize(); Uv.crossVectors(Rv, Dv).normalize();
      collect(); if (!pts.length) return null;
      let sx = 0, sy = 0, d = d0;
      const search = () => { let lo = 1.5, hi = 260; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; project(sx, sy, m, pr); if (pr[0] <= 1) hi = m; else lo = m; } return hi; };
      for (let it = 0; it < 3; it++) { d = search(); project(sx, sy, d, pr); sx += (pr[1] - AIM.x) / F * d; sy -= (pr[2] - AIM.y) / F * d; }
      d = search();
      return { sx, sy, d };
    }

    function frame(now) {
      const dt = st.last ? Math.min(.05, (now - st.last) / 1000) : .016; st.last = now; st.T += dt;
      const red = reduced(), kk = red ? 1 : 1 - Math.exp(-dt * 2.4), kc = red ? 1 : 1 - Math.exp(-dt * 1.7);
      lerpObj(cur.cam, tgt.cam, kc);
      lerpObj(cur.rings, tgt.rings, kk); lerpObj(cur.core, tgt.core, kk); lerpObj(cur.nodes, tgt.nodes, kk);
      lerpObj(cur.city, tgt.city, kk * .8); lerpObj(cur.ch, tgt.ch, kk * .8); lerpObj(cur.pent, tgt.pent, red ? 1 : 1 - Math.exp(-dt * 3.2));
      cur.conn += (tgt.conn - cur.conn) * kk; cur.fit += (tgt.fit - cur.fit) * kc;
      gg.pent.visible = cur.pent.op > .004; gg.pent.material.opacity = cur.pent.op; gg.pent.scale.setScalar(cur.pent.s);
      cur.rings.forEach((p, k) => {
        const m = gg.rings[k];
        if (st.lock) spinT[k] += (Math.round(spinT[k]) - spinT[k]) * kk; else if (!red) spinT[k] += p.spin * dt;
        m.visible = p.op > .004; m.position.set(p.px, p.py, p.pz); m.rotation.set(p.rx, p.ry, 0); if (!m.visible) return;
        m.material.opacity = p.op;
        p._S = p.morph > .001 ? rrSetup(p.pw, p.ph, p.rad) : null;
        const a = m.geometry.attributes.position.array, hw = p.w / 2;
        for (let i = 0; i <= SEG; i++) {
          ringPoint(p, p.start + spinT[k] + p.arc * i / SEG, o);
          a[i * 6] = o[0] - o[2] * hw; a[i * 6 + 1] = o[1] - o[3] * hw; a[i * 6 + 2] = 0; a[i * 6 + 3] = o[0] + o[2] * hw; a[i * 6 + 4] = o[1] + o[3] * hw; a[i * 6 + 5] = 0;
        }
        m.geometry.attributes.position.needsUpdate = true;
      });
      gg.core.visible = cur.core.op > .004; gg.core.material.opacity = cur.core.op; gg.core.scale.setScalar(Math.max(.001, cur.core.s * (1 + (red ? 0 : .04 * Math.sin(st.T * 2))))); gg.core.position.set(cur.core.px, cur.core.py, 0);
      // rede
      const L = lay[st.mode], d = dummy;
      gg.nodes.visible = cur.nodes.op > .004; gg.nodes.material.opacity = cur.nodes.op;
      for (let i = 0; i < NN; i++) {
        const Pn = npos[i], Q = L[i], ki = red ? 1 : kk * (.55 + .45 * ((i * 37) % 11) / 10);
        Pn.x += (Q[0] - Pn.x) * ki; Pn.y += (Q[1] - Pn.y) * ki; Pn.z += (Q[2] - Pn.z) * ki;
        let s = (st.mode === 'grid' ? .6 : 1) * Math.min(1, cur.nodes.op * 2); if (HL.includes(i)) s *= 1 + 1.6 * cur.nodes.hl;
        d.position.copy(Pn); d.rotation.set(0, 0, 0); d.scale.setScalar(Math.max(s, 1e-4)); d.updateMatrix(); gg.nodes.setMatrixAt(i, d.matrix);
      }
      gg.nodes.instanceMatrix.needsUpdate = true;
      gg.links.visible = cur.nodes.links > .004; gg.links.material.opacity = cur.nodes.links;
      if (gg.links.visible) { const a = gg.links.geometry.attributes.position.array; pairs.forEach((pp, j) => { const A = npos[pp[0]], Bn = npos[pp[1]]; a.set([A.x, A.y, A.z, Bn.x, Bn.y, Bn.z], j * 6); }); gg.links.geometry.attributes.position.needsUpdate = true; }
      gg.gapLine.visible = cur.nodes.gap > .004; gg.gapLine.material.opacity = cur.nodes.gap;
      // cidade
      const C = cur.city; city.visible = C.build > .003 || C.water > .003;
      if (city.visible) {
        gg.ground.material.opacity = C.build * .9; gg.roads.material.opacity = C.build * .45;
        bdata.forEach((b, i) => { const e = clamp(C.build * 1.8 - b.d / 9 * .8); const h = b.h * (1 + (b.beach ? C.orla * 1.6 : 0)) * e * e * (3 - 2 * e); d.position.set(b.x, 0, b.z); d.rotation.set(0, 0, 0); d.scale.set(e > .001 ? .4 : 1e-4, Math.max(h, 1e-4), e > .001 ? .4 : 1e-4); d.updateMatrix(); gg.blds.setMatrixAt(i, d.matrix); });
        gg.blds.instanceMatrix.needsUpdate = true;
        gg.water.material.opacity = C.water * .95; gg.beach.material.opacity = C.water * .3; gg.shore.material.opacity = C.water * .8;
        gg.infra.visible = C.infra > .005; gg.infra.scale.z = Math.max(.001, 12.6 * C.infra);
        const n = Math.round(C.traffic * CARS), f = 1.3 - C.traffic;
        for (let i = 0; i < CARS; i++) {
          const c = cdata[i];
          if (i >= n) { d.scale.setScalar(1e-4); d.position.set(0, -5, 0); }
          else {
            if (!red) c.u = (((c.u + dt * c.sp * f * c.dir) % 12.6) + 12.6) % 12.6;
            const u = -6.3 + c.u; d.scale.setScalar(1);
            if (c.ax === 0) { d.position.set(u, .05, c.c + c.lane); d.rotation.set(0, 0, 0); } else { d.position.set(c.c + c.lane, .05, u); d.rotation.set(0, PI / 2, 0); }
          }
          d.updateMatrix(); gg.cars.setMatrixAt(i, d.matrix);
        }
        gg.cars.instanceMatrix.needsUpdate = true;
        const cong = clamp((C.traffic - .3) / .6);
        if (Math.abs(cong - lastCong) > .01) { lastCong = cong; const col = cInk.clone().lerp(cRed, cong); for (let i = 0; i < CARS; i++) gg.cars.setColorAt(i, col); gg.cars.instanceColor.needsUpdate = true; }
      }
      // plenário
      const H = cur.ch; ch.visible = H.build > .003;
      if (ch.visible) {
        sdata.forEach((s, i) => { const e = clamp(H.build * 2 - (s.k - 1) * .2); d.position.set(s.x, s.y, s.z); d.rotation.set(0, s.ry, 0); d.scale.setScalar(Math.max(e, 1e-4)); d.updateMatrix(); gg.seats.setMatrixAt(i, d.matrix); });
        gg.seats.instanceMatrix.needsUpdate = true;
        gg.seats.setColorAt(hlSeat, cSeat.clone().lerp(cRed, H.hl)); gg.seats.instanceColor.needsUpdate = true;
        gg.screen.material.opacity = H.build * .95; gg.frame.material.opacity = H.build * .8; gg.podium.material.opacity = H.build;
        gg.hand.visible = H.hand > .01; gg.hand.scale.y = Math.max(.001, H.hand * .7);
      }
      // câmera: ângulo do Insumo B; distância e centro ajustados ao domo
      const fit = solveFit();
      if (fit) {
        const k = fitS.ok ? Math.min(1, kc * 1.6) : 1;
        let cx = fitS.sx + (fit.sx - fitS.sx) * k, cy = fitS.sy + (fit.sy - fitS.sy) * k, cd = fitS.d + (fit.d - fitS.d) * k;
        // Garantia: se o passo suave deixaria algo fora do domo, avança só o necessário rumo ao enquadramento que cabe
        if (project(cx, cy, cd, pr)[0] > 1) {
          let lo = 0, hi = 1; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (project(cx + (fit.sx - cx) * m, cy + (fit.sy - cy) * m, cd + (fit.d - cd) * m, pr)[0] > 1) lo = m; else hi = m; }
          cx += (fit.sx - cx) * hi; cy += (fit.sy - cy) * hi; cd += (fit.d - cd) * hi;
        }
        fitS.sx = cx; fitS.sy = cy; fitS.d = cd; fitS.ok = true;
      }
      Cv.copy(Lv).addScaledVector(Rv, fitS.sx).addScaledVector(Uv, fitS.sy).addScaledVector(Dv, -fitS.d);
      tv.copy(Lv).addScaledVector(Rv, fitS.sx).addScaledVector(Uv, fitS.sy);
      const w = cur.fit, par = opt.parallax !== false && !red ? .15 * w : 0;
      cam.position.set(Cv.x * w + st.mx * par, Cv.y * w - st.my * par, Cv.z * w + (1 - w) * PCAM);
      tv.multiplyScalar(w); cam.lookAt(tv);
      scene.fog.near = fitS.d * w + PCAM * (1 - w) + 6; scene.fog.far = scene.fog.near + 30;
      scene.updateMatrixWorld(); cam.updateMatrixWorld();
      // conectores (cena 1e)
      anc[0].copy(gg.core.position);
      for (let k = 1; k <= 4; k++) { const p = cur.rings[k]; ringPoint(p, p.start + spinT[k] + p.arc, o); anc[k].set(o[0], o[1], 0).applyMatrix4(gg.rings[k].matrixWorld); }
      gg.conn.visible = cur.conn > .004; gg.conn.material.opacity = cur.conn;
      if (gg.conn.visible) { const a = gg.conn.geometry.attributes.position.array, pp = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1]]; pp.forEach((qq, j) => { const A = anc[qq[0]], Bn = anc[qq[1]]; a.set([A.x, A.y, A.z, Bn.x, Bn.y, Bn.z], j * 6); }); gg.conn.geometry.attributes.position.needsUpdate = true; }
      renderer.render(scene, cam);
    }
    function loop(now) { if (!st.active) { st.raf = null; return; } frame(now); st.raf = requestAnimationFrame(loop); }
    const onMove = e => { st.mx = e.clientX / innerWidth - .5; st.my = e.clientY / innerHeight - .5; };
    addEventListener('pointermove', onMove);

    const api = {
      ok: true, STEP_IDS: B.STEP_IDS,
      get id() { return st.id; },
      go(id) { const r = state(id); tgt = r.c; st.mode = r.mode; st.lock = r.lock; st.id = id; },
      snap(id) { api.go(id); cur = clone(tgt); lay[st.mode].forEach((p, i) => npos[i].set(p[0], p[1], p[2])); fitS.ok = false; st.last = 0; frame(performance.now()); },
      setActive(v) { st.active = v; if (v && !st.raf) { st.last = 0; st.raf = requestAnimationFrame(loop); } },
      setScale(s) { setPR(s); },
      // Teste: pior valor da elipse do domo para os pontos visíveis, com a câmera atual (≤ 1 = dentro)
      // Teste com a câmera real: pior ponto visível no domo (≤ 1 = dentro; base em y 880)
      check() {
        collect(); let worst = 0;
        for (let i = 0; i < pts.length; i += 3) {
          tv.set(pts[i], pts[i + 1], pts[i + 2]).project(cam);
          const px = (tv.x + 1) / 2 * SLIDE[0], py = (1 - tv.y) / 2 * SLIDE[1];
          const e = ((px - DOME.cx) / DOME.rx) ** 2 + ((py - DOME.cy) / DOME.ry) ** 2;
          worst = Math.max(worst, e, py > DOME.cy ? 1 + (py - DOME.cy) / 100 : 0, tv.z > 1 ? 9 : 0);
        }
        return +worst.toFixed(3);
      },
      destroy() { st.active = false; cancelAnimationFrame(st.raf); removeEventListener('pointermove', onMove); renderer.dispose(); cv.remove(); }
    };
    return api;
  }
  g.PolisStage = { mount, STAGE, DOME, PEN };
})(window);
