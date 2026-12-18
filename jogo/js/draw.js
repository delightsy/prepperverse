// Desenho dos personagens: esqueleto com cinemática (pernas com IK) e visual de cada um.
window.DRAW = (() => {
  const L = { th: 64, sh: 62, to: 96, ua: 52, fa: 50 };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

  // pose -> pontos (de frente para a direita, origem no chão sob o personagem)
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
    return { H, N, S, head, lean, hd, fa: arm(p.fa, 6), ba: arm(p.ba, -6), fl: leg(p.ff, 6), bl: leg(p.bf, -6) };
  }

  function seg(g, a, b, w, col) { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); }
  function dot(g, x, y, r, col) { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

  // raio em zigue-zague
  function zig(g, x1, y1, x2, y2, amp, w, col, glow) {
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
  }

  // ---------- visual dos personagens ----------
  const LOOKS = {
    benjamin: { skin: '#d9a07f', skinD: '#b97f62', shirt: '#dc6a26', shirtD: '#a94c18', pants: '#283244', pantsD: '#1b2231', shoe: '#e9e6e0', hair: '#231812' },
    chloe: { skin: '#f0c2a6', skinD: '#d39e83', shirt: '#e2732c', shirtD: '#b0531a', pants: '#2a2333', pantsD: '#1c1724', shoe: '#6b4128', hair: '#8c3a1c', hairL: '#b9582a' },
  };

  function fighter(g, f, opts = {}) {
    const P = f.pose, k = skel(P), id = f.def.id;
    const base = LOOKS[id];
    const alt = f.alt ? { shirt: '#3d6fb5', shirtD: '#2a4f86' } : {};
    const lk = Object.assign({}, base, alt);
    const mode = opts.mode || (f.flash > 0 ? 'flash' : '');
    const C = c => mode === 'flash' ? '#ffffff' : mode === 'xray' ? '#101426' : mode === 'shadow' ? 'rgba(10,10,30,.9)' : mode === 'ghost' ? '#7fd0ff' : c;
    g.save();
    g.translate(f.x, f.y);
    g.scale(f.dir, 1);
    g.lineCap = 'round'; g.lineJoin = 'round';
    if (P.rot) { g.translate(k.H.x, k.H.y); g.rotate(P.rot); g.translate(-k.H.x, -k.H.y); }

    // cabelo longo atrás (Chloe)
    if (id === 'chloe') {
      const hb = f.hairBend || 0, sway = Math.sin(f.t * 3) * 3;
      const hx = k.head.x, hy = k.head.y;
      g.fillStyle = C(lk.hair);
      g.beginPath();
      g.moveTo(hx + 6, hy - 22);
      g.quadraticCurveTo(hx - 30 - hb * .3, hy - 10, hx - 34 - hb + sway, hy + 70 - hb * .6);
      g.quadraticCurveTo(hx - 16 - hb * .8, hy + 92 - hb * .7, hx - 2 - hb * .4, hy + 78 - hb * .5);
      g.quadraticCurveTo(hx - 6, hy + 40, hx + 14, hy + 10);
      g.closePath(); g.fill();
      g.strokeStyle = C(lk.hairL); g.lineWidth = 3;
      g.beginPath(); g.moveTo(hx - 10, hy - 10); g.quadraticCurveTo(hx - 26 - hb * .3, hy + 20, hx - 22 - hb * .9 + sway, hy + 70 - hb * .6); g.stroke();
    }

    const arm = (a, front) => {
      // braço de trás um pouco mais escuro
      const sk = C(front ? lk.skin : lk.skinD), sh = C(front ? lk.shirt : lk.shirtD);
      seg(g, a.e, a.h, 16, sk);
      seg(g, a.s, a.e, 19, sk);
      seg(g, a.s, mix(a.s, a.e, .5), 24, sh);
      if (id === 'chloe' && mode !== 'xray') { // braceletes
        seg(g, mix(a.e, a.h, .55), mix(a.e, a.h, .9), 20, C(f.charge > 0 ? '#fff3b0' : '#d6a536'));
        seg(g, mix(a.e, a.h, .6), mix(a.e, a.h, .85), 12, C('#f5d36b'));
      }
      if (id === 'benjamin' && front && mode !== 'xray') { // bandana no braço
        seg(g, mix(a.s, a.e, .58), mix(a.s, a.e, .74), 22, C('#1f7f86'));
        dot(g, mix(a.s, a.e, .66).x, mix(a.s, a.e, .66).y, 3.5, C('#e7c64d'));
      }
      dot(g, a.h.x, a.h.y, 9.5, sk);
      if (mode === 'xray') { g.strokeStyle = '#f4f4ff'; g.lineWidth = 3.5; seg(g, a.s, a.e, 4, '#f4f4ff'); seg(g, a.e, a.h, 3.5, '#f4f4ff'); }
    };
    const leg = (l, front) => {
      const pc = C(front ? lk.pants : lk.pantsD);
      seg(g, l.h, l.k, 26, pc);
      seg(g, l.k, l.f, 22, pc);
      // sapato
      g.fillStyle = C(lk.shoe);
      const ang = Math.atan2(l.f.y - l.k.y, l.f.x - l.k.x) - Math.PI / 2;
      g.save(); g.translate(l.f.x, l.f.y); g.rotate(ang * .5);
      g.beginPath(); g.ellipse(9, -2, 19, 9, 0, 0, 7); g.fill();
      if (id === 'benjamin' && mode !== 'xray') { g.fillStyle = C('#9aa0aa'); g.fillRect(-8, 4, 34, 4); }
      g.restore();
      if (f.armor > 0 && id === 'chloe' && mode !== 'xray') seg(g, mix(l.k, l.f, .15), mix(l.k, l.f, .7), 24, armorCol(f, C));
      if (mode === 'xray') { seg(g, l.h, l.k, 5, '#f4f4ff'); seg(g, l.k, l.f, 4.5, '#f4f4ff'); }
    };

    arm(k.ba, false);
    leg(k.bl, false);

    // tronco
    const ln = k.lean, ca = Math.cos(ln), sa = Math.sin(ln);
    const P2 = (x, y) => ({ x: k.H.x + x * ca - y * sa, y: k.H.y + x * sa + y * ca });
    const poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)); g.closePath(); g.fill(); };
    poly([P2(-21, 8), P2(21, 8), P2(18, -14), P2(-18, -14)], C(lk.pants)); // quadril
    const chest = id === 'chloe' ? 21 : 26;
    poly([P2(-20, -8), P2(20, -8), P2(chest + 2, -L.to + 14), P2(chest - 4, -L.to - 2), P2(-chest + 2, -L.to - 2), P2(-chest - 2, -L.to + 14)], C(lk.shirt));
    poly([P2(-20, -8), P2(-8, -8), P2(-12, -L.to + 4), P2(-chest - 2, -L.to + 14)], C(lk.shirtD));
    if (mode !== 'xray' && mode !== 'flash') {
      const em = P2(4, -L.to * .55);
      g.strokeStyle = 'rgba(40,16,6,.75)'; g.lineWidth = 2.5; g.beginPath(); g.arc(em.x, em.y, 13, 0, 7); g.stroke();
      g.fillStyle = 'rgba(40,16,6,.75)'; g.beginPath(); g.ellipse(em.x, em.y + 1, 6, 4, -.3, 0, 7); g.fill();
      g.beginPath(); g.moveTo(em.x - 2, em.y - 2); g.lineTo(em.x - 9, em.y - 9); g.lineTo(em.x + 3, em.y - 4); g.fill();
      if (id === 'chloe') { // alça da bolsa e colar
        g.strokeStyle = '#6e4224'; g.lineWidth = 6; const a = P2(-14, -L.to + 4), b = P2(20, -16); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
        const n = P2(8, -L.to + 6); g.strokeStyle = '#e7c35a'; g.lineWidth = 1.5; g.beginPath(); g.arc(n.x, n.y - 6, 9, .3, 2.8); g.stroke(); dot(g, n.x, n.y + 3, 2.8, '#f0cf62');
      } else {
        const n = P2(6, -L.to + 4); g.strokeStyle = '#5a3420'; g.lineWidth = 3.5; g.beginPath(); g.arc(n.x, n.y - 8, 11, .25, 2.9); g.stroke();
      }
    }
    if (f.armor > 0 && id === 'chloe' && mode !== 'xray') { // armadura do Oliver
      const ac = armorCol(f, C);
      const fly = 1 - (f.armorIn || 1), ox = -260 * fly, oy = -320 * fly;
      g.save(); g.translate(ox, oy);
      poly([P2(-22, -20), P2(22, -20), P2(chest + 4, -L.to + 12), P2(-chest - 4, -L.to + 12)], ac);
      g.strokeStyle = 'rgba(60,30,0,.5)'; g.lineWidth = 2; const m1 = P2(0, -24), m2 = P2(0, -L.to + 14); g.beginPath(); g.moveTo(m1.x, m1.y); g.lineTo(m2.x, m2.y); g.stroke();
      g.restore();
      g.save(); g.translate(ox * 1.3, oy * .8);
      const sh = k.fa.s; g.fillStyle = ac; g.beginPath(); g.ellipse(sh.x, sh.y + 2, 17, 12, ln, 0, 7); g.fill();
      g.restore();
    }
    if (mode === 'xray') { // costelas e coluna
      g.strokeStyle = '#f4f4ff'; g.lineWidth = 4; const a = P2(0, 0), b = P2(0, -L.to); g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
      g.lineWidth = 3; for (let i = 0; i < 4; i++) { const p = P2(0, -L.to + 20 + i * 12); g.beginPath(); g.ellipse(p.x, p.y, 16 - i, 4, ln, 0, Math.PI); g.stroke(); }
      const pl = P2(0, 0); g.beginPath(); g.ellipse(pl.x, pl.y, 14, 7, ln, 0, 7); g.stroke();
    }

    leg(k.fl, true);

    // cabeça
    const h = k.head, r = id === 'chloe' ? 23 : 24;
    seg(g, k.N, h, 16, C(lk.skinD)); // pescoço
    g.save(); g.translate(h.x, h.y); g.rotate(k.hd * .6);
    dot(g, 0, 0, r, C(lk.skin));
    g.fillStyle = C(lk.skin); g.beginPath(); g.ellipse(8, 12, 15, 13, .2, 0, 7); g.fill(); // queixo
    if (mode === 'xray') {
      dot(g, 2, 0, r - 2, '#f4f4ff'); dot(g, 10, -2, 5, '#101426'); dot(g, -2, -2, 4, '#101426');
      g.fillStyle = '#f4f4ff'; g.fillRect(2, 12, 18, 9); g.fillStyle = '#101426'; for (let i = 0; i < 4; i++) g.fillRect(4 + i * 4, 13, 1.5, 7);
    } else if (id === 'benjamin') {
      g.fillStyle = C(lk.hair); g.beginPath(); g.arc(0, -1, r + 1.5, Math.PI * .8, Math.PI * 1.9); g.closePath(); g.fill();
      dot(g, -5, 2, 6, C(lk.skinD)); // orelha
      if (mode !== 'flash') { g.strokeStyle = '#d8dbe4'; g.lineWidth = 1.8; g.beginPath(); g.arc(-5, 10, 3, 0, 7); g.stroke(); }
      face(g, f, C, '#1e140e', 4);
    } else {
      g.fillStyle = C(lk.hair); g.beginPath(); g.arc(-1, -2, r + 3, Math.PI * .65, Math.PI * 1.88); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(18, -16); g.quadraticCurveTo(4, -6, -6, 22); g.lineTo(-14, 20); g.quadraticCurveTo(-6, -10, 10, -22); g.fill(); // mecha
      face(g, f, C, '#3a1d12', 2.2, true);
    }
    g.restore();

    arm(k.fa, true);
    // espada da Chloe
    if (id === 'chloe' && !P.noSword && mode !== 'xray') {
      const a = k.fa.a2 + (P.sw || 0), hx = k.fa.h.x, hy = k.fa.h.y;
      const dx = Math.sin(a), dy = Math.cos(a);
      seg(g, { x: hx - dx * 14, y: hy - dy * 14 }, { x: hx, y: hy }, 7, C('#3a2618'));
      seg(g, { x: hx - dy * 12, y: hy + dx * 12 }, { x: hx + dy * 12, y: hy - dx * 12 }, 6, C('#c8962e'));
      const tip = { x: hx + dx * 112, y: hy + dy * 112 };
      g.fillStyle = C('#e2b552'); g.beginPath();
      g.moveTo(hx + dy * 6, hy - dx * 6); g.lineTo(tip.x, tip.y); g.lineTo(hx - dy * 6, hy + dx * 6); g.closePath(); g.fill();
      seg(g, { x: hx, y: hy }, mix({ x: hx, y: hy }, tip, .85), 1.6, C('#fff1bf'));
      if (f.swordTrail && mode !== 'flash') {
        g.globalAlpha = .35; g.fillStyle = '#ffe9a0';
        g.beginPath(); g.moveTo(hx, hy); f.swordTrail.forEach(p => g.lineTo(p.x, p.y)); g.closePath(); g.fill(); g.globalAlpha = 1;
      }
    }
    g.restore();
    return k;
  }

  function face(g, f, C, brow, bw, girl) {
    const hurt = f.state === 'hit' || f.state === 'down' || f.state === 'dizzy';
    if (hurt) { g.strokeStyle = C('#2a1a14'); g.lineWidth = 2; g.beginPath(); g.moveTo(8, -6); g.lineTo(15, 0); g.moveTo(15, -6); g.lineTo(8, 0); g.stroke(); }
    else {
      dot(g, 12, -3, 3.3, C('#fff')); dot(g, 13.2, -3, 2.2, C('#3a2418'));
      if (girl) { g.strokeStyle = C('#1a0f0a'); g.lineWidth = 1.5; g.beginPath(); g.moveTo(9, -6); g.lineTo(17, -6.5); g.lineTo(20, -9); g.stroke(); }
    }
    g.strokeStyle = C(brow); g.lineWidth = bw; g.beginPath(); g.moveTo(6, -11); g.lineTo(18, girl ? -11 : -9); g.stroke();
    g.fillStyle = C(girl ? '#e0a98e' : '#c88d6c'); g.beginPath(); g.moveTo(21, -3); g.lineTo(27, 5); g.lineTo(21, 7); g.fill();
    g.strokeStyle = C(girl ? '#b8645a' : '#8a5444'); g.lineWidth = 2.2; g.beginPath();
    if (f.state === 'attack' || hurt) g.arc(17, 13, 3, 0, 7); else { g.moveTo(13, 13); g.lineTo(20, 12.5); }
    g.stroke();
  }

  function armorCol(f, C) { return C(f.flash > 0 ? '#fff' : '#c9a24a'); }

  return { skel, fighter, zig, seg, dot, L };
})();
