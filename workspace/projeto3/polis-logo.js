/* POLIS — animação do logo (slide 01). Porta fiel de POLIS_Home_Hero, sem React.
   Uso: const anim = PolisLogo.mount(hostElement, {speed:1, onTick:(t)=>{}});
        anim.play(); anim.pause(); anim.seek(seg); anim.toggle(); anim.destroy();
   Cores e fonte vêm dos tokens CSS (polis-ds.css). */
(function (g) {
  'use strict';
  const DUR = 7.4, CX = 907, CY = 450, AXIS = 763.5, N = 300;
  // As três curvas de movimento — as mesmas de --polis-ease-*
  const E = {
    inOut: x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    out: x => 1 - Math.pow(1 - x, 4),
    settle: x => x < .5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2,
  };
  const PHASES = [[0, .55, 'Pentágono'], [.55, 1.65, 'Metamorfose'], [1.65, 2.3, 'Expansão'], [2.3, 3.5, 'Revelação'], [3.5, 4.05, 'Recolhimento'], [4.05, 5.25, 'Reversa'], [5.25, 7.4, 'Pentágono']];

  function parse(start, cmds) {
    const segs = []; let p = start;
    for (const c of cmds) {
      if (c.length === 2) { segs.push({ t: 'L', a: p, b: c }); p = c; }
      else { const b = [c[4], c[5]]; segs.push({ t: 'C', a: p, c1: [c[0], c[1]], c2: [c[2], c[3]], b }); p = b; }
    }
    return segs;
  }
  function at(s, u) {
    if (s.t === 'L') return [s.a[0] + (s.b[0] - s.a[0]) * u, s.a[1] + (s.b[1] - s.a[1]) * u];
    const v = 1 - u, A = v * v * v, B = 3 * v * v * u, C = 3 * v * u * u, D = u * u * u;
    return [A * s.a[0] + B * s.c1[0] + C * s.c2[0] + D * s.b[0], A * s.a[1] + B * s.c1[1] + C * s.c2[1] + D * s.b[1]];
  }
  function len(s) { let l = 0, q = at(s, 0); for (let i = 1; i <= 40; i++) { const r = at(s, i / 40); l += Math.hypot(r[0] - q[0], r[1] - q[1]); q = r; } return l; }
  function sample(segs, n) {
    const L = segs.map(len), T = L.reduce((a, b) => a + b, 0);
    const k = L.map(l => Math.max(1, Math.round(n * l / T)));
    k[L.indexOf(Math.max(...L))] += n - k.reduce((a, b) => a + b, 0);
    const pts = []; segs.forEach((s, i) => { for (let j = 0; j < k[i]; j++) pts.push(at(s, j / k[i])); });
    return pts;
  }
  const P_OUT = parse([600, 103], [[950, 103], [1112, 103, 1215, 195, 1215, 330], [1215, 465, 1112, 557, 950, 557], [852, 557], [852, 752], [852, 764, 866, 768, 928, 770], [928, 797], [600, 797], [600, 770], [662, 768, 675, 764, 675, 752], [675, 148], [675, 136, 662, 134, 600, 132], [600, 103]]);
  const P_IN = parse([852, 178], [[915, 178], [990, 178, 1032, 232, 1032, 330], [1032, 428, 990, 484, 915, 484], [852, 484], [852, 178]]);
  const PR = 340;
  const PENT_V = [90, 162, 234, 306, 18].map(d => [CX + PR * Math.cos(d * Math.PI / 180), CY + PR * Math.sin(d * Math.PI / 180)]);
  const PENT_SEGS = PENT_V.map((v, i) => ({ t: 'L', a: v, b: PENT_V[(i + 1) % 5] }));

  let GEO = null;
  function geometry() {
    if (GEO) return GEO;
    const pOut = sample(P_OUT, N);
    const pent0 = []; PENT_SEGS.forEach(s => { for (let j = 0; j < N / 5; j++) pent0.push(at(s, j / (N / 5))); });
    let best = 0, bestD = Infinity;
    for (let s = 0; s < N; s++) {
      let d = 0; for (let i = 0; i < N; i += 3) { const a = pent0[(i + s) % N], b = pOut[i]; d += (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2; }
      if (d < bestD) { bestD = d; best = s; }
    }
    const pent = pOut.map((_, i) => pent0[(i + best) % N]);
    const pIn = sample(P_IN, 120);
    const cc = pIn.reduce((a, p) => [a[0] + p[0] / pIn.length, a[1] + p[1] / pIn.length], [0, 0]);
    return (GEO = { pOut, pent, pIn, cc });
  }

  function svgMarkup(u) {
    const clip = id => `<clipPath id="${u}-${id}" clipPathUnits="userSpaceOnUse"><rect data-k="${id}" x="0" y="0" width="0" height="900"></rect></clipPath>`;
    const T = 'fill="#FFFFFF" style="fill:var(--polis-white);font-family:var(--polis-font-display)"';
    return `<svg viewBox="0 0 1776 900" preserveAspectRatio="xMidYMid meet" width="100%" height="100%" role="img" aria-label="POLIS — Inteligência Legislativa Global" style="display:block;overflow:visible">
<defs>${['red', 'blue', 'navy', 'tp', 'ti', 'tg'].map(clip).join('')}</defs>
<g clip-path="url(#${u}-red)"><rect x="530" y="528" width="1198" height="138" style="fill:var(--polis-red)"></rect></g>
<g data-k="sym"><path data-k="p" style="fill:var(--polis-ink)" fill-rule="evenodd"></path></g>
<g clip-path="url(#${u}-blue)"><rect x="47" y="178" width="1221" height="152" style="fill:var(--polis-blue);fill-opacity:var(--polis-blue-alpha)"></rect></g>
<g clip-path="url(#${u}-navy)"><rect x="145" y="360" width="1583" height="140" style="fill:var(--polis-navy);fill-opacity:var(--polis-navy-alpha)"></rect></g>
<g clip-path="url(#${u}-tp)"><text data-k="xp" x="178" y="318" ${T} font-weight="800" font-size="176" textLength="552" lengthAdjust="spacing">POLIS</text></g>
<g clip-path="url(#${u}-ti)"><text data-k="xi" x="200" y="465" ${T} font-weight="700" font-size="92" textLength="1480" lengthAdjust="spacing">INTELIGÊNCIA | LEGISLATIVA</text></g>
<g clip-path="url(#${u}-tg)"><text data-k="xg" x="1060" y="645" ${T} font-weight="800" font-size="132" textLength="605" lengthAdjust="spacing">GLOBAL</text></g>
</svg>`;
  }

  function mount(host, opt) {
    opt = opt || {};
    const geo = geometry();
    const u = 'polis' + Math.random().toString(36).slice(2, 8);
    host.innerHTML = svgMarkup(u);
    const q = k => host.querySelector(`[data-k="${k}"]`);
    const el = { sym: q('sym'), p: q('p'), red: q('red'), blue: q('blue'), navy: q('navy'), tp: q('tp'), ti: q('ti'), tg: q('tg'), xp: q('xp'), xg: q('xg') };
    let t = 0, raf = null, last = null, playing = opt.autoplay !== false, visible = true, docVisible = !document.hidden;
    const mq = matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = mq.matches;

    // Movimento reduzido: mostra o lockup completo (fase Revelação), parado.
    const REST = 3.0;
    const isReduced = () => reduced || !!opt.forceReduced;
    const active = () => playing && visible && docVisible && !isReduced();

    function draw() {
      const seg = (a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
      const life = (a0, a1, b0, b1, ei, eo) => t < b0 ? ei(seg(a0, a1)) : 1 - eo(seg(b0, b1));
      const m = life(.55, 1.65, 4.05, 5.25, E.inOut, E.inOut);
      const r = life(.55, 1.55, 4.15, 5.25, E.inOut, E.inOut);
      const c = life(.85, 1.65, 4.05, 4.85, E.inOut, E.inOut);
      const bBlue = life(1.35, 1.95, 3.86, 4.20, E.out, E.settle);
      const bNavy = life(1.50, 2.15, 3.78, 4.12, E.out, E.settle);
      const bRed = life(1.65, 2.30, 3.70, 4.05, E.out, E.settle);
      const tP = life(1.75, 2.35, 3.62, 3.92, E.out, E.settle);
      const tI = life(1.90, 2.55, 3.56, 3.86, E.out, E.settle);
      const tG = life(2.05, 2.65, 3.50, 3.80, E.out, E.settle);

      let d = 'M';
      for (let i = 0; i < N; i++) {
        const a = geo.pent[i], b = geo.pOut[i];
        d += (i ? 'L' : '') + (a[0] + (b[0] - a[0]) * m).toFixed(1) + ',' + (a[1] + (b[1] - a[1]) * m).toFixed(1);
      }
      d += 'Z';
      if (c > 0.001) {
        d += 'M';
        geo.pIn.forEach((p, i) => { d += (i ? 'L' : '') + (geo.cc[0] + (p[0] - geo.cc[0]) * c).toFixed(1) + ',' + (geo.cc[1] + (p[1] - geo.cc[1]) * c).toFixed(1); });
        d += 'Z';
      }
      el.p.setAttribute('d', d);
      el.sym.setAttribute('transform', `rotate(${(-72 * (1 - r)).toFixed(3)} ${CX} ${CY})`);
      const bar = (rect, L, R, p) => { rect.setAttribute('x', (AXIS - (AXIS - L) * p).toFixed(2)); rect.setAttribute('width', ((R - L) * p).toFixed(2)); };
      bar(el.blue, 47, 1268, bBlue);
      bar(el.navy, 145, 1728, bNavy);
      bar(el.red, 530, 1728, bRed);
      el.tp.setAttribute('x', (748 - 590 * tP).toFixed(2)); el.tp.setAttribute('width', (590 * tP).toFixed(2));
      el.xp.setAttribute('transform', `translate(${(36 * (1 - tP)).toFixed(2)} 0)`);
      bar(el.ti, 180, 1700, tI);
      el.tg.setAttribute('x', '1040'); el.tg.setAttribute('width', (660 * tG).toFixed(2));
      el.xg.setAttribute('transform', `translate(${(-36 * (1 - tG)).toFixed(2)} 0)`);
      opt.onTick && opt.onTick(t, DUR, playing && !isReduced());
    }
    function tick(ts) {
      if (!active()) { raf = null; last = null; return; }
      if (last != null) t = (t + Math.min(0.1, (ts - last) / 1000) * (opt.speed || 1)) % DUR;
      last = ts; draw(); raf = requestAnimationFrame(tick);
    }
    function kick() {
      if (isReduced()) { t = REST; draw(); }
      if (active() && !raf) { last = null; raf = requestAnimationFrame(tick); }
      if (!active()) opt.onTick && opt.onTick(t, DUR, false);
    }
    const onMq = e => { reduced = e.matches; kick(); };
    const onVis = () => { docVisible = !document.hidden; kick(); };
    mq.addEventListener ? mq.addEventListener('change', onMq) : mq.addListener(onMq);
    document.addEventListener('visibilitychange', onVis);
    const io = new IntersectionObserver(es => { visible = es[0].isIntersecting; kick(); }, { threshold: 0.05 });
    io.observe(host);

    // Ajuste ótico do texto à largura das faixas, após carregar a fonte
    const fit = () => [['xp', 196], ['xi', 104], ['xg', 146]].forEach(([k, maxFs]) => {
      const x = q(k), target = +x.getAttribute('textLength'), fs = +x.getAttribute('font-size');
      x.removeAttribute('textLength');
      const w = x.getComputedTextLength();
      if (w > 0) x.setAttribute('font-size', Math.min(maxFs, fs * target / w).toFixed(1));
      x.setAttribute('textLength', target);
    });
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(fit);

    draw(); kick();
    return {
      DUR, PHASES,
      get time() { return t; }, get playing() { return playing; }, get reduced() { return isReduced(); },
      play() { playing = true; kick(); }, pause() { playing = false; kick(); },
      toggle() { playing = !playing; kick(); return playing; },
      seek(s) { t = Math.min(DUR - 0.001, Math.max(0, s)); draw(); },
      setVisible(v) { visible = v; kick(); },
      destroy() { cancelAnimationFrame(raf); io.disconnect(); document.removeEventListener('visibilitychange', onVis); mq.removeEventListener && mq.removeEventListener('change', onMq); },
    };
  }
  g.PolisLogo = { mount, DUR, PHASES, EASE: E };
})(window);
