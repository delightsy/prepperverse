// Cenário: colina do acampamento à noite, sob tempestade. Camadas pintadas com parallax,
// névoa, lua com raios de luz, tochas, vaga-lumes e chão de pedra molhado.
window.STAGE = (() => {
  const W = 1280, H = 720, WW = 1900, GROUND = 640;
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const RES = (window.devicePixelRatio || 1) > 1.3 ? 2 : 1; // camadas pintadas na resolução da tela
  const mk = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w * RES; c.height = h * RES; const g = c.getContext('2d'); g.scale(RES, RES); fn(g, w, h); c.w = w; c.h = h; return c; };
  const PAR = { far: .12, far2: .22, mid: .42, near: .72 };
  const lw = p => Math.ceil(W + (WW - W) * p) + 4;
  const MOON = { x: 1010, y: 150 };

  const sky = mk(W, H, g => {
    const gr = g.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#03041a'); gr.addColorStop(.35, '#0d1440'); gr.addColorStop(.62, '#26306a'); gr.addColorStop(.8, '#3a3f78'); gr.addColorStop(1, '#4a4372');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    // halo e lua
    const halo = g.createRadialGradient(MOON.x, MOON.y, 30, MOON.x, MOON.y, 420);
    halo.addColorStop(0, 'rgba(190,205,255,.45)'); halo.addColorStop(.3, 'rgba(120,140,230,.18)'); halo.addColorStop(1, 'rgba(80,90,200,0)');
    g.fillStyle = halo; g.fillRect(0, 0, W, H);
    const m = g.createRadialGradient(MOON.x - 14, MOON.y - 14, 4, MOON.x, MOON.y, 46);
    m.addColorStop(0, '#ffffff'); m.addColorStop(.7, '#e4e8ff'); m.addColorStop(1, '#b9c2ee');
    g.fillStyle = m; g.beginPath(); g.arc(MOON.x, MOON.y, 46, 0, 7); g.fill();
    g.fillStyle = 'rgba(150,160,210,.35)';
    [[-12, -8, 9], [14, 6, 7], [-4, 18, 6], [18, -16, 4], [-22, 12, 4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(MOON.x + x, MOON.y + y, r, 0, 7); g.fill(); });
  });
  const stars = Array.from({ length: 220 }, () => ({ x: rnd() * W, y: rnd() * H * .6, r: .5 + rnd() * 1.3, p: rnd() * 7, s: 1 + rnd() * 3 }));

  // nuvem macia feita de bolhas, iluminada por cima
  const cloudSprite = (w, h, lit) => mk(w, h, g => {
    g.filter = 'blur(6px)';
    for (let i = 0; i < 70; i++) {
      const x = w * (.15 + rnd() * .7), y = h * (.4 + rnd() * .3), r = h * (.25 + rnd() * .3);
      const gr = g.createRadialGradient(x, y - r * .2, 0, x, y, r);
      gr.addColorStop(0, lit); gr.addColorStop(1, 'rgba(60,62,120,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
  });
  const cloudImgs = [cloudSprite(420, 160, 'rgba(140,150,215,.16)'), cloudSprite(520, 180, 'rgba(120,130,205,.15)'), cloudSprite(340, 130, 'rgba(160,165,225,.16)')];
  const clouds = Array.from({ length: 8 }, (_, i) => ({ img: cloudImgs[i % 3], x: rnd() * 1900 - 300, y: 20 + rnd() * 220, s: .7 + rnd() * .7, v: 5 + rnd() * 12, a: .5 + rnd() * .5 }));

  const ridge = (g, w, y0, amp, freq, col, top, ph = 0) => {
    const gr = g.createLinearGradient(0, y0 - amp * 2, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, col);
    g.fillStyle = gr; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= w; x += 12) g.lineTo(x, y0 - Math.sin(x * freq + ph) * amp - Math.sin(x * freq * 2.7 + ph) * amp * .35 - rnd() * 4);
    g.lineTo(w, H); g.fill();
  };

  const far = mk(lw(PAR.far), H, (g, w) => {
    ridge(g, w, 470, 50, .004, '#161a46', '#2b3270');
    // Olimpo com templo dourado
    const px = w * .56;
    const mg = g.createLinearGradient(px - 300, 0, px + 300, 0); mg.addColorStop(0, '#1d2456'); mg.addColorStop(.5, '#2f3a7c'); mg.addColorStop(.55, '#202760'); mg.addColorStop(1, '#171d4a');
    g.fillStyle = mg; g.beginPath(); g.moveTo(px - 420, 600); g.lineTo(px - 90, 262); g.quadraticCurveTo(px - 10, 236, px + 60, 250); g.lineTo(px + 430, 600); g.fill();
    g.fillStyle = 'rgba(220,230,255,.55)'; g.beginPath(); g.moveTo(px - 90, 262); g.quadraticCurveTo(px - 10, 236, px + 60, 250); g.lineTo(px + 20, 282); g.lineTo(px - 30, 270); g.lineTo(px - 70, 290); g.fill();
    const glow = g.createRadialGradient(px - 14, 215, 4, px - 14, 215, 160);
    glow.addColorStop(0, 'rgba(255,215,130,.6)'); glow.addColorStop(1, 'rgba(255,200,110,0)');
    g.fillStyle = glow; g.fillRect(px - 180, 60, 340, 320);
    g.fillStyle = '#ffd98a';
    for (let i = 0; i < 7; i++) g.fillRect(px - 62 + i * 18, 206, 6, 32);
    g.fillRect(px - 70, 238, 128, 6); g.fillRect(px - 70, 200, 128, 7);
    g.beginPath(); g.moveTo(px - 74, 200); g.lineTo(px - 6, 178); g.lineTo(px + 62, 200); g.fill();
    // feixe de luz que sobe do templo
    const beam = g.createLinearGradient(0, 0, 0, 200); beam.addColorStop(0, 'rgba(255,220,140,0)'); beam.addColorStop(1, 'rgba(255,220,140,.25)');
    g.fillStyle = beam; g.beginPath(); g.moveTo(px - 30, 190); g.lineTo(px - 60, 0); g.lineTo(px + 48, 0); g.lineTo(px + 18, 190); g.fill();
  });

  const far2 = mk(lw(PAR.far2), H, (g, w) => {
    ridge(g, w, 520, 40, .006, '#121640', '#222a62', 2);
    // névoa
    const fog = g.createLinearGradient(0, 470, 0, 600); fog.addColorStop(0, 'rgba(120,130,200,0)'); fog.addColorStop(.6, 'rgba(120,130,200,.25)'); fog.addColorStop(1, 'rgba(120,130,200,0)');
    g.fillStyle = fog; g.fillRect(0, 440, w, 180);
  });

  const pine = (g, x, base, s, dark, lit) => {
    g.fillStyle = '#0b0d1e'; g.fillRect(x - s * .04, base - s * .15, s * .08, s * .2);
    for (let k = 0; k < 6; k++) {
      const ty = base - s * .1 - k * s * .17, tw = s * (.42 - k * .06);
      g.fillStyle = dark; g.beginPath(); g.moveTo(x - tw, ty); g.quadraticCurveTo(x - tw * .3, ty - s * .08, x, ty - s * .3); g.quadraticCurveTo(x + tw * .3, ty - s * .08, x + tw, ty); g.quadraticCurveTo(x, ty - s * .04, x - tw, ty); g.fill();
      g.fillStyle = lit; g.beginPath(); g.moveTo(x, ty - s * .3); g.quadraticCurveTo(x + tw * .3, ty - s * .08, x + tw, ty); g.quadraticCurveTo(x + tw * .5, ty - s * .03, x + tw * .1, ty - s * .05); g.fill();
    }
  };

  const mid = mk(lw(PAR.mid), H, (g, w) => {
    const hill = x => 548 - Math.sin(x * .006 + 1) * 26;
    const hg = g.createLinearGradient(0, 500, 0, H); hg.addColorStop(0, '#1a2048'); hg.addColorStop(1, '#0c0f26');
    g.fillStyle = hg; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= w; x += 10) g.lineTo(x, hill(x)); g.lineTo(w, H); g.fill();
    // pinheiros ao fundo (mais claros, névoa) e na frente
    for (let i = 0; i < 70; i++) { const x = rnd() * w; pine(g, x, hill(x) + 6, 90 + rnd() * 90, '#1b2150', 'rgba(110,130,200,.35)'); }
    // chalés com janelas acesas
    for (let i = 0; i < 7; i++) {
      const x = 90 + i * (w - 200) / 6 + rnd() * 40, y = hill(x) + 30, bw = 76 + rnd() * 26;
      g.fillStyle = '#171a38'; g.fillRect(x, y - 44, bw, 44);
      g.fillStyle = '#0f1128'; g.beginPath(); g.moveTo(x - 10, y - 44); g.lineTo(x + bw / 2, y - 76); g.lineTo(x + bw + 10, y - 44); g.fill();
      g.fillStyle = 'rgba(140,160,230,.25)'; g.beginPath(); g.moveTo(x + bw / 2, y - 76); g.lineTo(x + bw + 10, y - 44); g.lineTo(x + bw + 4, y - 44); g.fill();
      const wl = g.createRadialGradient(x + bw / 2, y - 24, 2, x + bw / 2, y - 24, 60); wl.addColorStop(0, 'rgba(255,170,80,.35)'); wl.addColorStop(1, 'rgba(255,150,60,0)');
      g.fillStyle = wl; g.fillRect(x - 40, y - 90, bw + 80, 120);
      g.fillStyle = '#ffc070'; g.fillRect(x + 12, y - 32, 12, 14); g.fillRect(x + bw - 26, y - 32, 12, 14);
      g.fillStyle = '#5a3a20'; g.fillRect(x + bw / 2 - 7, y - 26, 14, 26);
    }
    for (let i = 0; i < 22; i++) { const x = rnd() * w; pine(g, x, hill(x) + 40, 120 + rnd() * 110, '#0d1030', 'rgba(120,140,210,.28)'); }
    const fog = g.createLinearGradient(0, 520, 0, 640); fog.addColorStop(0, 'rgba(130,140,210,0)'); fog.addColorStop(.7, 'rgba(110,120,200,.22)'); fog.addColorStop(1, 'rgba(110,120,200,.05)');
    g.fillStyle = fog; g.fillRect(0, 500, w, 160);
  });

  const near = mk(lw(PAR.near), H, (g, w) => {
    const col = (x, h, broken) => {
      const top = GROUND - 26 - h;
      const gr = g.createLinearGradient(x - 24, 0, x + 24, 0);
      gr.addColorStop(0, '#1d1f42'); gr.addColorStop(.35, '#4a4d85'); gr.addColorStop(.6, '#5d61a0'); gr.addColorStop(1, '#23264e');
      g.fillStyle = gr; g.fillRect(x - 22, top, 44, h);
      g.strokeStyle = 'rgba(0,0,20,.35)'; g.lineWidth = 2;
      for (let k = -15; k <= 15; k += 6) { g.beginPath(); g.moveTo(x + k, top); g.lineTo(x + k, top + h); g.stroke(); }
      g.strokeStyle = 'rgba(200,210,255,.18)'; g.lineWidth = 1; for (let k = -12; k <= 15; k += 6) { g.beginPath(); g.moveTo(x + k, top); g.lineTo(x + k, top + h); g.stroke(); }
      // rachaduras e hera
      g.strokeStyle = 'rgba(0,0,15,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 10, top + h * .3); g.lineTo(x - 2, top + h * .4); g.lineTo(x - 8, top + h * .55); g.stroke();
      g.fillStyle = '#1d3a2c'; for (let k = 0; k < 18; k++) { const yy = top + h * .5 + k * h * .025, xx = x - 20 + Math.sin(k * 1.7) * 8; g.beginPath(); g.ellipse(xx, yy, 5, 3, k, 0, 7); g.fill(); }
      const bg = g.createLinearGradient(0, GROUND - 34, 0, GROUND - 10); bg.addColorStop(0, '#565a94'); bg.addColorStop(1, '#2a2c55');
      g.fillStyle = bg; g.fillRect(x - 32, GROUND - 34, 64, 18); g.fillRect(x - 36, GROUND - 18, 72, 10);
      if (broken) { g.fillStyle = '#0c0f26'; g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(x - 24, top - 2); g.lineTo(x - 24, top + 14); g.lineTo(x - 6, top + 24); g.lineTo(x + 6, top + 8); g.lineTo(x + 24, top + 28); g.lineTo(x + 24, top - 2); g.fill(); g.globalCompositeOperation = 'source-over'; }
      else { g.fillStyle = bg; g.fillRect(x - 32, top - 10, 64, 12); g.fillStyle = '#5a5e9c'; g.fillRect(x - 28, top - 18, 56, 8); }
    };
    [[150, 270], [300, 230, 1], [w - 380, 300], [w - 230, 200, 1], [w * .5 - 40, 150, 1]].forEach(([x, h, b]) => col(x, h, b));
    const ag = g.createLinearGradient(0, GROUND - 330, 0, GROUND - 300); ag.addColorStop(0, '#5a5e9c'); ag.addColorStop(1, '#2a2c55');
    g.fillStyle = ag; g.fillRect(118, GROUND - 322, 220, 26);
    g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(118, GROUND - 322, 220, 2);
    // blocos caídos
    g.fillStyle = '#2e3060'; g.save(); g.translate(w * .5 + 40, GROUND - 22); g.rotate(-.15); g.fillRect(-34, -18, 68, 30); g.restore();
  });

  const floorH = H - GROUND + 10;
  const floor = mk(WW, floorH, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#383a6c'); gr.addColorStop(.25, '#24264e'); gr.addColorStop(1, '#0f1026');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // lajotas em perspectiva
    const rows = [0, 9, 22, 40, 64, 90];
    g.strokeStyle = 'rgba(0,0,15,.55)'; g.lineWidth = 1.6;
    rows.forEach((y, r) => {
      g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke();
      if (r < rows.length - 1) for (let x = (r % 2) * 50 - 50; x < w + 50; x += 100) { g.beginPath(); g.moveTo(x + (x - w / 2) * r * .02, y); g.lineTo(x + (x - w / 2) * (r + 1) * .02, rows[r + 1]); g.stroke(); }
    });
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${rnd() < .5 ? '255,255,255' : '0,0,20'},${rnd() * .08})`; g.fillRect(rnd() * w, rnd() * h, 2 + rnd() * 30, 1 + rnd() * 2); }
    // brilho da lua no chão molhado
    g.fillStyle = 'rgba(170,190,255,.08)'; g.fillRect(0, 0, w, 3);
    // grama na borda
    for (let x = 0; x < w; x += 4) { const hh = 4 + rnd() * 12; g.strokeStyle = rnd() < .5 ? '#2c4a3a' : '#1f3a2e'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, 2); g.quadraticCurveTo(x + 2, -hh * .5, x + (rnd() - .5) * 6, -hh); g.stroke(); }
  });

  // grama e folhas em primeiro plano
  const fore = mk(lw(1.25), 120, (g, w) => {
    for (let x = 0; x < w; x += 3) {
      if (Math.sin(x * .01) + Math.sin(x * .027) < .4) continue;
      const hh = 20 + rnd() * 60; g.strokeStyle = rnd() < .5 ? '#070914' : '#0c1020'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(x, 120); g.quadraticCurveTo(x + 4, 120 - hh * .6, x + (rnd() - .5) * 26, 120 - hh); g.stroke();
    }
  });

  const torches = [240, 760, 1140, 1660];
  const spr = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); return c; };
  const torchGlow = spr(440, 340, g => { const gl = g.createRadialGradient(220, 218, 4, 220, 218, 220); gl.addColorStop(0, 'rgba(255,170,70,.5)'); gl.addColorStop(.4, 'rgba(255,120,40,.15)'); gl.addColorStop(1, 'rgba(255,100,30,0)'); g.fillStyle = gl; g.fillRect(0, 0, 440, 340); });
  const torchRefl = spr(180, 40, g => { const rg = g.createRadialGradient(90, 20, 2, 90, 20, 90); rg.addColorStop(0, 'rgba(255,160,70,.35)'); rg.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = rg; g.save(); g.scale(1, .22); g.beginPath(); g.arc(90, 90, 90, 0, 7); g.restore(); g.fill(); });
  const flyGlow = spr(18, 18, g => { const gr = g.createRadialGradient(9, 9, 0, 9, 9, 9); gr.addColorStop(0, 'rgba(210,255,150,1)'); gr.addColorStop(1, 'rgba(180,255,120,0)'); g.fillStyle = gr; g.fillRect(0, 0, 18, 18); });
  const vign = spr(320, 180, g => { const v = g.createRadialGradient(160, 81, 63, 160, 90, 171); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,10,.55)'); g.fillStyle = v; g.fillRect(0, 0, 320, 180); });
  const fogSpr = spr(500, 60, g => { const fg = g.createRadialGradient(250, 30, 0, 250, 30, 250); fg.addColorStop(0, 'rgba(140,150,220,.14)'); fg.addColorStop(1, 'rgba(140,150,220,0)'); g.save(); g.scale(1, .12); g.fillStyle = fg; g.fillRect(0, 0, 500, 500); g.restore(); });
  const rays = spr(W, H, g => {
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) {
      const a = .4 + i * .32;
      const gr = g.createLinearGradient(MOON.x, MOON.y, MOON.x - Math.cos(a) * 700, MOON.y + Math.sin(a) * 700);
      gr.addColorStop(0, 'rgba(150,170,255,.10)'); gr.addColorStop(1, 'rgba(150,170,255,0)');
      g.fillStyle = gr; g.beginPath(); g.moveTo(MOON.x, MOON.y);
      g.lineTo(MOON.x - Math.cos(a - .05) * 800, MOON.y + Math.sin(a - .05) * 800); g.lineTo(MOON.x - Math.cos(a + .05) * 800, MOON.y + Math.sin(a + .05) * 800); g.fill();
    }
  });
  const rain = Array.from({ length: 180 }, () => ({ x: rnd() * W, y: rnd() * H, v: 1000 + rnd() * 500, l: 14 + rnd() * 16 }));
  const splashes = [];
  const flies = Array.from({ length: 26 }, () => ({ x: rnd() * WW, y: 420 + rnd() * 200, p: rnd() * 7 }));
  const embers = [];
  let flash = 0, nextFlash = 3, bolt = null, time = 0;

  function update(dt, storm) {
    time += dt;
    clouds.forEach(c => { c.x += c.v * dt * (1 + storm); if (c.x > 1900) c.x = -600; });
    nextFlash -= dt * (storm ? 3 : 1);
    if (nextFlash <= 0) {
      nextFlash = 4 + Math.random() * 7; flash = 1;
      const x = 100 + Math.random() * 1080; bolt = { pts: [[x, 0]], t: .3, br: [] };
      let y = 0, xx = x; while (y < 440) { y += 24 + Math.random() * 40; xx += (Math.random() - .5) * 70; bolt.pts.push([xx, y]); if (Math.random() < .25) bolt.br.push([xx, y, xx + (Math.random() - .5) * 160, y + 60 + Math.random() * 80]); }
      if (Math.random() < .6) SFX.play('thunder');
    }
    flash = Math.max(0, flash - dt * 3);
    if (bolt) { bolt.t -= dt; if (bolt.t <= 0) bolt = null; }
    rain.forEach(r => { r.y += r.v * dt; r.x -= r.v * .22 * dt; if (r.y > GROUND + 20 + Math.random() * 60) { if (storm && Math.random() < .4) splashes.push({ x: r.x, y: r.y, t: .25 }); r.y = -20 - Math.random() * 100; r.x = Math.random() * (W + 300); } });
    for (let i = splashes.length - 1; i >= 0; i--) { splashes[i].t -= dt; if (splashes[i].t <= 0) splashes.splice(i, 1); }
    flies.forEach(f => { f.p += dt; f.x += Math.sin(f.p * .7) * 20 * dt; f.y += Math.cos(f.p * 1.1) * 14 * dt; });
    torches.forEach(tx => { if (Math.random() < dt * 14) embers.push({ x: tx + (Math.random() - .5) * 14, y: GROUND - 118, vx: (Math.random() - .5) * 30, vy: -60 - Math.random() * 80, t: 1 + Math.random() }); });
    for (let i = embers.length - 1; i >= 0; i--) { const e = embers[i]; e.t -= dt; e.x += e.vx * dt + Math.sin(time * 3 + i) * 10 * dt; e.y += e.vy * dt; if (e.t <= 0) embers.splice(i, 1); }
  }

  let lite = false;
  function drawBack(g, cam, storm) {
    const off = cam - W / 2;
    g.drawImage(sky, 0, 0, W, H);
    // estrelas piscando
    if (storm < .8) stars.forEach(s => { const a = (.4 + .6 * Math.sin(time * s.s + s.p)) * (1 - storm); g.fillStyle = `rgba(230,235,255,${a * .8})`; g.fillRect(s.x, s.y, s.r, s.r); });
    // raios de luz da lua
    if (!lite) { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .85 + Math.sin(time * .4) * .15; g.drawImage(rays, 0, 0); g.restore(); }
    if (storm) { g.fillStyle = `rgba(4,5,18,${.5 * storm})`; g.fillRect(0, 0, W, H); }
    if (bolt) {
      g.save(); g.globalAlpha = Math.min(1, bolt.t * 4);
      g.strokeStyle = 'rgba(160,200,255,.4)'; g.lineWidth = 10; g.beginPath(); bolt.pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
      g.strokeStyle = '#eef6ff'; g.lineWidth = 3; g.stroke();
      g.lineWidth = 1.5; bolt.br.forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo((a + c) / 2 + 10, (b + d) / 2); g.lineTo(c, d); g.stroke(); });
      g.restore();
    }
    g.drawImage(far, -off * PAR.far, 0, far.w, far.h);
    clouds.forEach((c, i) => {
      if (lite && i % 3) return;
      const x = c.x - off * .08; g.globalAlpha = c.a * (1 - storm * .2) + flash * .3;
      g.drawImage(c.img, x, c.y, c.img.w * c.s, c.img.h * c.s);
    });
    g.globalAlpha = 1;
    if (flash > 0) { g.fillStyle = `rgba(160,180,255,${flash * .25})`; g.fillRect(0, 0, W, H * .7); }
    if (!lite) g.drawImage(far2, -off * PAR.far2, 0, far2.w, far2.h);
    g.drawImage(mid, -off * PAR.mid, 0, mid.w, mid.h);
    // vaga-lumes
    g.save(); g.globalCompositeOperation = 'lighter';
    flies.forEach(f => {
      const x = f.x - off * .55, a = .5 + .5 * Math.sin(time * 2 + f.p * 3);
      if (x < -10 || x > W + 10) return;
      g.globalAlpha = a; g.drawImage(flyGlow, x - 9, f.y - 9);
    });
    g.restore(); g.globalAlpha = 1;
    g.drawImage(near, -off * PAR.near, 0, near.w, near.h);
    g.drawImage(floor, -off, GROUND - 2, floor.w, floor.h);
    // tochas
    torches.forEach(tx => {
      const x = tx - off; if (x < -150 || x > W + 150) return;
      const f1 = Math.sin(time * 17 + tx) * 4 + Math.sin(time * 29 + tx) * 3;
      g.globalAlpha = .9 + f1 * .02; g.drawImage(torchGlow, x - 220, GROUND - 330); g.globalAlpha = 1;
      g.drawImage(torchRefl, x - 90, GROUND + 6);  // reflexo da tocha no chão
      const pg = g.createLinearGradient(x - 6, 0, x + 6, 0); pg.addColorStop(0, '#1a1428'); pg.addColorStop(.5, '#4a3e5e'); pg.addColorStop(1, '#1a1428');
      g.fillStyle = pg; g.fillRect(x - 5, GROUND - 92, 10, 92);
      g.fillStyle = '#3a2e48'; g.beginPath(); g.moveTo(x - 20, GROUND - 100); g.lineTo(x + 20, GROUND - 100); g.lineTo(x + 12, GROUND - 88); g.lineTo(x - 12, GROUND - 88); g.fill();
      const fl = (w, h, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w, GROUND - 100); g.quadraticCurveTo(x - w * 1.1, GROUND - 100 - h * .5, x + f1 * .3, GROUND - 100 - h); g.quadraticCurveTo(x + w * 1.1, GROUND - 100 - h * .5, x + w, GROUND - 100); g.fill(); };
      fl(15, 44 + f1, '#ff6a1f'); fl(10, 32 + f1 * .6, '#ffb040'); fl(5, 18 + f1 * .3, '#fff1b8');
    });
    g.save(); g.globalCompositeOperation = 'lighter';
    embers.forEach(e => { const x = e.x - off; g.fillStyle = `rgba(255,${150 + e.t * 50 | 0},60,${Math.min(1, e.t)})`; g.fillRect(x, e.y, 2, 2); });
    g.restore();
  }

  function drawFront(g, storm, cam) {
    const off = cam - W / 2;
    // névoa rasteira
    const t = time * 12;
    if (!lite) for (let i = 0; i < 3; i++) g.drawImage(fogSpr, ((i * 700 - off * 1.1 + t * (i + 1)) % 2200 + 2200) % 2200 - 650, GROUND - 40, 500, 100);
    g.drawImage(fore, -off * 1.25 - 60, H - 100, fore.w, fore.h);
    if (storm > 0) {
      g.strokeStyle = `rgba(170,190,255,${.4 * storm})`; g.lineWidth = 1.4; g.beginPath();
      rain.forEach(r => { g.moveTo(r.x, r.y); g.lineTo(r.x - r.l * .22, r.y + r.l); }); g.stroke();
      g.strokeStyle = `rgba(190,205,255,${.5 * storm})`; g.lineWidth = 1;
      splashes.forEach(s => { const r = (1 - s.t / .25) * 8; g.beginPath(); g.ellipse(s.x, s.y, r, r * .3, 0, 0, 7); g.stroke(); });
    }
    if (flash > 0) { g.fillStyle = `rgba(200,220,255,${flash * .3})`; g.fillRect(0, 0, W, H); }
    // vinheta
    if (!lite) g.drawImage(vign, 0, 0, W, H);
  }

  return { W, H, WW, GROUND, torches, setLite(v) { lite = v; }, update, drawBack, drawFront, flashNow() { flash = 1; }, get flash() { return flash; } };
})();
