/* POLIS — maquete urbana de Santos (cenas 3a, 3b, 3c do Projeto 3). Ilustrativa, sem escala real.
   Mundo: x −7,5…7,5 (oeste→leste), z −5,5…8,5 (norte→sul, mar ao sul). Ladrilhos de 0,25.
   Avenida da orla em z 3,9–4,9; jardim 4,9–5,4; areia 5,4–6,4; mar a partir de 6,4.
   Canais em x −4,5, −1,5, 1,5, 4,5 (avenidas dos dois lados). Obra: faixa esquerda do sentido leste, x 2,4–3,6.
   A dinâmica vem de PolisSim (trânsito IDM/MOBIL e posto por eventos discretos). Este arquivo só desenha.
   O que fica fora da caixa de foco encolhe até sumir: o domo nunca corta a cena. */
(function (g) {
  'use strict';
  const PI = Math.PI;
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const CELL = .25, X0 = -7.5, X1 = 7.5, Z0 = -5.5, Z1 = 8.5;
  const CANALS = [-4.5, -1.5, 1.5, 4.5], SX = [-6, -3, 0, 3, 6], SZ = [-4, -2, 0, 2];
  const AV = { z0: 3.875, z1: 4.875 }, GARDEN = 5.375, SAND = 6.375;
  const M2X = m => m / 60 - 7.5;                              // 900 m de simulação → 15 unidades
  const LANE_E = [4.73, 4.51], LANE_W = [4.03, 4.24];        // faixa 0 = direita, 1 = esquerda
  const WORK = { x0: M2X(594), x1: M2X(666) };
  const CLINIC = { x0: 1.95, x1: 2.8, z0: .25, z1: 1.75, cx: 2.375, cz: 1, h: .3 };
  const HILL = { x: -4.25, z: -3.2, r: .9, h: .95 }, STAD = { x: 1.5, z: -3, w: 1.05, d: .62 };
  const TRAFFIC_X = 6, CLINIC_X = 3; // aceleração: s simulados por s real; min simulados por s real

  function terr(x, z) {
    if (z >= SAND) return 'water';
    if (z <= -4.6 && x > -2.5) return 'water';                 // estuário (porto)
    const canal = CANALS.some(c => Math.abs(x - c) < .13);
    if (z >= GARDEN) return canal ? 'water' : 'sand';
    if (z >= AV.z1) return canal ? 'water' : 'garden';
    if (z >= AV.z0) return 'road';
    if (z > -2.1) { if (canal) return 'water'; if (CANALS.some(c => Math.abs(Math.abs(x - c) - .25) < .13)) return 'road'; }
    if (SX.some(s => Math.abs(x - s) < .13) || SZ.some(s => Math.abs(z - s) < .13)) return 'road';
    if (Math.hypot(x - HILL.x, z - HILL.z) < HILL.r) return 'park';
    if (x > 5.2 && z < -3) return 'port';
    return 'block';
  }

  function build(T, P, opt) {
    opt = opt || {};
    const S = g.PolisSim, group = new T.Group();
    let seed = 41; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const col = c => new T.Color(c);
    const C = {
      road: col(P.mapRoad), block: col(P.mapBlock), park: col(P.mapPark), garden: col(P.mapPark), sand: col(P.mapSand), water: col(P.mapWater), port: col(P.mapPort),
      bld: col(P.mapBuilding), tower: col(P.mapTower), tree: col(P.mapTree), ink: col(P.ink), mass: col(P.mass), navy: col(P.navy), blue: col(P.blue), red: col(P.red), white: col('#ffffff'), gray: col(P.gray), line: col(P.line)
    };
    const H = { road: .02, block: .045, park: .045, garden: .05, sand: .03, water: .01, port: .04 };

    // ---------- itens estáticos: caixas instanciadas ----------
    const items = []; // {x,z,y,sx,sy,sz,rz,c,w,d}
    const add = (x, z, y, sx, sy, sz, c, rz) => items.push({ x, z, y, sx, sy, sz, c, rz: rz || 0 });
    const nx = Math.round((X1 - X0) / CELL), nz = Math.round((Z1 - Z0) / CELL), type = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      const x = X0 + i * CELL, z = Z0 + j * CELL, t = terr(x, z); type.push(t);
      add(x, z, t === 'water' ? -.012 : 0, CELL, H[t], CELL, C[t]);
    }
    const tAt = (i, j) => (i < 0 || j < 0 || i > nx || j > nz) ? 'x' : type[j * (nx + 1) + i];
    const reserved = (x, z) => (x > CLINIC.x0 - .1 && x < CLINIC.x1 + .1 && z > CLINIC.z0 - .1 && z < CLINIC.z1 + .1) ||
      (Math.abs(x - STAD.x) < STAD.w / 2 + .15 && Math.abs(z - STAD.z) < STAD.d / 2 + .15);
    // lotes: 2×2 ladrilhos quando possível
    const used = new Uint8Array((nx + 1) * (nz + 1)), towers = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
      if (used[j * (nx + 1) + i] || tAt(i, j) !== 'block') continue;
      const x = X0 + i * CELL, z = Z0 + j * CELL;
      const big = tAt(i + 1, j) === 'block' && tAt(i, j + 1) === 'block' && tAt(i + 1, j + 1) === 'block' && !used[j * (nx + 1) + i + 1] && !used[(j + 1) * (nx + 1) + i];
      if (big) { used[j * (nx + 1) + i] = used[j * (nx + 1) + i + 1] = used[(j + 1) * (nx + 1) + i] = used[(j + 1) * (nx + 1) + i + 1] = 1; }
      else used[j * (nx + 1) + i] = 1;
      const cx = big ? x + CELL / 2 : x, cz = big ? z + CELL / 2 : z;
      if (reserved(cx, cz)) continue;
      const front = cz > 2.13 && cz < AV.z0;
      if (!front && rnd() < .18) continue;
      let h, w, c = C.bld;
      if (front) { const row = (cz - 2.13) / (AV.z0 - 2.13); h = .55 + row * .9 + rnd() * .55; w = big ? .3 : .17; c = C.tower; towers.push(items.length); }
      else if (cz < -3 && cx > 2) { h = .08 + rnd() * .1; w = big ? .42 : .2; }
      else { h = .1 + rnd() * .32 + (Math.abs(cz - 1) < 1.2 ? .1 : 0); w = big ? (.3 + rnd() * .1) : .17; }
      add(cx, cz, H.block, w, h, w * (.85 + rnd() * .3), c);
    }
    // prédios inclinados da orla (marca reconhecível de Santos)
    for (let k = 0; k < towers.length; k += 9) items[towers[k]].rz = (k % 2 ? 1 : -1) * .05;
    // estádio
    add(STAD.x, STAD.z, H.block, STAD.w - .2, .015, STAD.d - .2, C.park);
    [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([a, b]) => add(STAD.x + a * (STAD.w / 2 - .05), STAD.z + b * (STAD.d / 2 - .05), H.block, a ? .1 : STAD.w, .09, b ? .1 : STAD.d, C.line));
    // porto: contêineres e guindastes
    const ccol = [C.navy, C.red, C.blue, C.gray];
    for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { const n = 1 + Math.floor(rnd() * 3); for (let k = 0; k < n; k++) add(5.55 + i * .22, -4.15 + j * .26, H.port + k * .08, .19, .075, .09, ccol[Math.floor(rnd() * 4)]); }
    for (const x of [5.8, 6.55, 7.25]) { add(x, -4.45, H.port, .06, 1.05, .06, C.navy); add(x, -4.75, H.port + 1.0, .05, .05, .9, C.navy); }
    // navio no estuário
    add(3.6, -5.2, -.01, 1.5, .12, .3, C.mass); add(4.05, -5.2, .11, .3, .14, .22, C.white);
    // posto de saúde: calçada destacada (o prédio é desenhado à parte)
    const nStatic = items.length;

    const box = new T.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
    const mat = new T.MeshLambertMaterial({ color: '#ffffff' });
    const boxes = new T.InstancedMesh(box, mat, nStatic); boxes.frustumCulled = false;
    items.forEach((it, i) => boxes.setColorAt(i, it.c)); group.add(boxes);

    // árvores do jardim da orla
    const trees = []; for (let x = -7.25; x <= 7.3; x += .42) if (!CANALS.some(c => Math.abs(x - c) < .2)) trees.push({ x, z: 5.12 + (rnd() - .5) * .12, s: .8 + rnd() * .4 });
    const treeM = new T.InstancedMesh(new T.SphereGeometry(.075, 10, 8), new T.MeshLambertMaterial({ color: P.mapTree }), trees.length); treeM.frustumCulled = false; group.add(treeM);

    // marcos: Monte Serrat, Aquário, Ilha Porchat
    const marks = [];
    const mk = (mesh, x, z) => { mesh.position.set(x, 0, z); mesh.userData.base = mesh.scale.clone(); marks.push(mesh); group.add(mesh); return mesh; };
    const hillG = new T.ConeGeometry(HILL.r, HILL.h, 28, 1); hillG.translate(0, HILL.h / 2 + H.park, 0);
    mk(new T.Mesh(hillG, new T.MeshLambertMaterial({ color: P.mapPark })), HILL.x, HILL.z);
    const chG = new T.BoxGeometry(.12, .08, .08); chG.translate(0, HILL.h + H.park - .02, 0);
    mk(new T.Mesh(chG, new T.MeshLambertMaterial({ color: '#ffffff' })), HILL.x, HILL.z);
    const aqG = new T.CylinderGeometry(.2, .2, .1, 28); aqG.translate(0, H.garden + .05, 0);
    mk(new T.Mesh(aqG, new T.MeshLambertMaterial({ color: P.blue })), -5.6, 5.13);
    const aqD = new T.SphereGeometry(.17, 20, 10, 0, PI * 2, 0, PI / 2); aqD.translate(0, H.garden + .1, 0);
    mk(new T.Mesh(aqD, new T.MeshLambertMaterial({ color: '#ffffff' })), -5.6, 5.13);
    const isG = new T.SphereGeometry(1, 24, 14); isG.scale(.62, .38, .46);
    mk(new T.Mesh(isG, new T.MeshLambertMaterial({ color: P.mapPark })), -6.85, 7.45);

    // ---------- posto de saúde (corte isométrico) ----------
    const clin = new T.Group(); clin.position.set(0, H.block, 0); group.add(clin);
    const shellM = new T.MeshLambertMaterial({ color: P.blue, transparent: true });
    const wall = (x0, x1, z0, z1) => { const m = new T.Mesh(box, shellM); m.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2); m.userData.w = [Math.max(.02, x1 - x0), Math.max(.02, z1 - z0)]; clin.add(m); return m; };
    const walls = [wall(CLINIC.x0, CLINIC.x1, CLINIC.z0, CLINIC.z0 + .02), wall(CLINIC.x0, CLINIC.x0 + .02, CLINIC.z0, CLINIC.z1), wall(CLINIC.x1 - .02, CLINIC.x1, CLINIC.z0, CLINIC.z1),
      wall(CLINIC.x0, 2.25, CLINIC.z1 - .02, CLINIC.z1), wall(2.45, CLINIC.x1, CLINIC.z1 - .02, CLINIC.z1)];
    const roofM = new T.MeshLambertMaterial({ color: P.blue, transparent: true });
    const roof = new T.Mesh(box, roofM); roof.position.set(CLINIC.cx, CLINIC.h, CLINIC.cz); roof.scale.set(CLINIC.x1 - CLINIC.x0, .02, CLINIC.z1 - CLINIC.z0); clin.add(roof);
    const crossM = new T.MeshBasicMaterial({ color: '#ffffff', transparent: true });
    const cr1 = new T.Mesh(box, crossM), cr2 = new T.Mesh(box, crossM); cr1.scale.set(.3, .012, .09); cr2.scale.set(.09, .012, .3);
    [cr1, cr2].forEach(m => { m.position.set(CLINIC.cx, CLINIC.h + .02, CLINIC.cz); clin.add(m); });
    const floorM = new T.MeshLambertMaterial({ color: P.mapClinic, transparent: true });
    const floor = new T.Mesh(box, floorM); floor.position.set(CLINIC.cx, 0, CLINIC.cz); floor.scale.set(CLINIC.x1 - CLINIC.x0, .006, CLINIC.z1 - CLINIC.z0); clin.add(floor);
    // móveis e divisórias (aparecem no corte)
    const furn = [];
    const fb = (x, z, w, h, d, c) => furn.push({ x, z, w, h, d, c });
    const REC = k => [2.08 + k * .19, 1.5], TRI = k => [2.7, .72 + k * .19], CON = k => [2.06 + k * .2, .33];
    for (let k = 0; k < 4; k++) {
      const [rx, rz] = REC(k); fb(rx, rz, .14, .05, .04, C.line);
      const [tx, tz] = TRI(k); fb(tx + .02, tz, .05, .05, .1, C.line); fb(2.69, tz - .095, .22, .1, .012, C.blue);
      const [cx, cz] = CON(k); fb(cx, cz - .02, .12, .05, .05, C.line); if (k) fb(cx - .1, .36, .012, .1, .22, C.blue);
    }
    fb(2.69, TRI(3)[1] + .095, .22, .1, .012, C.blue); fb(2.4, .47, .82, .1, .012, C.blue);
    const CH = []; for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) { CH.push([2.03 + c * .09, .6 + r * .1]); fb(2.03 + c * .09, .6 + r * .1 + .018, .05, .03, .03, C.line); }
    const furnM = new T.InstancedMesh(box, new T.MeshLambertMaterial({ color: '#ffffff' }), furn.length); furnM.frustumCulled = false;
    furn.forEach((f, i) => furnM.setColorAt(i, f.c)); clin.add(furnM);
    // contorno de acento ao redor do posto
    const padM = new T.MeshBasicMaterial({ color: P.blue, transparent: true });
    const pads = [[CLINIC.cx, CLINIC.z0 - .05, CLINIC.x1 - CLINIC.x0 + .14, .03], [CLINIC.cx, CLINIC.z1 + .05, CLINIC.x1 - CLINIC.x0 + .14, .03], [CLINIC.x0 - .05, CLINIC.cz, .03, CLINIC.z1 - CLINIC.z0 + .14], [CLINIC.x1 + .05, CLINIC.cz, .03, CLINIC.z1 - CLINIC.z0 + .14]]
      .map(([x, z, w, d]) => { const m = new T.Mesh(box, padM); m.position.set(x, 0, z); m.scale.set(w, .012, d); clin.add(m); return m; });

    // pessoas: corpo + cabeça (pacientes e equipe)
    const NP = 170;
    const bodyG = new T.CylinderGeometry(.018, .024, .065, 8); bodyG.translate(0, .0325, 0);
    const headG = new T.SphereGeometry(.019, 8, 6); headG.translate(0, .085, 0);
    const pBody = new T.InstancedMesh(bodyG, new T.MeshLambertMaterial({ color: '#ffffff' }), NP), pHead = new T.InstancedMesh(headG, new T.MeshLambertMaterial({ color: '#ffffff' }), NP);
    [pBody, pHead].forEach(m => { m.frustumCulled = false; for (let i = 0; i < NP; i++) m.setColorAt(i, C.gray); clin.add(m); });
    const NS = 12, sBody = new T.InstancedMesh(bodyG, new T.MeshLambertMaterial({ color: P.blue }), NS), sHead = new T.InstancedMesh(headG, new T.MeshLambertMaterial({ color: P.blue }), NS);
    [sBody, sHead].forEach(m => { m.frustumCulled = false; clin.add(m); });

    // ---------- trânsito ----------
    const NC = 720;
    const carM = new T.InstancedMesh(new T.BoxGeometry(.1, .055, .085).translate(0, .0275, 0), new T.MeshLambertMaterial({ color: '#ffffff' }), NC); carM.frustumCulled = false; group.add(carM);
    for (let i = 0; i < NC; i++) carM.setColorAt(i, C.mass);
    // obra: canteiro, barreiras, máquina, caminhão de manobra, pino de marcação e faixa da fila
    const patchM = new T.Mesh(box, new T.MeshLambertMaterial({ color: P.gray })); group.add(patchM);
    const NB = 26, barM = new T.InstancedMesh(box, new T.MeshLambertMaterial({ color: '#ffffff' }), NB); barM.frustumCulled = false; group.add(barM);
    for (let i = 0; i < NB; i++) barM.setColorAt(i, i % 2 ? C.white : C.red);
    const mach = new T.Mesh(box, new T.MeshLambertMaterial({ color: P.navy })); group.add(mach);
    const truck = new T.Mesh(box, new T.MeshLambertMaterial({ color: P.ink })); group.add(truck);
    const accM = new T.MeshBasicMaterial({ color: P.blue }), accL = new T.MeshLambertMaterial({ color: P.blue });
    const pinG = new T.CylinderGeometry(.012, .012, .55, 6); pinG.translate(0, .275, 0);
    const pin = new T.Mesh(pinG, accL), pinH = new T.Mesh(new T.SphereGeometry(.06, 14, 10), accL); group.add(pin, pinH);
    const strip = new T.Mesh(box, accM); group.add(strip);
    // comparação: fila da situação inicial, em cinza, ao lado da fila atual
    const ghost = new T.Mesh(box, new T.MeshBasicMaterial({ color: P.gray })); group.add(ghost);

    // ---------- simulações ----------
    const sim = {
      tr: new S.TrafficSim({ seed: 11 }), cl: new S.ClinicSim({ seed: 23 }), warmT: false, warmC: false, paused: false,
      // situação inicial: mesma semente, roda em paralelo (não é desenhada; só a fila cinza na comparação)
      trB: new S.TrafficSim({ seed: 11 }), clB: new S.ClinicSim({ seed: 23 }), cmp: { transito: false, posto: false },
      acc: { transito: col(P.blue), posto: col(P.blue) }, fila: 0, filaB: 0, closed: 0, vis: new Map(), zoomT: false, zoomC: true
    };

    // ---------- estado de foco e enquadramento ----------
    const bins = new Map(); let key = '', bbox = null;
    const focusF = (x, z, c) => { const dx = Math.max(c.fx0 - x, 0, x - c.fx1), dz = Math.max(c.fz0 - z, 0, z - c.fz1); return 1 - sstep(0, Math.max(.05, c.fm), Math.hypot(dx, dz)); };
    const reveal = (b, x, z) => { const e = clamp(b * 1.8 - Math.hypot(x, z - 1) / 11 * .8); return e * e * (3 - 2 * e); };
    const d = new T.Object3D();
    function binAdd(x0, x1, z0, z1, h) {
      const k = Math.floor((x0 + x1) / 2 / 1.5) + ',' + Math.floor((z0 + z1) / 2 / 1.5);
      let b = bins.get(k); if (!b) bins.set(k, b = [1e9, -1e9, 1e9, -1e9, 0]);
      b[0] = Math.min(b[0], x0); b[1] = Math.max(b[1], x1); b[2] = Math.min(b[2], z0); b[3] = Math.max(b[3], z1); b[4] = Math.max(b[4], h);
    }
    function statics(c) {
      const k = [c.build, c.fx0, c.fx1, c.fz0, c.fz1, c.fm].map(v => v.toFixed(4)).join();
      if (k === key) return; key = k; bins.clear();
      items.forEach((it, i) => {
        const s = focusF(it.x, it.z, c) * reveal(c.build, it.x, it.z);
        if (s < .01) { d.scale.setScalar(1e-4); d.position.set(0, -9, 0); }
        else {
          const sh = it.sy * (it.sy > .06 ? s : 1);
          d.position.set(it.x, it.y, it.z); d.rotation.set(0, 0, it.rz); d.scale.set(it.sx * s, sh, it.sz * s);
          const r = Math.max(it.sx, it.sz) / 2 * s; binAdd(it.x - r, it.x + r, it.z - r, it.z + r, it.y + sh + Math.abs(it.rz) * sh);
        }
        d.updateMatrix(); boxes.setMatrixAt(i, d.matrix);
      });
      boxes.instanceMatrix.needsUpdate = true;
      trees.forEach((t, i) => { const s = focusF(t.x, t.z, c) * reveal(c.build, t.x, t.z) * t.s; d.position.set(t.x, H.garden + .07 * s, t.z); d.rotation.set(0, 0, 0); d.scale.setScalar(Math.max(s, 1e-4)); d.updateMatrix(); treeM.setMatrixAt(i, d.matrix); });
      treeM.instanceMatrix.needsUpdate = true;
      marks.forEach(m => { const s = focusF(m.position.x, m.position.z, c) * reveal(c.build, m.position.x, m.position.z); m.visible = s > .01; m.scale.copy(m.userData.base).multiplyScalar(Math.max(s, 1e-4)); if (m.visible) { const r = (m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere)).radius * s; binAdd(m.position.x - r, m.position.x + r, m.position.z - r, m.position.z + r, 1.05 * s); } });
      bbox = null; for (const b of bins.values()) { if (!bbox) bbox = b.slice(); else { bbox[0] = Math.min(bbox[0], b[0]); bbox[1] = Math.max(bbox[1], b[1]); bbox[2] = Math.min(bbox[2], b[2]); bbox[3] = Math.max(bbox[3], b[3]); } }
    }

    // posições do posto
    const ENTRY = [1.82, 1.84], DOOR = [2.35, 1.76], EXIT = [2.95, 1.84];
    const Q0 = []; for (let i = 0; i < 8; i++) Q0.push([2.74 - i * .085, 1.66]); for (let r = 0; r < 2; r++) for (let i = 0; i < 11; i++) Q0.push([2.72 - i * .075, 1.8 + r * .055]);
    for (let i = 0; i < 18; i++) Q0.push([2.86, 1.7 - i * .075]);
    const WAIT = CH.concat(Array.from({ length: 10 }, (_, i) => [2.5, .62 + i * .075]));
    function staffPos(s, k) { if (s === 0) { const p = REC(k); return [p[0], p[1] - .07]; } if (s === 1) { const p = TRI(k); return [p[0] + .07, p[1]]; } const p = CON(k); return [p[0], p[1] - .06]; }
    function servPos(s, k) { if (s === 0) { const p = REC(k); return [p[0], p[1] + .07]; } if (s === 1) { const p = TRI(k); return [p[0] - .07, p[1]]; } const p = CON(k); return [p[0], p[1] + .08]; }

    function drawClinic(dt, c, red) {
      const k = c.clinic, on = k > .02;
      // casca: paredes baixam no corte, telhado some
      const wh = CLINIC.h * (1 - .72 * k);
      walls.forEach(m => { m.scale.set(m.userData.w[0], wh, m.userData.w[1]); });
      shellM.opacity = .55 + .45 * (1 - k); shellM.depthWrite = k < .5;
      roofM.opacity = 1 - k; roof.visible = roofM.opacity > .02; crossM.opacity = 1 - k; cr1.visible = cr2.visible = roof.visible;
      floorM.opacity = k; floor.visible = on;
      const sB = focusF(CLINIC.cx, CLINIC.cz, c) * reveal(c.build, CLINIC.cx, CLINIC.cz);
      clin.visible = sB > .02; clin.scale.set(1, Math.max(sB, 1e-3), 1);
      padM.color.copy(sim.acc.posto); pads.forEach(m => m.visible = on); pads.forEach(m => m.scale.y = .012 * Math.max(k, .01));
      furnM.visible = on;
      if (on) { furn.forEach((f, i) => { d.position.set(f.x, 0, f.z); d.rotation.set(0, 0, 0); d.scale.set(f.w, f.h * k, f.d); d.updateMatrix(); furnM.setMatrixAt(i, d.matrix); }); furnM.instanceMatrix.needsUpdate = true; }
      // equipe
      let n = 0;
      for (let s = 0; s < 3; s++) for (let j = 0; j < sim.cl.active[s] && n < NS; j++) { const p = staffPos(s, j); d.position.set(p[0], 0, p[1]); d.rotation.set(0, 0, 0); d.scale.setScalar(on ? k : 1e-4); d.updateMatrix(); sBody.setMatrixAt(n, d.matrix); sHead.setMatrixAt(n, d.matrix); n++; }
      for (; n < NS; n++) { d.scale.setScalar(1e-4); d.position.set(0, -9, 0); d.updateMatrix(); sBody.setMatrixAt(n, d.matrix); sHead.setMatrixAt(n, d.matrix); }
      sBody.instanceMatrix.needsUpdate = sHead.instanceMatrix.needsUpdate = true;
      // pacientes: alvo calculado pelo estado da simulação
      const V = sim.vis, seen = new Set(), CL = sim.cl;
      CL.q[0].forEach((p, i) => { seen.add(p.id); setT(p.id, Q0[i] || null, 0); });
      const wq = CL.q[2].concat(CL.q[1]); wq.forEach((p, i) => { seen.add(p.id); setT(p.id, WAIT[i] || null, 0); });
      for (let s = 0; s < 3; s++) CL.srv[s].forEach((x, j) => { if (x.busy && x.pat) { seen.add(x.pat.id); setT(x.pat.id, servPos(s, j), 1); } });
      for (const [id, v] of V) if (!seen.has(id) && !v.leave) { v.leave = 1; v.t = DOOR; v.st = 2; }
      n = 0; const spd = red ? 99 : .55 * dt;
      for (const [id, v] of V) {
        if (v.leave === 1 && Math.hypot(v.x - DOOR[0], v.z - DOOR[1]) < .02) { v.leave = 2; v.t = EXIT; }
        if (v.leave === 2 && Math.hypot(v.x - EXIT[0], v.z - EXIT[1]) < .02) { V.delete(id); continue; }
        if (!v.t) { v.hide = true; continue; } v.hide = false;
        const dx = v.t[0] - v.x, dz = v.t[1] - v.z, L = Math.hypot(dx, dz); if (L > 1e-4) { const m = Math.min(1, spd / L); v.x += dx * m; v.z += dz * m; }
        if (n >= NP) continue;
        d.position.set(v.x, 0, v.z); d.rotation.set(0, 0, 0); d.scale.setScalar(on ? k : 1e-4); d.updateMatrix(); pBody.setMatrixAt(n, d.matrix); pHead.setMatrixAt(n, d.matrix);
        const cc = v.st === 0 ? sim.acc.posto : v.st === 1 ? C.navy : C.gray; pBody.setColorAt(n, cc); pHead.setColorAt(n, cc); n++;
      }
      for (let i = n; i < NP; i++) { d.scale.setScalar(1e-4); d.position.set(0, -9, 0); d.updateMatrix(); pBody.setMatrixAt(i, d.matrix); pHead.setMatrixAt(i, d.matrix); }
      [pBody, pHead].forEach(m => { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; });
      function setT(id, t, st) { let v = V.get(id); if (!v) { v = { x: ENTRY[0], z: ENTRY[1] }; V.set(id, v); } v.t = t; v.st = st; }
    }

    const tmpC = new T.Color();
    function drawTraffic(dt, c, red) {
      const tr = sim.tr, on = c.cars > .02, v0 = tr.P.velocidade_desejada / 3.6; let n = 0;
      const put = (x, z, ry, s, colr) => { if (n >= NC) return; d.position.set(x, H.road, z); d.rotation.set(0, ry, 0); d.scale.setScalar(Math.max(s, 1e-4)); d.updateMatrix(); carM.setMatrixAt(n, d.matrix); carM.setColorAt(n, colr); n++; };
      if (on) {
        for (const road of [tr.east, tr.west]) for (const lane of road.lanes) for (const v of lane) {
          const x = road.dir > 0 ? M2X(v.x) - .04 : -M2X(v.x) + .04, z = road.dir > 0 ? LANE_E[0] + (LANE_E[1] - LANE_E[0]) * v.lat : LANE_W[0] + (LANE_W[1] - LANE_W[0]) * v.lat;
          if (x < X0 - .1 || x > X1 + .1) continue;
          tmpC.copy(sim.acc.transito).lerp(C.mass, sstep(.25, .6, v.v / v0)); // < 40 % de v0 = fila (mesma regra do indicador)
          put(x, z, 0, focusF(x, z, c) * c.cars, tmpC);
        }
        tr.cross.forEach((q, i) => { const x = M2X(tr.crossX[i]) - .25; for (let j = 0; j < Math.min(q.q, 14); j++) { const z = AV.z0 - .07 - j * .105; put(x, z, PI / 2, focusF(x, z, c) * c.cars, q.blocked ? sim.acc.transito : C.mass); } });
      }
      for (let i = n; i < NC; i++) { d.scale.setScalar(1e-4); d.position.set(0, -9, 0); d.updateMatrix(); carM.setMatrixAt(i, d.matrix); }
      carM.instanceMatrix.needsUpdate = true; if (carM.instanceColor) carM.instanceColor.needsUpdate = true;
      // obra
      const kw = red ? 1 : 1 - Math.exp(-dt * 2.5);
      sim.closed += ((tr.P.faixas_bloqueadas > 0 ? 1 : 0) - sim.closed) * kw;
      const w = c.works * focusF((WORK.x0 + WORK.x1) / 2, 4.5, c), zc = 4.375 + sim.closed * .135, wd = .05 + sim.closed * .17;
      patchM.visible = w > .02; patchM.position.set((WORK.x0 + WORK.x1) / 2, H.road, zc); patchM.scale.set((WORK.x1 - WORK.x0) * w, .012, wd);
      for (let i = 0; i < NB; i++) {
        const side = i < NB - 2, x = side ? WORK.x0 + (i + .5) * (WORK.x1 - WORK.x0) / (NB - 2) : (i === NB - 2 ? WORK.x0 - .03 : WORK.x1 + .03);
        d.position.set(x, H.road, side ? zc + wd / 2 + .012 : zc); d.rotation.set(0, side ? 0 : PI / 2, 0); d.scale.set(side ? .04 : wd, .04 * w, .018); if (w < .02) d.scale.setScalar(1e-4); d.updateMatrix(); barM.setMatrixAt(i, d.matrix);
      }
      barM.instanceMatrix.needsUpdate = true;
      mach.visible = w > .02; mach.position.set(3.05, H.road, zc); mach.scale.set(.13 * w, (.05 + .04 * sim.closed) * w, Math.min(.1, wd * .8) * w);
      const blk = tr.east.block > tr.t ? 1 : 0; truck.userData.k = (truck.userData.k || 0) + (blk - (truck.userData.k || 0)) * kw;
      const tk = truck.userData.k * w; truck.visible = tk > .02; truck.position.set(M2X(604), H.road, LANE_E[0]); truck.scale.set(.17 * tk, .07 * tk, .08 * tk);
      pin.visible = pinH.visible = w > .02; pin.position.set((WORK.x0 + WORK.x1) / 2, H.road, 4.375); pin.scale.set(1, w, 1); pinH.position.set(pin.position.x, H.road + .55 * w, 4.375); pinH.scale.setScalar(Math.max(w, 1e-3));
      // faixa da fila (comprimento calculado)
      const st = tr.stats(); sim.fila += (st.fila - sim.fila) * (red ? 1 : 1 - Math.exp(-dt * 3));
      const xq0 = Math.max(X0, WORK.x0 - sim.fila / 60), L = WORK.x0 - xq0, sv = c.cars * c.works;
      // só o trecho dentro da caixa de foco (fora dela nada aparece)
      const fa = Math.max(xq0, c.fx0 - c.fm), fbx = Math.min(WORK.x0, c.fx1 + c.fm), Lv = fbx - fa, fz = focusF(clamp((fa + fbx) / 2, c.fx0, c.fx1), AV.z1, c);
      strip.visible = L > .02 && Lv > .02 && sv * fz > .02; strip.position.set((fa + fbx) / 2, H.road, AV.z1 - .02); strip.scale.set(Math.max(Lv, .001), .014, .03 * sv * fz);
      accM.color.copy(sim.acc.transito); accL.color.copy(sim.acc.transito);
      // fila da situação inicial (só no modo comparar)
      const sb = tr === sim.tr ? sim.trB.stats() : null; if (sb) sim.filaB += (sb.fila - sim.filaB) * (red ? 1 : 1 - Math.exp(-dt * 3));
      const gx0 = Math.max(X0, WORK.x0 - sim.filaB / 60), ga = Math.max(gx0, c.fx0 - c.fm), gL = fbx - ga, gk = sim.cmp.transito ? sv * fz : 0;
      ghost.visible = gk > .02 && WORK.x0 - gx0 > .02 && gL > .02; ghost.position.set((ga + fbx) / 2, H.road, AV.z1 - .065); ghost.scale.set(Math.max(gL, .001), .014, .03 * gk);
    }

    return {
      group,
      update(dt, c, red) {
        statics(c);
        group.visible = c.build > .003;
        if (!group.visible) return;
        if (!sim.paused) {
          if (c.cars > .02) { if (!sim.warmT) { sim.tr.advance(150); sim.trB.advance(150); sim.warmT = true; } const h = Math.min(.35, dt * TRAFFIC_X); sim.tr.advance(h); sim.trB.advance(h); }
          if (c.clinic > .02) { if (!sim.warmC) { sim.cl.advance(40); sim.clB.advance(40); sim.warmC = true; } const h = Math.min(.2, dt * CLINIC_X); sim.cl.advance(h); sim.clB.advance(h); }
        }
        drawTraffic(dt, c, red); drawClinic(dt, c, red);
      },
      points(push) {
        if (!bbox) return;
        for (const b of bins.values()) for (const x of [b[0], b[1]]) for (const z of [b[2], b[3]]) { push(x, 0, z); push(x, b[4], z); }
      },
      setPreset(kind, params) { if (kind === 'transito') sim.tr.setPreset(params); else if (kind === 'posto') sim.cl.setPreset(params); },
      setBaseline(kind, params) { if (kind === 'transito') sim.trB.setPreset(params); else if (kind === 'posto') sim.clB.setPreset(params); },
      setCompare(kind, v) { sim.cmp[kind] = !!v; },
      // Aproximação de câmera para destaque: muda a caixa de foco do alvo; a câmera acompanha suavemente
      autoFocus(id, t) {
        if (id === '3b') { // fila formada → aproxima da obra e acompanha a fila até onde ela chega
          const f = sim.fila; if (!sim.zoomT && f > 60) sim.zoomT = true; else if (sim.zoomT && f < 20) sim.zoomT = false;
          if (!sim.zoomT) return Object.assign(t, VIEW['3b']);
          const x1 = Math.min(5.6, WORK.x1 + 1.6), x0 = Math.max(-6.6, Math.min(x1 - 5, WORK.x0 - f / 60 - 1.2));
          Object.assign(t, { fx0: x0, fx1: x1, fz0: 3.0, fz1: 5.4, fm: .35 });
        } else if (id === '3c') { // fila curta → interior de perto; fila na calçada → abre para mostrar a rua
          const q0 = sim.cl.q[0].length, w = q0 + sim.cl.q[1].length + sim.cl.q[2].length;
          if (sim.zoomC && (q0 > 8 || w > 34)) sim.zoomC = false; else if (!sim.zoomC && q0 < 5 && w < 26) sim.zoomC = true;
          Object.assign(t, sim.zoomC ? { fx0: 1.85, fx1: 2.9, fz0: .2, fz1: 1.85, fm: .22 } : VIEW['3c']);
        }
      },
      setAccent(kind, hex) { if (sim.acc[kind]) sim.acc[kind].set(hex); },
      setPaused(v) { sim.paused = !!v; },
      get paused() { return sim.paused; },
      stats(kind, base) { return kind === 'posto' ? (base ? sim.clB : sim.cl).stats() : (base ? sim.trB : sim.tr).stats(); },
      sims: sim
    };
  }

  // estado da maquete para cada cena (caixa de foco fx/fz, margem fm)
  const VIEW = {
    none: { build: 0, cars: 0, clinic: 0, works: 0, fx0: -7.5, fx1: 7.5, fz0: -5.5, fz1: 8.5, fm: .3 },
    '3a': { build: 1, cars: 1, clinic: 0, works: 1, fx0: -7.5, fx1: 7.5, fz0: -5.5, fz1: 8.5, fm: .3 },
    '3b': { build: 1, cars: 1, clinic: 0, works: 1, fx0: -6.6, fx1: 5.6, fz0: 2.5, fz1: 5.5, fm: .4 },
    '3c': { build: 1, cars: 1, clinic: 1, works: 1, fx0: 1.3, fx1: 3.4, fz0: -.1, fz1: 2.0, fm: .3 }
  };
  const CAM = { '3a': [4, 9, 14, 0, 0, 1.5], '3b': [3.4, 4.3, 12.4, .2, 0, 4.3], '3c': [4.6, 5.4, 7, 2.35, 0, 1] };
  g.PolisSantos = { build, VIEW, CAM, terr, WORK, CLINIC };
})(typeof window !== 'undefined' ? window : globalThis);
