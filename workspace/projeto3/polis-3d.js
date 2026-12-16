/* POLIS — palco 3D do Projeto 3 (slides 02–05).
   Importado do Insumo B (apresentacao.dc.html): anéis, núcleo e plenário, sem texto.
   Mudanças: fundo branco, cores pelos tokens de polis-ds.css, cena enquadrada no palco
   circular baixo (D-02: 1200×500 px em x 360, y 380; recorte em domo no index.html) e passo extra "P" (pentágono do logo).
   Uso: const st = PolisStage.mount(host); st.go('4a'); st.snap('P'); st.setActive(true); */
(function (g) {
  'use strict';
  const PI = Math.PI, TAU = PI * 2, SEG = 160;
  // Palco: janela da câmera dentro do slide 1920×1080
  const SLIDE = [1920, 1080], STAGE = { x: 360, y: 380, w: 1200, h: 500 }, FOV = 24;
  // Pentágono do slide 01 (lockup 1480 px em x 220, y 96; centro 907,450; raio 340 no viewBox 1776)
  const K = 1480 / 1776, UPX = 2 * 14.5 * Math.tan(FOV / 2 * PI / 180) / STAGE.h;
  const PEN = { x: (220 + 907 * K - (STAGE.x + STAGE.w / 2)) * UPX, y: ((STAGE.y + STAGE.h / 2) - (96 + 450 * K)) * UPX, r: 340 * K * UPX };

  // Anéis do Insumo B; a cor é um papel do sistema POLIS (adaptador Modernist → POLIS)
  const RB = [
    { r: .72, w: .045, arc: .86, start: .10, spin: .06, role: 'red' },
    { r: 1.3, w: .05, arc: .78, start: .30, spin: .035, role: 'ink' },
    { r: 1.8, w: .05, arc: .72, start: .62, spin: -.028, role: 'blue' },
    { r: 2.3, w: .05, arc: .80, start: .05, spin: .022, role: 'navy' },
    { r: 2.8, w: .05, arc: .68, start: .45, spin: -.018, role: 'gray' },
    { r: 3.35, w: .022, arc: .9, start: .2, spin: .01, role: 'faint' },
    { r: 3.85, w: .016, arc: .6, start: .7, spin: -.008, role: 'faint' }
  ];
  const TIER_R = k => 2.3 + (k - 1) * .55, TIER_Y = k => (k - 1) * .24;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const clone = o => JSON.parse(JSON.stringify(o));
  function lerpObj(c, t, k) { for (const key in t) { const v = t[key]; if (typeof v === 'number') c[key] += (v - c[key]) * k; else if (v && typeof v === 'object') lerpObj(c[key], v, k); } }

  function palette() {
    const cs = getComputedStyle(document.documentElement), v = (n, d) => (cs.getPropertyValue(n) || '').trim() || d;
    return {
      red: v('--polis-red', '#D7191F'), ink: v('--polis-ink', '#1E2226'), blue: v('--polis-blue', '#1462CF'),
      navy: v('--polis-navy', '#0C2779'), gray: v('--polis-gray-700', '#5A5F68'), faint: v('--polis-3d-faint', '#9AA0A8'),
      mass: v('--polis-3d-mass', '#33496F'), bg: v('--polis-white', '#FFFFFF')
    };
  }

  // Ponto no pentágono invertido (vértice para baixo), no mesmo ângulo polar do círculo
  const AP = Math.cos(PI / 5), N0 = -PI / 2 + PI / 5, STEP = TAU / 5;
  function pentAt(R, a, o) {
    const rel = (((a - N0 + STEP / 2) % STEP) + STEP) % STEP - STEP / 2; // ângulo até a normal da aresta
    const d = R * AP / Math.cos(rel), n = a - rel;
    o[0] = d * Math.cos(a); o[1] = d * Math.sin(a); o[2] = Math.cos(n); o[3] = Math.sin(n); return o;
  }

  function cfg(id) {
    const c = {
      cam: { px: 0, py: 0, pz: 14.5, lx: 0, ly: 0, lz: 0 },
      rings: RB.map(b => ({ op: 0, r: b.r, w: b.w, arc: b.arc, start: b.start, rx: 0, ry: 0, px: 0, py: 0, pz: 0, pg: 0, spin: b.spin })),
      core: { op: 0, s: 1, px: 0, py: 0 }, ch: { build: 0, hl: 0, hand: 0 }, pent: { op: 0, s: 1 }
    };
    let lock = true; const R = c.rings;
    const cam = a => Object.assign(c.cam, { px: a[0], py: a[1], pz: a[2], lx: a[3], ly: a[4], lz: a[5] });
    if (id === 'P') { // = último quadro do slide 01
      R.forEach((r, k) => { r.op = 0; r.pg = 1; r.r = PEN.r * (.3 + .7 * k / 6); r.px = PEN.x; r.py = PEN.y; r.arc = 1; r.spin = 0; r.w = .04; });
      c.core.op = 0; c.core.s = .2; c.core.px = PEN.x; c.core.py = PEN.y; c.pent.op = 1;
    } else if (id === '4a') { // Insumo B 4a: anéis concêntricos
      R.forEach((r, k) => { r.op = k >= 5 ? .7 : 1; r.r = .55 + k * .36; r.w = .04; r.arc = 1; r.spin = 0; });
      c.core.op = 1; c.core.s = .55; c.pent.s = .55;
    } else if (id[0] === '6') { // Insumo B 6a–6c: plenário
      const sub = id.charCodeAt(1) - 97;
      R.forEach(r => { r.rx = -PI / 2; r.ry = 0; r.start = .5; r.arc = .5; r.w = .035; r.op = .8; r.spin = 0; });
      R[0].r = 1.2; R[0].py = .02; R[0].op = .9;
      for (let k = 1; k <= 5; k++) { R[k].r = TIER_R(k); R[k].py = TIER_Y(k); }
      R[6].r = 5; R[6].py = 1.25; R[6].op = .35;
      c.ch.build = 1; if (sub >= 1) { c.ch.hl = 1; c.ch.hand = 1; }
      cam([[0, 6.4, 12.4, 0, 1.25, -.4], [5.4, 2.6, 5.8, 1.4, .6, 1.6], [0, 2.4, 6.5, 0, 1.7, -3.4]][sub]);
    }
    return { c, lock };
  }

  function mount(host, opt) {
    opt = opt || {};
    const T = g.THREE, P = palette();
    const st = { id: 'P', active: false, raf: null, last: 0, T: 0, mx: 0, my: 0 };
    let renderer = null;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { renderer = null; }
    if (!renderer || !renderer.getContext()) { host.setAttribute('data-nogl', '1'); return { go() {}, snap() {}, setActive() {}, ok: false }; }
    renderer.setSize(SLIDE[0], SLIDE[1], false); renderer.setClearColor(P.bg, 0);
    const cv = renderer.domElement; cv.style.cssText = 'width:100%;height:100%;display:block'; host.appendChild(cv);
    const setPR = s => renderer.setPixelRatio(Math.min(2, (g.devicePixelRatio || 1) * (s || 1)));
    setPR(opt.scale);

    const scene = new T.Scene(); scene.fog = new T.Fog(P.bg, 16, 42);
    const cam = new T.PerspectiveCamera(FOV, STAGE.w / STAGE.h, .1, 120);
    cam.setViewOffset(STAGE.w, STAGE.h, -STAGE.x, -STAGE.y, SLIDE[0], SLIDE[1]);
    scene.add(new T.AmbientLight(0xffffff, .45));
    scene.add(new T.HemisphereLight(P.blue, P.bg, .35));
    const dl = new T.DirectionalLight(0xffffff, .95); dl.position.set(6, 10, 8); scene.add(dl);

    // Pentágono cheio (continuidade com o logo)
    const sh = new T.Shape(); for (let i = 0; i < 5; i++) { const a = -PI / 2 + i * STEP, x = PEN.r * Math.cos(a), y = PEN.r * Math.sin(a); i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
    const pent = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: P.ink, transparent: true, opacity: 0, depthWrite: false, fog: false }));
    pent.position.set(PEN.x, PEN.y, -.02); scene.add(pent);

    const rings = RB.map(b => {
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array((SEG + 1) * 6), 3));
      const idx = []; for (let i = 0; i < SEG; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } geo.setIndex(idx);
      const m = new T.Mesh(geo, new T.MeshBasicMaterial({ color: P[b.role], transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false }));
      m.frustumCulled = false; scene.add(m); return m;
    });
    const spinT = RB.map(() => 0);
    const core = new T.Mesh(new T.SphereGeometry(.3, 40, 40), new T.MeshStandardMaterial({ color: P.red, emissive: P.red, emissiveIntensity: .35, roughness: .45, transparent: true }));
    scene.add(core);

    // Plenário (igual ao Insumo B)
    const ch = new T.Group(); scene.add(ch);
    const sdata = []; let best = 1e9, hlSeat = 0;
    for (let k = 1; k <= 5; k++) { const n = 12 + (k - 1) * 3, r = TIER_R(k) - .22; for (let s = 0; s < n; s++) { const a = PI + .18 + (PI - .36) * s / (n - 1); sdata.push({ x: r * Math.cos(a), z: -r * Math.sin(a), y: TIER_Y(k), ry: -a - PI / 2, k }); if (k === 3) { const dd = Math.abs(a - 1.72 * PI); if (dd < best) { best = dd; hlSeat = sdata.length - 1; } } } }
    const sg = new T.BoxGeometry(.2, .16, .18); sg.translate(0, .08, 0);
    const seats = new T.InstancedMesh(sg, new T.MeshStandardMaterial({ color: '#ffffff', roughness: .8 }), sdata.length);
    const cSeat = new T.Color(P.mass), cRed = new T.Color(P.red);
    sdata.forEach((s, i) => seats.setColorAt(i, cSeat)); seats.frustumCulled = false; ch.add(seats);
    const screen = new T.Mesh(new T.PlaneGeometry(4.4, 2.48), new T.MeshBasicMaterial({ color: P.navy, transparent: true, opacity: 0 })); screen.position.set(0, 1.9, -3.4); ch.add(screen);
    const frame = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(4.55, 2.63)), new T.LineBasicMaterial({ color: P.gray, transparent: true, opacity: 0 })); frame.position.set(0, 1.9, -3.41); ch.add(frame);
    const podium = new T.Mesh(new T.BoxGeometry(1.4, .5, .5), new T.MeshStandardMaterial({ color: P.mass, transparent: true, opacity: 0 })); podium.position.set(0, .25, -1.7); ch.add(podium);
    const hg = new T.BoxGeometry(.05, 1, .05); hg.translate(0, .5, 0);
    const hand = new T.Mesh(hg, new T.MeshBasicMaterial({ color: P.red })); const hs = sdata[hlSeat]; hand.position.set(hs.x + .06, hs.y + .16, hs.z); ch.add(hand);

    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = () => mq.matches || !!opt.forceReduced;
    let r0 = cfg('P'), tgt = r0.c, lock = r0.lock, cur = clone(r0.c);
    const dummy = new T.Object3D(), look = new T.Vector3(), o = [0, 0, 0, 0], q = [0, 0, 0, 0];

    function ringPoint(p, t, out) {
      const a = TAU * t; let x = p.r * Math.cos(a), y = p.r * Math.sin(a), nx = Math.cos(a), ny = Math.sin(a);
      if (p.pg > .001) { pentAt(p.r, a, q); const m = p.pg; x += (q[0] - x) * m; y += (q[1] - y) * m; nx += (q[2] - nx) * m; ny += (q[3] - ny) * m; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; }
      out[0] = x; out[1] = y; out[2] = nx; out[3] = ny; return out;
    }

    function frame_(now) {
      const dt = st.last ? Math.min(.05, (now - st.last) / 1000) : .016; st.last = now; st.T += dt;
      const red = reduced(), kk = red ? 1 : 1 - Math.exp(-dt * 2.4), kc = red ? 1 : 1 - Math.exp(-dt * 1.7);
      lerpObj(cur.cam, tgt.cam, kc); lerpObj(cur.rings, tgt.rings, kk); lerpObj(cur.core, tgt.core, kk);
      lerpObj(cur.ch, tgt.ch, kk * .8); lerpObj(cur.pent, tgt.pent, red ? 1 : 1 - Math.exp(-dt * 3.2));
      pent.visible = cur.pent.op > .004; pent.material.opacity = cur.pent.op; pent.scale.setScalar(cur.pent.s);
      cur.rings.forEach((p, k) => {
        const m = rings[k];
        if (lock) spinT[k] += (Math.round(spinT[k]) - spinT[k]) * kk; else if (!red) spinT[k] += p.spin * dt;
        m.visible = p.op > .004; if (!m.visible) return;
        m.material.opacity = p.op; m.position.set(p.px, p.py, p.pz); m.rotation.set(p.rx, p.ry, 0);
        const a = m.geometry.attributes.position.array, hw = p.w / 2;
        for (let i = 0; i <= SEG; i++) {
          ringPoint(p, p.start + spinT[k] + p.arc * i / SEG, o);
          a[i * 6] = o[0] - o[2] * hw; a[i * 6 + 1] = o[1] - o[3] * hw; a[i * 6 + 2] = 0; a[i * 6 + 3] = o[0] + o[2] * hw; a[i * 6 + 4] = o[1] + o[3] * hw; a[i * 6 + 5] = 0;
        }
        m.geometry.attributes.position.needsUpdate = true;
      });
      core.visible = cur.core.op > .004; core.material.opacity = cur.core.op;
      core.scale.setScalar(Math.max(.001, cur.core.s * (1 + (red ? 0 : .04 * Math.sin(st.T * 2))))); core.position.set(cur.core.px, cur.core.py, 0);
      const H = cur.ch; ch.visible = H.build > .003;
      if (ch.visible) {
        sdata.forEach((s, i) => { const e = clamp(H.build * 2 - (s.k - 1) * .2); dummy.position.set(s.x, s.y, s.z); dummy.rotation.set(0, s.ry, 0); dummy.scale.setScalar(Math.max(e, 1e-4)); dummy.updateMatrix(); seats.setMatrixAt(i, dummy.matrix); });
        seats.instanceMatrix.needsUpdate = true;
        seats.setColorAt(hlSeat, cSeat.clone().lerp(cRed, H.hl)); seats.instanceColor.needsUpdate = true;
        screen.material.opacity = H.build * .95; frame.material.opacity = H.build * .8; podium.material.opacity = H.build;
        hand.visible = H.hand > .01; hand.scale.y = Math.max(.001, H.hand * .7);
      }
      const par = opt.parallax !== false && !red;
      cam.position.set(cur.cam.px + (par ? st.mx * .4 : 0), cur.cam.py - (par ? st.my * .3 : 0), cur.cam.pz);
      look.set(cur.cam.lx, cur.cam.ly, cur.cam.lz); cam.lookAt(look);
      renderer.render(scene, cam);
    }
    function loop(now) { if (!st.active) { st.raf = null; return; } frame_(now); st.raf = requestAnimationFrame(loop); }
    const onMove = e => { st.mx = e.clientX / innerWidth - .5; st.my = e.clientY / innerHeight - .5; };
    addEventListener('pointermove', onMove);

    const api = {
      ok: true,
      get id() { return st.id; },
      go(id) { const r = cfg(id); tgt = r.c; lock = r.lock; st.id = id; },
      snap(id) { api.go(id); cur = clone(tgt); st.last = 0; frame_(performance.now()); },
      setActive(v) { st.active = v; if (v && !st.raf) { st.last = 0; st.raf = requestAnimationFrame(loop); } },
      setScale(s) { setPR(s); },
      destroy() { st.active = false; cancelAnimationFrame(st.raf); removeEventListener('pointermove', onMove); renderer.dispose(); cv.remove(); }
    };
    return api;
  }
  g.PolisStage = { mount, STAGE, PEN };
})(window);
