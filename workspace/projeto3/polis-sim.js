/* POLIS — simulações do Projeto 3 (sem 3D; testáveis em node).
   1) TrafficSim: microssimulação de trânsito na orla (FHWA: demanda, acompanhamento, troca de faixa,
      capacidade e interferência de obra). Acompanhamento = IDM (Treiber); troca de faixa = MOBIL simplificado.
   2) ClinicSim: posto de saúde por simulação de eventos discretos (chegadas de Poisson, serviço Gama,
      recepção → triagem → espera → consulta, servidores limitados).
   Parâmetros: polis-sim-presets.json (verde / amarelo / vermelho). Simulação ilustrativa, não previsão. */
(function (g) {
  'use strict';
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return (s + .5) / 4294967296; }; }
  const expo = (r, rate) => -Math.log(1 - r()) / rate;
  function normal(r) { return Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r()); }
  function gamma(r, mean, cv) { // Marsaglia–Tsang, forma k = 1/cv²
    const k = 1 / (cv * cv), th = mean / k, d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) { const x = normal(r), v = (1 + c * x) ** 3; if (v <= 0) continue; const u = r(); if (Math.log(u) < .5 * x * x + d - d * v + d * Math.log(v)) return d * v * th; }
  }
  const val = p => (p && typeof p === 'object' && 'valor' in p) ? p.valor : p;
  const flat = P => { const o = {}; for (const k in P) o[k] = val(P[k]); return o; };

  // ---------------- Trânsito ----------------
  const VEH = { len: 4.5, a: 1.2, b: 2.0, s0: 2.0, bSafe: 4.0 };
  class Road {
    constructor(o) { Object.assign(this, { L: o.L, dir: o.dir, work: o.work || null, lanes: [[], []], pending: 0, nextArr: 0, exits: [], block: 0 }); }
  }
  class TrafficSim {
    constructor(opt) {
      opt = opt || {};
      this.r = rng(opt.seed || 11); this.t = 0; this.id = 0;
      this.L = opt.L || 900;
      this.workZone = opt.work || { start: 594, end: 666, lane: 1 }; // m; faixa 1 = esquerda
      this.east = new Road({ L: this.L, dir: 1, work: this.workZone });
      this.west = new Road({ L: this.L, dir: -1 });
      this.crossX = opt.cross || [180, 360, 540, 720];
      this.cross = this.crossX.map(x => ({ x, q: 0, next: 0, srv: 0, blocked: false }));
      this.setPreset(opt.preset || { demanda: 1500, demanda_oposta: 900, velocidade_desejada: 50, tempo_seguranca: 1.2, faixas_bloqueadas: 0, velocidade_obra: 40, interferencias_h: 0, duracao_interferencia: 20, demanda_transversal: 200 });
    }
    setPreset(P) { this.P = flat(P); }
    idm(v, v0, gap, dv) {
      const P = this.P, T = P.tempo_seguranca;
      const free = 1 - Math.pow(v / Math.max(v0, .1), 4);
      if (gap >= 1e8) return VEH.a * free;
      const ss = VEH.s0 + Math.max(0, v * T + v * dv / (2 * Math.sqrt(VEH.a * VEH.b)));
      return Math.max(-9, VEH.a * (free - (ss / Math.max(gap, .1)) ** 2));
    }
    v0At(road, veh) {
      const P = this.P; let v0 = P.velocidade_desejada / 3.6 * veh.f;
      const w = road.work; if (!w) return v0;
      const vw = P.velocidade_obra / 3.6, x = veh.x;
      if (x > w.start - 40 && x < w.end) return Math.min(v0, vw);
      if (x > w.start - 100 && x <= w.start - 40) { const u = (x - (w.start - 100)) / 60; return Math.min(v0, v0 + (vw - v0) * u); }
      return v0;
    }
    closed(road, lane) { return road.work && this.P.faixas_bloqueadas > 0 && lane === road.work.lane; }
    // líder efetivo: veículo à frente ou obstáculo da obra
    leadOf(road, lane, x, i, arr) {
      let gap = 1e9, lv = 0;
      if (i > 0) { const L = arr[i - 1]; gap = L.x - L.len - x; lv = L.v; }
      const w = road.work;
      if (w) {
        if (this.closed(road, lane) && x < w.start) { const g2 = w.start - x - 1; if (g2 < gap) { gap = g2; lv = 0; } }
        if (road.block > this.t && x < w.start + 10) { const g2 = w.start + 10 - x - 1; if (g2 < gap) { gap = g2; lv = 0; } }
      }
      return [gap, lv];
    }
    stepRoad(road, dt, demand) {
      const P = this.P;
      // chegadas (Poisson) e entrada quando há espaço
      if (demand > 0) { while (road.nextArr <= this.t) { road.pending++; road.nextArr += expo(this.r, demand / 3600); } } else road.nextArr = this.t + 1;
      while (road.pending > 0) {
        let best = -1, bg = -1, bl = null;
        for (let l = 0; l < 2; l++) { const a = road.lanes[l], last = a[a.length - 1]; const gp = last ? last.x - last.len : 1e9; if (gp > bg) { bg = gp; best = l; bl = last; } }
        const v0 = P.velocidade_desejada / 3.6, vIns = bl ? Math.min(v0 * .9, bl.v) : v0 * .9;
        if (bg < VEH.s0 + vIns * P.tempo_seguranca * .8 + 1) break;
        road.lanes[best].push({ id: ++this.id, x: 0, v: vIns, len: VEH.len, f: .9 + this.r() * .2, lane: best, lat: best, lc: this.r() * .5, tIn: this.t - 0 });
        road.pending--;
      }
      // interferência da obra (manobra de caminhão bloqueia a faixa livre)
      if (road.work && P.interferencias_h > 0) {
        if (!road.nextInt) road.nextInt = this.t + expo(this.r, P.interferencias_h / 3600);
        if (this.t >= road.nextInt) { road.block = this.t + P.duracao_interferencia; road.nextInt = this.t + expo(this.r, P.interferencias_h / 3600); }
      } else road.nextInt = 0;
      // acelerações
      for (let l = 0; l < 2; l++) {
        const a = road.lanes[l];
        a.sort((p, q) => q.x - p.x);
        for (let i = 0; i < a.length; i++) { const v = a[i]; const [gap, lv] = this.leadOf(road, l, v.x, i, a); v.acc = this.idm(v.v, this.v0At(road, v), gap, v.v - lv); }
      }
      // troca de faixa (MOBIL simplificado; obrigatória antes da faixa fechada)
      for (let l = 0; l < 2; l++) {
        const a = road.lanes[l], o = 1 - l, b = road.lanes[o];
        for (let i = a.length - 1; i >= 0; i--) {
          const v = a[i]; v.lc -= dt; if (v.lc > 0) continue; v.lc = .5 + this.r() * .3;
          const w = road.work;
          if (w && this.closed(road, o) && v.x > w.start - 160 && v.x < w.end) continue; // não entra na faixa fechada
          const mand = w && this.closed(road, l) && v.x < w.start && w.start - v.x < 260;
          let j = 0; while (j < b.length && b[j].x > v.x) j++;
          const nl = j > 0 ? b[j - 1] : null, nf = j < b.length ? b[j] : null;
          const gl = nl ? nl.x - nl.len - v.x : 1e9, gf = nf ? v.x - v.len - nf.x : 1e9;
          if (gl < VEH.s0 * .6 || gf < VEH.s0 * .6) continue;
          const accNF = nf ? this.idm(nf.v, this.v0At(road, nf), gf, nf.v - v.v) : 0;
          if (accNF < -(mand ? VEH.bSafe * 1.2 : VEH.bSafe * .5)) continue;
          let gapN = gl, lvN = nl ? nl.v : 0;
          if (w && road.block > this.t && v.x < w.start + 10) { const g2 = w.start + 10 - v.x - 1; if (g2 < gapN) { gapN = g2; lvN = 0; } }
          const accN = this.idm(v.v, this.v0At(road, v), gapN, v.v - lvN);
          if (!mand && accN - v.acc < .35) continue;
          a.splice(i, 1); b.splice(j, 0, v); v.lane = o; v.acc = Math.min(v.acc, accN);
        }
      }
      // movimento
      for (let l = 0; l < 2; l++) {
        const a = road.lanes[l];
        a.sort((p, q) => q.x - p.x);
        for (let i = 0; i < a.length; i++) {
          const v = a[i], nv = Math.max(0, v.v + v.acc * dt);
          v.x += Math.max(0, (v.v + nv) / 2 * dt); v.v = nv;
          if (i > 0) { const L = a[i - 1], lim = L.x - L.len - .5; if (v.x > lim) { v.x = lim; v.v = Math.min(v.v, L.v); } }
          v.lat += (v.lane - v.lat) * Math.min(1, dt * 1.6);
        }
        while (a.length && a[0].x > road.L) { const v = a.shift(); road.exits.push([this.t, this.t - v.tIn]); }
      }
      while (road.exits.length && road.exits[0][0] < this.t - 120) road.exits.shift();
    }
    step(dt) {
      const P = this.P;
      this.t += dt;
      this.stepRoad(this.east, dt, P.demanda);
      this.stepRoad(this.west, dt, P.demanda_oposta);
      // cruzamentos: a fila transversal só escoa quando o cruzamento não está ocupado por fila parada
      const E = this.east.lanes[0].concat(this.east.lanes[1]);
      for (const c of this.cross) {
        c.blocked = E.some(v => Math.abs(v.x - c.x) < 7 && v.v < 1.5);
        if (P.demanda_transversal > 0) { if (!c.next) c.next = this.t + expo(this.r, P.demanda_transversal / 3600); while (c.next <= this.t) { c.q++; c.next += expo(this.r, P.demanda_transversal / 3600); } }
        c.srv -= dt; if (c.q > 0 && !c.blocked && c.srv <= 0) { c.q--; c.srv = 2.5; }
      }
    }
    advance(sec) { const h = .1; let n = Math.round(sec / h); while (n-- > 0) this.step(h); }
    vehicles(road) { return road.lanes[0].concat(road.lanes[1]); }
    stats() {
      const R = this.east, V = this.vehicles(R), P = this.P, cell = 20, nc = Math.ceil(R.L / cell);
      const sum = new Float64Array(nc), cnt = new Uint16Array(nc);
      let vs = 0; for (const v of V) { const k = Math.min(nc - 1, Math.floor(v.x / cell)); sum[k] += v.v; cnt[k]++; vs += v.v; }
      const v0 = P.velocidade_desejada / 3.6;
      let tt = 0; for (let k = 0; k < nc; k++) { let vc = cnt[k] ? sum[k] / cnt[k] : v0; const xm = (k + .5) * cell; if (R.work && xm > R.work.start - 40 && xm < R.work.end && !cnt[k]) vc = Math.min(vc, P.velocidade_obra / 3.6); tt += cell / Math.max(vc, .8); }
      // fila: trecho contínuo a montante da obra com velocidade < 40 % da desejada
      let q = 0, k = Math.floor((R.work ? R.work.start : R.L) / cell) - 1, gapAllow = 1;
      for (; k >= 0; k--) { if (cnt[k] && sum[k] / cnt[k] < .4 * v0) { q += cell; gapAllow = 1; } else if (q > 0 && gapAllow-- > 0) q += cell; else if (q === 0 && k > Math.floor(R.work.start / cell) - 4) continue; else break; }
      const outRate = R.exits.length / Math.max(30, Math.min(120, this.t));
      if (R.pending > 0) { q += R.pending * (VEH.len + VEH.s0) / 2; tt += R.pending / Math.max(outRate, .05); }
      return {
        veiculos: V.length + R.pending, velocidade: V.length ? vs / V.length * 3.6 : P.velocidade_desejada,
        fila: Math.round(q), tempo: tt / 60, cruzamentosBloqueados: this.cross.filter(c => c.blocked).length, relogio: this.t
      };
    }
  }

  // ---------------- Posto de saúde ----------------
  const STN = ['recepcao', 'triagem', 'consulta'];
  class ClinicSim {
    constructor(opt) {
      opt = opt || {};
      this.r = rng(opt.seed || 23); this.t = 0; this.id = 0; this.max = opt.max || 400;
      this.q = [[], [], []]; this.srv = [0, 1, 2].map(() => Array.from({ length: 4 }, () => ({ busy: false, until: 0, pat: null })));
      this.pats = []; this.waits = []; this.balk = 0; this.done = 0;
      this.setPreset(opt.preset || { chegadas_h: 12, guiches: 2, recepcao_min: 3, enfermeiros: 2, triagem_min: 6, medicos: 3, consulta_min: 12, variabilidade: .6 });
      this.nextArr = expo(this.r, this.P.chegadas_h / 60);
    }
    setPreset(P) {
      this.P = flat(P); const p = this.P; this.active = [p.guiches, p.enfermeiros, p.medicos].map(n => Math.max(1, Math.min(4, n | 0)));
      this.svc = [p.recepcao_min, p.triagem_min, p.consulta_min];
      if (this.t > 0) { this.nextArr = this.t + expo(this.r, p.chegadas_h / 60); for (let s = 0; s < 3; s++) this.tryStart(s); }
    }
    inSystem() { return this.pats.filter(p => p.st !== 'saida').length; }
    tryStart(s) {
      const S = this.srv[s];
      for (let k = 0; k < this.active[s] && this.q[s].length; k++) {
        if (S[k].busy) continue;
        const p = this.q[s].shift(); p.wait += this.t - p.qIn; p.st = 'srv'; p.stn = s; p.k = k;
        S[k].busy = true; S[k].pat = p; S[k].until = this.t + gamma(this.r, this.svc[s], this.P.variabilidade);
      }
    }
    advance(min) {
      const to = this.t + min;
      for (;;) {
        let nt = this.nextArr, ev = -1, ek = -1;
        for (let s = 0; s < 3; s++) for (let k = 0; k < 4; k++) { const x = this.srv[s][k]; if (x.busy && x.until < nt) { nt = x.until; ev = s; ek = k; } }
        if (nt > to) break;
        this.t = nt;
        if (ev < 0) { // chegada
          this.nextArr = this.t + expo(this.r, this.P.chegadas_h / 60);
          if (this.inSystem() >= this.max) { this.balk++; continue; }
          const p = { id: ++this.id, tArr: this.t, wait: 0, qIn: this.t, st: 'fila', stn: 0, k: -1 };
          this.pats.push(p); this.q[0].push(p); this.tryStart(0);
        } else { // fim de serviço
          const x = this.srv[ev][ek], p = x.pat; x.busy = false; x.pat = null;
          if (ev < 2) { p.st = 'fila'; p.stn = ev + 1; p.k = -1; p.qIn = this.t; this.q[ev + 1].push(p); this.tryStart(ev + 1); }
          else { p.st = 'saida'; p.k = -1; p.tOut = this.t; this.waits.push(p.wait); if (this.waits.length > 20) this.waits.shift(); this.done++; }
          this.tryStart(ev);
        }
      }
      this.t = to;
      this.pats = this.pats.filter(p => p.st !== 'saida' || p.keep);
    }
    stats() {
      const P = this.P, waiting = this.q[0].length + this.q[1].length + this.q[2].length;
      let mw;
      if (this.waits.length >= 3) mw = this.waits.reduce((a, b) => a + b, 0) / this.waits.length;
      else { const w = [].concat(...this.q).map(p => p.wait + this.t - p.qIn); mw = w.length ? w.reduce((a, b) => a + b, 0) / w.length : 0; }
      const cap = Math.min(...this.active.map((n, s) => n * 60 / this.svc[s]));
      const busy = this.srv[2].slice(0, this.active[2]).filter(x => x.busy).length;
      return { aguardando: waiting, esperaMedia: mw, capacidade: cap, chegadas: P.chegadas_h, ocupacao: busy / this.active[2], atendidos: this.done, desistencias: this.balk, relogio: this.t };
    }
  }

  g.PolisSim = { TrafficSim, ClinicSim, rng, gamma, flat };
})(typeof window !== 'undefined' ? window : globalThis);
