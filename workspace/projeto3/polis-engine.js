/* POLIS — Motor POLIS (slide 06): "Da informação ao insight".
   O pentágono é o mesmo do logo (slide 01) e do slide 05: mesma posição, tamanho e orientação (vértice para baixo).
   Fluxo: nuvem de itens (GOV ■, SEARCH ◆, ACADEMIA ●) → entram pela face esquerda → circulam no sentido horário
   pelos 5 setores (critérios) → a maioria é descartada → poucos chegam ao núcleo vermelho → viram cartões de insight.
   Desenho em canvas 2D; todo texto fica no HTML (acessível). Ilustrativo: critérios e valores são hipóteses. */
(function (g) {
  'use strict';
  const D = Math.PI / 180, K = 1480 / 1776;
  const C = { x: 220 + 907 * K, y: 96 + 450 * K }, R = 340 * K, AP = Math.cos(36 * D), APO = R * AP;
  const VERT = [18, 90, 162, 234, 306].map(a => a * D);           // vértices (sentido horário na tela)
  const NORM = [198, 270, 342, 54, 126].map(a => a * D);          // setores na ordem do percurso: 1 esquerda … 5 inferior esquerda
  const CORE = R * .27, GAP = 14;
  const SECTORS = ['Local', 'Fonte', 'Data', 'Comparável', 'Único'];
  const CARD_SHAPE = [0, 0, 0, 1, 1, 1, 2, 2];                     // 3 GOV, 3 SEARCH, 2 ACADEMIA
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function pent(a, f) { const rel = ((a - 54 * D + 36 * D) % (72 * D) + 72 * D) % (72 * D) - 36 * D, d = f * APO / Math.cos(rel); return [C.x + d * Math.cos(a), C.y + d * Math.sin(a)]; }
  function bez(p0, p1, p2, p3, t) { const u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const rgb = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a == null ? 1 : a})`;

  function mount(host, opt) {
    opt = opt || {};
    const cs = getComputedStyle(document.documentElement), v = (n, d) => hex((cs.getPropertyValue(n) || '').trim() || d);
    const COL = { ink: v('--polis-ink', '#1E2226'), g100: v('--polis-gray-100', '#F2F3F5'), g300: v('--polis-gray-300', '#D5D8DD'), g700: v('--polis-gray-700', '#5A5F68'),
      red: v('--polis-red', '#D7191F'), navy: v('--polis-navy', '#0C2779'), blue: v('--polis-blue', '#1462CF'), white: [255, 255, 255] };
    const CAT = [COL.navy, COL.blue, COL.g700];
    const cv = document.createElement('canvas'); cv.className = 'eng-cv'; cv.setAttribute('aria-hidden', 'true'); host.insertBefore(cv, host.firstChild);
    const q = Math.min(2, g.devicePixelRatio || 1); cv.width = 1920 * q; cv.height = 1080 * q;
    const x = cv.getContext('2d'); x.setTransform(q, 0, 0, q, 0, 0);
    const reduced = () => g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // nuvem de itens (determinística)
    let seed = 17; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const cloud = []; for (let i = 0; i < 380; i++) { const cx = 120 + Math.pow(rnd(), .85) * 480, cy = 262 + rnd() * 560; cloud.push({ x: cx, y: cy, sh: Math.floor(rnd() * 3), s: 8 + rnd() * 7, a: .22 + rnd() * .34, vis: 1, back: 0 }); }

    const S = { on: false, raf: 0, last: 0, T: 0, intro: 1, introDelay: 0, ps: [], emitT: 0, n: 0, surv: 0, done: 0, lines: [], phase: 'run', hold: 0, pulse: 0 };
    const anchors = () => (opt.anchors ? opt.anchors() : []);
    function resetRun() { S.ps = []; S.n = 0; S.surv = 0; S.done = 0; S.lines = []; S.phase = 'run'; S.hold = 0; cloud.forEach(c => { c.vis = 1; c.back = 0; }); opt.onReset && opt.onReset(); opt.onCount && opt.onCount(0, 0); }

    function emit() {
      // sai um item da borda direita da nuvem (os mais próximos do motor)
      let best = null; for (let k = 0; k < 12; k++) { const c = cloud[Math.floor(rnd() * cloud.length)]; if (c.vis > .9 && (!best || c.x > best.x)) best = c; }
      if (!best) return; best.vis = 0; best.back = 3 + rnd() * 3;
      const survive = S.n % 14 === 9 && S.surv < 8, card = survive ? S.surv++ : -1;
      S.ps.push({ st: 'fly', t: 0, p0: [best.x, best.y], sh: survive ? CARD_SHAPE[card] : best.sh, s: best.s, a0: best.a, rej: survive ? 5 : Math.min(4, Math.floor(Math.pow(rnd(), 1.3) * 5)), card, trav: 0 });
      S.n++; opt.onCount && opt.onCount(S.n, S.done);
    }

    function step(dt) {
      S.T += dt;
      if (S.introDelay > 0) { S.introDelay -= dt; return; }
      if (S.intro < 1) { S.intro = Math.min(1, S.intro + dt / 1.4); if (S.intro >= .5) opt.onReady && opt.onReady(); }
      if (S.intro < .6) return;
      cloud.forEach(c => { if (c.vis < 1) { if (c.back > 0) c.back -= dt; else c.vis = Math.min(1, c.vis + dt / .8); } });
      if (S.phase === 'run' && S.surv < 8) { S.emitT -= dt; while (S.emitT <= 0) { emit(); S.emitT += .06; } }
      if (S.phase === 'run' && S.done >= 8) { S.phase = 'hold'; S.hold = 0; }
      if (S.phase === 'hold') { S.hold += dt; if (S.hold > .5 && !S.ins) { S.ins = true; opt.onInsight && opt.onInsight(); } if (S.hold > 6.5) { S.ins = false; S.phase = 'fade'; S.hold = 0; opt.onReset && opt.onReset(); } }
      if (S.phase === 'fade') { S.hold += dt; if (S.hold > .9) resetRun(); }
      S.pulse = Math.max(0, S.pulse - dt * 1.6);
      const W = 2 * Math.PI / 2.6, E = pent(NORM[0], .8), A = anchors();
      for (const p of S.ps) {
        p.t += dt;
        if (p.st === 'fly') { const u = clamp(p.t / .9); p.pos = bez(p.p0, [p.p0[0] + (E[0] - p.p0[0]) * .55, p.p0[1]], [E[0] - 80, E[1]], E, ease(u)); if (u >= 1) { p.st = 'orb'; p.t = 0; } }
        else if (p.st === 'orb') {
          p.trav += W * dt; const a = NORM[0] + p.trav; p.pos = pent(a, .8);
          if (p.rej < 5 && p.trav >= (p.rej * 72 + 36) * D) { p.st = 'drop'; p.t = 0; const n = NORM[(p.rej + 1) % 5]; p.dir = [Math.cos(a), Math.sin(a)]; p.from = p.pos.slice(); }
          else if (p.rej === 5 && p.trav >= 2 * Math.PI) { p.st = 'core'; p.t = 0; p.from = p.pos.slice(); }
        }
        else if (p.st === 'drop') { const u = clamp(p.t / .9); p.pos = [p.from[0] + p.dir[0] * 70 * u, p.from[1] + p.dir[1] * 70 * u + 18 * u * u]; if (u >= 1) p.dead = true; }
        else if (p.st === 'core') { const u = ease(clamp(p.t / .55)); p.pos = [p.from[0] + (C.x - p.from[0]) * u, p.from[1] + (C.y - p.from[1]) * u]; if (p.t >= .55) { S.pulse = 1; p.st = 'out'; p.t = 0; } }
        else if (p.st === 'out') {
          const an = A[p.card] || [1300, 300], u = ease(clamp(p.t / .9)), p0 = [C.x + CORE, C.y];
          p.pos = bez(p0, [p0[0] + 180, p0[1]], [an[0] - 160, an[1]], an, u);
          if (p.t >= .9) { p.dead = true; S.lines[p.card] = 1; S.done++; opt.onCard && opt.onCard(p.card); opt.onCount && opt.onCount(S.n, S.done); }
        }
      }
      S.ps = S.ps.filter(p => !p.dead);
    }

    function shape(sh, px, py, s, col) {
      x.fillStyle = col;
      if (sh === 0) x.fillRect(px - s / 2, py - s / 2, s, s);
      else if (sh === 1) { const r = s * .72; x.beginPath(); x.moveTo(px, py - r); x.lineTo(px + r, py); x.lineTo(px, py + r); x.lineTo(px - r, py); x.closePath(); x.fill(); }
      else { x.beginPath(); x.arc(px, py, s / 2, 0, 2 * Math.PI); x.fill(); }
    }
    function polyPath(f) { x.beginPath(); VERT.forEach((a, i) => { const px = C.x + R * f * Math.cos(a), py = C.y + R * f * Math.sin(a); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.closePath(); }

    function draw() {
      x.clearRect(0, 0, 1920, 1080);
      const k = S.introDelay > 0 ? 0 : ease(S.intro), red = reduced(), fadeAll = S.phase === 'fade' ? 1 - clamp(S.hold / .9) : 1;
      // linhas núcleo → cartões (fixas depois que o cartão chega)
      const A = anchors(); x.setLineDash([2, 6]); x.lineWidth = 1.6;
      S.lines.forEach((l, i) => { if (!l || !A[i]) return; const p0 = [C.x + CORE, C.y], an = A[i]; x.strokeStyle = rgb(COL.red, .55 * fadeAll); x.beginPath(); x.moveTo(p0[0], p0[1]); x.bezierCurveTo(p0[0] + 180, p0[1], an[0] - 160, an[1], an[0], an[1]); x.stroke(); x.setLineDash([]); x.fillStyle = rgb(COL.red, fadeAll); x.beginPath(); x.arc(an[0], an[1], 4, 0, 7); x.fill(); x.setLineDash([2, 6]); });
      x.setLineDash([]);
      // nuvem
      if (k > 0) cloud.forEach(c => { if (c.vis < .02) return; shape(c.sh, c.x, c.y, c.s, rgb(CAT[c.sh], c.a * c.vis * clamp((k - .4) / .6))); });
      // pentágono: começa preenchido em ink (igual ao slide 05) e clareia até o motor
      polyPath(1); x.fillStyle = rgb(mix(COL.ink, COL.g100, k)); x.fill();
      if (k > 0) {
        // raios dos setores (do anel do núcleo aos vértices)
        x.setLineDash([2, 6]); x.lineWidth = 1.6; x.strokeStyle = rgb(COL.g700, .8 * k);
        VERT.forEach(a => { x.beginPath(); x.moveTo(C.x + (CORE + GAP + 4) * Math.cos(a), C.y + (CORE + GAP + 4) * Math.sin(a)); x.lineTo(C.x + R * .985 * Math.cos(a), C.y + R * .985 * Math.sin(a)); x.stroke(); });
        // setas externas: circulação no sentido horário
        x.lineDashOffset = red ? 0 : -S.T * 24; x.strokeStyle = rgb(COL.g700, .9 * k);
        for (let i = 0; i < 5; i++) {
          const a0 = VERT[i], a1 = VERT[(i + 1) % 5], P0 = [C.x + R * Math.cos(a0), C.y + R * Math.sin(a0)], P1 = [C.x + R * Math.cos(a1), C.y + R * Math.sin(a1)];
          const nm = (a0 + a1) / 2 + (i === 4 ? Math.PI : 0), o = [Math.cos(nm) * 30, Math.sin(nm) * 30];
          const s0 = [P0[0] + (P1[0] - P0[0]) * .1 + o[0], P0[1] + (P1[1] - P0[1]) * .1 + o[1]], s1 = [P0[0] + (P1[0] - P0[0]) * .86 + o[0], P0[1] + (P1[1] - P0[1]) * .86 + o[1]];
          x.beginPath(); x.moveTo(s0[0], s0[1]); x.lineTo(s1[0], s1[1]); x.stroke();
          const dx = P1[0] - P0[0], dy = P1[1] - P0[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
          x.save(); x.setLineDash([]); x.fillStyle = rgb(COL.red, k); x.beginPath(); x.moveTo(s1[0] + ux * 14, s1[1] + uy * 14); x.lineTo(s1[0] - uy * 7, s1[1] + ux * 7); x.lineTo(s1[0] + uy * 7, s1[1] - ux * 7); x.closePath(); x.fill(); x.restore();
        }
        x.setLineDash([]); x.lineDashOffset = 0;
      }
      // itens em processamento
      for (const p of S.ps) {
        if (!p.pos) continue; let col, s = p.s;
        if (p.st === 'drop') { const u = clamp(p.t / .9); col = rgb(mix(CAT[p.sh], COL.g300, clamp(u * 3)), (1 - u) * .9); }
        else if (p.st === 'core') { const u = clamp(p.t / .55); col = rgb(mix(CAT[p.sh], COL.red, u)); s *= 1 - .3 * u; }
        else if (p.st === 'out') { col = rgb(COL.red); s = 10; }
        else if (p.st === 'orb' && p.rej === 5) col = rgb(mix(CAT[p.sh], COL.red, clamp(p.trav / (2 * Math.PI))));
        else col = rgb(CAT[p.sh], p.st === 'fly' ? .55 + .45 * clamp(p.t / .9) : 1);
        shape(p.sh, p.pos[0], p.pos[1], s, col);
      }
      // núcleo: anel branco + disco vermelho (pulsa quando um insight chega)
      if (k > 0) {
        const rc = CORE * k * (1 + .06 * S.pulse);
        x.fillStyle = '#fff'; x.beginPath(); x.arc(C.x, C.y, rc + GAP * k, 0, 7); x.fill();
        x.fillStyle = rgb(COL.red); x.beginPath(); x.arc(C.x, C.y, rc, 0, 7); x.fill();
        if (S.pulse > 0) { x.strokeStyle = rgb(COL.red, .5 * S.pulse); x.lineWidth = 2; x.beginPath(); x.arc(C.x, C.y, rc + GAP + 26 * (1 - S.pulse), 0, 7); x.stroke(); }
      }
    }

    function finalState() { // movimento reduzido: o resultado, sem animação
      S.intro = 1; S.introDelay = 0; S.ps = []; S.lines = [1, 1, 1, 1, 1, 1, 1, 1]; S.done = 8; S.n = 112; S.phase = 'static';
      opt.onReady && opt.onReady(); for (let i = 0; i < 8; i++) opt.onCard && opt.onCard(i); opt.onInsight && opt.onInsight(); opt.onCount && opt.onCount(S.n, 8);
    }
    function frame(now) {
      if (!S.on) return; S.raf = requestAnimationFrame(frame);
      const dt = S.last ? Math.min(.05, (now - S.last) / 1000) : .016; S.last = now;
      if (!reduced() && S.phase !== 'static') step(dt);
      draw();
    }
    return {
      C, R, NORM, SECTORS, CORE,
      enter(fromPent) {
        resetRun(); S.ins = false;
        if (reduced()) finalState();
        else { S.intro = fromPent ? 0 : .6; S.introDelay = fromPent ? .9 : 0; S.emitT = 0; }
        S.on = true; S.last = 0; cancelAnimationFrame(S.raf); S.raf = requestAnimationFrame(frame);
      },
      leave() { S.on = false; cancelAnimationFrame(S.raf); },
      get state() { return { intro: S.intro, n: S.n, done: S.done, phase: S.phase, live: S.ps.length }; }
    };
  }
  g.PolisEngine = { mount, C, R, NORM, SECTORS, CORE, APO };
})(window);
