// Desenho dos personagens: esqueleto (pernas com IK), corpo com volume e sombra,
// rosto e cabelo detalhados, e iluminação do cenário aplicada por cima.
window.DRAW = (() => {
  const L = { th: 64, sh: 62, to: 96, ua: 52, fa: 50 };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const env = { flash: 0, torches: [], lights: [], ground: 640 };
  let SC = 1;

  // ---------- esqueleto ----------
  function skel(p) {
    const H = { x: p.hx || 0, y: -p.hy };
    const lean = p.lean || 0;
    const N = { x: H.x + Math.sin(lean) * L.to, y: H.y - Math.cos(lean) * L.to };
    const hd = lean + (p.head || 0);
    const head = { x: N.x + Math.sin(hd) * 30, y: N.y - Math.cos(hd) * 30 };
    const S = { x: N.x - Math.sin(lean) * 10, y: N.y + Math.cos(lean) * 10 };
    const arm = (a, dx) => {
      const s = { x: S.x + dx * Math.cos(lean), y: S.y + dx * Math.sin(lean) };
      const a1 = a[0] + lean, e = { x: s.x + Math.sin(a1) * L.ua, y: s.y + Math.cos(a1) * L.ua };
      const a2 = a1 + a[1];
      return { s, e, h: { x: e.x + Math.sin(a2) * L.fa, y: e.y + Math.cos(a2) * L.fa }, a1, a2 };
    };
    const leg = (F, dx) => {
      const hp = { x: H.x + dx, y: H.y };
      let fx = F[0] - hp.x, fy = F[1] - hp.y, d = Math.hypot(fx, fy);
      const max = L.th + L.sh - .5;
      if (d > max) { fx *= max / d; fy *= max / d; d = max; }
      d = Math.max(d, 8);
      const base = Math.atan2(fy, fx);
      const A = Math.acos(clamp((L.th * L.th + d * d - L.sh * L.sh) / (2 * L.th * d), -1, 1));
      const ang = base - A;
      const k = { x: hp.x + Math.cos(ang) * L.th, y: hp.y + Math.sin(ang) * L.th };
      return { h: hp, k, f: { x: hp.x + fx, y: hp.y + fy } };
    };
    return { H, N, S, head, lean, hd, fa: arm(p.fa, 6), ba: arm(p.ba, -6), fl: leg(p.ff, 8), bl: leg(p.bf, -8) };
  }

  // ---------- cores ----------
  const cache = {};
  function sh(c, a) {
    const key = c + a; if (cache[key]) return cache[key];
    const n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = v => a < 0 ? v * (1 + a) : v + (255 - v) * a;
    return (cache[key] = `rgb(${f(r) | 0},${f(g) | 0},${f(b) | 0})`);
  }

  const LOOKS = {
    benjamin: {
      skin: '#d39a78', shirt: '#d9662a', pants: '#2b3a55', shoe: '#ecebe6', sole: '#b9bcc4', hair: '#21160f', brow: '#1d130d', iris: '#5a3a22', lip: '#b77a66',
      ua: [24, 17, 3.5], fa: [19, 13, 2.5], th: [31, 21, 3], shn: [23, 15, 3], neck: 16, torso: 'm',
    },
    chloe: {
      skin: '#f2c3a7', shirt: '#e0702e', pants: '#272231', shoe: '#5c3520', sole: '#2a1a12', hair: '#8e3a1c', brow: '#6a2c16', iris: '#4a2a1a', lip: '#c9736b',
      ua: [18, 13, 1.5], fa: [14, 10.5, 1.5], th: [28, 17, 2.5], shn: [20, 12, 2.5], neck: 12, torso: 'f',
    },
  };
  const ALT = { shirt: '#3d6fb5' };

  // ---------- formas ----------
  function limbPath(o, a, b, w1, w2, bul = 0, bpos = .4) {
    const dx = b.x - a.x, dy = b.y - a.y, Ln = Math.hypot(dx, dy) || 1, ux = dx / Ln, uy = dy / Ln, nx = -uy, ny = ux;
    const mx = a.x + dx * bpos, my = a.y + dy * bpos, wm = (w1 + (w2 - w1) * bpos) / 2 + bul;
    const angN = Math.atan2(ny, nx);
    o.beginPath();
    o.moveTo(a.x + nx * w1 / 2, a.y + ny * w1 / 2);
    o.quadraticCurveTo(mx + nx * wm * 1.08, my + ny * wm * 1.08, b.x + nx * w2 / 2, b.y + ny * w2 / 2);
    o.arc(b.x, b.y, w2 / 2, angN, angN - Math.PI, true);
    o.quadraticCurveTo(mx - nx * wm, my - ny * wm, a.x - nx * w1 / 2, a.y - ny * w1 / 2);
    o.arc(a.x, a.y, w1 / 2, angN + Math.PI, angN, true);
    o.closePath();
    return { mx, my, nx, ny, wm, ux, uy };
  }
  // preenche uma forma cilíndrica: lado de cima claro, de baixo escuro
  function cyl(o, a, b, w1, w2, bul, col, M, bpos) {
    const p = limbPath(o, a, b, w1, w2, bul, bpos);
    if (M.flat) { o.fillStyle = M.flat; o.fill(); return p; }
    let lx = p.nx, ly = p.ny; if (ly > 0 || (Math.abs(ly) < .2 && lx < 0)) { lx = -lx; ly = -ly; }
    const w = p.wm + 2;
    const gr = o.createLinearGradient(p.mx + lx * w, p.my + ly * w, p.mx - lx * w, p.my - ly * w);
    gr.addColorStop(0, sh(col, .28)); gr.addColorStop(.3, col); gr.addColorStop(.78, sh(col, -.32)); gr.addColorStop(1, sh(col, -.5));
    o.fillStyle = gr; o.fill();
    o.strokeStyle = 'rgba(20,10,20,.28)'; o.lineWidth = 1.2; o.stroke();
    return p;
  }
  const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  function seg(g, a, b, w, col) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
  function dot(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }

  // ---------- raio em zigue-zague, com galhos ----------
  function zig(g, x1, y1, x2, y2, amp, w, col, glow, branch) {
    const n = Math.max(3, Math.floor(Math.hypot(x2 - x1, y2 - y1) / 22));
    const nx = -(y2 - y1), ny = x2 - x1, nl = Math.hypot(nx, ny) || 1;
    const pts = [[x1, y1]];
    for (let i = 1; i < n; i++) { const t = i / n, o = (Math.random() - .5) * amp; pts.push([x1 + (x2 - x1) * t + nx / nl * o, y1 + (y2 - y1) * t + ny / nl * o]); }
    pts.push([x2, y2]);
    const path = () => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); };
    g.lineJoin = 'round'; g.lineCap = 'round';
    if (glow) { g.strokeStyle = glow; g.lineWidth = w * 4; path(); g.stroke(); }
    g.strokeStyle = col; g.lineWidth = w; path(); g.stroke();
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1, w * .4); path(); g.stroke();
    if (branch && n > 4) for (let i = 0; i < 2; i++) {
      const [bx, by] = pts[1 + Math.floor(Math.random() * (n - 2))];
      zig(g, bx, by, bx + (x2 - x1) * .25 + (Math.random() - .5) * 80, by + (y2 - y1) * .25, amp * .6, w * .45, col, null, false);
    }
  }

  // ---------- cabelo com física (Chloe) ----------
  const HAIR = [[-10, -24, 17, 8], [-18, -14, 18, 8], [-24, -2, 17, 8], [-4, -28, 15, 8], [-22, 8, 15, 7], [2, -26, 13, 7], [-14, 2, 16, 8]];
  function hairSim(f, k, P) {
    const now = f.t, dt = clamp(now - (f.hairT || now), 0, .05); f.hairT = now;
    const rot = P.rot || 0, cr = Math.cos(rot), sr = Math.sin(rot);
    const hr = k.hd * .6, ch = Math.cos(hr), shr = Math.sin(hr);
    const toWorld = (lx, ly) => {
      let x = k.head.x + lx * ch - ly * shr, y = k.head.y + lx * shr + ly * ch;
      if (rot) { const dx = x - k.H.x, dy = y - k.H.y; x = k.H.x + dx * cr - dy * sr; y = k.H.y + dx * sr + dy * cr; }
      return { x: f.x + x * f.dir, y: f.y + y };
    };
    if (!f.hair || f.hairDir !== f.dir) {
      f.hairDir = f.dir;
      f.hair = HAIR.map(([lx, ly, len, n]) => { const a = toWorld(lx, ly); return Array.from({ length: n }, (_, i) => ({ x: a.x - f.dir * i * 3, y: a.y + i * len, px: a.x - f.dir * i * 3, py: a.y + i * len })); });
    }
    // se algum fio se esticou demais (teleporte, golpe forte), recomeça
    if (f.hair.some((ch2, si) => Math.hypot(ch2[ch2.length - 1].x - ch2[0].x, ch2[ch2.length - 1].y - ch2[0].y) > HAIR[si][2] * ch2.length * 1.3)) { f.hair = null; return hairSim(f, k, P); }
    const wind = f.state === 'fly' ? -f.dir * 2600 : -f.vx * .6;
    f.hair.forEach((ch2, si) => {
      const [lx, ly, len] = HAIR[si], a = toWorld(lx, ly);
      ch2[0].x = a.x; ch2[0].y = a.y; ch2[0].px = a.x; ch2[0].py = a.y;
      for (let i = 1; i < ch2.length; i++) {
        const p = ch2[i], vx = (p.x - p.px) * .9, vy = (p.y - p.py) * .9;
        p.px = p.x; p.py = p.y;
        p.x += vx + (wind + Math.sin(now * 3 + si + i * .5) * 60) * dt * dt * (i / ch2.length);
        p.y += vy + 1600 * dt * dt;
      }
      for (let it = 0; it < 3; it++) for (let i = 1; i < ch2.length; i++) {
        const a2 = ch2[i - 1], b = ch2[i], dx = b.x - a2.x, dy = b.y - a2.y, d = Math.hypot(dx, dy) || 1, df = (d - len) / d;
        if (i === 1) { b.x -= dx * df; b.y -= dy * df; } else { a2.x += dx * df * .5; a2.y += dy * df * .5; b.x -= dx * df * .5; b.y -= dy * df * .5; }
        // o cabelo não entra no corpo: fica atrás das costas
        const lxw = (b.x - f.x) * f.dir;
        if (!rot && f.state !== 'fly' && lxw > k.head.x - 4 && b.y > f.y + k.head.y) b.x = f.x + (k.head.x - 4) * f.dir;
      }
      if (f.y + 0 < ch2[ch2.length - 1].y && !rot) ch2.forEach(p => { if (p.y > f.y) p.y = f.y; });
    });
  }
  function drawHair(o, f, M, col) {
    if (!f.hair) return;
    f.hair.forEach((ch2, si) => {
      const pts = ch2.map(p => ({ x: (p.x - f.x) * f.dir, y: p.y - f.y }));
      const w0 = HAIR[si][2] * .95, n = pts.length;
      const L1 = [], R1 = [];
      for (let i = 0; i < n; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
        let dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
        const w = w0 * (1 - i / n * .85) / 2;
        L1.push({ x: pts[i].x - dy * w, y: pts[i].y + dx * w }); R1.push({ x: pts[i].x + dy * w, y: pts[i].y - dx * w });
      }
      o.beginPath(); o.moveTo(L1[0].x, L1[0].y);
      for (let i = 1; i < n; i++) o.quadraticCurveTo(L1[i - 1].x, L1[i - 1].y, (L1[i - 1].x + L1[i].x) / 2, (L1[i - 1].y + L1[i].y) / 2);
      o.lineTo(pts[n - 1].x, pts[n - 1].y);
      for (let i = n - 1; i > 0; i--) o.quadraticCurveTo(R1[i].x, R1[i].y, (R1[i].x + R1[i - 1].x) / 2, (R1[i].y + R1[i - 1].y) / 2);
      o.closePath();
      if (M.flat) { o.fillStyle = M.flat; o.fill(); return; }
      const gr = o.createLinearGradient(pts[0].x, pts[0].y, pts[n - 1].x, pts[n - 1].y);
      const c = si % 2 ? sh(col, -.12) : col;
      gr.addColorStop(0, sh(c, -.25)); gr.addColorStop(.4, c); gr.addColorStop(1, sh(c, .12));
      o.fillStyle = gr; o.fill();
      o.strokeStyle = 'rgba(40,10,5,.35)'; o.lineWidth = 1; o.stroke();
      o.strokeStyle = 'rgba(255,190,140,.35)'; o.lineWidth = 1.4; o.beginPath();
      pts.forEach((p, i) => i ? o.lineTo(p.x + 2, p.y) : o.moveTo(p.x + 2, p.y)); o.stroke();
    });
  }

  // textura do cabelo raspado
  const STIP = Array.from({ length: 90 }, () => [Math.random() * 2 - 1, Math.random() * 2 - 1]);

  // ---------- corpo ----------
  function body(o, f, k, P, M) {
    const id = f.def.id, lk = Object.assign({}, LOOKS[id], f.alt ? ALT : {});
    o.lineCap = 'round'; o.lineJoin = 'round';
    const back = c => sh(c, -.28);

    if (id === 'chloe') drawHair(o, f, M, back(lk.hair));
    arm(o, f, k.ba, false, lk, M);
    leg(o, f, k.bl, false, lk, M);
    torso(o, f, k, lk, M);
    leg(o, f, k.fl, true, lk, M);
    head(o, f, k, lk, M);
    arm(o, f, k.fa, true, lk, M);
    if (id === 'chloe' && !P.noSword && !M.xray) sword(o, f, k, P, M);
  }

  function fist(o, h, a2, skin, M) {
    o.save(); o.translate(h.x, h.y); o.rotate(Math.PI / 2 - a2);
    o.beginPath(); o.roundRect ? o.roundRect(-5, -8.5, 19, 17, 6) : o.rect(-5, -8.5, 19, 17);
    if (M.flat) { o.fillStyle = M.flat; o.fill(); o.restore(); return; }
    const gr = o.createLinearGradient(0, -9, 0, 9); gr.addColorStop(0, sh(skin, .2)); gr.addColorStop(1, sh(skin, -.35));
    o.fillStyle = gr; o.fill(); o.strokeStyle = 'rgba(40,15,10,.35)'; o.lineWidth = 1.2; o.stroke();
    o.strokeStyle = 'rgba(60,25,15,.35)'; o.beginPath(); o.moveTo(9, -6); o.lineTo(9, 6); o.moveTo(4, -7); o.lineTo(4, 3); o.stroke();
    o.fillStyle = sh(skin, -.08); o.beginPath(); o.ellipse(3, -7.5, 6, 3.5, .2, 0, 7); o.fill();
    o.restore();
  }

  function arm(o, f, a, front, lk, M) {
    const id = f.def.id, d = front ? 0 : -.28;
    const skin = sh(lk.skin, d), shirt = sh(lk.shirt, d);
    cyl(o, a.e, a.h, lk.fa[0], lk.fa[1], lk.fa[2], skin, M, .3);
    cyl(o, a.s, a.e, lk.ua[0], lk.ua[1] + 1, lk.ua[2], skin, M, .45);
    // manga curta
    const sEnd = mix(a.s, a.e, .52), up = mix(a.s, a.e, -.12);
    const p = cyl(o, up, sEnd, lk.ua[0] + 9, lk.ua[0] + 6, 1, shirt, M);
    if (!M.flat) {
      o.strokeStyle = sh(lk.shirt, d - .3); o.lineWidth = 2; o.beginPath(); o.moveTo(sEnd.x + p.nx * (lk.ua[0] / 2 + 3), sEnd.y + p.ny * (lk.ua[0] / 2 + 3)); o.lineTo(sEnd.x - p.nx * (lk.ua[0] / 2 + 3), sEnd.y - p.ny * (lk.ua[0] / 2 + 3)); o.stroke();
      if (id === 'benjamin' && front) { // rasgo na manga
        const r = mix(up, sEnd, .55); o.fillStyle = sh(lk.skin, -.3); o.beginPath(); o.ellipse(r.x + p.nx * 4, r.y + p.ny * 4, 7, 2, Math.atan2(p.uy, p.ux) + .4, 0, 7); o.fill();
      }
    }
    if (id === 'chloe' && !M.xray) { // braceletes
      const b1 = mix(a.e, a.h, .5), b2 = mix(a.e, a.h, .86);
      if (M.flat) cyl(o, b1, b2, lk.fa[0] + 7, lk.fa[1] + 7, 0, '#000', M);
      else {
        const glow = f.charge > 0;
        cyl(o, b1, b2, lk.fa[0] + 7, lk.fa[1] + 7, 0, glow ? '#fff1b0' : '#d8a73a', M);
        o.strokeStyle = 'rgba(90,55,10,.6)'; o.lineWidth = 1.5;
        [.25, .5, .75].forEach(t => { const c = mix(b1, b2, t), q = limbPath(o, b1, b2, 1, 1); o.beginPath(); o.moveTo(c.x + q.nx * 10, c.y + q.ny * 10); o.lineTo(c.x - q.nx * 10, c.y - q.ny * 10); o.stroke(); });
      }
    }
    if (id === 'benjamin' && front && !M.xray) { // bandana de pavão no braço
      const b1 = mix(a.s, a.e, .6), b2 = mix(a.s, a.e, .78);
      const q = cyl(o, b1, b2, lk.ua[1] + 7, lk.ua[1] + 6, 0, '#1d7d84', M);
      if (!M.flat) {
        [[.3, '#e3c24a'], [.7, '#2bb3a0']].forEach(([t, c]) => { const m = mix(b1, b2, t); dot(o, m.x - q.nx * 3, m.y - q.ny * 3, 2.6, c); });
        const tie = mix(b1, b2, .5), fl = Math.sin(f.t * 12) * 4;
        o.fillStyle = '#176970'; o.beginPath(); o.moveTo(tie.x - q.nx * 10, tie.y - q.ny * 10);
        o.lineTo(tie.x - q.nx * 22 - 6, tie.y - q.ny * 22 + 8 + fl); o.lineTo(tie.x - q.nx * 18 + 4, tie.y - q.ny * 18 + 12 + fl); o.closePath(); o.fill();
      }
    }
    fist(o, a.h, a.a2, skin, M);
    if (M.xray) { seg(o, a.s, a.e, 4.5, '#f4f4ff'); seg(o, a.e, a.h, 4, '#f4f4ff'); }
  }

  function leg(o, f, l, front, lk, M) {
    const id = f.def.id, d = front ? 0 : -.3, pc = sh(lk.pants, d);
    cyl(o, l.k, l.f, lk.shn[0], lk.shn[1], lk.shn[2], pc, M, .3);
    cyl(o, l.h, l.k, lk.th[0], lk.th[1] + 1, lk.th[2], pc, M, .4);
    if (!M.flat) { // costura e dobras do jeans
      o.strokeStyle = 'rgba(255,255,255,.07)'; o.lineWidth = 1.2; seg(o, mix(l.h, l.k, .1), mix(l.k, l.f, .85), 1.2, 'rgba(160,190,240,.12)');
      const kn = l.k; o.strokeStyle = 'rgba(0,0,0,.25)'; o.lineWidth = 1.5; o.beginPath(); o.arc(kn.x, kn.y, 7, .3, 1.6); o.stroke();
    }
    // sapato / bota
    const sa = Math.atan2(l.f.y - l.k.y, l.f.x - l.k.x) - Math.PI / 2;
    const ang = clamp(sa, -1.2, 1.2) * .7;
    if (id === 'chloe') cyl(o, mix(l.k, l.f, .45), l.f, lk.shn[1] + 7, lk.shn[1] + 6, 0, sh(lk.shoe, d), M);
    o.save(); o.translate(l.f.x, l.f.y); o.rotate(ang);
    o.beginPath(); o.moveTo(-12, -9); o.quadraticCurveTo(-4, -15, 8, -10); o.quadraticCurveTo(26, -6, 27, 2); o.lineTo(27, 6); o.lineTo(-13, 6); o.closePath();
    if (M.flat) { o.fillStyle = M.flat; o.fill(); }
    else {
      const gr = o.createLinearGradient(0, -14, 0, 6); gr.addColorStop(0, sh(lk.shoe, d + .15)); gr.addColorStop(1, sh(lk.shoe, d - .25));
      o.fillStyle = gr; o.fill(); o.strokeStyle = 'rgba(20,15,20,.45)'; o.lineWidth = 1.2; o.stroke();
      o.fillStyle = sh(lk.sole, d); o.fillRect(-13, 3, 41, 5);
      if (id === 'benjamin') { o.strokeStyle = 'rgba(90,100,120,.6)'; o.lineWidth = 1.3; o.beginPath(); for (let i = 0; i < 3; i++) { o.moveTo(2 + i * 5, -12 + i); o.lineTo(6 + i * 5, -8 + i); } o.stroke(); o.strokeStyle = '#d0533a'; o.lineWidth = 2; o.beginPath(); o.moveTo(-6, -2); o.quadraticCurveTo(6, -8, 18, -3); o.stroke(); }
      else { o.fillStyle = 'rgba(255,220,180,.15)'; o.fillRect(-10, -8, 30, 2); }
    }
    o.restore();
    if (M.xray) { seg(o, l.h, l.k, 5.5, '#f4f4ff'); seg(o, l.k, l.f, 5, '#f4f4ff'); }
  }

  const TORSO = {
    m: o => { o.moveTo(-21, 8); o.bezierCurveTo(-26, -20, -30, -55, -26, -82); o.quadraticCurveTo(-22, -99, -6, -101); o.lineTo(8, -101); o.quadraticCurveTo(27, -99, 29, -80); o.bezierCurveTo(32, -62, 29, -48, 22, -38); o.bezierCurveTo(18, -28, 19, -10, 22, 9); o.quadraticCurveTo(0, 14, -21, 8); },
    f: o => { o.moveTo(-18, 8); o.bezierCurveTo(-22, -20, -24, -58, -21, -84); o.quadraticCurveTo(-17, -98, -4, -99); o.lineTo(6, -99); o.quadraticCurveTo(20, -97, 22, -83); o.bezierCurveTo(28, -72, 28, -57, 20, -50); o.bezierCurveTo(14, -44, 12, -30, 14, -18); o.quadraticCurveTo(18, -4, 20, 9); o.quadraticCurveTo(0, 13, -18, 8); },
  };

  function torso(o, f, k, lk, M) {
    const id = f.def.id;
    o.save(); o.translate(k.H.x, k.H.y); o.rotate(k.lean);
    // quadril (calça)
    o.beginPath(); o.moveTo(-22, -4); o.lineTo(22, -4); o.lineTo(23, 16); o.quadraticCurveTo(0, 22, -23, 16); o.closePath();
    o.fillStyle = M.flat || sh(lk.pants, -.1); o.fill();
    // camiseta
    o.beginPath(); TORSO[lk.torso](o); o.closePath();
    if (M.flat) { o.fillStyle = M.flat; o.fill(); }
    else {
      o.save(); o.clip();
      const gx = o.createLinearGradient(-30, 0, 30, 0); gx.addColorStop(0, sh(lk.shirt, -.42)); gx.addColorStop(.45, lk.shirt); gx.addColorStop(.85, sh(lk.shirt, .12)); gx.addColorStop(1, sh(lk.shirt, -.15));
      o.fillStyle = gx; o.fillRect(-40, -110, 80, 130);
      const gy = o.createLinearGradient(0, -105, 0, 12); gy.addColorStop(0, 'rgba(255,230,200,.18)'); gy.addColorStop(.5, 'rgba(0,0,0,0)'); gy.addColorStop(1, 'rgba(30,5,0,.35)');
      o.fillStyle = gy; o.fillRect(-40, -110, 80, 130);
      // dobras do tecido
      o.strokeStyle = 'rgba(70,20,0,.28)'; o.lineWidth = 2;
      o.beginPath(); o.moveTo(12, -74); o.quadraticCurveTo(2, -60, -8, -52); o.moveTo(18, -16); o.quadraticCurveTo(6, -12, -4, -16); o.moveTo(-14, -30); o.quadraticCurveTo(-8, -20, -12, -6); o.stroke();
      o.strokeStyle = 'rgba(255,220,190,.18)'; o.beginPath(); o.moveTo(14, -70); o.quadraticCurveTo(4, -58, -6, -50); o.stroke();
      if (id === 'benjamin') { o.strokeStyle = 'rgba(70,20,0,.3)'; o.beginPath(); o.moveTo(26, -44); o.quadraticCurveTo(14, -36, 4, -40); o.stroke(); }
      // estampa (círculo grego com pégaso)
      const ex = 4, ey = -56;
      o.strokeStyle = 'rgba(45,18,6,.8)'; o.lineWidth = 2.2; o.beginPath(); o.arc(ex, ey, 15, 0, 7); o.stroke();
      o.setLineDash([2.5, 2]); o.lineWidth = 2; o.beginPath(); o.arc(ex, ey, 12, 0, 7); o.stroke(); o.setLineDash([]);
      o.fillStyle = 'rgba(45,18,6,.85)';
      o.beginPath(); o.ellipse(ex + 1, ey + 1, 6, 3.2, -.15, 0, 7); o.fill();
      o.beginPath(); o.moveTo(ex - 1, ey - 1); o.quadraticCurveTo(ex - 8, ey - 9, ex - 2, ey - 8); o.quadraticCurveTo(ex + 1, ey - 4, ex + 2, ey - 2); o.fill();
      o.beginPath(); o.moveTo(ex + 5, ey - 1); o.lineTo(ex + 8, ey - 5); o.lineTo(ex + 9, ey - 3); o.fill();
      o.lineWidth = 1.2; o.beginPath(); [-4, -1, 3, 6].forEach(x => { o.moveTo(ex + x, ey + 3); o.lineTo(ex + x + (x % 2 ? 1 : -1), ey + 8); }); o.stroke();
      o.font = '700 4.4px Cinzel, serif'; o.textAlign = 'center';
      ['C', 'A', 'M', 'P'].forEach((c, i) => { const a = -2.3 + i * .22; o.save(); o.translate(ex + Math.cos(a) * 19, ey + Math.sin(a) * 19); o.rotate(a + Math.PI / 2); o.fillText(c, 0, 0); o.restore(); });
      o.restore();
      o.strokeStyle = 'rgba(40,10,0,.45)'; o.lineWidth = 1.4; o.beginPath(); TORSO[lk.torso](o); o.stroke();
      // gola
      o.strokeStyle = sh(lk.shirt, -.35); o.lineWidth = 3; o.beginPath(); o.moveTo(-6, -100); o.quadraticCurveTo(2, -94, 9, -100); o.stroke();
      if (id === 'chloe') {
        o.strokeStyle = '#6a3d20'; o.lineWidth = 6; o.beginPath(); o.moveTo(-15, -94); o.lineTo(21, -6); o.stroke();
        o.strokeStyle = 'rgba(255,220,170,.35)'; o.lineWidth = 1; o.setLineDash([3, 3]); o.beginPath(); o.moveTo(-14, -93); o.lineTo(22, -5); o.stroke(); o.setLineDash([]);
        o.strokeStyle = '#e8c45c'; o.lineWidth = 1.2; o.beginPath(); o.moveTo(0, -99); o.quadraticCurveTo(4, -88, 10, -84); o.stroke();
        o.fillStyle = '#f3cf63'; o.beginPath(); o.moveTo(10, -84); o.bezierCurveTo(6, -88, 6, -81, 10, -78); o.bezierCurveTo(14, -81, 14, -88, 10, -84); o.fill();
      } else {
        o.fillStyle = '#4e2e1a'; for (let i = 0; i < 9; i++) { const a = .3 + i * .3; dot(o, 3 + Math.cos(a) * 12, -100 + Math.sin(a) * 9, 2.2, '#5a3520'); }
      }
    }
    if (f.armor > 0 && id === 'chloe' && !M.xray) {
      const fly = 1 - (f.armorIn || 1);
      o.save(); o.translate(-260 * fly, -320 * fly);
      o.beginPath(); o.moveTo(-20, -18); o.lineTo(19, -18); o.quadraticCurveTo(26, -50, 23, -84); o.quadraticCurveTo(0, -92, -21, -84); o.quadraticCurveTo(-24, -50, -20, -18); o.closePath();
      if (M.flat) { o.fillStyle = M.flat; o.fill(); }
      else {
        const gr = o.createLinearGradient(-22, 0, 24, 0); gr.addColorStop(0, '#7a5a20'); gr.addColorStop(.55, '#e0b85a'); gr.addColorStop(.75, '#fff0b0'); gr.addColorStop(1, '#a07a2a');
        o.fillStyle = gr; o.fill(); o.strokeStyle = '#5a3e10'; o.lineWidth = 1.6; o.stroke();
        o.strokeStyle = 'rgba(90,60,10,.6)'; o.beginPath(); o.moveTo(2, -84); o.lineTo(2, -20); o.moveTo(-14, -60); o.quadraticCurveTo(2, -52, 20, -60); o.stroke();
      }
      o.restore();
    }
    if (M.xray) {
      o.strokeStyle = '#f4f4ff'; o.lineWidth = 4; o.beginPath(); o.moveTo(-6, 0); o.lineTo(-4, -96); o.stroke();
      o.lineWidth = 3; for (let i = 0; i < 5; i++) { o.beginPath(); o.ellipse(2, -86 + i * 11, 17 - i, 4, 0, 0, Math.PI); o.stroke(); }
      o.beginPath(); o.ellipse(0, 2, 15, 7, 0, 0, 7); o.stroke();
    }
    o.restore();
    // ombreira da armadura
    if (f.armor > 0 && id === 'chloe' && !M.xray) {
      const fly = 1 - (f.armorIn || 1), s = k.fa.s;
      o.save(); o.translate(-340 * fly, -260 * fly);
      o.beginPath(); o.ellipse(s.x, s.y + 3, 17, 12, k.lean, Math.PI * .9, Math.PI * 2.1); o.closePath();
      o.fillStyle = M.flat || '#d2a94e'; o.fill(); if (!M.flat) { o.strokeStyle = '#5a3e10'; o.lineWidth = 1.4; o.stroke(); }
      o.restore();
      [k.fl, k.bl].forEach((l, i) => { o.save(); o.translate(-200 * fly * (i + 1), -300 * fly); cyl(o, mix(l.k, l.f, .12), mix(l.k, l.f, .62), 25, 21, 0, i ? '#9a7632' : '#d2a94e', M); o.restore(); });
    }
  }

  function head(o, f, k, lk, M) {
    const id = f.def.id, h = k.head, girl = id === 'chloe';
    // pescoço
    const nb = { x: k.N.x - Math.sin(k.lean) * 2, y: k.N.y + 4 };
    cyl(o, nb, { x: h.x - 2, y: h.y + 12 }, lk.neck + 2, lk.neck, 0, sh(lk.skin, -.12), M);
    o.save(); o.translate(h.x, h.y); o.rotate(k.hd * .6);
    const S = girl ? .95 : 1; o.scale(S, S);
    const face = () => {
      o.beginPath(); o.moveTo(-10, 21); o.quadraticCurveTo(-26, 8, -24, -10); o.bezierCurveTo(-22, -32, 4, -36, 17, -24); o.quadraticCurveTo(24, -16, 24, -8);
      o.lineTo(23, -4); o.quadraticCurveTo(25, 1, 28.5, 6); o.quadraticCurveTo(27.5, 9.5, 23, 9);
      o.quadraticCurveTo(24.5, 11, 24, 13); o.quadraticCurveTo(24.5, 15.5, 22.5, 16.5);
      if (girl) { o.quadraticCurveTo(22, 19.5, 19.5, 21.5); o.quadraticCurveTo(13, 26, 4, 23); }
      else { o.quadraticCurveTo(23, 20, 20, 23); o.quadraticCurveTo(13, 27, 2, 25); }
      o.lineTo(-4, 21); o.closePath();
    };
    if (M.xray) {
      face(); o.fillStyle = M.flat; o.fill();
      o.fillStyle = '#f4f4ff'; o.beginPath(); o.ellipse(0, -6, 22, 22, 0, 0, 7); o.fill(); o.fillRect(4, 10, 18, 10);
      o.fillStyle = M.flat; o.beginPath(); o.ellipse(12, -3, 5.5, 5, 0, 0, 7); o.fill(); o.fillRect(18, 4, 4, 4);
      for (let i = 0; i < 4; i++) o.fillRect(6 + i * 4, 12, 1.4, 7);
      o.restore(); return;
    }
    // orelha
    o.beginPath(); o.ellipse(-8, 1, 6, 8.5, .15, 0, 7); o.fillStyle = M.flat || sh(lk.skin, -.06); o.fill(); if (!M.flat) { o.strokeStyle = 'rgba(70,30,20,.5)'; o.lineWidth = 1.1; o.stroke(); }
    face();
    if (M.flat) { o.fillStyle = M.flat; o.fill(); o.restore(); return; }
    o.save(); o.clip();
    const gr = o.createRadialGradient(14, -10, 4, 4, 0, 34); gr.addColorStop(0, sh(lk.skin, .14)); gr.addColorStop(.55, lk.skin); gr.addColorStop(1, sh(lk.skin, -.35));
    o.fillStyle = gr; o.fillRect(-30, -40, 64, 70);
    o.fillStyle = 'rgba(80,30,20,.18)'; o.beginPath(); o.ellipse(-6, 14, 18, 10, 0, 0, 7); o.fill(); // sombra da mandíbula
    if (!girl) { o.fillStyle = 'rgba(40,25,25,.16)'; o.beginPath(); o.moveTo(6, 10); o.quadraticCurveTo(18, 6, 22, 14); o.quadraticCurveTo(22, 24, 8, 25); o.quadraticCurveTo(0, 20, 6, 10); o.fill(); }
    else { const bl = o.createRadialGradient(13, 8, 1, 13, 8, 9); bl.addColorStop(0, 'rgba(230,110,100,.35)'); bl.addColorStop(1, 'rgba(230,110,100,0)'); o.fillStyle = bl; o.fillRect(2, -2, 22, 20); o.fillStyle = 'rgba(150,80,50,.35)'; [[10, 4], [14, 3], [12, 7], [17, 5]].forEach(([x, y]) => dot(o, x, y, .8, 'rgba(150,80,50,.45)')); }
    o.restore();
    o.strokeStyle = 'rgba(60,25,15,.45)'; o.lineWidth = 1.2; face(); o.stroke();
    // orelha por cima: detalhe
    
    // olho
    const hurt = ['hit', 'airhit', 'down', 'dead', 'dizzy'].includes(f.state);
    if (hurt) { o.strokeStyle = '#2a1712'; o.lineWidth = 2; o.beginPath(); o.moveTo(10, -4); o.quadraticCurveTo(14, -1, 18, -4); o.stroke(); }
    else {
      o.beginPath(); o.moveTo(9.5, -3); o.quadraticCurveTo(14, -7.5, 18.5, -3.6); o.quadraticCurveTo(14, -.4, 9.5, -3); o.closePath();
      o.fillStyle = '#f3ece6'; o.fill();
      o.save(); o.clip(); dot(o, 15.6, -3.4, 3, lk.iris); dot(o, 15.9, -3.4, 1.5, '#120a06'); dot(o, 16.6, -4.4, .8, '#fff'); o.restore();
      o.strokeStyle = '#1a0f0a'; o.lineWidth = girl ? 1.8 : 1.4; o.beginPath(); o.moveTo(9, -3.2); o.quadraticCurveTo(14, -8, 19, -3.8); o.stroke();
      if (girl) { o.beginPath(); o.moveTo(18.6, -4); o.lineTo(22, -7); o.stroke(); o.lineWidth = .8; for (let i = 0; i < 3; i++) { o.beginPath(); o.moveTo(12 + i * 2.5, -6.4); o.lineTo(12.5 + i * 2.7, -8.5); o.stroke(); } }
      o.strokeStyle = 'rgba(80,40,30,.4)'; o.lineWidth = .8; o.beginPath(); o.moveTo(10.5, -1.8); o.quadraticCurveTo(14, -.2, 17.5, -2.2); o.stroke();
    }
    // sobrancelha
    o.strokeStyle = lk.brow; o.lineCap = 'round';
    if (girl) { o.lineWidth = 2; o.beginPath(); o.moveTo(8, -10); o.quadraticCurveTo(14, -13, 20, -10); o.stroke(); }
    else { o.lineWidth = 3.6; o.beginPath(); o.moveTo(7, -9.5); o.quadraticCurveTo(13, -12.5, 20.5, -9.5); o.stroke(); }
    // nariz e boca
    o.strokeStyle = 'rgba(110,50,35,.55)'; o.lineWidth = 1.1; o.beginPath(); o.moveTo(23.5, 6.5); o.quadraticCurveTo(22, 8, 23.5, 8.6); o.stroke();
    const open = f.state === 'attack' || hurt;
    if (open) { o.fillStyle = '#4a1a16'; o.beginPath(); o.ellipse(21.5, 14, 2.6, 2.4, 0, 0, 7); o.fill(); }
    else {
      o.fillStyle = lk.lip; o.beginPath(); o.moveTo(19.5, 13.2); o.quadraticCurveTo(22.5, 11.4, 24.2, 13); o.quadraticCurveTo(23, 16.6, 19.5, 14.4); o.closePath(); o.fill();
      o.strokeStyle = 'rgba(90,30,25,.6)'; o.lineWidth = 1; o.beginPath(); o.moveTo(19, 13.6); o.lineTo(24, 13.2); o.stroke();
    }
    // cabelo
    if (girl) {
      o.beginPath(); o.moveTo(20, -21); o.quadraticCurveTo(12, -42, -12, -38); o.quadraticCurveTo(-34, -30, -30, -2); o.quadraticCurveTo(-26, 14, -18, 22);
      o.quadraticCurveTo(-12, 8, -10, -6); o.quadraticCurveTo(-2, -18, 10, -20); o.quadraticCurveTo(14, -16, 20, -21); o.closePath();
      const hg = o.createLinearGradient(0, -40, 0, 20); hg.addColorStop(0, sh(lk.hair, .2)); hg.addColorStop(1, sh(lk.hair, -.25));
      o.fillStyle = hg; o.fill(); o.strokeStyle = 'rgba(50,10,5,.4)'; o.lineWidth = 1.2; o.stroke();
      o.strokeStyle = 'rgba(255,170,120,.4)'; o.lineWidth = 1.4;
      [[14, -24, -8, -32, -22, -16], [8, -22, -12, -28, -24, 0], [0, -20, -14, -16, -20, 14]].forEach(([a, b, c, d, e, g2]) => { o.beginPath(); o.moveTo(a, b); o.quadraticCurveTo(c, d, e, g2); o.stroke(); });
      // mecha na frente
      o.fillStyle = sh(lk.hair, -.05); o.beginPath(); o.moveTo(16, -24); o.quadraticCurveTo(2, -14, -2, 6); o.quadraticCurveTo(-4, 20, -1, 30); o.quadraticCurveTo(-9, 20, -8, 2); o.quadraticCurveTo(-4, -18, 12, -26); o.closePath(); o.fill();
    } else {
      o.beginPath(); o.moveTo(18.5, -21); o.bezierCurveTo(8, -37, -18, -36, -24, -16); o.quadraticCurveTo(-27, 2, -16, 14);
      o.quadraticCurveTo(-11, 6, -10, -4); o.lineTo(-1, -6); o.lineTo(1, 2); o.lineTo(4, -8); o.quadraticCurveTo(10, -16, 18.5, -21); o.closePath();
      const hg = o.createLinearGradient(0, -36, 0, 10); hg.addColorStop(0, sh(lk.hair, .25)); hg.addColorStop(1, lk.hair);
      o.fillStyle = hg; o.fill();
      o.save(); o.clip(); o.fillStyle = 'rgba(0,0,0,.35)'; STIP.forEach(([x, y]) => o.fillRect(x * 24 - 2, y * 18 - 16, 1.3, 1.3)); o.restore();
      o.strokeStyle = 'rgba(160,140,130,.35)'; o.lineWidth = 2; o.beginPath(); o.arc(-2, -10, 22, -2.6, -1.2); o.stroke();
      o.strokeStyle = 'rgba(70,30,20,.5)'; o.lineWidth = 1.1; o.beginPath(); o.arc(-8, 1, 3.6, -1.2, 1.6); o.stroke(); o.strokeStyle = '#d8dbe4'; o.lineWidth = 1.6; o.beginPath(); o.arc(-8, 10, 2.6, 0, 7); o.stroke();
    }
    o.restore();
  }

  function sword(o, f, k, P, M) {
    const a = k.fa.a2 + (P.sw || 0), hx = k.fa.h.x, hy = k.fa.h.y;
    const dx = Math.sin(a), dy = Math.cos(a), nx = dy, ny = -dx;
    const at = t => ({ x: hx + dx * t, y: hy + dy * t });
    // rastro do golpe
    if (f.swordTrail && !M.flat && f.swordTrail.length > 2) {
      const gr = o.createLinearGradient(hx, hy, f.swordTrail[0].x, f.swordTrail[0].y);
      gr.addColorStop(0, 'rgba(255,240,180,.55)'); gr.addColorStop(1, 'rgba(255,200,90,0)');
      o.fillStyle = gr; o.beginPath(); o.moveTo(hx, hy); f.swordTrail.forEach(p => o.lineTo(p.x, p.y)); o.closePath(); o.fill();
    }
    const g0 = at(-16), g1 = at(0), tip = at(115), base = at(6);
    seg(o, g0, g1, 7, M.flat || '#3a2416');
    if (!M.flat) { o.strokeStyle = '#7a5130'; o.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const p = at(-14 + i * 4); o.beginPath(); o.moveTo(p.x + nx * 3.5, p.y + ny * 3.5); o.lineTo(p.x - nx * 3.5 + dx * 2, p.y - ny * 3.5 + dy * 2); o.stroke(); } }
    dot(o, at(-18).x, at(-18).y, 5, M.flat || '#c8962e');
    o.beginPath(); o.moveTo(base.x + nx * 7, base.y + ny * 7); o.quadraticCurveTo(at(70).x + nx * 9, at(70).y + ny * 9, tip.x, tip.y); o.quadraticCurveTo(at(70).x - nx * 9, at(70).y - ny * 9, base.x - nx * 7, base.y - ny * 7); o.closePath();
    if (M.flat) { o.fillStyle = M.flat; o.fill(); }
    else {
      const gr = o.createLinearGradient(base.x + nx * 8, base.y + ny * 8, base.x - nx * 8, base.y - ny * 8);
      gr.addColorStop(0, '#fff4c4'); gr.addColorStop(.45, '#e8b44e'); gr.addColorStop(.55, '#b9832a'); gr.addColorStop(1, '#f0c868');
      o.fillStyle = gr; o.fill(); o.strokeStyle = 'rgba(90,55,10,.6)'; o.lineWidth = 1; o.stroke();
      seg(o, at(8), at(95), 1.4, 'rgba(255,255,230,.8)');
    }
    // guarda
    o.beginPath(); o.moveTo(g1.x + nx * 14, g1.y + ny * 14); o.quadraticCurveTo(at(5).x, at(5).y, g1.x - nx * 14, g1.y - ny * 14); o.lineWidth = 6; o.strokeStyle = M.flat || '#c8962e'; o.stroke();
  }

  // ---------- render com iluminação (tela fora da tela por lutador) ----------
  const BOX = 560, OX = 280, OY = 470;
  const off = document.createElement('canvas'), oc = off.getContext('2d');
  const tmp = document.createElement('canvas'), tc = tmp.getContext('2d');
  function ensure() {
    const s = Math.ceil(BOX * SC);
    if (off.width !== s) { off.width = off.height = tmp.width = tmp.height = s; }
  }

  // desenha o personagem em "off" com toda a luz aplicada
  // área ocupada pelo personagem dentro do quadro (em pixels), para não pintar o vazio
  function bbox(f, k, P) {
    const pad = f.def.id === 'chloe' ? 150 : 70;
    let x0, x1, y0, y1;
    if (P.rot) { x0 = -OX; x1 = BOX - OX; y0 = -OY; y1 = BOX - OY; }
    else {
      const pts = [k.H, k.N, k.head, k.fa.h, k.fa.e, k.ba.h, k.ba.e, k.fl.f, k.fl.k, k.bl.f, k.bl.k];
      x0 = Math.min(...pts.map(p => p.x)); x1 = Math.max(...pts.map(p => p.x)); y0 = Math.min(...pts.map(p => p.y)); y1 = Math.max(...pts.map(p => p.y));
      if (f.dir < 0) { const a = -x1; x1 = -x0; x0 = a; }
      x0 -= pad; x1 += pad; y0 -= pad; y1 += 30;
    }
    const s = off.width;
    const bx = clamp(Math.floor((x0 + OX) * SC), 0, s), by = clamp(Math.floor((y0 + OY) * SC), 0, s);
    return { x: bx, y: by, w: clamp(Math.ceil((x1 + OX) * SC), 0, s) - bx, h: clamp(Math.ceil((y1 + OY) * SC), 0, s) - by };
  }

  function compose(f, opts) {
    ensure();
    const P = f.pose, k = skel(P), id = f.def.id, mode = opts.mode || '';
    const s = off.width;
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.globalCompositeOperation = 'source-over'; oc.globalAlpha = 1;
    const B = bbox(f, k, P);
    oc.clearRect(0, 0, s, s);
    k.B = B;
    if (B.w <= 0 || B.h <= 0) return k;
    oc.setTransform(SC, 0, 0, SC, OX * SC, OY * SC);
    oc.scale(f.dir, 1);
    if (P.rot) { oc.translate(k.H.x, k.H.y); oc.rotate(P.rot); oc.translate(-k.H.x, -k.H.y); }
    if (id === 'chloe' && !opts.noSim) hairSim(f, k, P);
    const M = mode === 'xray' ? { flat: '#101426', xray: 1 } : mode === 'shadow' ? { flat: '#15121c' } : {};
    body(oc, f, k, P, M);
    oc.setTransform(1, 0, 0, 1, 0, 0);
    if (mode === 'xray') return k;
    const fill = st => { oc.fillStyle = st; oc.fillRect(B.x, B.y, B.w, B.h); };
    if (opts.noLight || env.noLight) {
      if (opts.tint || f.flash > 0) { oc.globalCompositeOperation = 'source-atop'; fill(opts.tint || 'rgba(255,250,240,.5)'); oc.globalCompositeOperation = 'source-over'; }
      return k;
    }
    // iluminação: só por cima dos pixels do personagem
    oc.globalCompositeOperation = 'source-atop';
    const wx = x => (x - (f.x - OX)) * SC, wy = y => (y - (f.y - OY)) * SC;
    const gy = oc.createLinearGradient(0, wy(f.y - 300), 0, wy(f.y));
    gy.addColorStop(0, 'rgba(255,235,210,.06)'); gy.addColorStop(.6, 'rgba(20,25,70,.12)'); gy.addColorStop(1, 'rgba(10,10,40,.38)');
    fill(gy);
    const lights = env.torches.map(tx => ({ x: tx, y: env.ground - 110, r: 360, c: '255,150,60', a: .32 })).concat(env.lights);
    lights.forEach(L2 => {
      const d = Math.abs(L2.x - f.x); if (d > L2.r + 150) return;
      const gr = oc.createRadialGradient(wx(L2.x), wy(L2.y), 0, wx(L2.x), wy(L2.y), L2.r * SC);
      gr.addColorStop(0, `rgba(${L2.c},${L2.a})`); gr.addColorStop(1, `rgba(${L2.c},0)`);
      fill(gr);
    });
    if (env.flash > 0) fill(`rgba(200,220,255,${env.flash * .45})`);
    // contraluz azul da lua
    if (!env.noRim) {
      tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalCompositeOperation = 'source-over'; tc.clearRect(B.x, B.y, B.w, B.h);
      tc.drawImage(off, B.x, B.y, B.w, B.h, B.x, B.y, B.w, B.h); tc.globalCompositeOperation = 'source-in';
      tc.fillStyle = env.flash > .2 ? 'rgba(230,240,255,1)' : 'rgba(150,190,255,1)'; tc.fillRect(B.x, B.y, B.w, B.h);
      tc.globalCompositeOperation = 'destination-out'; tc.drawImage(off, B.x, B.y, B.w, B.h, B.x - 1.4 * SC, B.y + 1.6 * SC, B.w, B.h);
      oc.globalAlpha = .38 + env.flash * .5; oc.drawImage(tmp, B.x, B.y, B.w, B.h, B.x, B.y, B.w, B.h); oc.globalAlpha = 1;
    }
    if (f.flash > 0 || opts.tint) fill(opts.tint || 'rgba(255,250,240,.5)');
    oc.globalCompositeOperation = 'source-over';
    return k;
  }

  function fighter(g, f, opts = {}) {
    const k = compose(f, opts), B = k.B;
    if (!B || B.w <= 0 || B.h <= 0) return k;
    const x0 = f.x - OX + B.x / SC, y0 = f.y - OY + B.y / SC, dw = B.w / SC, dh = B.h / SC;
    const blit = (img, dx, dy) => g.drawImage(img, B.x, B.y, B.w, B.h, x0 + dx, y0 + dy, dw, dh);
    if (!opts.noOutline && opts.mode !== 'xray') {
      // contorno escuro (traço de animação)
      tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalCompositeOperation = 'source-over'; tc.clearRect(B.x, B.y, B.w, B.h);
      tc.drawImage(off, B.x, B.y, B.w, B.h, B.x, B.y, B.w, B.h); tc.globalCompositeOperation = 'source-in'; tc.fillStyle = '#0d0814'; tc.fillRect(B.x, B.y, B.w, B.h);
      const w = 1.7;
      (opts.fastOutline ? [[w, 0], [-w, 0], [0, w], [0, -w]] : [[w, 0], [-w, 0], [0, w], [0, -w], [w * .7, w * .7], [-w * .7, w * .7], [w * .7, -w * .7], [-w * .7, -w * .7]]).forEach(([dx, dy]) => blit(tmp, dx, dy));
    }
    blit(off, 0, 0);
    if (opts.reflect) { // reflexo no chão de pedra molhado
      g.save(); g.globalAlpha = opts.reflect; g.translate(0, env.ground * 2); g.scale(1, -1);
      blit(off, 0, 0); g.restore();
    }
    return k;
  }

  return { skel, fighter, zig, seg, dot, L, env, setScale(s) { SC = s; } };
})();
