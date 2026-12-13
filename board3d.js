/* Corrida Mágiluca — tabuleiro, atletas e dados em 3D (Three.js global) */
(function () {
  'use strict';
  const T = window.THREE;
  const CORES = ['#ff6b4a', '#2ec4b6', '#ffd23f', '#9b8cff', '#7bd389', '#ff8fc7', '#5ab0ff', '#f4f1e8'];
  const S = 2.0; // distância entre casas
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tween(ms, fn) {
    if (reduced) ms = Math.min(ms, 60);
    return new Promise(res => {
      const t0 = performance.now();
      const step = now => { const k = Math.min(1, (now - t0) / ms); fn(k); if (k < 1) requestAnimationFrame(step); else res(); };
      requestAnimationFrame(step);
    });
  }

  function texNumero(txt, bg, fg) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = bg; g.fillRect(0, 0, 128, 128);
    g.fillStyle = fg; g.font = 'bold 34px Nunito, sans-serif'; g.textBaseline = 'top';
    g.fillText(txt, 10, 8);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function texRotulo(txt, bg) {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    g.fillStyle = bg; g.beginPath(); g.arc(64, 64, 60, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2b1236'; g.font = 'bold 58px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(txt, 64, 68);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }
  function texXadrez() {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d');
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = (x + y) % 2 ? '#2b1236' : '#fff3dc'; g.fillRect(x * 16, y * 16, 16, 16); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }

  function estrelaShape(r1, r2) {
    const s = new T.Shape();
    for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y); }
    return s;
  }
  function setaShape() {
    const s = new T.Shape();
    s.moveTo(-0.5, -0.15); s.lineTo(0.1, -0.15); s.lineTo(0.1, -0.35); s.lineTo(0.55, 0); s.lineTo(0.1, 0.35); s.lineTo(0.1, 0.15); s.lineTo(-0.5, 0.15); s.closePath();
    return s;
  }

  // ---------- criaturas ----------
  function criatura(a, cor) {
    const i = a.i, h = (i * 47 + 10) % 360;
    const g = new T.Group();
    const corpo = new T.Group(); g.add(corpo);
    const big = a.id === 'hipopotamo';
    const pele = new T.MeshStandardMaterial({ color: big ? new T.Color('#9c8fb8') : new T.Color(`hsl(${h}, 72%, 60%)`), roughness: .55 });
    const escuro = new T.MeshStandardMaterial({ color: big ? new T.Color('#6e6388') : new T.Color(`hsl(${h}, 60%, 36%)`), roughness: .6 });
    const branco = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .3 });
    const preto = new T.MeshStandardMaterial({ color: '#2b1236', roughness: .3 });
    const ouro = new T.MeshStandardMaterial({ color: '#ffd23f', roughness: .35, metalness: .3 });
    const creme = new T.MeshStandardMaterial({ color: '#fff3dc', roughness: .5 });

    const base = new T.Mesh(new T.CylinderGeometry(.42, .46, .07, 28), new T.MeshStandardMaterial({ color: cor, roughness: .4 }));
    base.position.y = .035; base.receiveShadow = true; g.add(base);

    const sh = big ? 2 : i % 4;
    let top = .9;
    const esf = new T.SphereGeometry(.38, 28, 20);
    const b = new T.Mesh(esf, pele); b.castShadow = true; corpo.add(b);
    if (sh === 0) { b.position.y = .45; top = .83; }
    if (sh === 1) { b.scale.set(.82, 1.25, .82); b.position.y = .55; top = 1.02; }
    if (sh === 2) { b.scale.set(1.22, .85, 1.0); b.position.y = .4; top = .72; }
    if (sh === 3) { b.position.y = .42; const c = new T.Mesh(new T.ConeGeometry(.3, .45, 24), pele); c.position.y = .82; c.castShadow = true; corpo.add(c); top = 1.05; }
    // barriga
    const barriga = new T.Mesh(new T.SphereGeometry(.24, 20, 14), escuro); barriga.scale.set(1, 1, .5); barriga.position.set(0, b.position.y - .1, .28 * (sh === 2 ? 1.05 : 1)); corpo.add(barriga);
    // olhos
    const ey = b.position.y + (sh === 1 ? .18 : .1), ez = sh === 2 ? .33 : .31;
    [-1, 1].forEach(sx => {
      const o = new T.Mesh(new T.SphereGeometry(.1, 16, 12), branco); o.position.set(sx * .14, ey, ez); corpo.add(o);
      const p = new T.Mesh(new T.SphereGeometry(.05, 12, 10), preto); p.position.set(sx * .14 + (i % 3 - 1) * .015, ey - .01, ez + .07); corpo.add(p);
    });
    // pés
    [-1, 1].forEach(sx => { const f = new T.Mesh(new T.SphereGeometry(.11, 12, 10), escuro); f.scale.set(1, .55, 1.3); f.position.set(sx * .18, .1, .1); corpo.add(f); });
    // acessório
    const ac = big ? 1 : (i >> 2) % 5;
    if (ac === 1) [-1, 1].forEach(sx => { const e = new T.Mesh(new T.ConeGeometry(.09, .22, 12), escuro); e.position.set(sx * .2, top - .02, 0); e.rotation.z = -sx * .35; corpo.add(e); });
    if (ac === 2) { const h1 = new T.Mesh(new T.CylinderGeometry(.015, .015, .28, 8), escuro); h1.position.y = top + .1; corpo.add(h1); const bo = new T.Mesh(new T.SphereGeometry(.06, 12, 10), ouro); bo.position.y = top + .26; corpo.add(bo); }
    if (ac === 3) { const cr = new T.Mesh(new T.CylinderGeometry(.16, .16, .1, 20, 1, true), ouro); cr.position.y = top + .02; corpo.add(cr); for (let k = 0; k < 5; k++) { const p = new T.Mesh(new T.ConeGeometry(.04, .1, 8), ouro); const a2 = k / 5 * Math.PI * 2; p.position.set(Math.cos(a2) * .16, top + .11, Math.sin(a2) * .16); corpo.add(p); } }
    if (ac === 4) [-1, 1].forEach(sx => { const e = new T.Mesh(new T.ConeGeometry(.05, .26, 10), creme); e.position.set(sx * .17, top, .02); e.rotation.z = -sx * .7; corpo.add(e); });
    if (big) { g.scale.setScalar(1.45); }
    g.userData = { corpo, base, seed: i * 1.7, big };
    return g;
  }

  function criar(container, CM) {
    let renderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: false }); } catch (e) { return null; }
    if (!renderer.getContext()) return null;
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.outputColorSpace = T.SRGBColorSpace;
    container.appendChild(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'pan-y';

    const scene = new T.Scene();
    scene.background = new T.Color('#2b1236');
    scene.fog = new T.Fog('#2b1236', 30, 70);
    const cam = new T.PerspectiveCamera(38, 1, .1, 200);
    scene.add(new T.HemisphereLight('#ffe9c9', '#3a1a48', 1.1));
    const sol = new T.DirectionalLight('#fff1d6', 1.6);
    sol.position.set(-8, 16, 10); sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024);
    Object.assign(sol.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 60 });
    scene.add(sol);

    // ilha
    const ilha = new T.Mesh(new T.CylinderGeometry(19, 16, 1.2, 48), new T.MeshStandardMaterial({ color: '#4a2259', roughness: .9 }));
    ilha.position.y = -.65; ilha.receiveShadow = true; scene.add(ilha);
    // decoração: cogumelos e lanternas
    const deco = new T.Group(); scene.add(deco);
    for (let k = 0; k < 22; k++) {
      const a = k / 22 * Math.PI * 2 + (k % 3) * .2, r = 14.5 + (k % 4) * .7;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (k % 2) {
        const p = new T.Mesh(new T.CylinderGeometry(.12, .16, .6, 10), new T.MeshStandardMaterial({ color: '#fff3dc' })); p.position.set(x, .3, z); p.castShadow = true;
        const c = new T.Mesh(new T.SphereGeometry(.45, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: k % 4 === 1 ? '#ff6b4a' : '#2ec4b6' })); c.position.set(x, .55, z); c.castShadow = true;
        deco.add(p, c);
      } else {
        const p = new T.Mesh(new T.CylinderGeometry(.05, .05, 1.6, 8), new T.MeshStandardMaterial({ color: '#2b1236' })); p.position.set(x, .8, z);
        const l = new T.Mesh(new T.SphereGeometry(.22, 14, 10), new T.MeshStandardMaterial({ color: '#ffd23f', emissive: '#ffb400', emissiveIntensity: .9 })); l.position.set(x, 1.7, z);
        deco.add(p, l);
      }
    }

    const tab = new T.Group(); scene.add(tab);
    const pistas = new T.Group(); scene.add(pistas);
    let cols = 8, trilha = 'calma', racers = [], meta = [];
    const vis = []; // {pos, fallen, done, busy, slot}
    let yaw = 0, pitch = 0.95, alvoYaw = 0;

    function tilePos(p) {
      const R = Math.ceil((CM.FIN + 1) / cols);
      const row = Math.floor(p / cols), c0 = p % cols, col = row % 2 ? cols - 1 - c0 : c0;
      return new T.Vector3((col - (cols - 1) / 2) * S, 0, (row - (R - 1) / 2) * S * 1.12);
    }

    function montarTabuleiro() {
      tab.clear();
      const R = Math.ceil((CM.FIN + 1) / cols);
      const geo = new T.BoxGeometry(S * .9, .34, S * .9);
      for (let p = 0; p <= CM.FIN; p++) {
        const v = tilePos(p);
        let bg = trilha === 'doida' ? '#ffd9c7' : '#fdf0d5', fg = '#2b1236', txt = String(p), topTex;
        if (p === 0) { bg = '#2ec4b6'; txt = 'Início'; }
        if (p === CM.FIN) topTex = texXadrez(); else topTex = texNumero(txt, bg, fg);
        const lado = new T.MeshStandardMaterial({ color: p === 0 ? '#1c8f85' : p === CM.FIN ? '#2b1236' : trilha === 'doida' ? '#e9a88f' : '#d9c09a', roughness: .8 });
        const topo = new T.MeshStandardMaterial({ map: topTex, roughness: .7 });
        const m = new T.Mesh(geo, [lado, lado, topo, lado, lado, lado]);
        m.position.set(v.x, -.17, v.z); m.receiveShadow = true; tab.add(m);
        // conector até a próxima casa
        if (p < CM.FIN) {
          const w = tilePos(p + 1), mid = v.clone().add(w).multiplyScalar(.5);
          const len = v.distanceTo(w) - S * .9;
          if (len > .01) { const ponte = new T.Mesh(new T.BoxGeometry(.5, .2, .5), new T.MeshStandardMaterial({ color: '#7a4a8a' })); ponte.position.set(mid.x, -.2, mid.z); ponte.scale[Math.abs(v.x - w.x) > .1 ? 'x' : 'z'] = (len + .1) / .5; tab.add(ponte); }
        }
        const esp = (CM.ESPECIAIS[trilha] || {})[p];
        if (esp) {
          if (esp.k === 'estrela') { const st = new T.Mesh(new T.ExtrudeGeometry(estrelaShape(.42, .18), { depth: .1, bevelEnabled: false }), new T.MeshStandardMaterial({ color: '#ffb400', emissive: '#a86a00', emissiveIntensity: .4, metalness: .3, roughness: .35 })); st.position.set(v.x + .5, .55, v.z - .5); st.scale.setScalar(.7); st.castShadow = true; st.userData.gira = true; tab.add(st); }
          if (esp.k === 'pedra') { const pd = new T.Mesh(new T.DodecahedronGeometry(.3, 0), new T.MeshStandardMaterial({ color: '#8a7f8f', roughness: 1, flatShading: true })); pd.position.set(v.x + .5, .2, v.z - .5); pd.scale.set(1.2, .8, 1); pd.castShadow = true; tab.add(pd); }
          if (esp.k === 'lama') { const lm = new T.Mesh(new T.CylinderGeometry(.62, .66, .05, 24), new T.MeshStandardMaterial({ color: '#7a5230', roughness: .25, metalness: .1 })); lm.scale.z = .75; lm.position.set(v.x, .03, v.z + .15); tab.add(lm); [[.25, .1], [-.2, .3]].forEach(([dx, dz]) => { const bo = new T.Mesh(new T.SphereGeometry(.08, 10, 8), new T.MeshStandardMaterial({ color: '#a9784a', roughness: .3 })); bo.position.set(v.x + dx, .06, v.z + .15 + dz); tab.add(bo); }); }
          if (esp.k === 'portal' || esp.k === 'saida') {
            const cor = esp.k === 'portal' ? '#9b8cff' : '#c9c0ff';
            const anel = new T.Mesh(new T.TorusGeometry(.5, .08, 12, 32), new T.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: .5 }));
            anel.position.set(v.x, .62, v.z - .55); tab.add(anel);
            if (esp.k === 'portal') { const disco = new T.Mesh(new T.CircleGeometry(.44, 32), new T.MeshBasicMaterial({ color: '#2b1236', side: T.DoubleSide })); disco.position.copy(anel.position); disco.userData.pulsa = true; tab.add(disco); const lbl = new T.Mesh(new T.PlaneGeometry(.55, .55), new T.MeshBasicMaterial({ map: texRotulo('?', '#9b8cff'), transparent: true })); lbl.rotation.x = -Math.PI / 2; lbl.position.set(v.x + .55, .02, v.z + .5); tab.add(lbl); }
            anel.userData.gira2 = true;
          }
          if (esp.k === 'bau') {
            const madeira = new T.MeshStandardMaterial({ color: '#b5651d', roughness: .7 });
            const cx = new T.Mesh(new T.BoxGeometry(.6, .32, .42), madeira); cx.position.set(v.x + .45, .16, v.z - .45); cx.castShadow = true; tab.add(cx);
            const tampa = new T.Mesh(new T.CylinderGeometry(.21, .21, .6, 16, 1, false, 0, Math.PI), new T.MeshStandardMaterial({ color: '#d98a3a', roughness: .6 })); tampa.rotation.z = Math.PI / 2; tampa.rotation.y = Math.PI / 2; tampa.position.set(v.x + .45, .32, v.z - .45); tampa.rotation.set(0, 0, Math.PI / 2); tampa.castShadow = true; tab.add(tampa);
            const tr = new T.Mesh(new T.BoxGeometry(.1, .14, .05), new T.MeshStandardMaterial({ color: '#ffd23f', metalness: .4 })); tr.position.set(v.x + .45, .3, v.z - .23); tab.add(tr);
          }
          if (esp.k === 'seta') {
            const alvo = tilePos(Math.max(0, Math.min(CM.FIN, p + Math.sign(esp.n))));
            const ar = new T.Mesh(new T.ExtrudeGeometry(setaShape(), { depth: .08, bevelEnabled: false }), new T.MeshStandardMaterial({ color: esp.n > 0 ? '#2ec4b6' : '#ff6b4a', roughness: .5 }));
            ar.rotation.x = -Math.PI / 2; ar.rotation.z = Math.atan2(-(alvo.z - v.z), alvo.x - v.x);
            ar.position.set(v.x, .02, v.z + .55); ar.scale.setScalar(.8); tab.add(ar);
            const lbl = new T.Mesh(new T.PlaneGeometry(.55, .55), new T.MeshBasicMaterial({ map: texRotulo((esp.n > 0 ? '+' : '') + esp.n, esp.n > 0 ? '#2ec4b6' : '#ff6b4a'), transparent: true }));
            lbl.rotation.x = -Math.PI / 2; lbl.position.set(v.x + .55, .02, v.z - .5); tab.add(lbl);
          }
        }
      }
      // bandeiras na chegada
      const f = tilePos(CM.FIN);
      [-1, 1].forEach(sx => {
        const mastro = new T.Mesh(new T.CylinderGeometry(.04, .04, 1.6, 8), new T.MeshStandardMaterial({ color: '#fff3dc' })); mastro.position.set(f.x + sx * .8, .8, f.z - .8); tab.add(mastro);
        const band = new T.Mesh(new T.PlaneGeometry(.6, .4), new T.MeshStandardMaterial({ map: texXadrez(), side: T.DoubleSide })); band.position.set(f.x + sx * .8 + .3, 1.4, f.z - .8); tab.add(band);
      });
      enquadrar();
    }

    function enquadrar() {
      const w = container.clientWidth || 600, h = container.clientHeight || 400;
      renderer.setSize(w, h, false); renderer.domElement.style.width = w + 'px'; renderer.domElement.style.height = h + 'px';
      cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    function posCam() {
      const R = Math.ceil((CM.FIN + 1) / cols);
      const W = cols * S + 1.5, D = R * S * 1.12 + 1.5;
      const vfov = cam.fov * Math.PI / 180, hfov = 2 * Math.atan(Math.tan(vfov / 2) * cam.aspect);
      pitch = cols < 8 ? 1.12 : .95;
      const dist = Math.max((D * (cols < 8 ? 1.12 : .95)) / (2 * Math.tan(vfov / 2)), (W) / (2 * Math.tan(hfov / 2))) + 1.5;
      cam.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
      cam.lookAt(0, 0, .3);
    }

    function layoutFor() { const w = container.clientWidth || 600, h = container.clientHeight || 400; return w / h < .95 ? 5 : 8; }

    function slots() {
      const by = {};
      vis.forEach((v, i) => { if (!v.busy) (by[v.pos] = by[v.pos] || []).push(i); });
      const out = {};
      Object.entries(by).forEach(([p, arr]) => {
        const n = arr.length;
        arr.forEach((i, k) => {
          if (n === 1) { out[i] = [0, 0]; return; }
          const c = Math.ceil(Math.sqrt(n)), rr = Math.ceil(n / c);
          const x = (k % c - (c - 1) / 2) * (S * .8 / c), z = (Math.floor(k / c) - (rr - 1) / 2) * (S * .8 / Math.max(rr, 2));
          out[i] = [x, z];
        });
      });
      return out;
    }
    function alvo(i, sl) { const v = tilePos(vis[i].pos); const o = sl[i] || [0, 0]; return new T.Vector3(v.x + o[0], 0, v.z + o[1]); }

    function montarAtletas(G) {
      pistas.clear(); racers = []; vis.length = 0;
      G.rs.forEach((r, i) => {
        const a = CM.BY[r.id], m = criatura(a, CORES[r.o]);
        pistas.add(m); racers.push(m);
        vis.push({ pos: r.pos, fallen: r.fallen, done: false, busy: false, tilt: r.fallen ? 1 : 0, sc: 1 });
      });
      meta = G.rs.map(r => r.id + r.o).join();
      const sl = slots(); racers.forEach((m, i) => { m.position.copy(alvo(i, sl)); });
    }

    // laço de renderização
    let ativo = null, t = 0, ultimo = performance.now();
    renderer.setAnimationLoop(now => {
      const dt = Math.min(.05, (now - ultimo) / 1000); ultimo = now; t += dt;
      yaw += (alvoYaw - yaw) * .12; posCam();
      const sl = slots();
      racers.forEach((m, i) => {
        const v = vis[i]; if (!v) return;
        if (!v.busy) {
          const a = alvo(i, sl); m.position.lerp(a, .18);
          m.rotation.y += (Math.atan2(cam.position.x - m.position.x, cam.position.z - m.position.z) * .35 - m.rotation.y) * .1;
        }
        v.tilt += ((v.fallen ? 1 : 0) - v.tilt) * .15;
        const c = m.userData.corpo;
        const bob = v.fallen ? 0 : Math.sin(t * 3 + m.userData.seed) * .025;
        c.position.y = bob + (v.hop || 0);
        c.rotation.z = v.tilt * Math.PI / 2; c.position.x = v.tilt * .3;
        const sq = 1 + (v.squash || 0);
        c.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
        m.userData.base.material.emissive = m.userData.base.material.emissive || new T.Color();
        m.userData.base.material.emissive.set(ativo === i ? '#ffffff' : '#000000');
        m.userData.base.material.emissiveIntensity = ativo === i ? .25 + .2 * Math.sin(t * 6) : 0;
      });
      tab.children.forEach(o => { if (o.userData.gira) o.rotation.y = t * 1.5; if (o.userData.gira2) o.rotation.y = Math.sin(t) * .4; if (o.userData.pulsa) o.material.color.setHSL(.72, .6, .12 + .1 * Math.sin(t * 3)); });
      renderer.render(scene, cam);
    });

    // arrastar para girar
    let dragX = null;
    renderer.domElement.addEventListener('pointerdown', e => { dragX = e.clientX; });
    addEventListener('pointerup', () => { dragX = null; });
    renderer.domElement.addEventListener('pointermove', e => { if (dragX == null || e.pointerType === 'touch' && Math.abs(e.movementY) > Math.abs(e.movementX)) return; alvoYaw += (e.clientX - dragX) * .006; alvoYaw = Math.max(-.8, Math.min(.8, alvoYaw)); dragX = e.clientX; });
    renderer.domElement.addEventListener('dblclick', () => { alvoYaw = 0; });

    const ro = new ResizeObserver(() => { enquadrar(); const c = layoutFor(); if (c !== cols) { cols = c; montarTabuleiro(); } });
    ro.observe(container);

    // ---------- animações ----------
    async function pular(i, from, to) {
      const v = vis[i], m = racers[i]; if (!m) return;
      const dir = Math.sign(to - from); if (!dir) return;
      const passos = Math.abs(to - from);
      const ms = passos > 8 ? 150 : 230;
      v.busy = true;
      for (let p = from; p !== to; p += dir) {
        const a = m.position.clone(), b = tilePos(p + dir);
        m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
        await tween(ms, k => {
          const e = ease(k); m.position.lerpVectors(a, b, e);
          v.hop = Math.sin(k * Math.PI) * .7; v.squash = k < .15 ? -.25 * (1 - k / .15) : k > .85 ? -.2 * ((k - .85) / .15) : .08;
        });
        v.pos = p + dir;
      }
      v.hop = 0; v.squash = -.15; await sleep(60); v.squash = 0;
      v.busy = false;
    }
    async function teleporta(i, to) {
      const v = vis[i], m = racers[i]; if (!m) return;
      await tween(180, k => m.scale.setScalar(Math.max(.001, 1 - k) * baseScale(i)));
      v.pos = to; const sl = slots(); m.position.copy(alvo(i, sl));
      await tween(220, k => m.scale.setScalar(k * baseScale(i)));
    }
    function baseScale(i) { return racers[i] && racers[i].userData.big ? 1.45 : 1; }

    // ---------- dados 3D que caem no tabuleiro ----------
    function texFace(n) {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const g = c.getContext('2d');
      g.fillStyle = '#fff3dc'; g.fillRect(0, 0, 128, 128);
      g.strokeStyle = '#e2c9a0'; g.lineWidth = 8; g.strokeRect(4, 4, 120, 120);
      const P = { 1: [[64, 64]], 2: [[34, 34], [94, 94]], 3: [[30, 30], [64, 64], [98, 98]], 4: [[34, 34], [94, 34], [34, 94], [94, 94]], 5: [[32, 32], [96, 32], [64, 64], [32, 96], [96, 96]], 6: [[34, 28], [94, 28], [34, 64], [94, 64], [34, 100], [94, 100]] }[n];
      g.fillStyle = n === 1 ? '#ff6b4a' : '#2b1236';
      P.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, n === 1 ? 18 : 12, 0, Math.PI * 2); g.fill(); });
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
    }
    // ordem das faces do BoxGeometry: +x, -x, +y, -y, +z, -z
    const FACES = [3, 4, 1, 6, 2, 5];
    const matsDado = FACES.map(n => new T.MeshStandardMaterial({ map: texFace(n), roughness: .35 }));
    const geoDado = new T.BoxGeometry(.9, .9, .9);
    const virar = {
      1: new T.Euler(0, 0, 0), 6: new T.Euler(Math.PI, 0, 0), 2: new T.Euler(-Math.PI / 2, 0, 0),
      5: new T.Euler(Math.PI / 2, 0, 0), 3: new T.Euler(0, 0, Math.PI / 2), 4: new T.Euler(0, 0, -Math.PI / 2)
    };
    let dadosNaMesa = [];
    function limparDados() { dadosNaMesa.forEach(d => scene.remove(d)); dadosNaMesa = []; }
    async function dados(vals) {
      limparDados();
      const centro = racers[ativo] ? racers[ativo].position.clone() : new T.Vector3();
      const cubos = vals.map((v, k) => {
        const d = new T.Mesh(geoDado, matsDado); d.castShadow = true;
        scene.add(d); dadosNaMesa.push(d);
        const lado = (k - (vals.length - 1) / 2) * 1.3;
        const fim = new T.Vector3(Math.max(-6, Math.min(6, centro.x * .6 + lado)), .45, Math.max(-3.5, Math.min(3.5, centro.z * .6 + .8)));
        const ini = new T.Vector3(fim.x - 3 + Math.random() * 1.5, 9 + Math.random(), fim.z + 4 + Math.random());
        const qFim = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.random() * Math.PI * 2).multiply(new T.Quaternion().setFromEuler(virar[v]));
        const eixo = new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize();
        const giro = 14 + Math.random() * 6;
        d.position.copy(ini);
        return { d, ini, fim, qFim, eixo, giro };
      });
      const dur = reduced ? 200 : 1600;
      await tween(dur, k => {
        cubos.forEach(c => {
          // queda com dois quiques
          let y, h;
          if (k < .45) { const u = k / .45; y = c.ini.y + (c.fim.y - c.ini.y) * u * u; h = u; }
          else if (k < .72) { const u = (k - .45) / .27; y = c.fim.y + Math.sin(u * Math.PI) * 1.2; h = 1; }
          else if (k < .88) { const u = (k - .72) / .16; y = c.fim.y + Math.sin(u * Math.PI) * .35; h = 1; }
          else { y = c.fim.y; h = 1; }
          const xz = Math.min(1, k / .8), e = 1 - (1 - xz) ** 3;
          c.d.position.set(c.ini.x + (c.fim.x - c.ini.x) * e, y, c.ini.z + (c.fim.z - c.ini.z) * e);
          const qGiro = new T.Quaternion().setFromAxisAngle(c.eixo, c.giro * (1 - k) * (1 - k));
          const qAlvo = c.qFim.clone().multiply(qGiro);
          c.d.quaternion.copy(qAlvo);
          void h;
        });
      });
      cubos.forEach(c => { c.d.position.copy(c.fim); c.d.quaternion.copy(c.qFim); });
      await sleep(reduced ? 200 : 700);
    }
    function esconderDados() { }

    async function tocar(e, G) {
      if (e.k === 'start' || meta !== G.rs.map(r => r.id + r.o).join()) {
        if (G.trilha !== trilha) { trilha = G.trilha; montarTabuleiro(); }
        limparDados(); montarAtletas(G);
        if (e.k === 'start') { e.pos.forEach((p, i) => { vis[i].pos = p; vis[i].fallen = e.fallen[i]; }); await sleep(300); return; }
      }
      const v = vis[e.r];
      switch (e.k) {
        case 'turn': ativo = e.r; limparDados(); await sleep(250); break;
        case 'roll': await dados(e.v); break;
        case 'move': await pular(e.r, v.pos, e.to); break;
        case 'tele': await teleporta(e.r, e.to); break;
        case 'swap': await Promise.all([teleporta(e.a, e.pa), teleporta(e.b, e.pb)]); break;
        case 'fall': v.fallen = true; v.squash = -.3; await sleep(380); v.squash = 0; break;
        case 'up': v.fallen = false; await sleep(350); break;
        case 'fin': {
          v.pos = CM.FIN; const m = racers[e.r];
          await tween(700, k => { v.hop = Math.sin(k * Math.PI) * 1.4; m.rotation.y = k * Math.PI * 4; });
          v.hop = 0; break;
        }
      }
    }

    function sync(G) {
      if (!G || !G.rs || !G.rs.length) return;
      if (G.trilha && G.trilha !== trilha) { trilha = G.trilha; montarTabuleiro(); }
      if (meta !== G.rs.map(r => r.id + r.o).join()) montarAtletas(G);
      G.rs.forEach((r, i) => { const v = vis[i]; v.pos = r.pos; v.fallen = r.fallen; v.busy = false; v.hop = 0; });
      ativo = G.phase === 'race' && G.t ? G.t.r : null;
    }

    cols = layoutFor(); montarTabuleiro();
    return { tocar, sync, esconderDados, resize: enquadrar };
  }

  window.Board3D = { criar };
})();
